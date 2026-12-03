import { describe, expect, it } from "vitest";
import { estimateMarketValue, MIN_PASSWORD_LENGTH, nextMinimumBid, sumVerified } from "@/lib/buildpilot-domain";

describe("BuildPilot business calculations", () => {
  it("keeps the source account password minimum at six characters", () => {
    expect(MIN_PASSWORD_LENGTH).toBe(6);
  });

  it("multiplies the supplied Bengaluru house rates by the built-up area", () => {
    expect(estimateMarketValue(1200, { rate_min: 4500, rate_avg: 6000, rate_max: 9000 })).toEqual({
      min: 5_400_000,
      average: 7_200_000,
      max: 10_800_000,
    });
  });

  it("counts only verified manual payments in financial totals", () => {
    expect(sumVerified([
      { amount: 100_000, type: "received", status: "verified" },
      { amount: 25_000, type: "sent", status: "pending" },
      { amount: 5_000, type: "refund", status: "verified" },
    ])).toEqual({ received: 100_000, sent: 0, refunds: 5_000 });
  });

  it("adds the auction increment to the current highest bid", () => {
    expect(nextMinimumBid(1_000_000, 1_025_000, 5_000)).toBe(1_030_000);
  });
});