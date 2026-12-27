import type { AdminOrder, AdminProduct } from "./data";

/** Sales are product revenue: no delivery fees, no cancelled orders. */
export const counted = (orders: AdminOrder[]) => orders.filter((order) => order.status !== "Cancelled");
export const salesOf = (orders: AdminOrder[]) => counted(orders).reduce((sum, order) => sum + order.subtotal, 0);

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** Orders from the last `days` days including today, and from the period before. */
export function splitPeriod(orders: AdminOrder[], days: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const before = new Date(start);
  before.setDate(before.getDate() - days);
  return {
    current: orders.filter((order) => new Date(order.placedAt) >= start),
    previous: orders.filter((order) => { const at = new Date(order.placedAt); return at >= before && at < start; }),
  };
}

export function dailySales(orders: AdminOrder[], days: number) {
  const totals = new Map<string, { sales: number; orders: number }>();
  for (const order of counted(orders)) {
    const key = dayKey(new Date(order.placedAt));
    const day = totals.get(key) ?? { sales: 0, orders: 0 };
    totals.set(key, { sales: day.sales + order.subtotal, orders: day.orders + 1 });
  }
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (days - 1 - i));
    return { date, ...(totals.get(dayKey(date)) ?? { sales: 0, orders: 0 }) };
  });
}

export function salesByProduct(orders: AdminOrder[], products: AdminProduct[]) {
  const totals = new Map<string, { sales: number; units: number }>();
  for (const line of counted(orders).flatMap((order) => order.lines)) {
    const row = totals.get(line.key) ?? { sales: 0, units: 0 };
    totals.set(line.key, { sales: row.sales + line.price * line.quantity, units: row.units + line.quantity });
  }
  return products
    .flatMap((product) => { const row = totals.get(product.key); return row ? [{ product, ...row }] : []; })
    .sort((a, b) => b.sales - a.sales);
}

export function salesByColor(orders: AdminOrder[], products: AdminProduct[]) {
  const rows = new Map<string, { name: string; hex: string; sales: number; units: number }>();
  for (const { product, sales, units } of salesByProduct(orders, products)) {
    const row = rows.get(product.color) ?? { name: product.color, hex: product.colorHex, sales: 0, units: 0 };
    rows.set(product.color, { ...row, sales: row.sales + sales, units: row.units + units });
  }
  return [...rows.values()].sort((a, b) => b.sales - a.sales);
}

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
