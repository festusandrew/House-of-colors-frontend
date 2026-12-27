"use client";

import { useSyncExternalStore } from "react";
import { getProduct, type Product } from "./catalog";
import { storeConfig, type DeliveryMethod } from "./store-config";

/**
 * Shopper state kept in this browser (localStorage) until a backend is
 * connected. Components only use the hooks and actions exported here, so the
 * storage can be swapped for API calls without touching the pages.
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

// ---- Bag -------------------------------------------------------------------

export type BagLine = { key: string; size: string; quantity: number };
export type BagItem = BagLine & { product: Product };

const bagStore = createStore<BagLine[]>("hoc.bag", []);
const addedStore = createStore<{ key: string; size: string } | null>(null, null);
const clampQuantity = (n: number) => Math.min(storeConfig.maxQuantityPerLine, Math.max(1, n));

export function useBag() {
  const lines = useStore(bagStore);
  const items: BagItem[] = lines.flatMap((line) => {
    const product = getProduct(line.key);
    return product ? [{ ...line, product }] : [];
  });
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
  };
}

export function addToBag(key: string, size: string, quantity = 1) {
  bagStore.set((lines) => {
    const match = lines.find((line) => line.key === key && line.size === size);
    if (!match) return [...lines, { key, size, quantity: clampQuantity(quantity) }];
    return lines.map((line) => (line === match ? { ...line, quantity: clampQuantity(line.quantity + quantity) } : line));
  });
  addedStore.set(() => ({ key, size }));
}

export function setQuantity(key: string, size: string, quantity: number) {
  bagStore.set((lines) =>
    lines.map((line) => (line.key === key && line.size === size ? { ...line, quantity: clampQuantity(quantity) } : line)),
  );
}

export function changeSize(key: string, from: string, to: string) {
  if (from === to) return;
  bagStore.set((lines) => {
    const moving = lines.find((line) => line.key === key && line.size === from);
    if (!moving) return lines;
    const target = lines.find((line) => line.key === key && line.size === to);
    if (!target) return lines.map((line) => (line === moving ? { ...line, size: to } : line));
    return lines
      .filter((line) => line !== moving)
      .map((line) => (line === target ? { ...line, quantity: clampQuantity(line.quantity + moving.quantity) } : line));
  });
}

export function removeFromBag(key: string, size: string) {
  bagStore.set((lines) => lines.filter((line) => line.key !== key || line.size !== size));
}

export const useJustAdded = () => useStore(addedStore);
export const dismissJustAdded = () => addedStore.set(() => null);

// ---- Favourites ------------------------------------------------------------

const favouritesStore = createStore<string[]>("hoc.favourites", []);
export const useFavourites = () => useStore(favouritesStore);
export function toggleFavourite(key: string) {
  favouritesStore.set((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [key, ...keys]));
}
export function addFavourite(key: string) {
  favouritesStore.set((keys) => (keys.includes(key) ? keys : [key, ...keys]));
}

// ---- Account (preview only: there is no real sign-in without a backend) ----

export type Profile = { firstName: string; lastName: string; email: string };
const profileStore = createStore<Profile | null>("hoc.profile", null);
export const useProfile = () => useStore(profileStore);
export const saveProfile = (profile: Profile) => profileStore.set(() => profile);
export const signOut = () => profileStore.set(() => null);

// ---- Orders ----------------------------------------------------------------

export const orderStatuses = ["Received", "Packed", "On its way", "Delivered"] as const;
export type OrderStatus = (typeof orderStatuses)[number] | "Cancelled";
export type Order = {
  id: string;
  placedAt: string;
  status: OrderStatus;
  lines: (BagLine & { name: string; price: number })[];
  customer: { firstName: string; lastName: string; email: string; phone: string };
  address: { line1: string; line2: string; city: string; state: string };
  delivery: { method: DeliveryMethod; label: string; time: string; fee: number };
  payment: "card" | "transfer";
  subtotal: number;
  total: number;
};

const ordersStore = createStore<Order[]>("hoc.orders", []);
export const useOrders = () => useStore(ordersStore);

export function placeOrder(details: Pick<Order, "customer" | "address" | "delivery" | "payment">) {
  const lines = bagStore.read().flatMap((line) => {
    const product = getProduct(line.key);
    return product ? [{ ...line, name: product.name, price: product.price }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const order: Order = {
    ...details,
    id: `HOC-${Date.now().toString(36).toUpperCase()}`,
    placedAt: new Date().toISOString(),
    status: "Received",
    lines,
    subtotal,
    total: subtotal + details.delivery.fee,
  };
  ordersStore.set((orders) => [order, ...orders]);
  bagStore.set(() => []);
  return order;
}

export function setOrderStatus(id: string, status: OrderStatus) {
  ordersStore.set((orders) => orders.map((order) => (order.id === id ? { ...order, status } : order)));
}

// ---- Colour requests ---------------------------------------------------------

/** A shopper asking for a product in a colour it does not come in. */
export type ColorRequest = { id: string; at: string; key: string; color: string; size: string; email: string; note: string; done: boolean };
const colorRequestStore = createStore<ColorRequest[]>("hoc.color-requests", []);
export const useColorRequests = () => useStore(colorRequestStore);

/** Asking again for the same product and colour updates the first request. */
export function saveColorRequest(details: Pick<ColorRequest, "key" | "color" | "size" | "email" | "note">) {
  const same = (r: ColorRequest) => r.key === details.key && r.email.toLowerCase() === details.email.toLowerCase() && r.color.toLowerCase() === details.color.toLowerCase();
  colorRequestStore.set((all) => [{ ...details, id: crypto.randomUUID(), at: new Date().toISOString(), done: false }, ...all.filter((r) => !same(r))]);
}
export const setColorRequestDone = (id: string, done: boolean) => colorRequestStore.set((all) => all.map((r) => (r.id === id ? { ...r, done } : r)));

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
