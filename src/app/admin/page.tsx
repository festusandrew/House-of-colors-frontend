export default function AdminPage() {
  return <section className="section"><h1>Store Administration</h1><p>Sign in with an administrator account to manage products, orders, collections, stories, customers, and promotions.</p><div className="admin-grid">{["Orders","Products","Collections","Stories","Customers","Promotions"].map((item)=><article className="admin-card" key={item}><h2>{item}</h2></article>)}</div></section>;
}
