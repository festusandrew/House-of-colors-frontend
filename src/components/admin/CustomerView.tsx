"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { UsersIcon } from "@/components/ui/icons";
import { useAdmin, useStaff, type CustomerDetail } from "@/lib/admin/data";
import { formatDate, formatMoney } from "@/lib/catalog";
import { orderColumns } from "./OrdersView";
import { Await, Card, DataTable, PageHead } from "./ui";
import styles from "./admin.module.css";

export function CustomerView({ id }: { id: string }) {
  const found = useAdmin<{ customer: CustomerDetail }>(`/admin/customers/${encodeURIComponent(id)}`);
  return (
    <Await from={found} missing={<EmptyState icon={<UsersIcon size={36} />} title="Customer not found" action={<Link className="button" href="/admin/customers">All customers</Link>}>They may have been removed.</EmptyState>}>
      {({ customer }) => <Details customer={customer} />}
    </Await>
  );
}

function Details({ customer }: { customer: CustomerDetail }) {
  const { can } = useStaff();
  const kept = customer.orders.filter((o) => o.paymentStatus === "paid" && o.status !== "Cancelled");
  const sizes = new Map<string, number>();
  const colors = new Map<string, number>();
  for (const line of kept.flatMap((o) => o.lines)) {
    sizes.set(line.size, (sizes.get(line.size) ?? 0) + line.quantity);
    colors.set(line.color, (colors.get(line.color) ?? 0) + line.quantity);
  }
  const top = (counts: Map<string, number>) => [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "None yet";
  const shown = orderColumns.filter((c) => c.label !== "Customer" && c.label !== "State").map((c) => (c.label === "Order" && !can("orders") ? { ...c, cell: (o: (typeof customer.orders)[number]) => o.id } : c));
  return (
    <>
      <PageHead title={customer.name} back={{ href: "/admin/customers", label: "Customers" }} />
      <div className={styles.split}>
        <Card title={customer.orderCount > customer.orders.length ? `Latest ${customer.orders.length} of ${customer.orderCount} orders` : "Orders"} flush><DataTable label={`Orders from ${customer.name}`} columns={shown} rows={customer.orders} rowKey={(o) => o.id} empty={null} /></Card>
        <Card title="About">
          <dl className={styles.facts}>
            <div><dt>Email</dt><dd>{customer.email}</dd></div>
            <div><dt>Phone</dt><dd>{customer.phone || customer.orders[0]?.customer.phone || "None given"}</dd></div>
            <div><dt>Location</dt><dd>{customer.place}</dd></div>
            <div><dt>Account</dt><dd>{customer.hasAccount ? "Has an account" : "Orders as a guest"}</dd></div>
            <div><dt>Total spent, with delivery</dt><dd>{formatMoney(customer.spent)}</dd></div>
            <div><dt>Buys most in size</dt><dd>{top(sizes)}</dd></div>
            <div><dt>Favourite colour</dt><dd>{top(colors)}</dd></div>
            <div><dt>First order</dt><dd>{formatDate(customer.first)}</dd></div>
          </dl>
        </Card>
      </div>
    </>
  );
}
