"use client";

import { useSyncExternalStore } from "react";
import useSWR, { mutate } from "swr";
import { api, type Payload } from "./api";
import type { Product } from "./catalog";
import type { DeliveryMethod } from "./store-config";

/**
 * Shopper state. The bag, a guest's favourites and the last order's number stay
 * in this browser. Everything else, prices included, comes from the backend.
 */
export function createStore<T>(key: string | null, initial: T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());

  const read = () => {
    if (!loaded) {
      loaded = true;
      try {
        const saved = key && window.localStorage.getItem(key);
        if (saved) value = JSON.parse(saved) as T;
      } catch {
        value = initial;
      }
    }
    return value;
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;
    loaded = false;
    value = initial;
    emit();
  };

  return {
    read,
    set(update: (current: T) => T) {
      value = update(read());
      try {
        if (key) window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage can be full or blocked; the value still works for this visit.
      }
      emit();
    },
    subscribe(listener: () => void) {
      if (key && listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (key && listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    initial: () => initial,
  };
}

export function useStore<T>(store: ReturnType<typeof createStore<T>>) {
  return useSyncExternalStore(store.subscribe, store.read, store.initial);
}

const noSubscription = () => () => {};
/** False on the server and during hydration, then true. */
export const useHydrated = () => useSyncExternalStore(noSubscription, () => true, () => false);

const get = <T,>(path: string) => api.get<T>(path);
/** Details that only this shopper changes, so there is no need to ask again each time the window is focused. */
const quiet = { revalidateOnFocus: false };

// ---- Products in the browser --------------------------------------------------

/** The current details of some products. A key that is missing from the answer is no longer sold. */
export function useProducts(keys: string[]) {
  const wanted = [...new Set(keys)].sort().slice(0, 100);
  const { data, error } = useSWR(wanted.length ? `/products?limit=100&keys=${wanted.join(",")}` : null, get<Product[]>, { keepPreviousData: true });
  return { products: wanted.length ? data?.data : [], error };
}

// ---- Bag -------------------------------------------------------------------

export type BagLine = { key: string; size: string; quantity: number };

const bagStore = createStore<BagLine[]>("hoc.bag", []);
const addedStore = createStore<{ product: Product; size: string } | null>(null, null);
const clamp = (quantity: number, max: number) => Math.min(max, Math.max(1, quantity));

export const useBag = () => useStore(bagStore);
export const useBagCount = () => useBag().reduce((sum, line) => sum + line.quantity, 0);

export function addToBag(product: Product, size: string, max: number) {
  bagStore.set((lines) => {
    const match = lines.find((line) => line.key === product.key && line.size === size);
    if (!match) return [...lines, { key: product.key, size, quantity: 1 }];
    return lines.map((line) => (line === match ? { ...line, quantity: clamp(line.quantity + 1, max) } : line));
  });
  addedStore.set(() => ({ product, size }));
}

export function setQuantity(key: string, size: string, quantity: number, max: number) {
  bagStore.set((lines) => lines.map((line) => (line.key === key && line.size === size ? { ...line, quantity: clamp(quantity, max) } : line)));
}

export function changeSize(key: string, from: string, to: string, max: number) {
  if (from === to) return;
  bagStore.set((lines) => {
    const moving = lines.find((line) => line.key === key && line.size === from);
    if (!moving) return lines;
    const target = lines.find((line) => line.key === key && line.size === to);
    if (!target) return lines.map((line) => (line === moving ? { ...line, size: to } : line));
    return lines.filter((line) => line !== moving).map((line) => (line === target ? { ...line, quantity: clamp(line.quantity + moving.quantity, max) } : line));
  });
}

export const removeFromBag = (key: string, size: string) => bagStore.set((lines) => lines.filter((line) => line.key !== key || line.size !== size));
export const emptyBag = () => bagStore.set(() => []);

export const useJustAdded = () => useStore(addedStore);
export const dismissJustAdded = () => addedStore.set(() => null);

// ---- Prices at checkout --------------------------------------------------------

export type Quote = {
  lines: { key: string; size: string; quantity: number; problem: string | null; name: string | null; price: number | null; fullPrice: number | null }[];
  subtotal: number;
  discount: number;
  delivery: { method: DeliveryMethod; label: string; fee: number; time: string };
  total: number;
  code: { name: string; problem: string | null } | null;
  ready: boolean;
};

/** Asks the backend what the bag costs, and whether everything in it can be bought. */
export function useQuote(input: { lines: BagLine[]; state: string; delivery: DeliveryMethod; code?: string; email?: string }) {
  const { data, error, isValidating, mutate: refresh } = useSWR(input.lines.length ? ["quote", JSON.stringify(input)] : null, ([, body]) => api.post<Quote>("/checkout/quote", JSON.parse(body)), { keepPreviousData: true });
  return { quote: data?.data, error, checking: isValidating, refresh };
}

// ---- Account --------------------------------------------------------------------

export type Account = { email: string; firstName: string; lastName: string; phone: string; emailVerified: boolean };

export function useAccount() {
  const { data, error, isLoading } = useSWR("/account", get<Account | null>, quiet);
  return { account: data?.data ?? null, loading: isLoading, error };
}

const showAccount = (answer: Payload<Account | null>) => mutate("/account", answer, { revalidate: false });
export const refreshAccount = () => mutate("/account");

async function startSession(path: string, details: Record<string, string>) {
  const answer = await api.post<Account>(path, details);
  // Anything saved as a guest moves to the account. A piece that is no longer sold is skipped.
  await Promise.allSettled(guestFavourites.read().toReversed().map((key) => api.put(`/account/favourites/${key}`)));
  guestFavourites.set(() => []);
  await showAccount(answer);
}
export const signIn = (details: { email: string; password: string }) => startSession("/account/sign-in", details);
export const createAccount = (details: { firstName: string; lastName: string; email: string; password: string }) => startSession("/account", details);

export async function signOut() {
  await api.post("/account/sign-out");
  await showAccount({ data: null });
  // Forget this person's orders and favourites, in case someone else uses the browser next.
  await mutate((key) => typeof key === "string" && key.startsWith("/account/"), undefined, { revalidate: false });
  lastOrderStore.set(() => null);
}

export const saveAccount = async (details: { firstName: string; lastName: string; phone: string }) => showAccount(await api.patch<Account>("/account", details));

// ---- Favourites -------------------------------------------------------------------

const guestFavourites = createStore<string[]>("hoc.favourites", []);
const SAVED = "/account/favourites";

/** Kept in the account when signed in, and in this browser when not. */
export function useFavourites() {
  const { account } = useAccount();
  const guest = useStore(guestFavourites);
  const { data } = useSWR(account ? SAVED : null, get<Product[]>, quiet);
  const keys = account ? (data?.data.map((p) => p.key) ?? []) : guest;

  const set = (product: Product, on: boolean) => {
    if (keys.includes(product.key) === on) return;
    if (!account) return guestFavourites.set((all) => (on ? [product.key, ...all] : all.filter((key) => key !== product.key)));
    const change = (now?: Payload<Product[]>) => ({ data: on ? [product, ...(now?.data ?? [])] : (now?.data ?? []).filter((p) => p.key !== product.key) });
    // Shown at once, and put back if the backend refuses.
    void mutate<Payload<Product[]>>(SAVED, async (now) => {
      await (on ? api.put(`${SAVED}/${product.key}`) : api.delete(`${SAVED}/${product.key}`));
      return change(now);
    }, { optimisticData: change, rollbackOnError: true, revalidate: false }).catch(() => undefined);
  };
  return { keys, loading: Boolean(account) && !data, set };
}

// ---- Orders ----------------------------------------------------------------------

export const orderStatuses = ["Received", "Packed", "On its way", "Delivered"] as const;
export type OrderStatus = (typeof orderStatuses)[number] | "Cancelled";
export type Order = {
  id: string;
  placedAt: string;
  status: OrderStatus;
  lines: (BagLine & { name: string; price: number; fullPrice: number; color: string; colorHex: string; image: string })[];
  customer: { firstName: string; lastName: string; email: string; phone: string };
  address: { line1: string; line2: string; city: string; state: string };
  delivery: { method: DeliveryMethod; label: string; time: string; fee: number };
  payment: "card" | "transfer";
  paymentStatus: "pending" | "paid" | "refunding" | "refunded";
  paidAt: string | null;
  paymentDueAt: string | null;
  subtotal: number;
  discount: { code: string; amount: number } | null;
  total: number;
};

/** How to pay for an order: a secure page to go to, or an account to transfer to. */
export type PaymentStep = { kind: "online"; url: string } | { kind: "bank-transfer"; details: string | null; amount: number; reference: string };
export type PlacedOrder = { order: Order; payment: PaymentStep | null; paymentProblem: string | null };

export const isUnpaid = (order: Order) => order.paymentStatus === "pending" && order.status !== "Cancelled";

/** Enough to look the latest order up again. The order itself is not kept in the browser. */
const lastOrderStore = createStore<{ number: string; email: string } | null>("hoc.last-order", null);
export const useLastOrder = () => useStore(lastOrderStore);
export const rememberOrder = (order: Order) => lastOrderStore.set(() => ({ number: order.id, email: order.customer.email }));

export function useOrder(lookup: { number: string; email: string } | null) {
  const { data, error, mutate: refresh } = useSWR(lookup ? ["order", lookup.number, lookup.email] : null, ([, number, email]) => api.post<{ order: Order }>("/orders/track", { number, email }), quiet);
  return { order: data?.data.order, error, refresh };
}
