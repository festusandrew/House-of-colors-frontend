"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BagIcon, ChevronDownIcon, HeartIcon, HelpIcon, MenuIcon, PackageIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { Drawer } from "@/components/ui/Drawer";
import { imagePath } from "@/lib/catalog";
import { categoryLinks, collectionLinks, colorLinks, fitLinks, highlightLinks } from "@/lib/navigation";
import { useAccount, useBagCount, useFavourites } from "@/lib/store";
import { AddedToBag } from "./AddedToBag";
import { SearchPanel } from "./SearchPanel";
import { useShop } from "./ShopProvider";
import styles from "./Header.module.css";

type MenuLink = { label: string; href: string };

function LinkColumn({ title, links, onNavigate }: { title: string; links: MenuLink[]; onNavigate: () => void }) {
  return (
    <div>
      <p className={styles.columnTitle}>{title}</p>
      <ul>{links.map((link) => <li key={link.href}><Link href={link.href} onClick={onNavigate}>{link.label}</Link></li>)}</ul>
    </div>
  );
}

function Swatches({ onNavigate }: { onNavigate: () => void }) {
  const { colors } = useShop();
  return (
    <ul className={styles.swatches}>
      {colorLinks(colors).map((color) => (
        <li key={color.href}>
          <Link href={color.href} onClick={onNavigate}><span style={{ background: color.hex }} />{color.label}</Link>
        </li>
      ))}
    </ul>
  );
}

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<"menu" | "search" | null>(null);
  const count = useBagCount();
  const { keys: favourites } = useFavourites();
  const { account } = useAccount();
  const editLinks = collectionLinks(useShop().collections);
  const close = () => { setOpenMenu(null); setDrawer(null); };

  const menus: { label: string; href: string; panel?: ReactNode }[] = [
    { label: "New", href: "/shop?new=1" },
    {
      label: "Shop",
      href: "/shop",
      panel: (
        <div className={styles.columns}>
          <LinkColumn title="Highlights" links={highlightLinks} onNavigate={close} />
          <LinkColumn title="Clothing" links={categoryLinks} onNavigate={close} />
          <LinkColumn title="Shop by fit" links={fitLinks} onNavigate={close} />
          <LinkColumn title="Collections" links={editLinks} onNavigate={close} />
        </div>
      ),
    },
    { label: "Colours", href: "/#colours", panel: <Swatches onNavigate={close} /> },
    {
      label: "Collections",
      href: "/collections",
      panel: (
        <ul className={styles.tiles}>
          {editLinks.map((c) => (
            <li key={c.href}>
              <Link href={c.href} onClick={close}>
                <span className={styles.tileImage}><Image src={imagePath(c.image)} alt="" fill sizes="300px" /></span>
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      ),
    },
    { label: "Stories", href: "/stories" },
  ];

  return (
    <>
      <div className={styles.utility}>
        <Link href="/about">About us</Link>
        <nav aria-label="Account and help">
          <Link href="/help">Help</Link>
          <Link href="/track-order">Track an order</Link>
          <Link href="/account">{account ? `Hi, ${account.firstName}` : "Sign in"}</Link>
        </nav>
      </div>
      <header className={styles.header} onMouseLeave={() => setOpenMenu(null)} onKeyDown={(e) => { if (e.key === "Escape") setOpenMenu(null); }}>
        <div className={styles.bar}>
          <Link className={styles.brand} href="/" aria-label="House of Colors home" onClick={close}>
            <Image src="/images/house-of-colors/brand-logo-mark.png" alt="" width={440} height={184} loading="eager" />
          </Link>
          <nav className={styles.nav} aria-label="Main">
            <ul>
              {menus.map((menu) => {
                const isOpen = openMenu === menu.label;
                return (
                  <li key={menu.label} onMouseEnter={() => setOpenMenu(menu.panel ? menu.label : null)}>
                    <Link href={menu.href} onClick={close} data-open={isOpen || undefined}>{menu.label}</Link>
                    {menu.panel && (
                      <button type="button" className={styles.expand} aria-expanded={isOpen} aria-label={`${menu.label} menu`} onClick={() => setOpenMenu(isOpen ? null : menu.label)}>
                        <ChevronDownIcon size={14} />
                      </button>
                    )}
                    {menu.panel && isOpen && <div className={styles.panel}>{menu.panel}</div>}
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className={styles.actions}>
            <button type="button" className={styles.search} onClick={() => setDrawer("search")} aria-label="Search">
              <SearchIcon /><span>Search</span>
            </button>
            <Link className={`icon-button ${styles.favourites}`} href="/favourites" aria-label={favourites.length ? `Favourites, ${favourites.length} saved` : "Favourites"}>
              <HeartIcon />{favourites.length > 0 && <span className={styles.dot} />}
            </Link>
            <Link className="icon-button" href="/bag" aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}>
              <BagIcon />{count > 0 && <span className={styles.count}>{count > 99 ? "99" : count}</span>}
            </Link>
            <button type="button" className={`icon-button ${styles.menuButton}`} onClick={() => setDrawer("menu")} aria-label="Menu"><MenuIcon /></button>
          </div>
        </div>
        <AddedToBag />
      </header>
      {openMenu && <div className={styles.scrim} aria-hidden="true" />}

      <Drawer open={drawer === "search"} onClose={close} title="Search" side="top" hideTitle><SearchPanel onNavigate={close} /></Drawer>

      <Drawer open={drawer === "menu"} onClose={close} title="Menu" hideTitle>
        <nav className={styles.mobile} aria-label="Mobile">
          <Link href="/shop?new=1" onClick={close}>New arrivals</Link>
          <MobileGroup title="Clothing" links={[{ label: "All clothing", href: "/shop" }, ...categoryLinks]} onNavigate={close} />
          <details><summary>Colours<ChevronDownIcon size={20} /></summary><Swatches onNavigate={close} /></details>
          <MobileGroup title="Collections" links={editLinks} onNavigate={close} />
          <Link href="/stories" onClick={close}>Stories</Link>
          <Link href="/about" onClick={close}>About us</Link>
          <div className={styles.mobileTools}>
            <Link href="/account" onClick={close}><UserIcon />{account ? "Your account" : "Sign in or join"}</Link>
            <Link href="/favourites" onClick={close}><HeartIcon />Favourites</Link>
            <Link href="/track-order" onClick={close}><PackageIcon />Track an order</Link>
            <Link href="/help" onClick={close}><HelpIcon />Help</Link>
          </div>
        </nav>
      </Drawer>
    </>
  );
}

function MobileGroup({ title, links, onNavigate }: { title: string; links: MenuLink[]; onNavigate: () => void }) {
  return (
    <details>
      <summary>{title}<ChevronDownIcon size={20} /></summary>
      <ul>{links.map((link) => <li key={link.href}><Link href={link.href} onClick={onNavigate}>{link.label}</Link></li>)}</ul>
    </details>
  );
}
