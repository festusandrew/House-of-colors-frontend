"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { BookIcon, CheckIcon, CloseIcon, ExternalIcon, GridIcon, HangerIcon, MenuIcon, OverviewIcon, PackageIcon, PaletteIcon, SearchIcon, SettingsIcon, SignOutIcon, TagIcon, UsersIcon } from "@/components/ui/icons";
import { palette } from "@/lib/catalog";
import { dismissToast, setSampleData, signOutStaff, useAdminOrders, useSampleData, useStaff, useToast, type Staff } from "@/lib/admin/data";
import { useHydrated } from "@/lib/store";
import { AdminSearch } from "./AdminSearch";
import { AdminSignIn } from "./AdminSignIn";
import styles from "./shell.module.css";

const sections = [
  { href: "/admin", label: "Overview", icon: <OverviewIcon size={22} /> },
  { href: "/admin/orders", label: "Orders", icon: <PackageIcon size={22} /> },
  { href: "/admin/products", label: "Products", icon: <HangerIcon size={22} /> },
  { href: "/admin/color-requests", label: "Colour requests", icon: <PaletteIcon size={22} /> },
  { href: "/admin/customers", label: "Customers", icon: <UsersIcon size={22} /> },
  { href: "/admin/collections", label: "Collections", icon: <GridIcon size={22} /> },
  { href: "/admin/stories", label: "Stories", icon: <BookIcon size={22} /> },
  { href: "/admin/discounts", label: "Discounts", icon: <TagIcon size={22} /> },
  { href: "/admin/settings", label: "Settings", icon: <SettingsIcon size={22} /> },
];

/**
 * Shows the sign-in form until someone signs in. This is a design preview, not
 * protection: real access control has to happen on a server.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  const staff = useStaff();
  if (!ready) return <div className={styles.loading} aria-busy="true"><div className="skeleton" /></div>;
  if (!staff) return <AdminSignIn />;
  return <Panel staff={staff}>{children}</Panel>;
}

function NavLinks({ path, waiting, onNavigate }: { path?: string; waiting: number; onNavigate?: () => void }) {
  return (
    <ul className={styles.nav}>
      {sections.map((s) => {
        const active = path !== undefined && (s.href === "/admin" ? path === "/admin" : path.startsWith(s.href));
        return (
          <li key={s.href}>
            <Link href={s.href} aria-current={active ? "page" : undefined} onClick={onNavigate}>
              {s.icon}{s.label}
              {s.label === "Orders" && waiting > 0 && <span className={styles.badge} aria-label={`${waiting} to pack`}>{waiting}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavLinks(props: { waiting: number; onNavigate?: () => void }) {
  return <NavLinks path={usePathname()} {...props} />;
}

function Panel({ staff, children }: { staff: Staff; children: ReactNode }) {
  const [drawer, setDrawer] = useState<"menu" | "search" | null>(null);
  const sample = useSampleData();
  const waiting = useAdminOrders().filter((order) => order.status === "Received").length;
  const close = () => setDrawer(null);
  const nav = (onNavigate?: () => void) => (
    <Suspense fallback={<NavLinks waiting={waiting} />}><ActiveNavLinks waiting={waiting} onNavigate={onNavigate} /></Suspense>
  );
  const account = (
    <div className={styles.account}>
      <p><strong>{staff.name}</strong><span>{staff.email}</span></p>
      <button type="button" className="icon-button" onClick={signOutStaff} aria-label="Sign out"><SignOutIcon size={20} /></button>
    </div>
  );

  return (
    <div className={styles.shell}>
      <a className="button skip-link" href="#content">Skip to content</a>
      <aside className={styles.sidebar}>
        <div className={styles.stripe} aria-hidden="true">{palette.map((c) => <span key={c.name} style={{ background: c.hex }} />)}</div>
        <Link href="/admin" className={styles.brand}><Image src="/images/house-of-colors/brand-logo-mark.png" alt="House of Colors" width={440} height={184} loading="eager" /><span>Admin</span></Link>
        <nav aria-label="Admin">{nav()}</nav>
        {account}
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={`icon-button ${styles.menuButton}`} onClick={() => setDrawer("menu")} aria-label="Menu"><MenuIcon /></button>
          <button type="button" className={styles.search} onClick={() => setDrawer("search")}><SearchIcon size={20} /><span>Search orders, products, customers</span></button>
          <Link className={styles.viewStore} href="/" target="_blank">View store<ExternalIcon size={18} /></Link>
        </header>
        <div className={styles.preview} role="note">
          <p>{sample ? <><strong>Sample data.</strong> These orders, customers and stock counts are invented.</> : <><strong>Preview.</strong> Only test orders placed in this browser are shown.</>} Changes stay in this browser and don’t reach the store.</p>
          <button type="button" className="text-link" onClick={() => setSampleData(!sample)}>{sample ? "Hide sample data" : "Show sample data"}</button>
        </div>
        <main id="content" className={styles.content}>{children}</main>
      </div>
      <Drawer open={drawer === "menu"} onClose={close} title="Admin menu" side="left"><nav aria-label="Admin menu" className={styles.mobileNav}>{nav(close)}</nav>{account}</Drawer>
      <Drawer open={drawer === "search"} onClose={close} title="Search the admin" side="center"><AdminSearch onNavigate={close} /></Drawer>
      <Toast />
    </div>
  );
}

function Toast() {
  const toast = useToast();
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismissToast, 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <div role="status" className={styles.toastWrap}>
      {toast && <div className={styles.toast}><CheckIcon size={20} />{toast.text}<button type="button" onClick={dismissToast} aria-label="Dismiss"><CloseIcon size={18} /></button></div>}
    </div>
  );
}
