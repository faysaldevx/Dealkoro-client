"use client";

import { ImagePlus, Shapes } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { DataTable } from "@/components/dashboard/data-table";
import { ItemCell } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/field";
import { checkImage, IMAGE_TYPES } from "@/components/ui/image-picker";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";

function CategoryForm({ category, onDone }: { category?: Category; onDone: () => void }) {
  const { busy, run } = useAction();
  const [image, setImage] = useState(category?.image ?? "");
  return (
    <form className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const body = { name: form.get("name"), description: form.get("description"), image, isActive: form.get("isActive") === "on" };
      run("save", () => (category ? api.put(`/categories/${category._id}`, body) : api.post("/categories", body)), onDone);
    }}>
      <Input label="Name" name="name" required minLength={2} maxLength={50} defaultValue={category?.name} />
      <Textarea label="Description" name="description" rows={2} maxLength={300} defaultValue={category?.description} />
      <label className="flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-line p-3 hover:border-leaf has-focus-visible:outline-2 has-focus-visible:outline-leaf">
        <span className="relative grid h-16 w-21 shrink-0 place-items-center overflow-hidden rounded-md bg-leaf-tint text-leaf">
          {image ? <Image src={image} alt="" fill sizes="84px" className="object-cover" /> : <ImagePlus className="size-6" aria-hidden />}
        </span>
        <span><span className="block font-semibold">{busy === "upload" ? "Uploading…" : image ? "Change image" : "Add image"}</span><span className="text-sm text-muted">JPG, PNG or WebP, up to 4 MB</span></span>
        <input type="file" accept={IMAGE_TYPES} className="sr-only" onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const problem = checkImage(file);
          if (problem) return void toast.error(problem);
          run("upload", async () => { setImage(await api.uploadImage(file)); return {}; });
        }} />
      </label>
      <label className="flex items-center gap-2.5"><input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? true} className="size-4.5 accent-leaf" /> Show this category to visitors</label>
      <Button type="submit" loading={busy === "save"} disabled={busy === "upload"}>{category ? "Save changes" : "Create category"}</Button>
    </form>
  );
}

export default function AdminCategoriesPage() {
  const { data, error, loading, reload } = useApi<Category[]>("/categories/all");
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const { run } = useAction();
  return (
    <>
      <PageTitle title="Categories" action={<Button onClick={() => setEditing("new")}>Add category</Button>} />
      <DataTable
        rows={data} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Shapes, title: "No categories yet", text: "Add one so sellers can file their listings." }}
        columns={[
          { header: "Category", cell: (c) => <ItemCell title={c.name} image={c.image || undefined} sub={c.description} /> },
          { header: "Listings", cell: (c) => <span className="tabular-nums">{c.listingCount}</span> },
          { header: "Status", cell: (c) => <Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? "Visible" : "Hidden"}</Badge> },
          {
            header: "Actions", className: "md:text-right",
            cell: (c) => (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(c)}>Edit</Button>
                <ConfirmDialog trigger={<Button size="sm" variant="dangerOutline">Delete</Button>} title={`Delete ${c.name}?`} description="Only categories without listings can be deleted. Hide the category if it is still in use." confirmLabel="Delete category" onConfirm={() => run(c._id, () => api.delete(`/categories/${c._id}`), reload)} />
              </div>
            ),
          },
        ]}
      />
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)} title={editing === "new" ? "Add category" : "Edit category"}>
        {editing && <CategoryForm category={editing === "new" ? undefined : editing} onDone={() => { setEditing(null); reload(); }} />}
      </Dialog>
    </>
  );
}
