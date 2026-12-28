import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/content/content.module.css";
import table from "@/components/product/product.module.css";
import { formatMoney } from "@/lib/catalog";
import { getSettings } from "@/lib/shop";
import { deliveryMethods } from "@/lib/store-config";

export const metadata: Metadata = { title: "Shipping & returns", description: "Delivery fees and times for every state in Nigeria, and how to send something back." };

export default async function ShippingPage() {
  const settings = await getSettings();
  return (
    <article className={`container page ${styles.doc}`}>
      <h1 className="display page-title">Shipping & returns</h1>
      <h2>Delivery</h2>
      <p>We’re based in Abuja and deliver to all 36 states and the FCT. Choose your delivery speed at checkout.</p>
      <div className={table.tableWrap}>
        <table className={table.table}>
          <thead><tr><th scope="col">Method</th><th scope="col">Abuja (FCT)</th><th scope="col">Every other state</th></tr></thead>
          <tbody>
            {deliveryMethods.map((method) => settings.delivery[method]).map((d) => (
              <tr key={d.label}><th scope="row">{d.label}</th><td>{formatMoney(d.abuja.fee)}<br /><span className="muted">{d.abuja.time}</span></td><td>{formatMoney(d.nationwide.fee)}<br /><span className="muted">{d.nationwide.time}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Follow your parcel any time from <Link className="text-link" href="/track-order">Track an order</Link>.</p>
      <h2 id="returns">Returns</h2>
      <p>You can return unworn pieces, with their tags on, within {settings.returnsWindowDays} days of delivery.</p>
      <ol>
        <li><Link className="text-link" href="/help#contact">Send us a message</Link> with your order number and the pieces you’re returning.</li>
        <li>Pack them with their tags. We’ll reply with where to send them.</li>
        <li>Once we’ve checked the return, we refund your original payment method.</li>
      </ol>
    </article>
  );
}
