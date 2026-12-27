"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { PackageIcon } from "@/components/ui/icons";
import { useHydrated, useOrders } from "@/lib/store";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import styles from "./commerce.module.css";

export function ConfirmationView() {
  const ready = useHydrated();
  const [order] = useOrders();
  if (!ready) return <div className="container page"><div className={`skeleton ${styles.loading}`} /></div>;
  if (!order) return <div className="container page"><h1 className="visually-hidden">Order confirmation</h1><EmptyState icon={<PackageIcon size={40} />} title="No recent order" action={<Link className="button" href="/shop">Shop all clothing</Link>}>Orders you place on this device show up here.</EmptyState></div>;
  return (
    <div className="container page narrow">
      <h1 className="display page-title">Thank you, {order.customer.firstName}</h1>
      <p className={styles.lead}>Your test order <strong>{order.id}</strong> is in. No payment was taken, and no confirmation email is sent from this preview.</p>
      <OrderProgress order={order} />
      <OrderDetails order={order} />
      <div className={styles.buttonRow}><Link className="button" href="/shop">Keep shopping</Link><Link className="button outline" href="/track-order">Track an order</Link></div>
    </div>
  );
}
