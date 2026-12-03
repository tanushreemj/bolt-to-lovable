import { describe, expect, it } from "vitest";
import { fetchAllPages } from "@/lib/paginated";

describe("paginated data loading", () => {
  it("loads records beyond the 1,000-row API page limit", async () => {
    const source = Array.from({ length: 1_001 }, (_, id) => ({ id }));
    const requestedRanges: Array<[number, number]> = [];

    const rows = await fetchAllPages(async (start, end) => {
      requestedRanges.push([start, end]);
      return { data: source.slice(start, end + 1), error: null };
    });

    expect(rows).toHaveLength(1_001);
    expect(rows[1_000]?.id).toBe(1_000);
    expect(requestedRanges).toEqual([[0, 999], [1_000, 1_999]]);
  });
});