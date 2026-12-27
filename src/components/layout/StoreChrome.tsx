import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Header and footer around every shop page. The admin has its own shell. */
export function StoreChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="button skip-link" href="#content">Skip to content</a>
      <Header />
      <main id="content">{children}</main>
      <Footer />
    </>
  );
}
