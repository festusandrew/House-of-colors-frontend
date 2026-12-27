import Image from "next/image";
import { CheckIcon } from "@/components/ui/icons";
import { formatMoney, imagePath } from "@/lib/catalog";
import { orderStatuses, type Order } from "@/lib/store";
import { Totals } from "./OrderSummary";
import styles from "./commerce.module.css";

export function OrderProgress({ order }: { order: Order }) {
  if (order.status === "Cancelled") return <p className={styles.cancelled}>This order was cancelled.</p>;
  const current = orderStatuses.indexOf(order.status);
  return (
    <ol className={styles.progress} aria-label={`Order status: ${order.status}`}>
      {orderStatuses.map((status, i) => (
        <li key={status} data-done={i <= current || undefined} aria-current={i === current ? "step" : undefined}>
          <span>{i <= current && <CheckIcon size={16} />}</span>{status}
        </li>
      ))}
    </ol>
  );
}

const paymentText = (order: Order) => {
  if (order.paymentStatus === "pending") return order.status === "Cancelled" ? "Not paid" : "Waiting for payment";
  return { paid: "Paid", refunding: "Refund on its way", refunded: "Refunded" }[order.paymentStatus];
};

export function OrderDetails({ order }: { order: Order }) {
  const { customer, address, delivery } = order;
  return (
    <div className={styles.order}>
      <ul className={styles.mini}>
        {order.lines.map((line) => (
          <li key={line.key + line.size}>
            <Image src={imagePath(line.image)} alt="" width={96} height={96} />
            <p><strong>{line.name}</strong><br />{line.color}, size {line.size}<br />Qty {line.quantity} · {formatMoney(line.price * line.quantity)}</p>
          </li>
        ))}
      </ul>
      <div className={styles.orderFacts}>
        <div><h3>Delivering to</h3><p>{customer.firstName} {customer.lastName}<br />{address.line1}<br />{address.line2 && <>{address.line2}<br /></>}{address.city}, {address.state}</p></div>
        <div><h3>Delivery</h3><p>{delivery.label}<br />{delivery.time}</p></div>
        <div><h3>Payment</h3><p>{order.payment === "card" ? "Card" : "Bank transfer"}<br />{paymentText(order)}</p></div>
      </div>
      <Totals subtotal={order.subtotal} discount={order.discount} delivery={delivery.fee} total={order.total} />
    </div>
  );
}
