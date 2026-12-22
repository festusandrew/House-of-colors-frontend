export default function CheckoutPage() {
  return <section className="section narrow"><h1>Checkout</h1><form className="stack"><label>Email<input type="email" required /></label><label>Delivery address<textarea required /></label><button className="button" type="submit">Continue to payment</button></form></section>;
}
