/** ₦1,284 in full, ₦12.9K and ₦4.2M once numbers get long. */
export const compactMoney = (value: number) =>
  value < 10_000 ? `₦${Math.round(value).toLocaleString("en-NG")}` : `₦${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value)}`;

/** Rounded axis steps from zero to just above the largest value. */
export function axisTicks(max: number) {
  if (max <= 0) return [0, 1];
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough)!;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}
