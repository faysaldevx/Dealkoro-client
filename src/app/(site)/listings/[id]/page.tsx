import type { Metadata } from "next";
import { CalendarDays, Eye, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Gallery } from "@/components/listing/gallery";
import { ListingCard, ListingGrid } from "@/components/listing/listing-card";
import { ViewCounter } from "@/components/listing/view-counter";
import { WishlistButton } from "@/components/listing/wishlist-button";
import { SectionHeading } from "@/components/site/section";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Stars } from "@/components/ui/stars";
import { ApiError } from "@/lib/api";
import { CONDITIONS, conditionLabel, formatDate, taka } from "@/lib/format";
import { serverGet, tryGet } from "@/lib/server-api";
import { getServerToken, getOptionalUser } from "@/lib/session";
import type { Listing, ListingDetail, Review } from "@/lib/types";

const getListing = cache(async (id: string) => {
  // Signed in, so that sellers and admins can preview listings that are not live yet.
  const token = await getServerToken().catch(() => null);
  try {
    return (await serverGet<ListingDetail>(`/listings/${encodeURIComponent(id)}`, token)).data;
  } catch (err) {
    if (err instanceof ApiError && [400, 404].includes(err.status)) return null;
    throw err;
  }
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return { title: "Listing not found" };
  return {
    title: `${listing.title}, ${taka(listing.price)}`,
    description: listing.description.slice(0, 160),
    openGraph: { images: listing.images.slice(0, 1) },
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  const [listing, user] = await Promise.all([getListing(id), getOptionalUser()]);
  if (!listing) notFound();

  const seller = listing.sellerId;
  const [reviews, related] = await Promise.all([
    seller ? tryGet<Review[]>(`/reviews/seller/${seller._id}?limit=4`) : null,
    listing.categoryId ? tryGet<Listing[]>(`/listings?category=${listing.categoryId._id}&limit=5`) : null,
  ]);
  const others = related?.data.filter((item) => item._id !== listing._id).slice(0, 4) ?? [];
  const isOwner = user?.id === seller?._id;
  const isLive = ["approved", "active"].includes(listing.status);

  return (
    <div className="container-page pt-6">
      <ViewCounter listingId={listing._id} />
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
        <Link href="/listings" className="hover:text-leaf">Listings</Link>
        {listing.categoryId && (
          <> / <Link href={`/listings?category=${listing.categoryId._id}`} className="hover:text-leaf">{listing.categoryId.name}</Link></>
        )}
      </nav>
      {/* On phones the price and Buy button come right after the photos. */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0"><Gallery images={listing.images} title={listing.title} /></div>

        <div className="min-w-0 max-lg:order-last">
          <section>
            <h2 className="text-2xl font-bold">Description</h2>
            <p className="mt-2 max-w-prose text-lg wrap-anywhere whitespace-pre-line">{listing.description}</p>
          </section>
          <section className="mt-10">
            <h2 className="text-2xl font-bold">Seller reviews</h2>
            {reviews?.data.length ? (
              <ul className="mt-3 divide-y divide-line">
                {reviews.data.map((review) => (
                  <li key={review._id} className="py-4">
                    <div className="flex flex-wrap items-center gap-x-3">
                      <Stars value={review.rating} />
                      <span className="font-semibold">{review.reviewerId?.name ?? "Former member"}</span>
                      <span className="text-sm text-muted">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="mt-1 wrap-anywhere">{review.comment}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-muted">No reviews yet. Buyers can review this seller after delivery.</p>
            )}
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="rounded-card bg-white p-6 shadow-card">
            {(!isLive || isOwner) && <div className="mb-3"><StatusBadge status={listing.status} /></div>}
            <h1 className="text-3xl leading-tight font-bold">{listing.title}</h1>
            <p className="price-tag mt-4 text-3xl">{taka(listing.price)}</p>
            <dl className="mt-5 grid gap-2.5">
              <div>
                <dt className="sr-only">Condition</dt>
                <dd><strong>{conditionLabel(listing.condition)}</strong><span className="text-muted">. {CONDITIONS.find((c) => c.value === listing.condition)?.hint}</span></dd>
              </div>
              <div className="flex items-center gap-2"><dt><MapPin className="size-4.5 text-muted" aria-label="Location" /></dt><dd>{listing.location}</dd></div>
              <div className="flex items-center gap-2"><dt><CalendarDays className="size-4.5 text-muted" aria-label="Listed" /></dt><dd>Listed {formatDate(listing.createdAt)}</dd></div>
              <div className="flex items-center gap-2"><dt><Eye className="size-4.5 text-muted" aria-label="Views" /></dt><dd>{listing.views} views</dd></div>
            </dl>

            <div className="mt-6 grid gap-3">
              {isOwner ? (
                <ButtonLink href="/dashboard/seller/listings" variant="outline">Manage this listing</ButtonLink>
              ) : user?.role === "admin" ? (
                <ButtonLink href="/dashboard/admin/listings" variant="outline">Moderate listings</ButtonLink>
              ) : listing.isAvailable ? (
                <ButtonLink href={`/checkout/${listing._id}`} size="lg">Buy now</ButtonLink>
              ) : isLive ? (
                <>
                  <p className="rounded-lg bg-marigold-tint px-4 py-3">Someone is checking out with this item. If they do not pay, it becomes available again within about 35 minutes.</p>
                  {/* The hold may be this buyer's own unfinished checkout. */}
                  {user && <ButtonLink href={`/checkout/${listing._id}`} variant="outline">Continue my checkout</ButtonLink>}
                </>
              ) : (
                <p className="rounded-lg bg-paper px-4 py-3 font-semibold">{listing.status === "sold" ? "This item has been sold." : "This listing is not live."}</p>
              )}
              {!isOwner && isLive && <WishlistButton listingId={listing._id} withLabel />}
            </div>
            <p className="mt-5 flex gap-2 text-sm text-muted"><ShieldCheck className="size-5 shrink-0 text-leaf" aria-hidden /> Paid by card through Stripe. You can request a refund up to 7 days after delivery.</p>
          </div>

          {seller && (
            <div className="mt-5 rounded-card bg-white p-6 shadow-card">
              <div className="flex items-center gap-3">
                <Avatar name={seller.businessName || seller.name} src={seller.profileImage} className="size-12 text-xl" />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{seller.businessName || seller.name}</h2>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    {listing.sellerRating.count ? (
                      <><Stars value={listing.sellerRating.average} /> {listing.sellerRating.average} ({listing.sellerRating.count})</>
                    ) : "New seller, no ratings yet"}
                  </p>
                </div>
              </div>
              {seller.businessDescription && <p className="mt-3 text-muted">{seller.businessDescription}</p>}
              {seller.createdAt && <p className="mt-2 text-sm text-muted">Member since {formatDate(seller.createdAt)}</p>}
            </div>
          )}
        </aside>
      </div>

      {others.length > 0 && (
        <section className="pt-16">
          <SectionHeading title={`More in ${listing.categoryId?.name}`} />
          <ListingGrid>{others.map((item) => <ListingCard key={item._id} listing={item} />)}</ListingGrid>
        </section>
      )}
    </div>
  );
}
