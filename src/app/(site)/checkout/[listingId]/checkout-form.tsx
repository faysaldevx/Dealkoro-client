"use client";

import { Lock } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/field";
import { useApi } from "@/hooks/use-api";
import { api, ApiError, errorMessage } from "@/lib/api";
import { conditionLabel, taka } from "@/lib/format";
import type { Listing, Profile } from "@/lib/types";

export function CheckoutForm({ listing }: { listing: Listing }) {
  const profile = useApi<Profile>("/auth/me");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const shippingAddress = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    setFields({});
    try {
      // Only the listing id and the address are sent. The server decides the price.
      const { data } = await api.post<{ url: string }>("/payments/checkout", { listingId: listing._id, shippingAddress });
      window.location.assign(data.url);
    } catch (err) {
      if (err instanceof ApiError) setFields(Object.fromEntries(err.details.map((d) => [d.field.split(".").pop(), d.message])));
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl font-bold">Checkout</h1>
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        {profile.loading ? (
          <Skeleton className="h-96" />
        ) : profile.error ? (
          <ErrorState message={profile.error} onRetry={profile.reload} />
        ) : (
          <form onSubmit={submit} className="grid gap-4 rounded-card bg-white p-6 shadow-card sm:grid-cols-2">
            <h2 className="text-2xl font-bold sm:col-span-2">Delivery address</h2>
            {error && <p role="alert" className="rounded-lg bg-brick-tint px-4 py-3 text-brick sm:col-span-2">{error}</p>}
            <Input label="Recipient name" name="fullName" required maxLength={80} autoComplete="name" defaultValue={profile.data?.name} error={fields.fullName} />
            <Input label="Mobile number" name="phone" type="tel" required autoComplete="tel" placeholder="01712345678" defaultValue={profile.data?.phone} error={fields.phone} />
            <div className="sm:col-span-2">
              <Input label="Address" name="address" required maxLength={200} autoComplete="street-address" placeholder="House, road, area" defaultValue={profile.data?.address} error={fields.address} />
            </div>
            <Input label="City or district" name="city" required maxLength={60} autoComplete="address-level2" error={fields.city} />
            <div className="sm:col-span-2"><Textarea label="Note for the seller (optional)" name="note" rows={2} maxLength={300} /></div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button type="submit" size="lg" loading={busy}><Lock className="size-4.5" aria-hidden /> Pay {taka(listing.price)}</Button>
              <ButtonLink href={`/listings/${listing._id}`} variant="ghost" size="lg">Back to listing</ButtonLink>
            </div>
            <p className="text-sm text-muted sm:col-span-2">You will enter your card on Stripe’s secure page. The item is held for you for about 30 minutes.</p>
          </form>
        )}
        <aside className="rounded-card bg-white p-6 shadow-card">
          <h2 className="text-2xl font-bold">Your order</h2>
          <div className="mt-4 flex gap-4">
            <span className="relative h-20 w-26 shrink-0 overflow-hidden rounded-lg"><Image src={listing.images[0]} alt="" fill sizes="104px" className="object-cover" /></span>
            <div className="min-w-0">
              <p className="leading-snug font-semibold">{listing.title}</p>
              <p className="text-sm text-muted">{conditionLabel(listing.condition)}, {listing.location}</p>
              <p className="text-sm text-muted">Sold by {listing.sellerId?.businessName || listing.sellerId?.name}</p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-lg">
            <span>Total</span><strong className="font-display text-2xl">{taka(listing.price)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
