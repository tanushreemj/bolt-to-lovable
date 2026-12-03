export function formatINR(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatCompactINR(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safeAmount) >= 10_000_000) return `₹${(safeAmount / 10_000_000).toFixed(2)} Cr`;
  if (Math.abs(safeAmount) >= 100_000) return `₹${(safeAmount / 100_000).toFixed(2)} L`;
  if (Math.abs(safeAmount) >= 1_000) return `₹${(safeAmount / 1_000).toFixed(1)} K`;
  return formatINR(safeAmount);
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function labelFor(value: unknown) {
  if (typeof value !== "string") return "—";
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}