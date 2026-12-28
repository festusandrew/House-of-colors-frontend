"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import useSWR from "swr";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardIcon } from "@/components/ui/icons";
import { api, messageOf } from "@/lib/api";
import { useHydrated, useLastOrder } from "@/lib/store";
import styles from "./commerce.module.css";

/** Where the payment page sends people back to. The backend checks with the provider; this page never decides. */
export function PaymentReturnView() {
  const router = useRouter();
  const ready = useHydrated();
  const lastOrder = useLastOrder();
  // Flutterwave adds these to the address. Its "status" is left alone, because anyone can type one.
  const query = useSearchParams();
  const reference = query.get("tx_ref");
  const transactionId = /^\d{1,20}$/.exec(query.get("transaction_id") ?? "")?.[0];
  const { data, error, isValidating, mutate } = useSWR(reference ? ["payment", reference] : null, () => api.post<{ id: string; paymentStatus: string }>("/payments/confirm", { reference, transactionId }), { revalidateOnFocus: false });
  const result = data?.data;
  const known = ready && result && lastOrder?.number === result.id;
  // This browser placed the order, so the full confirmation can be shown.
  useEffect(() => { if (known) router.replace("/checkout/confirmation"); }, [known, router]);

  if (reference && !error && (!result || known)) return <div className="container page" aria-busy="true"><h1 className="page-title">Checking your payment</h1><div className={`skeleton ${styles.loading}`} /></div>;
  const paid = result?.paymentStatus === "paid";
  return (
    <div className="container page">
      <h1 className="visually-hidden">Payment</h1>
      <EmptyState icon={<CardIcon size={40} />} title={!reference ? "No payment to check" : error ? "We couldn’t check your payment" : paid ? "Payment received" : "We don’t have your payment yet"}
        action={error ? <button type="button" className="button" disabled={isValidating} onClick={() => mutate()}>Check again</button> : <Link className="button" href="/track-order">Track an order</Link>}>
        {!reference ? "Find your order with its number and your email." : error ? `${messageOf(error)} If you’ve paid, your order is safe.` : paid ? `Order ${result.id} is confirmed.` : `Look up order ${result?.id} to pay or see what happened.`}
      </EmptyState>
    </div>
  );
}
