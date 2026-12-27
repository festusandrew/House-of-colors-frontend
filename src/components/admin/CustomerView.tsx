"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { UsersIcon } from "@/components/ui/icons";
import { useCustomers } from "@/lib/admin/data";
import { counted } from "@/lib/admin/metrics";
import { formatMoney, getProduct } from "@/lib/catalog";
import { formatDate } from "@/lib/store";
import { orderColumns } from "./OrdersView";
import { Card, DataTable, PageHead } from "./ui";
import styles from "./admin.module.css";

export function CustomerView({ id }: { id: string }) {
  const customer = useCustomers().find((c) => c.id === id);
  if (!customer) return <EmptyState icon={<UsersIcon size={36} />} title="Customer not found" action={<Link className="button" href="/admin/customers">All customers</Link>}>They may be a sample customer that is currently hidden.</EmptyState>;
  const paid = counted(customer.orders);
  const sizes = new Map<string, number>();
  const colors = new Map<string, number>();
  for (const line of paid.flatMap((o) => o.lines)) {
    sizes.set(line.size, (sizes.get(line.size) ?? 0) + line.quantity);
    const color = getProduct(line.key)?.color;
    if (color) colors.set(color, (colors.get(color) ?? 0) + line.quantity);
  }
  const top = (counts: Map<string, number>) => [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "None yet";
  return (
    <>
      <PageHead title={customer.name} back={{ href: "/admin/customers", label: "Customers" }} />
      <div className={styles.split}>
        <Card title="Orders" flush><DataTable label={`Orders from ${customer.name}`} columns={orderColumns.filter((c) => c.label !== "Customer" && c.label !== "State")} rows={customer.orders} rowKey={(o) => o.id} empty={null} /></Card>
        <Card title="About">
          <dl className={styles.facts}>
            <div><dt>Email</dt><dd>{customer.email}</dd></div>
            <div><dt>Phone</dt><dd>{customer.phone}</dd></div>
            <div><dt>Location</dt><dd>{customer.place}</dd></div>
            <div><dt>Total spent, with delivery</dt><dd>{formatMoney(customer.spent)}</dd></div>
            <div><dt>Average order</dt><dd>{formatMoney(paid.length ? customer.spent / paid.length : 0)}</dd></div>
            <div><dt>Buys most in size</dt><dd>{top(sizes)}</dd></div>
            <div><dt>Favourite colour</dt><dd>{top(colors)}</dd></div>
            <div><dt>First order</dt><dd>{formatDate(customer.first)}</dd></div>
          </dl>
        </Card>
      </div>
    </>
  );
}
