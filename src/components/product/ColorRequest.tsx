"use client";

import { useState } from "react";
import { useShop } from "@/components/layout/ShopProvider";
import { Drawer } from "@/components/ui/Drawer";
import { Field, SelectField, TextareaField } from "@/components/ui/Field";
import { api, fieldsOf, messageOf } from "@/lib/api";
import type { Product } from "@/lib/catalog";
import { useAccount } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import styles from "./product.module.css";

/** Lets a shopper ask for this product in a colour it does not come in. */
export function ColorRequest({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="text-link" onClick={() => setOpen(true)}>Request another colour</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Request another colour" side="center">
        <RequestForm product={product} onClose={() => setOpen(false)} />
      </Drawer>
    </>
  );
}

function RequestForm({ product, onClose }: { product: Product; onClose: () => void }) {
  const { account } = useAccount();
  const { colors: allColors } = useShop();
  const [choice, setChoice] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const colors = allColors.filter((c) => c.name !== product.color);

  if (sent) {
    return (
      <div className="stack" role="status">
        <p>You asked for {product.name} in <strong>{sent}</strong>.</p>
        <p>The store team has your request. They’ll email you if they can make it. You haven’t ordered or paid for anything.</p>
        <button type="button" className="button" data-autofocus onClick={onClose}>Done</button>
      </div>
    );
  }

  return (
    <form className="stack" noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found } = readForm(form, { choice: "Choose a colour.", email: "Enter your email so we can reply." });
      const color = values.choice === "other" ? values.otherColor : values.choice;
      if (values.choice === "other") {
        if (!color) found.otherColor = "Tell us which colour you’d like.";
        else if (color.toLowerCase() === product.color.toLowerCase()) found.otherColor = `It already comes in ${product.color}.`;
      }
      setErrors(found);
      setProblem("");
      // The colour field is only on the page after "Another colour" is chosen, so it can take focus here.
      if (Object.keys(found).length) return focusFirstError(form, found);
      setBusy(true);
      try {
        await api.post(`/products/${product.key}/color-requests`, { color, size: values.size, email: values.email, note: values.note });
        setSent(color);
      } catch (error) {
        const { color: wrongColor, ...fields } = fieldsOf(error);
        setErrors(wrongColor ? { ...fields, [values.choice === "other" ? "otherColor" : "choice"]: wrongColor } : fields);
        setProblem(messageOf(error));
      }
      setBusy(false);
    }}>
      <p>{product.name} comes in {product.color}. Tell us the colour you’d like and we’ll email you if we can make it.</p>
      <fieldset className={styles.requestColors} data-invalid={errors.choice ? "" : undefined} aria-describedby={errors.choice ? "e-choice" : undefined}>
        <legend>Colour</legend>
        <div>
          {[...colors, { name: "other", hex: undefined }].map(({ name, hex }) => (
            <label key={name}>
              <input type="radio" name="choice" value={name} checked={choice === name} onChange={() => { setChoice(name); setErrors({}); }} />
              <span><i style={{ background: hex }} />{name === "other" ? "Another colour" : name}</span>
            </label>
          ))}
        </div>
        {errors.choice && <p id="e-choice">{errors.choice}</p>}
      </fieldset>
      {choice === "other" && <Field label="Which colour?" name="otherColor" maxLength={60} placeholder="Such as wine red" autoComplete="off" error={errors.otherColor} />}
      <SelectField label="Your size (optional)" name="size" defaultValue="">
        <option value="">Not sure yet</option>
        {product.sizes.map((size) => <option key={size}>{size}</option>)}
      </SelectField>
      <Field label="Email" name="email" type="email" autoComplete="email" maxLength={254} defaultValue={account?.email} error={errors.email} />
      <TextareaField label="Anything else we should know?" name="note" rows={3} maxLength={1000} required={false} />
      <button className="button" disabled={busy}>Send request</button>
      <p role="status">{problem}</p>
    </form>
  );
}
