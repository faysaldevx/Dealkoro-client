"use client";

import { Clock3, FileUp } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/field";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/lib/types";

const MAX_MB = 3;

// Submit and track a seller application. Used by buyers and by sellers who are waiting for approval.
export function SellerApplicationPanel() {
  const { data, loading, error, reload } = useApi<SellerApplication | null>("/seller-applications/mine");
  const { busy, run } = useAction();
  const [fileError, setFileError] = useState("");

  if (loading) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (data?.status === "pending") {
    return (
      <div className="rounded-card bg-white p-6 shadow-card">
        <div className="flex items-center gap-3"><Clock3 className="size-7 text-leaf" aria-hidden /><h2 className="text-2xl font-bold">Your application is under review</h2></div>
        <p className="mt-2 text-muted">We will send you a notification once an admin has decided. You can keep shopping in the meantime.</p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-muted">Business name</dt><dd className="font-semibold">{data.businessName}</dd></div>
          <div><dt className="text-sm text-muted">Submitted</dt><dd className="font-semibold">{formatDate(data.createdAt)}</dd></div>
          <div><dt className="text-sm text-muted">Status</dt><dd className="mt-0.5"><StatusBadge status="pending" /></dd></div>
          <div><dt className="text-sm text-muted">Document</dt><dd className="truncate font-semibold">{data.nidOrDocument?.filename ?? "Received"}</dd></div>
        </dl>
      </div>
    );
  }

  return (
    <form
      className="grid gap-4 rounded-card bg-white p-6 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const file = form.get("document") as File;
        if (!file.size) return setFileError("Choose a document to upload.");
        if (file.size > MAX_MB * 1024 * 1024) return setFileError(`The document must be smaller than ${MAX_MB} MB.`);
        setFileError("");
        run("apply", () => api.post("/seller-applications", form), reload);
      }}
    >
      {data?.status === "rejected" && (
        <p className="rounded-lg bg-brick-tint px-4 py-3 text-brick">Your last application was not approved ({formatDate(data.reviewedAt ?? data.createdAt)}). Update your details and apply again.</p>
      )}
      <h2 className="text-2xl font-bold">Seller application</h2>
      <Input label="Business name" name="businessName" required minLength={2} maxLength={80} placeholder="Your shop name or your own name" />
      <Textarea label="What will you sell?" name="businessDescription" required minLength={20} maxLength={1000} hint="A sentence or two about your items and where you are based." />
      <div>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line p-4 hover:border-leaf has-focus-visible:outline-2 has-focus-visible:outline-leaf">
          <FileUp className="size-6 shrink-0 text-leaf" aria-hidden />
          <span className="min-w-0">
            <span className="block font-semibold">NID or business document</span>
            <span className="block text-sm text-muted">JPG, PNG, WebP or PDF, up to {MAX_MB} MB. Only admins can see it.</span>
            <input type="file" name="document" accept="image/jpeg,image/png,image/webp,application/pdf" className="mt-2 block w-full text-sm" />
          </span>
        </label>
        {fileError && <p role="alert" className="mt-1.5 text-sm text-brick">{fileError}</p>}
      </div>
      <Button type="submit" loading={busy === "apply"} className="justify-self-start">Submit application</Button>
    </form>
  );
}
