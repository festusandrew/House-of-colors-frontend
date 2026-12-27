import Link from "next/link";
import styles from "@/components/content/content.module.css";

export default function StoreNotFound() {
  return (
    <div className={`container ${styles.notFound}`}>
      <h1 className="display">Not in this colour</h1>
      <p>We couldn’t find that page. It may have moved, or the link may be wrong.</p>
      <Link className="button" href="/shop">Shop all clothing</Link>
    </div>
  );
}
