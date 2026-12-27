"use client";

import { Mail } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle } from "@/components/dashboard/page-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

type Message = { _id: string; name: string; email: string; subject: string; message: string; isRead: boolean; createdAt: string };

export default function AdminMessagesPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Message[]>(`/messages/admin?${query}`);
  const { busy, run } = useAction();
  return (
    <>
      <PageTitle title="Messages" text="Sent from the Contact page." />
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Mail, title: "No messages yet" }}
        columns={[
          { header: "From", cell: (m) => <><p className="font-semibold">{m.name}</p><a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="text-sm break-all text-leaf hover:underline">{m.email}</a></> },
          { header: "Message", className: "md:w-1/2", cell: (m) => <><p className="font-semibold">{m.subject}</p><p className="wrap-anywhere whitespace-pre-line">{m.message}</p></> },
          { header: "Received", cell: (m) => formatDateTime(m.createdAt) },
          { header: "Status", className: "md:text-right", cell: (m) => m.isRead ? <Badge>Read</Badge> : <Button size="sm" variant="outline" loading={busy === m._id} onClick={() => run(m._id, () => api.patch(`/messages/admin/${m._id}/read`), reload)}>Mark as read</Button> },
        ]}
      />
    </>
  );
}
