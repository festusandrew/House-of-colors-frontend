export type DeliveryMethod = "standard" | "express";
type Place = { fee: number; time: string };
export type DeliveryOptions = Record<DeliveryMethod, { label: string; abuja: Place; nationwide: Place }>;

/** What shoppers need to know about how the store runs. Staff change it in the admin. */
export type StoreSettings = {
  supportEmail: string | null;
  returnsWindowDays: number;
  maxQuantityPerLine: number;
  delivery: DeliveryOptions;
  states: string[];
  payments: ("card" | "transfer")[];
};

export const deliveryMethods: DeliveryMethod[] = ["standard", "express"];

/** Where orders are sent from, as it is written in the list of states. It has its own delivery rate. */
export const HOME_STATE = "FCT Abuja";

export function deliveryQuote(delivery: DeliveryOptions, method: DeliveryMethod, state: string) {
  const option = delivery[method];
  return { label: option.label, ...(state === HOME_STATE ? option.abuja : option.nationwide) };
}

/**
 * Body measurements in centimetres.
 *
 * PLACEHOLDERS: replace these with your real size chart before launch.
 */
export const sizeChart = [
  { size: "XS", uk: "6", chest: "80–84", waist: "62–66", hips: "88–92" },
  { size: "S", uk: "8–10", chest: "85–90", waist: "67–72", hips: "93–98" },
  { size: "M", uk: "12", chest: "91–96", waist: "73–78", hips: "99–104" },
  { size: "L", uk: "14–16", chest: "97–104", waist: "79–86", hips: "105–112" },
  { size: "XL", uk: "18", chest: "105–112", waist: "87–94", hips: "113–120" },
];
