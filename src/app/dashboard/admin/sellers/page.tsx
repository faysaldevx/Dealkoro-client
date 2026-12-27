"use client";

import { BadgeCheck, FileText } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/dashboard/filter-bar";
import { PageTitle } from "@/components/dashboard/page-title";
import { UserActions } from "@/components/dashboard/user-actions";
import { UserCell, UserDetailsDialog, type AdminUser } from "@/components/dashboard/user-details";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/lib/types";

async function openDocument(id: string) {
  // Opened first, because browsers block windows that open after a wait.
  const tab = window.open("", "_blank");
  try {
    const url = URL.createObjectURL(await api.blob(`/seller-applications/admin/${id}/document`));
    if (tab) tab.location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    tab?.close();
    toast.error(errorMessage(err));
  }
}

export default function AdminSellersPage() {
  const { query } = useQueryParams();
  const pending = useApi<SellerApplication[]>("/seller-applications/admin/all?status=pending&limit=50");
  const sellers = useApi<AdminUser[]>(`/users?${query}&role=seller`);
  const [viewing, setViewing] = useState<string | null>(null);
  const { run } = useAction();
  const refresh = () => { pending.reload(); sellers.reload(); };
  const decide = (id: string, approve: boolean) => run(id, () => api.patch(`/seller-applications/admin/${id}`, { approve }), refresh);

  return (
    <>
      <PageTitle title="Sellers" />
      <h2 className="mb-3 text-xl font-semibold">Applications to review</h2>
      <DataTable
        rows={pending.data} error={pending.error} loading={pending.loading} onRetry={pending.reload}
        empty={{ icon: BadgeCheck, title: "No applications waiting" }}
        columns={[
          { header: "Applicant", cell: (a) => <><p className="font-semibold">{a.userId?.name ?? "Deleted user"}</p><p className="truncate text-sm text-muted">{a.userId?.email}</p></> },
          { header: "Business", cell: (a) => <><p className="font-semibold">{a.businessName}</p><p className="line-clamp-2 text-sm text-muted">{a.businessDescription}</p></> },
          { header: "Submitted", cell: (a) => formatDate(a.createdAt) },
          { header: "Document", cell: (a) => a.nidOrDocument?.contentType ? <Button size="sm" variant="outline" onClick={() => openDocument(a._id)}><FileText className="size-4" /> Open</Button> : "None" },
          {
            header: "Decision", className: "md:text-right",
            cell: (a) => (
              <div className="flex justify-end gap-2">
                <Button size="sm" onClick={() => decide(a._id, true)}>Approve</Button>
                <ConfirmDialog trigger={<Button size="sm" variant="dangerOutline">Reject</Button>} title="Reject this application?" description="The applicant is notified and can apply again." confirmLabel="Reject application" onConfirm={() => decide(a._id, false)} />
              </div>
            ),
          },
        ]}
      />
      <h2 className="mt-10 mb-3 text-xl font-semibold">Seller accounts</h2>
      <FilterBar>
        <FilterSearch placeholder="Search by name or email" />
        <FilterSelect name="sellerStatus" label="All statuses" options={[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected or suspended"]]} />
      </FilterBar>
      <DataTable
        rows={sellers.data} meta={sellers.meta} error={sellers.error} loading={sellers.loading} onRetry={sellers.reload}
        empty={{ icon: BadgeCheck, title: "No sellers match" }}
        columns={[
          { header: "Seller", cell: (u) => <UserCell user={u} /> },
          { header: "Business", cell: (u) => u.businessName || <span className="text-muted">Not given</span> },
          { header: "Status", cell: (u) => <div className="flex gap-1.5">{u.sellerStatus && <StatusBadge status={u.sellerStatus} />}{u.isBanned && <Badge tone="red">Banned</Badge>}</div> },
          { header: "Actions", className: "md:text-right", cell: (u) => <UserActions user={u} onView={() => setViewing(u._id)} onChange={refresh} /> },
        ]}
      />
      <UserDetailsDialog userId={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
