import { products } from "@/lib/catalog";
import type { ColorRequest, Order, OrderStatus } from "@/lib/store";
import { deliveryQuote, type DeliveryMethod } from "@/lib/store-config";

/**
 * SAMPLE DATA. Invented orders and people that fill the dashboard until a
 * backend is connected. The same day always produces the same orders.
 */
export const DAY = 86_400_000;

const people = [
  ["Adaeze", "Okafor", "Lagos", "Ikeja"], ["Tunde", "Bakare", "Lagos", "Yaba"], ["Zainab", "Bello", "Kano", "Kano"],
  ["Chidi", "Nwosu", "Enugu", "Enugu"], ["Funmi", "Adeyemi", "Oyo", "Ibadan"], ["Ibrahim", "Sani", "Kaduna", "Kaduna"],
  ["Ngozi", "Eze", "Anambra", "Awka"], ["Seyi", "Ogunleye", "Lagos", "Lekki"], ["Hauwa", "Garba", "FCT Abuja", "Abuja"],
  ["Emeka", "Obi", "Rivers", "Port Harcourt"], ["Kemi", "Lawal", "Lagos", "Surulere"], ["David", "Etim", "Cross River", "Calabar"],
  ["Amaka", "Udeh", "Lagos", "Ajah"], ["Yusuf", "Danladi", "Plateau", "Jos"], ["Bisi", "Alabi", "Ogun", "Abeokuta"],
  ["Osas", "Igbinedion", "Edo", "Benin City"], ["Halima", "Usman", "FCT Abuja", "Gwarinpa"], ["Uche", "Madu", "Imo", "Owerri"],
  ["Tola", "Fashola", "Lagos", "Victoria Island"], ["Ebuka", "Ani", "Lagos", "Festac"], ["Mariam", "Abubakar", "Kwara", "Ilorin"],
  ["Preye", "Dokubo", "Rivers", "Port Harcourt"], ["Lola", "Martins", "Lagos", "Ikoyi"], ["Femi", "Ajayi", "Ondo", "Akure"],
  ["Chioma", "Ibe", "Abia", "Umuahia"], ["Sadiq", "Musa", "Kano", "Kano"], ["Ronke", "Balogun", "Lagos", "Magodo"],
  ["Efe", "Omoruyi", "Delta", "Asaba"], ["Nkechi", "Onu", "FCT Abuja", "Wuse"], ["Dapo", "Shittu", "Osun", "Osogbo"],
] as const;

/** 300 different customers from 30 of each name. Low numbers are picked more often. */
function person(index: number) {
  const row = index % 30;
  const [, lastName, state, city] = people[(row * 7 + Math.floor(index / 30)) % 30];
  return { firstName: people[row][0], lastName, state, city };
}

/** Small repeatable random generator (mulberry32). */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const weights: Record<string, number> = { utility: 5, column: 4, midi: 3, pleat: 3, tee: 6, linen: 4 };
const bag = products.flatMap((p) => Array<typeof p>(weights[p.key] ?? 2).fill(p));

function statusFor(age: number, roll: number): OrderStatus {
  if (roll < 0.04) return "Cancelled";
  if (age <= 1) return roll < 0.7 ? "Received" : "Packed";
  if (age <= 3) return roll < 0.35 ? "Packed" : "On its way";
  if (age <= 5) return roll < 0.5 ? "On its way" : "Delivered";
  return "Delivered";
}

let cache: { day: number; orders: Order[] } | null = null;

export function getSampleOrders(): Order[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (cache?.day === today) return cache.orders;
  const orders: Order[] = [];
  for (let age = 0; age < 180; age++) {
    const date = new Date(today);
    date.setDate(date.getDate() - age);
    const next = random(Math.round(date.getTime() / DAY) * 7919);
    const weekend = date.getDay() === 0 || date.getDay() >= 5;
    const count = Math.round((weekend ? 3.4 : 2) * (1.2 - age / 360) + next() * 2.2 - 0.6);
    for (let i = 0; i < count; i++) {
      const { firstName, lastName, state, city } = person(Math.floor(next() ** 1.6 * 300));
      const lines: Order["lines"] = [];
      const pieces = next() < 0.68 ? 1 : 2;
      while (lines.length < pieces) {
        const p = bag[Math.floor(next() * bag.length)];
        if (lines.some((line) => line.key === p.key)) continue;
        lines.push({ key: p.key, name: p.name, price: p.price, size: p.sizes[Math.min(4, Math.floor((next() + next()) * 2.5))], quantity: next() < 0.9 ? 1 : 2 });
      }
      const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
      const method: DeliveryMethod = next() < 0.75 ? "standard" : "express";
      const quote = deliveryQuote(method, state);
      const placed = new Date(date);
      placed.setHours(8 + Math.floor(next() * 13), Math.floor(next() * 60));
      if (placed > now) placed.setTime(today + (now.getTime() - today) * next());
      orders.push({
        id: `HOC-S${Math.round(date.getTime() / DAY).toString(36).toUpperCase()}${i + 1}`,
        placedAt: placed.toISOString(),
        status: statusFor(age, next()),
        lines,
        customer: { firstName, lastName, email: `${firstName}.${lastName}@example.com`.toLowerCase(), phone: "0800 000 0000" },
        address: { line1: "Sample address", line2: "", city, state },
        delivery: { method, ...quote },
        payment: next() < 0.6 ? "card" : "transfer",
        subtotal,
        total: subtotal + quote.fee,
      });
    }
  }
  cache = { day: today, orders };
  return orders;
}

/** Invented colour requests. Some repeat, so the most wanted list has an order. */
export function getSampleColorRequests(): ColorRequest[] {
  const wanted = [["tee", "Cobalt"], ["linen", "Wine Red"], ["tee", "Cobalt"], ["midi", "Burnt Orange"], ["pleat", "Black"], ["tee", "Olive"], ["midi", "Burnt Orange"], ["column", "Emerald"], ["tee", "Cobalt"], ["linen", "Wine Red"], ["utility", "Ink Navy"]];
  const notes: Record<number, string> = { 1: "For a wedding in March.", 4: "A true black, please." };
  const today = new Date().setHours(9, 0, 0, 0);
  return wanted.flatMap(([key, color], i) => {
    const product = products.find((p) => p.key === key);
    if (!product || product.color === color) return [];
    const { firstName, lastName } = person(i * 11 + 3);
    return { id: `sample-${i}`, at: new Date(today - (i * 2 + 1) * DAY).toISOString(), key, color, size: i % 3 ? product.sizes[i % product.sizes.length] : "", email: `${firstName}.${lastName}@example.com`.toLowerCase(), note: notes[i] ?? "", done: i > 8 };
  });
}

/** Sample stock per size, fixed so the low-stock list has something to show. */
export function sampleStock(key: string, size: string) {
  const next = random([...`${key}${size}`].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) | 0);
  const roll = next();
  return roll < 0.12 ? 0 : roll < 0.3 ? 1 + Math.floor(next() * 4) : 8 + Math.floor(next() * 40);
}
