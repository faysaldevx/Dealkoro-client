"use client";

import { ImagePlus, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { checkImage, IMAGE_TYPES } from "@/components/ui/image-picker";
import { useApi } from "@/hooks/use-api";
import { api, ApiError, errorMessage } from "@/lib/api";
import { CONDITIONS } from "@/lib/format";
import type { Category, Listing } from "@/lib/types";

const MAX_IMAGES = 6;

export function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const categories = useApi<Category[]>("/categories");
  const [images, setImages] = useState(listing?.images ?? []);
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const addFiles = async (files: File[]) => {
    const room = MAX_IMAGES - images.length;
    if (files.length > room) toast.error(`You can add up to ${MAX_IMAGES} photos.`);
    const accepted = files.slice(0, room).filter((file) => {
      const problem = checkImage(file);
      if (problem) toast.error(`${file.name}: ${problem}`);
      return !problem;
    });
    setUploading(accepted.length);
    await Promise.all(
      accepted.map((file) =>
        api.uploadImage(file).then((url) => setImages((list) => [...list, url]), (err) => toast.error(errorMessage(err))).finally(() => setUploading((n) => n - 1)),
      ),
    );
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!images.length) return setErrors({ images: "Add at least one photo." });
    setErrors({});
    setBusy(true);
    const body = { ...Object.fromEntries(form), price: Number(form.get("price")), images };
    try {
      const { message } = listing ? await api.put(`/listings/${listing._id}`, body) : await api.post("/listings", body);
      toast.success(message ?? "Saved.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      if (err instanceof ApiError) setErrors(Object.fromEntries(err.details.map((d) => [d.field.split(".")[0], d.message])));
      toast.error(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5 rounded-card bg-white p-6 shadow-card sm:grid-cols-2">
      <div className="sm:col-span-2">
        <p className="text-sm font-semibold" id="photos-label">Photos</p>
        <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6" role="group" aria-labelledby="photos-label">
          {images.map((src, i) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-lg bg-line">
              <Image src={src} alt={`Photo ${i + 1}`} fill sizes="120px" className="object-cover" />
              {i === 0 && <span className="absolute inset-x-0 bottom-0 bg-ink/75 text-center text-xs text-white">Cover</span>}
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setImages(images.filter((s) => s !== src))} className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-white shadow-card hover:text-brick"><X className="size-4" /></button>
            </div>
          ))}
          {Array.from({ length: uploading }, (_, i) => <div key={i} role="status" aria-label="Uploading photo" className="grid aspect-square place-items-center rounded-lg bg-leaf-tint"><LoaderCircle className="size-5 animate-spin text-leaf" /></div>)}
          {images.length + uploading < MAX_IMAGES && (
            <label className="grid aspect-square cursor-pointer place-content-center justify-items-center gap-1 rounded-lg border border-dashed border-line text-sm text-muted hover:border-leaf hover:text-leaf has-focus-visible:outline-2 has-focus-visible:outline-leaf">
              <ImagePlus className="size-6" aria-hidden /> Add
              <input type="file" accept={IMAGE_TYPES} multiple className="sr-only" aria-label="Add photos" onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
            </label>
          )}
        </div>
        <p className={`mt-1.5 text-sm ${errors.images ? "text-brick" : "text-muted"}`}>{errors.images ?? `Up to ${MAX_IMAGES} photos. The first one is the cover.`}</p>
      </div>
      <div className="sm:col-span-2"><Input label="Title" name="title" required minLength={5} maxLength={100} defaultValue={listing?.title} error={errors.title} placeholder="iPhone 11, 128GB, black" /></div>
      <div className="sm:col-span-2"><Textarea label="Description" name="description" rows={6} required minLength={20} maxLength={3000} defaultValue={listing?.description} error={errors.description} hint="Age, what is included, and any faults. Honest descriptions get better reviews." /></div>
      <Select key={categories.data ? "ready" : "loading"} label="Category" name="categoryId" required defaultValue={listing?.categoryId?._id ?? ""} error={errors.categoryId ?? categories.error}>
        <option value="" disabled>{categories.loading ? "Loading…" : "Choose a category"}</option>
        {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </Select>
      <Select label="Condition" name="condition" required defaultValue={listing?.condition ?? ""} error={errors.condition}>
        <option value="" disabled>Choose a condition</option>
        {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}: {c.hint}</option>)}
      </Select>
      <Input label="Price (৳)" name="price" type="number" inputMode="numeric" required min={100} max={999999} step={1} defaultValue={listing?.price} error={errors.price} hint="Between ৳100 and ৳999,999" />
      <Input label="Location" name="location" required minLength={2} maxLength={80} defaultValue={listing?.location} error={errors.location} placeholder="Mirpur, Dhaka" />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" loading={busy} disabled={uploading > 0}>{listing ? "Save changes" : "Submit for approval"}</Button>
        <ButtonLink href="/dashboard/seller/listings" variant="ghost">Cancel</ButtonLink>
        {listing && <p className="text-sm text-muted">Edited listings are reviewed again before they go live.</p>}
      </div>
    </form>
  );
}
