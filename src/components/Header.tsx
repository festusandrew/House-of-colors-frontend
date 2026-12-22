import Link from "next/link";

const links = [
  ["Shop", "/shop"], ["New arrivals", "/shop?new=1"], ["Collections", "/collections"],
  ["Shirts", "/shop?category=Shirts"], ["Trousers", "/shop?category=Trousers"],
  ["Dresses", "/shop?category=Dresses"], ["Matching Sets", "/shop?category=Matching%20Sets"], ["About", "/about"],
];

export function Header() {
  return (
    <header className="site-header">
      <div className="utility-bar">
        <nav aria-label="Utility">
          <Link href="/collections">Collections</Link>
          <Link href="/help">Help</Link>
          <Link href="/newsletter">Newsletter</Link>
          <Link href="/account">Account</Link>
        </nav>
      </div>
      <div className="primary-bar">
        <Link className="brand" href="/" aria-label="House of Colors home">
          <img src="/images/house-of-colors/brand-logo.png" alt="House of Colors" />
        </Link>
        <nav className="primary-nav" aria-label="Main navigation">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="header-actions"><Link href="/bag">Bag</Link></div>
      </div>
    </header>
  );
}
