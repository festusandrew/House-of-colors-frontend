/**
 * Business settings shown to shoppers.
 *
 * PLACEHOLDERS: the fees, delivery times, returns window and size chart below
 * are starting values. Replace them with real ones before launch.
 */
export const storeConfig = {
  /** Shown on the help page once set, for example "help@yourdomain.com". */
  supportEmail: null as string | null,
  returnsWindowDays: 14,
  maxQuantityPerLine: 10,
  delivery: {
    standard: { label: "Standard", lagos: { fee: 3500, time: "2–3 working days" }, nationwide: { fee: 6000, time: "4–6 working days" } },
    express: { label: "Express", lagos: { fee: 6500, time: "Next working day" }, nationwide: { fee: 11000, time: "2–3 working days" } },
  },
};

export type DeliveryMethod = keyof typeof storeConfig.delivery;

export function deliveryQuote(method: DeliveryMethod, state: string) {
  const option = storeConfig.delivery[method];
  return { label: option.label, ...(state === "Lagos" ? option.lagos : option.nationwide) };
}

/** Body measurements in centimetres. */
export const sizeChart = [
  { size: "XS", uk: "6", chest: "80–84", waist: "62–66", hips: "88–92" },
  { size: "S", uk: "8–10", chest: "85–90", waist: "67–72", hips: "93–98" },
  { size: "M", uk: "12", chest: "91–96", waist: "73–78", hips: "99–104" },
  { size: "L", uk: "14–16", chest: "97–104", waist: "79–86", hips: "105–112" },
  { size: "XL", uk: "18", chest: "105–112", waist: "87–94", hips: "113–120" },
];

export const nigerianStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];
