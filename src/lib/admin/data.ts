"use client";

import { createContext, use } from "react";
import useSWR, { mutate } from "swr";
import { API_URL, api, ApiError, fieldsOf, messageOf, type Payload } from "@/lib/api";
import type { Banner, Collection, Product, Story } from "@/lib/catalog";
import { createStore, useStore, type Order, type OrderStatus } from "@/lib/store";
import type { DeliveryOptions } from "@/lib/store-config";

/** Everything the admin reads and changes, through the backend. It checks each person's role again on every request. */

// ---- Signed-in staff ---------------------------------------------------------

export type Permission = "reports" | "orders" | "payments" | "customers" | "catalog" | "discounts" | "content" | "messages" | "settings" | "staff";
export const roles = ["owner", "manager", "editor", "support"] as const;
export type Role = (typeof roles)[number];
export type Staff = { name: string; email: string; role: Role; permissions: Permission[]; recoveryCodesLeft: number };
/** What an authenticator app needs: a link to scan, or a key to type. */
export type AppSetup = { link: string; secret: string };

const ME = "/admin/me";

/** Null when nobody is signed in. */
export function useSession() {
  const { data, error, isLoading } = useSWR(ME, async (path): Promise<Payload<Staff | null>> => {
    try { return await api.get<Staff>(path); } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) return { data: null };
      throw failure;
    }
  });
  return { staff: data?.data ?? null, loading: isLoading, error: data ? undefined : error };
}

/**
 * True while new recovery codes are on screen after signing in. The backend already
 * counts them as signed in, but the admin must not open over codes that are shown once.
 */
const savingCodes = createStore(null, false);
export const useSavingCodes = () => useStore(savingCodes);

/** Signing in has two steps: a password, then a code. Those with no app yet add one in between. */
export const signInSteps = {
  password: async (details: { email: string; password: string }) => (await api.post<{ next: "code" | "setup" }>("/admin/sign-in", details)).data.next,
  code: async (code: string) => { await mutate(ME, await api.post<Staff>("/admin/two-step/code", { code }), { revalidate: false }); },
  async enable(code: string) {
    const { recoveryCodes } = await enableApp(code);
    savingCodes.set(() => true);
    return recoveryCodes;
  },
  async finish() {
    await mutate(ME);
    savingCodes.set(() => false);
  },
};
/** Moving to another app needs a code from the current one. */
export const startApp = async (code?: string) => (await api.post<AppSetup>("/admin/two-step/setup", { code })).data;
export const enableApp = async (code: string) => (await api.post<{ staff: Staff; recoveryCodes: string[] }>("/admin/two-step/enable", { code })).data;
export async function newRecoveryCodes(code: string) {
  const { recoveryCodes } = (await api.post<{ recoveryCodes: string[] }>("/admin/two-step/recovery-codes", { code })).data;
  return recoveryCodes;
}

/** Forgets everything loaded for the last person, then shows the sign-in page. */
async function endSession() {
  await mutate((key) => typeof key === "string" && key.startsWith("/admin/") && key !== ME, undefined, { revalidate: false });
  await mutate(ME, { data: null }, { revalidate: false });
}
export async function signOutStaff() {
  await api.post("/admin/sign-out");
  await endSession();
}

export const StaffContext = createContext<Staff | null>(null);
export function useStaff() {
  const staff = use(StaffContext);
  if (!staff) throw new Error("useStaff needs the admin shell above it");
  return { ...staff, can: (permission: Permission) => staff.permissions.includes(permission) };
}

// ---- Feedback -------------------------------------------------------------------

const toastStore = createStore<{ text: string; error: boolean; id: number } | null>(null, null);
export const useToast = () => useStore(toastStore);
export const notify = (text: string, error = false) => toastStore.set((current) => ({ text, error, id: (current?.id ?? 0) + 1 }));
export const dismissToast = () => toastStore.set(() => null);

/** The session ran out or was ended elsewhere, so go back to signing in. */
export const checkSession = (error: unknown) => { if (error instanceof ApiError && error.status === 401) void endSession(); };

/**
 * Makes a change and says how it went. Resolves to the answer, or null if it was
 * refused. `onFields` gets the backend's messages for single fields of a form.
 */
export async function act<T>(change: () => Promise<T>, done?: string | ((answer: T) => string), onFields?: (fields: Record<string, string>) => void): Promise<T | null> {
  try {
    const answer = await change();
    if (done) notify(typeof done === "string" ? done : done(answer));
    return answer;
  } catch (error) {
    checkSession(error);
    onFields?.(fieldsOf(error));
    notify(messageOf(error), true);
    return null;
  }
}

// ---- Reading -------------------------------------------------------------------------

/** Loads one address, and keeps showing the last answer while a new page or search loads. */
export function useAdmin<T>(path: string | null, options?: { refreshInterval?: number; revalidateOnFocus?: boolean; revalidateOnReconnect?: boolean }) {
  const { data, error, isLoading, mutate: reload } = useSWR(path, (address) => api.get<T>(address) as Promise<Payload<T> & { lowStockLimit?: number }>, { keepPreviousData: true, onError: checkSession, ...options });
  return { data: data?.data, page: data?.page, counts: data?.counts, lowStockLimit: data?.lowStockLimit ?? 0, error, loading: isLoading, reload };
}
export type Loaded<T> = ReturnType<typeof useAdmin<T>>;

/** For forms: once open, what someone is typing is never replaced by a reload in the background. */
export const whileEditing = { revalidateOnFocus: false, revalidateOnReconnect: false };

/** Reloads every open list and page that starts with one of these addresses. */
export const refresh = (...prefixes: string[]) =>
  mutate((key) => typeof key === "string" && prefixes.some((prefix) => key.startsWith(prefix)));

/** Builds an address, leaving out anything empty. */
export function address(path: string, query: Record<string, string | number | undefined | null>) {
  const params = new URLSearchParams(Object.entries(query).flatMap(([key, value]) => (value === undefined || value === null || value === "" ? [] : [[key, String(value)]])));
  return params.size ? `${path}?${params}` : path;
}
/** For download links. The browser sends the staff session along with it. */
export const downloadUrl = (path: string) => `${API_URL}${path}`;

// ---- Shapes ---------------------------------------------------------------------------------

export const allStatuses: OrderStatus[] = ["Received", "Packed", "On its way", "Delivered", "Cancelled"];
export const paymentLabels = { pending: "Awaiting payment", paid: "Paid", refunding: "Refunding", refunded: "Refunded" } as const;
export type Payment = { id: string; provider: "flutterwave" | "manual"; reference: string; amount: number; status: string; createdAt: string };
export type AdminOrder = Order & { customerId: string; note: string; log: { at: string; text: string; by: string | null }[]; payments: Payment[] };

export type Customer = { id: string; name: string; email: string; phone: string; hasAccount: boolean; orders: number; spent: number; first: string; last: string; place: string | null };
export type CustomerDetail = Omit<Customer, "orders"> & { orders: Order[]; orderCount: number };

export const productStatuses = ["Live", "Draft", "Archived"] as const;
export type AdminProduct = Product & {
  status: (typeof productStatuses)[number];
  /** Null means stock isn't being counted. */
  stock: Record<string, number> | null;
  /** Warns when a size has fewer left than this. Null uses the limit in Settings. */
  lowStockLimit: number | null;
  createdAt: string;
  updatedAt: string;
};
export const totalStock = (product: AdminProduct) => product.stock && product.sizes.reduce((sum, size) => sum + (product.stock?.[size] ?? 0), 0);
/** Sizes with fewer left than the product's own limit, or the store's when it has none. */
export const lowSizes = (product: AdminProduct, storeLimit: number) =>
  product.stock ? product.sizes.filter((size) => (product.stock?.[size] ?? 0) < (product.lowStockLimit ?? storeLimit)) : [];

export type AdminCollection = Collection & { visible: boolean };
export type AdminStory = Story & { published: boolean };

/**
 * A code is typed in at checkout. A sale lowers prices by itself, with no code.
 * Dates are whole days (YYYY-MM-DD) in Nigeria, and the end date is included.
 */
export const discountStatuses = ["Active", "Scheduled", "Paused", "Ended"] as const;
export type Discount = {
  id: string;
  kind: "code" | "sale";
  /** The code itself, or the name staff give a sale. */
  name: string;
  type: "percent" | "amount" | "delivery";
  value: number;
  scope: "all" | "collections" | "products";
  /** Collection slugs or product keys, depending on the scope. */
  targets: string[];
  minimum: number;
  /** Total uses allowed. Zero means no limit. */
  limit: number;
  uses: number;
  oncePerCustomer: boolean;
  starts: string;
  ends: string;
  paused: boolean;
  status: (typeof discountStatuses)[number];
};

export const bannerStatuses = ["Active", "Hidden", "Scheduled", "Paused", "Ended"] as const;
/** Hidden means its dates are right, but the discount it shows off can't be used. `reason` says why. */
export type AdminBanner = Banner & {
  discountId: string | null;
  discount: string | null;
  starts: string;
  ends: string;
  paused: boolean;
  status: (typeof bannerStatuses)[number];
  reason: string | null;
};

/** The price in a sale, or null when the sale would skip this product because it takes off too much. */
export function discountedPrice(price: number, { type, value }: Pick<Discount, "type" | "value">) {
  if (type === "percent") return Math.max(1, Math.round((price * (100 - value)) / 100));
  return type === "amount" && value < price ? price - value : null;
}

export type Settings = { supportEmail: string | null; orderEmails: string[]; returnsWindowDays: number; maxQuantityPerLine: number; lowStockLimit: number; bankDetails: string | null; delivery: DeliveryOptions };

/** Today's date in Nigeria, where the store's days begin and end. "Africa/Lagos" is the official name for its time. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

// ---- Photos --------------------------------------------------------------------------------------

export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024;
/** Vercel refuses requests over 4.5 MB, so larger photos are made smaller before they are sent. */
const MAX_SENT = 4 * 1024 * 1024;
/** The backend keeps photos at 1800 pixels, so nothing visible is lost. */
const SENT_PIXELS = 2000;

async function shrink(file: File): Promise<Blob | null> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, SENT_PIXELS / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  const save = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.9));
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const webp = await save("image/webp");
  if (webp?.type === "image/webp") return webp;
  // Safari can't save WebP. JPEG has no transparency, so clear areas become white instead of black.
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  return save("image/jpeg");
}

/** Uploads one photo and returns its address, or a message to show. */
export async function addPhoto(file: File): Promise<{ ref: string } | { error: string }> {
  if (!photoTypes.includes(file.type)) return { error: `${file.name} isn’t a JPEG, PNG or WebP photo.` };
  if (file.size > MAX_BYTES) return { error: `${file.name} is larger than 20 MB.` };
  const sent = file.size > MAX_SENT ? await shrink(file).catch(() => null) : file;
  if (!sent || sent.size > MAX_SENT) return { error: `${file.name} couldn’t be made small enough to upload. Save it at a smaller size and try again.` };
  const form = new FormData();
  form.append("file", sent, file.name);
  try {
    return { ref: (await api.post<{ url: string }>("/admin/media", form)).data.url };
  } catch (error) {
    checkSession(error);
    return { error: `${file.name} wasn’t uploaded. ${messageOf(error)}` };
  }
}
