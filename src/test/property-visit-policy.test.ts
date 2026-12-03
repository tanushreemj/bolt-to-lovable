import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationPath = resolve(
  process.cwd(),
  "drizzle/migrations/0011_prevent_property_visit_policy_recursion.sql",
);

async function readMigration() {
  return readFile(migrationPath, "utf8");
}

function sectionBetween(source: string, startMarker: string, endMarker: string) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  return start >= 0 && end > start ? source.slice(start, end) : "";
}

describe("property visit access rules", () => {
  it("limits the visit lookup to the signed-in buyer and selected property", async () => {
    const migration = await readMigration();
    const helper = sectionBetween(
      migration,
      "CREATE OR REPLACE FUNCTION public.current_user_has_property_visit",
      "$function$;",
    );

    expect(helper).not.toBe("");
    expect(helper).toMatch(/SECURITY DEFINER/i);
    expect(helper).toMatch(/SET search_path TO 'pg_catalog'/i);
    expect(helper).toContain("v.property_id = p_property_id");
    expect(helper).toMatch(/v\.buyer_id\s*=\s*\(SELECT auth\.uid\(\)\)/i);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION .* FROM PUBLIC, anon/i);
  });

  it("keeps property visibility checks outside the recursive visit-table policy", async () => {
    const migration = await readMigration();
    const policy = sectionBetween(
      migration,
      "CREATE POLICY properties_read_marketplace",
      ");",
    );

    expect(policy).not.toBe("");
    expect(policy).toContain("owner_id = (SELECT auth.uid())");
    expect(policy).toContain("status IN ('available', 'under_auction')");
    expect(policy).toContain("public.current_user_has_property_visit(properties.id)");
    expect(policy).toContain("a.winner_bidder_id = (SELECT auth.uid())");
    expect(policy).not.toMatch(/FROM\s+public\.property_visits/i);
  });
});