"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextareaField } from "@/components/ui/Field";
import { CheckIcon, PackageIcon, PrintIcon } from "@/components/ui/icons";
import { Totals } from "@/components/commerce/OrderSummary";
import { notify, saveNote, updateStatus, useAdminOrders, useAdminProducts, useCustomers } from "@/lib/admin/data";
import { formatMoney } from "@/lib/catalog";
import { orderStatuses, type OrderStatus } from "@/lib/store";
import { Card, Confirm, PageHead, Status, Thumb } from "./ui";
import styles from "./admin.module.css";

const dateTime = (iso: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

export function OrderView({ id }: { id: string }) {
  const order = useAdminOrders().find((o) => o.id === id);
  const customer = useCustomers().find((c) => c.email === order?.customer.email.toLowerCase());
  const products = useAdminProducts();
  const [cancelling, setCancelling] = useState(false);
  if (!order) return <EmptyState icon={<PackageIcon size={36} />} title="Order not found" action={<Link className="button" href="/admin/orders">All orders</Link>}>It may be a sample order that is currently hidden, or one placed in another browser.</EmptyState>;

  const step = orderStatuses.findIndex((s) => s === order.status);
  const next: OrderStatus | undefined = step >= 0 ? orderStatuses[step + 1] : undefined;
  const move = (status: OrderStatus) => { updateStatus([order], status); notify(`Order marked ${status.toLowerCase()}`); };
  const { customer: buyer, address, delivery } = order;

  return (
    <>
      <PageHead title={<>{order.id}<Status>{order.status}</Status></>} back={{ href: "/admin/orders", label: "Orders" }}>
        <button type="button" className="button outline small" onClick={() => window.print()}><PrintIcon size={18} />Print packing slip</button>
        {next && <button type="button" className="button small" onClick={() => move(next)}><CheckIcon size={18} />Mark {next.toLowerCase()}</button>}
      </PageHead>
      <div className={styles.split}>
        <div className={styles.stackCards}>
          <Card title="Items">
            <ul className={styles.list} style={{ marginBottom: 20 }}>
              {order.lines.map((line) => {
                const product = products.find((p) => p.key === line.key);
                return <li key={line.key + line.size}>{product && <Thumb image={product.gallery[0]} size={64} />}<div><Link href={`/admin/products/${line.key}`}>{line.name}</Link><p>{product && `${product.color}, `}size {line.size}</p><p>{line.quantity} × {formatMoney(line.price)}</p></div><strong>{formatMoney(line.price * line.quantity)}</strong></li>;
              })}
            </ul>
            <Totals subtotal={order.subtotal} delivery={delivery.fee} total={order.total} />
          </Card>
          <div className={styles.noPrint}><Card title="History">
            <ol className={styles.log}>
              {order.log.map((entry) => <li key={entry.at + entry.text}>{entry.text}<time dateTime={entry.at}>{dateTime(entry.at)}</time></li>)}
              <li>Order placed<time dateTime={order.placedAt}>{dateTime(order.placedAt)}</time></li>
            </ol>
          </Card></div>
        </div>
        <div className={styles.stackCards}>
          <Card title="Deliver to">
            <dl className={styles.facts}>
              <div><dt>Customer</dt><dd>{customer ? <Link className="text-link" href={`/admin/customers/${customer.id}`}>{buyer.firstName} {buyer.lastName}</Link> : `${buyer.firstName} ${buyer.lastName}`}</dd></div>
              <div><dt>Address</dt><dd>{address.line1}<br />{address.line2 && <>{address.line2}<br /></>}{address.city}, {address.state}</dd></div>
              <div><dt>Phone</dt><dd>{buyer.phone}</dd></div>
              <div><dt>Email</dt><dd>{buyer.email}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery.label}, {delivery.time.toLowerCase()}</dd></div>
              <div><dt>Payment</dt><dd>{order.payment === "card" ? "Card" : "Bank transfer"} ({order.sample ? "sample order" : "test order, not charged"})</dd></div>
            </dl>
          </Card>
          <div className={styles.noPrint}><Card title="Staff note">
            <form className={styles.form} onSubmit={(event) => { event.preventDefault(); saveNote(order.id, String(new FormData(event.currentTarget).get("note")).trim()); notify("Note saved"); }}>
              <TextareaField label="Only staff see this" name="note" rows={3} required={false} defaultValue={order.note} />
              <button className="button outline small">Save note</button>
            </form>
          </Card></div>
          <div className={styles.noPrint}><Card title="Change status">
            <div className={styles.steps}>
              {orderStatuses.filter((s) => s !== order.status).map((s) => <button key={s} type="button" className="button outline small" onClick={() => move(s)}>{s}</button>)}
              {order.status !== "Cancelled" && <button type="button" className={`button small ${styles.danger}`} onClick={() => setCancelling(true)}>Cancel order</button>}
            </div>
          </Card></div>
        </div>
      </div>
      <Confirm open={cancelling} title="Cancel this order?" action="Cancel order" onConfirm={() => move("Cancelled")} onClose={() => setCancelling(false)}>
        {order.id} will stop counting towards sales. No refund or email is sent from this preview. You can change the status back later.
      </Confirm>
    </>
  );
}
