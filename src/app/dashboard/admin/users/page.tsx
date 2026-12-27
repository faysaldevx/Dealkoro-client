"use client";

import { Users } from "lucide-react";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/dashboard/filter-bar";
import { PageTitle } from "@/components/dashboard/page-title";
import { UserActions } from "@/components/dashboard/user-actions";
import { UserCell, UserDetailsDialog, type AdminUser } from "@/components/dashboard/user-details";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { formatDate } from "@/lib/format";

const ROLE = { user: "Buyer", seller: "Seller", admin: "Admin" };

export default function AdminUsersPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<AdminUser[]>(`/users?${query}`);
  const [viewing, setViewing] = useState<string | null>(null);
  return (
    <>
      <PageTitle title="Users" />
      <FilterBar>
        <FilterSearch placeholder="Search by name or email" />
        <FilterSelect name="role" label="All roles" options={[["user", "Buyers"], ["seller", "Sellers"], ["admin", "Admins"]]} />
        <FilterSelect name="banned" label="Any status" options={[["false", "Active"], ["true", "Banned"]]} />
      </FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Users, title: "No users match", text: "Try another name, email or filter." }}
        columns={[
          { header: "User", cell: (u) => <UserCell user={u} /> },
          { header: "Role", cell: (u) => <div className="flex flex-wrap gap-1.5"><Badge tone={u.role === "admin" ? "blue" : "gray"}>{ROLE[u.role]}</Badge>{u.sellerStatus && <StatusBadge status={u.sellerStatus} />}</div> },
          { header: "Joined", cell: (u) => formatDate(u.createdAt) },
          { header: "Status", cell: (u) => u.isBanned ? <Badge tone="red">Banned</Badge> : <Badge tone="green">Active</Badge> },
          { header: "Actions", className: "md:text-right", cell: (u) => <UserActions user={u} onView={() => setViewing(u._id)} onChange={reload} /> },
        ]}
      />
      <UserDetailsDialog userId={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
