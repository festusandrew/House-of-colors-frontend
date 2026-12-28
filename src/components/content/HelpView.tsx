"use client";

import Link from "next/link";
import { useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Field, TextareaField } from "@/components/ui/Field";
import { PackageIcon, ReturnIcon, RulerIcon, SearchIcon, TruckIcon } from "@/components/ui/icons";
import { useShop } from "@/components/layout/ShopProvider";
import { api, fieldsOf, messageOf } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import { deliveryQuote, HOME_STATE, type StoreSettings } from "@/lib/store-config";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import styles from "./content.module.css";

function faqs({ delivery, returnsWindowDays }: StoreSettings) {
  const abuja = deliveryQuote(delivery, "standard", HOME_STATE);
  const nationwide = deliveryQuote(delivery, "standard", "");
  return [
  { topic: "Orders", items: [
    ["How do I track my order?", "Go to Track an order and enter your order number and the email you used at checkout."],
    ["Can I change or cancel an order?", "Send us a message with your order number as soon as you can. We can change an order until it has been packed."],
  ] },
  { topic: "Delivery", items: [
    ["How much is delivery?", `Standard delivery is ${formatMoney(abuja.fee)} within Abuja and ${formatMoney(nationwide.fee)} to every other state. Express options are shown at checkout.`],
    ["How long will it take?", `Standard delivery takes ${abuja.time} in Abuja and ${nationwide.time} everywhere else.`],
    ["Where do you deliver?", "Everywhere in Nigeria. We send orders from Abuja to all 36 states and the FCT."],
  ] },
  { topic: "Returns", items: [["What can I send back?", `Unworn pieces with their tags, within ${returnsWindowDays} days of delivery.`]] },
  { topic: "Sizing", items: [
    ["How do I find my size?", "Measure your chest, waist and hips, then compare them with the size guide. Each product page also lists the fit."],
    ["What do the fits mean?", "Boxy is straight and roomy. Relaxed has ease through the body. Tailored follows your shape with structure. Fitted sits close."],
  ] },
  ];
}

const quick = [
  { href: "/track-order", label: "Track an order", icon: <PackageIcon size={28} /> },
  { href: "/shipping", label: "Delivery options", icon: <TruckIcon size={28} /> },
  { href: "/shipping#returns", label: "Start a return", icon: <ReturnIcon size={28} /> },
  { href: "/size-guide", label: "Find your size", icon: <RulerIcon size={28} /> },
];

export function HelpView() {
  const { settings } = useShop();
  const [query, setQuery] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const needle = query.trim().toLowerCase();
  const matches = faqs(settings)
    .map((group) => ({ ...group, items: group.items.filter((item) => `${group.topic} ${item.join(" ")}`.toLowerCase().includes(needle)) }))
    .filter((group) => group.items.length);

  return (
    <div className="container page">
      <div className={styles.helpHead}>
        <h1 className="display page-title">How can we help?</h1>
        <div><SearchIcon /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search help" aria-label="Search help" /></div>
      </div>
      <ul className={styles.quick}>{quick.map((q) => <li key={q.href}><Link href={q.href}>{q.icon}{q.label}</Link></li>)}</ul>
      <div className={styles.helpGrid}>
        <section aria-label="Common questions">
          {matches.length ? matches.map((group) => (
            <div key={group.topic}><h2>{group.topic}</h2>{group.items.map(([question, answer]) => <Accordion key={question} title={question} open={needle.length > 0}><p>{answer}</p></Accordion>)}</div>
          )) : <p className="muted">No answers match “{query.trim()}”. Send us a message instead.</p>}
        </section>
        <section id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Send a message</h2>
          {settings.supportEmail && <p>Or email <a className="text-link" href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>.</p>}
          <form className="stack" noValidate onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const { values, errors: found, ok } = readForm(form, { name: "Enter your name.", email: "Enter your email so we can reply.", message: "Tell us what you need help with." });
            setErrors(found);
            setReply("");
            if (!ok) return focusFirstError(form, found);
            setBusy(true);
            try {
              await api.post("/contact", values);
              setReply("Thanks. Your message is with the store team.");
              form.reset();
            } catch (error) {
              setErrors(fieldsOf(error));
              setReply(messageOf(error));
            }
            setBusy(false);
          }}>
            <Field label="Name" name="name" autoComplete="name" error={errors.name} />
            <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
            <Field label="Order number" name="orderId" required={false} autoComplete="off" />
            <TextareaField label="Message" name="message" error={errors.message} />
            <button className="button" disabled={busy}>Send message</button>
            <p role="status" className={styles.reply}>{reply}</p>
          </form>
        </section>
      </div>
    </div>
  );
}
