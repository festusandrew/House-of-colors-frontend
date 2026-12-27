import Link from "next/link";
import type { PageInfo } from "@/lib/api";
import styles from "./ui.module.css";

/** Links between pages of a long list, for the shop. */
export function Pager({ page, href }: { page: PageInfo; href: (number: number) => string }) {
  if (page.pages <= 1) return null;
  return (
    <nav className={styles.pager} aria-label="Pages">
      {page.number > 1 && <Link className="button outline" href={href(page.number - 1)} rel="prev">Previous</Link>}
      <p>Page {page.number} of {page.pages}</p>
      {page.number < page.pages && <Link className="button outline" href={href(page.number + 1)} rel="next">Next</Link>}
    </nav>
  );
}
