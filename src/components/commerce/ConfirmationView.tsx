"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { PackageIcon } from "@/components/ui/icons";
import { ApiError, messageOf } from "@/lib/api";
import { isUnpaid, useHydrated, useLastOrder, useOrder } from "@/lib/store";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import { PayPanel } from "./PayPanel";
import styles from "./commerce.module.css";

export function ConfirmationView() {
  const ready = useHydrated();
  const lookup = useLastOrder();
  const { order, error } = useOrder(lookup);
  if (ready && (!lookup || (error instanceof ApiError && error.status === 404))) {
    return <div className="container page"><h1 className="visually-hidden">Order confirmation</h1><EmptyState icon={<PackageIcon size={40} />} title="No recent order" action={<Link className="button" href="/track-order">Track an order</Link>}>The last order placed in this browser shows up here.</EmptyState></div>;
  }
  if (error && !order) {
    return <div className="container page"><h1 className="visually-hidden">Order confirmation</h1><EmptyState icon={<PackageIcon size={40} />} title={`Order ${lookup?.number}`} action={<button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>}>{messageOf(error)}</EmptyState></div>;
  }
  if (!order) return <div className="container page" aria-busy="true"><h1 className="visually-hidden">Order confirmation</h1><div className={`skeleton ${styles.loading}`} /></div>;

  const unpaid = isUnpaid(order);
  return (
    <div className="container page narrow">
      <h1 className="display page-title">{order.status === "Cancelled" ? "Order cancelled" : `Thank you, ${order.customer.firstName}`}</h1>
      <p className={styles.lead}>
        {order.status === "Cancelled" ? <>Your order <strong>{order.id}</strong> won’t be sent.</>
          : unpaid ? <>We’re holding your order <strong>{order.id}</strong>. The next step is to pay for it.</>
            : <>Your order <strong>{order.id}</strong> is confirmed. We’ve emailed the details to {order.customer.email}.</>}
      </p>
      <PayPanel order={order} />
      {!unpaid && <OrderProgress order={order} />}
      <OrderDetails order={order} />
      <div className={styles.buttonRow}><Link className="button" href="/shop">Keep shopping</Link><Link className="button outline" href="/track-order">Track an order</Link></div>
    </div>
  );
}
