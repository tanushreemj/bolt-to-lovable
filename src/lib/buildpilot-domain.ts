export interface RateRange {
  rate_min: number;
  rate_avg: number;
  rate_max: number;
}

export const MIN_PASSWORD_LENGTH = 6;

export function estimateMarketValue(areaSqft: number, rates: RateRange) {
  const area = Math.max(0, Number.isFinite(areaSqft) ? areaSqft : 0);
  return {
    min: area * rates.rate_min,
    average: area * rates.rate_avg,
    max: area * rates.rate_max,
  };
}

export function sumVerified(transactions: { amount: number | string; type: string; status: string }[]) {
  return transactions.reduce(
    (totals, transaction) => {
      if (transaction.status !== "verified") return totals;
      const amount = Number(transaction.amount) || 0;
      if (transaction.type === "received") totals.received += amount;
      if (transaction.type === "sent") totals.sent += amount;
      if (transaction.type === "refund") totals.refunds += amount;
      return totals;
    },
    { received: 0, sent: 0, refunds: 0 },
  );
}

export function nextMinimumBid(startingBid: number, highestBid: number | null, increment: number) {
  return highestBid === null ? startingBid : highestBid + increment;
}