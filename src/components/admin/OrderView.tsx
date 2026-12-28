"use client";

import Link from "next/link";
import { useState } from "react";
import { Totals } from "@/components/commerce/OrderSummary";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextareaField } from "@/components/ui/Field";
import { CheckIcon, PackageIcon, PrintIcon } from "@/components/ui/icons";
import { act, paymentLabels, refresh, useAdmin, useStaff, type AdminOrder, type Payment } from "@/lib/admin/data";
import { api, type Payload } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import { isUnpaid, orderStatuses, type OrderStatus } from "@/lib/store";
import { orderPages } from "./OrdersView";
import { Await, Card, Confirm, PageHead, Status, Thumb } from "./ui";
import styles from "./admin.module.css";

export const dateTime = (iso: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

export function OrderView({ id }: { id: string }) {
  const found = useAdmin<{ order: AdminOrder }>(`/admin/orders/${encodeURIComponent(id)}`);
  return (
    <Await from={found} missing={<EmptyState icon={<PackageIcon size={36} />} title="Order not found" action={<Link className="button" href="/admin/orders">All orders</Link>}>Check the order number and try again.</EmptyState>}>
      {({ order }) => <Details order={order} />}
    </Await>
  );
}

type Question = { kind: "cancel" } | { kind: "paid" } | { kind: "refund" | "refunded"; payment: Payment };

function Details({ order }: { order: AdminOrder }) {
  const { can } = useStaff();
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState<Question | null>(null);
  const path = `/admin/orders/${order.id}`;
  const change = async (send: () => Promise<Payload<unknown>>, done: string) => {
    setBusy(true);
    if (await act(send, done)) await refresh(...orderPages);
    setBusy(false);
  };
  const move = (status: OrderStatus) => change(() => api.patch(path, { status }), `Order marked ${status.toLowerCase()}`);

  const unpaid = isUnpaid(order);
  const paid = order.paymentStatus === "paid";
  const step = orderStatuses.findIndex((s) => s === order.status);
  const next: OrderStatus | undefined = paid && step >= 0 ? orderStatuses[step + 1] : undefined;
  // An unpaid order can't move on, so only offer what would work.
  const choices = orderStatuses.filter((s) => s !== order.status && (paid || (s === "Received" && order.paymentStatus === "pending")));
  const { customer: buyer, address, delivery } = order;
  const name = `${buyer.firstName} ${buyer.lastName}`;
  const refundable = order.payments.filter((p) => p.status === "paid");

  return (
    <>
      <PageHead title={<>{order.id}<Status>{order.status}</Status>{(unpaid || order.paymentStatus.startsWith("refund")) && <Status>{paymentLabels[order.paymentStatus]}</Status>}</>} back={{ href: "/admin/orders", label: "Orders" }}>
        <button type="button" className="button outline small" onClick={() => window.print()}><PrintIcon size={18} />Print packing slip</button>
        {next && <button type="button" className="button small" disabled={busy} onClick={() => move(next)}><CheckIcon size={18} />Mark {next.toLowerCase()}</button>}
        {unpaid && can("payments") && <button type="button" className="button small" disabled={busy} onClick={() => setAsking({ kind: "paid" })}><CheckIcon size={18} />Mark as paid</button>}
      </PageHead>
      <div className={styles.split}>
        <div className={styles.stackCards}>
          <Card title="Items">
            <ul className={styles.list} style={{ marginBottom: 20 }}>
              {order.lines.map((line) => (
                <li key={line.key + line.size}><Thumb image={line.image} size={64} /><div>{can("catalog") ? <Link href={`/admin/products/${line.key}`}>{line.name}</Link> : line.name}<p>{line.color}, size {line.size}</p><p>{line.quantity} × {formatMoney(line.price)}</p></div><strong>{formatMoney(line.price * line.quantity)}</strong></li>
              ))}
            </ul>
            <Totals subtotal={order.subtotal} discount={order.discount} delivery={delivery.fee} total={order.total} />
          </Card>
          <div className={styles.noPrint}><Card title="History">
            <ol className={styles.log}>
              {order.log.map((entry, i) => <li key={order.log.length - i}>{entry.text}<time dateTime={entry.at}>{dateTime(entry.at)}{entry.by && `, ${entry.by}`}</time></li>)}
            </ol>
          </Card></div>
        </div>
        <div className={styles.stackCards}>
          <Card title="Deliver to">
            <dl className={styles.facts}>
              <div><dt>Customer</dt><dd>{can("customers") ? <Link className="text-link" href={`/admin/customers/${order.customerId}`}>{name}</Link> : name}</dd></div>
              <div><dt>Address</dt><dd>{address.line1}<br />{address.line2 && <>{address.line2}<br /></>}{address.city}, {address.state}</dd></div>
              <div><dt>Phone</dt><dd>{buyer.phone}</dd></div>
              <div><dt>Email</dt><dd>{buyer.email}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery.label}, {delivery.time.toLowerCase()}</dd></div>
            </dl>
          </Card>
          <div className={styles.noPrint}><Card title="Payment">
            {order.payments.length ? (
              <ul className={styles.list}>
                {order.payments.map((p) => (
                  <li key={p.id}>
                    <div><strong>{formatMoney(p.amount)}</strong><p>{p.provider === "flutterwave" ? "Flutterwave" : "Recorded by hand"}, {dateTime(p.createdAt)}</p><p>{p.reference}</p></div>
                    <Status>{{ started: "Started", failed: "Failed", ...paymentLabels }[p.status] ?? p.status}</Status>
                    {p.status === "paid" && can("payments") && <button type="button" className="text-link" disabled={busy} onClick={() => setAsking({ kind: "refund", payment: p })}>Refund</button>}
                    {p.status === "refunding" && can("payments") && <button type="button" className="text-link" disabled={busy} onClick={() => setAsking({ kind: "refunded", payment: p })}>Mark as finished</button>}
                  </li>
                ))}
              </ul>
            ) : <p className={styles.muted}>{order.payment === "card" ? "Card" : "Bank transfer"}. {unpaid ? "Nothing received yet." : "No payment was made."}</p>}
          </Card></div>
          <div className={styles.noPrint}><Card title="Staff note">
            <form className={styles.form} onSubmit={(event) => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get("note")).trim(); void change(() => api.patch(path, { note }), "Note saved"); }}>
              <TextareaField label="Only staff see this" name="note" rows={3} required={false} maxLength={2000} defaultValue={order.note} />
              <button className="button outline small" disabled={busy}>Save note</button>
            </form>
          </Card></div>
          <div className={styles.noPrint}><Card title="Change status">
            <div className={styles.steps}>
              {choices.map((s) => <button key={s} type="button" className="button outline small" disabled={busy} onClick={() => move(s)}>{s === "Received" && order.status === "Cancelled" ? "Reopen order" : s}</button>)}
              {order.status !== "Cancelled" && <button type="button" className={`button small ${styles.danger}`} disabled={busy} onClick={() => setAsking({ kind: "cancel" })}>Cancel order</button>}
            </div>
            {unpaid && <p className={`${styles.muted} ${styles.small}`} style={{ marginTop: 12 }}>It can be packed once it has been paid for.</p>}
            {!choices.length && order.status === "Cancelled" && <p className={styles.muted}>This order was refunded, so it can’t be reopened.</p>}
          </Card></div>
        </div>
      </div>
      <Confirm open={asking?.kind === "cancel"} title="Cancel this order?" action="Cancel order" onConfirm={() => move("Cancelled")} onClose={() => setAsking(null)}>
        {buyer.firstName} will get an email, and the pieces go back into stock.{refundable.length > 0 && " This doesn’t return the money. Refund the payment as a separate step."}
      </Confirm>
      <Confirm open={asking?.kind === "paid"} title="Mark as paid?" action="Mark as paid" onConfirm={() => change(() => api.post(`${path}/paid`), "Payment recorded")} onClose={() => setAsking(null)}>
        Do this once {formatMoney(order.total)} is in the store’s account. {buyer.firstName} will get an email saying the payment arrived.
      </Confirm>
      <Confirm open={asking?.kind === "refund"} title="Refund this payment?" action="Refund" onConfirm={() => { if (asking?.kind === "refund") void change(() => api.post(`${path}/refund`, { paymentId: asking.payment.id, amount: asking.payment.amount }), asking.payment.provider === "flutterwave" ? "Refund started" : "Refund recorded"); }} onClose={() => setAsking(null)}>
        {asking?.kind === "refund" && (asking.payment.provider === "flutterwave"
          ? `${formatMoney(asking.payment.amount)} goes back to ${buyer.firstName} through Flutterwave. This can’t be undone.`
          : `This records that ${formatMoney(asking.payment.amount)} was returned. You need to send the money by bank transfer yourself. This can’t be undone.`)}
      </Confirm>
      <Confirm open={asking?.kind === "refunded"} title="Has this refund arrived?" action="Mark as finished" onConfirm={() => { if (asking?.kind === "refunded") void change(() => api.post(`${path}/refunded`, { paymentId: asking.payment.id }), "Refund finished"); }} onClose={() => setAsking(null)}>
        Refunds usually finish by themselves, and card refunds can take 15 days. Only do this if the Flutterwave dashboard shows the money was sent. It doesn’t send anything.
      </Confirm>
    </>
  );
}
