"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { PriceTag } from "@/components/product/PriceTag";
import { SearchIcon } from "@/components/ui/icons";
import { api, messageOf } from "@/lib/api";
import { imagePath, type Product } from "@/lib/catalog";
import { useDebounced } from "@/lib/use-debounced";
import styles from "./Header.module.css";

const popular = ["Cobalt", "Linen", "Overshirt", "Trousers", "Dress", "Relaxed"];

export function SearchPanel({ onNavigate }: { onNavigate: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const term = useDebounced(query.trim().slice(0, 100));
  const { data, error } = useSWR(term ? `/products?${new URLSearchParams({ q: term, limit: "5" })}` : null, (path) => api.get<Product[]>(path), { keepPreviousData: true });
  const total = data?.page?.total ?? 0;
  const href = (term: string) => `/shop?${new URLSearchParams({ q: term })}`;

  return (
    <div className={styles.searchPanel}>
      <form role="search" onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim()) return;
        router.push(href(query.trim()));
        onNavigate();
      }}>
        <SearchIcon />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by piece, colour or fit" aria-label="Search products" data-autofocus />
        <button className="button small">Search</button>
      </form>
      {query.trim() ? (
        <div aria-live="polite">
          <p className={styles.columnTitle}>{error ? messageOf(error) : !data ? "Searching…" : total ? `${total} ${total === 1 ? "match" : "matches"}` : `Nothing matches “${term}”. Try a colour or a type of clothing.`}</p>
          <ul className={styles.results}>
            {data?.data.map((p) => (
              <li key={p.key}>
                <Link href={`/product/${p.key}`} onClick={onNavigate}>
                  <Image src={imagePath(p.gallery[0])} alt="" width={260} height={260} />
                  <strong>{p.name}</strong><span><PriceTag price={p.price} salePrice={p.salePrice} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <p className={styles.columnTitle}>Try searching for</p>
          <ul className={styles.popular}>{popular.map((term) => <li key={term}><Link href={href(term)} onClick={onNavigate}>{term}</Link></li>)}</ul>
        </div>
      )}
    </div>
  );
}
