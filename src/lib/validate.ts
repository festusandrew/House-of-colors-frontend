export type Errors = Record<string, string>;

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Reads a form, trims it, and reports what is missing in plain words. */
export function readForm(form: HTMLFormElement, required: Record<string, string>) {
  const values = Object.fromEntries(
    [...new FormData(form)].map(([key, value]) => [key, ["password", "current"].includes(key) ? String(value) : String(value).trim()]),
  ) as Record<string, string>;
  const errors: Errors = {};
  for (const [name, message] of Object.entries(required)) if (!values[name]) errors[name] = message;
  if (values.email && !isEmail(values.email)) errors.email = "Enter an email like name@example.com.";
  if (values.phone && values.phone.replace(/\D/g, "").length < 10) errors.phone = "Enter a phone number with at least 10 digits.";
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

/** Moves focus to the first field with an error, in page order. */
export function focusFirstError(form: HTMLFormElement, errors: Errors) {
  const first = [...form.elements].find((el) => (el as HTMLInputElement).name in errors) as HTMLElement | undefined;
  first?.focus();
}
