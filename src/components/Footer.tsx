import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div><strong>House of Colors</strong><p>Contemporary Nigerian clothing inspired by Lagos light and architecture.</p></div>
      <nav aria-label="Footer">
        <Link href="/shipping">Shipping & Returns</Link>
        <Link href="/size-guide">Size Guide</Link>
        <Link href="/help">Contact & FAQs</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
    </footer>
  );
}
