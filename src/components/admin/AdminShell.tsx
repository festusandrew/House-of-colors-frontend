"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { SWRConfig } from "swr";
import { Drawer } from "@/components/ui/Drawer";
import { AlertIcon, BookIcon, CheckIcon, CloseIcon, ExternalIcon, GridIcon, HangerIcon, LockIcon, MailIcon, MegaphoneIcon, MenuIcon, OverviewIcon, PackageIcon, PaletteIcon, SearchIcon, SettingsIcon, SignOutIcon, TagIcon, UsersIcon } from "@/components/ui/icons";
import { act, dismissToast, signOutStaff, StaffContext, useAdmin, useSavingCodes, useSession, useStaff, useToast, type Permission } from "@/lib/admin/data";
import { messageOf, worthRetrying } from "@/lib/api";
import { useHydrated } from "@/lib/store";
import { AdminSearch } from "./AdminSearch";
import { AdminSignIn } from "./AdminSignIn";
import styles from "./shell.module.css";

export const sections: { href: string; label: string; icon: ReactNode; needs?: Permission }[] = [
  { href: "/admin", label: "Overview", icon: <OverviewIcon size={22} /> },
  { href: "/admin/orders", label: "Orders", icon: <PackageIcon size={22} />, needs: "orders" },
  { href: "/admin/products", label: "Products", icon: <HangerIcon size={22} />, needs: "catalog" },
  { href: "/admin/color-requests", label: "Colour requests", icon: <PaletteIcon size={22} />, needs: "messages" },
  { href: "/admin/messages", label: "Messages", icon: <MailIcon size={22} />, needs: "messages" },
  { href: "/admin/customers", label: "Customers", icon: <UsersIcon size={22} />, needs: "customers" },
  { href: "/admin/collections", label: "Collections", icon: <GridIcon size={22} />, needs: "catalog" },
  { href: "/admin/stories", label: "Stories", icon: <BookIcon size={22} />, needs: "content" },
  { href: "/admin/discounts", label: "Discounts", icon: <TagIcon size={22} />, needs: "discounts" },
  { href: "/admin/banners", label: "Banners", icon: <MegaphoneIcon size={22} />, needs: "discounts" },
  { href: "/admin/staff", label: "Staff", icon: <LockIcon size={22} />, needs: "staff" },
  { href: "/admin/settings", label: "Settings", icon: <SettingsIcon size={22} /> },
];

/** The colours of the clothes in the brand's photos. */
const stripe = ["#CC4E18", "#1142B8", "#EFECE3", "#555E3A", "#1D2940", "#CBB99B"];

/** Shows the sign-in form until the backend says who is signed in. */
export function AdminShell({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  const { staff, loading, error } = useSession();
  const savingCodes = useSavingCodes();
  if (error) return <div className={styles.loading}><h1>The admin didn’t load</h1><p role="alert">{messageOf(error)}</p><button type="button" className="button" onClick={() => window.location.reload()}>Try again</button></div>;
  if (!ready || loading) return <div className={styles.loading} aria-busy="true"><div className="skeleton" /></div>;
  if (!staff || savingCodes) return <AdminSignIn />;
  return <SWRConfig value={{ shouldRetryOnError: worthRetrying }}><StaffContext value={staff}><Panel>{children}</Panel></StaffContext></SWRConfig>;
}

function NavLinks({ path, onNavigate }: { path?: string; onNavigate?: () => void }) {
  const { can } = useStaff();
  const orders = useAdmin(can("orders") ? "/admin/orders?status=Received&payment=paid&limit=1" : null, { refreshInterval: 60_000 });
  const waiting = orders.page?.total ?? 0;
  return (
    <ul className={styles.nav}>
      {sections.filter((s) => !s.needs || can(s.needs)).map((s) => {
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

function ActiveNavLinks(props: { onNavigate?: () => void }) {
  return <NavLinks path={usePathname()} {...props} />;
}

function Panel({ children }: { children: ReactNode }) {
  const staff = useStaff();
  const [drawer, setDrawer] = useState<"menu" | "search" | null>(null);
  const close = () => setDrawer(null);
  const nav = (onNavigate?: () => void) => <Suspense fallback={<NavLinks />}><ActiveNavLinks onNavigate={onNavigate} /></Suspense>;
  const account = (
    <div className={styles.account}>
      <p><strong>{staff.name}</strong><span>{staff.email}</span></p>
      <button type="button" className="icon-button" onClick={() => act(signOutStaff)} aria-label="Sign out"><SignOutIcon size={20} /></button>
    </div>
  );

  return (
    <div className={styles.shell}>
      <a className="button skip-link" href="#content">Skip to content</a>
      <aside className={styles.sidebar}>
        <div className={styles.stripe} aria-hidden="true">{stripe.map((hex) => <span key={hex} style={{ background: hex }} />)}</div>
        <Link href="/admin" className={styles.brand}><Image src="/images/house-of-colors/brand-logo-mark.png" alt="House of Colors" width={440} height={184} loading="eager" /><span>Admin</span></Link>
        <nav aria-label="Admin">{nav()}</nav>
        {account}
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={`icon-button ${styles.menuButton}`} onClick={() => setDrawer("menu")} aria-label="Menu"><MenuIcon /></button>
          <button type="button" className={styles.search} onClick={() => setDrawer("search")}><SearchIcon size={20} /><span>Search the admin</span></button>
          <Link className={styles.viewStore} href="/" target="_blank">View store<ExternalIcon size={18} /></Link>
        </header>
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
    const timer = setTimeout(dismissToast, toast.error ? 10_000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <div role="status" className={styles.toastWrap}>
      {toast && <div className={styles.toast} data-error={toast.error || undefined}>{toast.error ? <AlertIcon size={20} /> : <CheckIcon size={20} />}<span>{toast.text}</span><button type="button" onClick={dismissToast} aria-label="Dismiss"><CloseIcon size={18} /></button></div>}
    </div>
  );
}
