"use client";

import { ArrowLeftRight } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSelect } from "@/components/dashboard/filter-bar";
import { PageTitle } from "@/components/dashboard/page-title";
import { StatusBadge } from "@/components/ui/badge";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { formatDateTime, shortId, taka } from "@/lib/format";

type Party = { name?: string; email?: string };
type Transaction = { _id: string; transactionId?: string; orderId: string; amount: number; method: string; status: string; createdAt: string; title?: string; buyer: Party; seller: Party };

const Person = ({ party }: { party: Party }) => <><p>{party.name ?? "Former member"}</p><p className="truncate text-sm text-muted">{party.email}</p></>;

export default function AdminTransactionsPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Transaction[]>(`/payments/admin/transactions?${query}`);
  return (
    <>
      <PageTitle title="Transactions" text="One row per Stripe checkout attempt." />
      <FilterBar><FilterSelect name="status" label="All statuses" options={[["pending", "Pending"], ["paid", "Paid"], ["failed", "Failed"], ["refunded", "Refunded"]]} /></FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: ArrowLeftRight, title: "No transactions yet" }}
        columns={[
          { header: "Transaction", cell: (t) => <><p className="font-mono text-sm break-all">{t.transactionId ?? "Not paid"}</p><p className="text-sm text-muted">{formatDateTime(t.createdAt)}</p></> },
          { header: "Order", cell: (t) => <><p>{shortId(t.orderId)}</p><p className="line-clamp-1 text-sm text-muted">{t.title}</p></> },
          { header: "Buyer", cell: (t) => <Person party={t.buyer} /> },
          { header: "Seller", cell: (t) => <Person party={t.seller} /> },
          { header: "Amount", cell: (t) => <strong className="tabular-nums">{taka(t.amount)}</strong> },
          { header: "Method", cell: () => "Card (Stripe)" },
          { header: "Status", cell: (t) => <StatusBadge status={t.status} /> },
        ]}
      />
    </>
  );
}
