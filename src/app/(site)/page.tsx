import { BadgeCheck, Bot, ClipboardCheck, CreditCard, MessageSquareText, PackageOpen, Shapes } from "lucide-react";
import { Suspense } from "react";
import { ListingCard, ListingGrid, ListingGridSkeleton } from "@/components/listing/listing-card";
import { CategoryTile } from "@/components/site/category-tile";
import { Hero } from "@/components/site/hero";
import { SectionHeading } from "@/components/site/section";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Stars } from "@/components/ui/stars";
import { tryGet } from "@/lib/server-api";
import type { Category, Listing, Review } from "@/lib/types";

const STEPS = [
  ["Create an account", "Sign up as a buyer or a seller. Sellers are verified by our team first."],
  ["Browse or list a product", "Search by price, place and condition, or post photos of what you want to sell."],
  ["Pay securely", "Pay by card through Stripe. The order is confirmed once the payment is verified."],
  ["Receive it and leave a review", "Mark the order delivered and tell others how the seller did."],
];

const REASONS = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Every seller submits an identity or business document and waits for approval." },
  { icon: ClipboardCheck, title: "Moderated listings", text: "Nothing goes public until an admin has looked at the photos, price and description." },
  { icon: CreditCard, title: "Secure payments", text: "Card details stay with Stripe. We check every payment with Stripe before confirming." },
  { icon: MessageSquareText, title: "Community reviews", text: "Only buyers who received their order can review, so ratings mean something." },
  { icon: Bot, title: "AI shopping assistant", text: "Describe what you need in English or Bangla. It searches the live listings for you." },
];

async function Featured() {
  const result = await tryGet<Listing[]>("/listings?featured=true&limit=8");
  if (!result?.data.length) {
    return (
      <EmptyState icon={PackageOpen} title={result ? "No featured listings yet" : "Listings are taking a break"} action={<ButtonLink href="/listings" variant="outline">Browse all listings</ButtonLink>}>
        {result ? "Our team picks new favourites regularly." : "We could not load them just now. Please refresh in a moment."}
      </EmptyState>
    );
  }
  return <ListingGrid>{result.data.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</ListingGrid>;
}

async function Categories() {
  const result = await tryGet<Category[]>("/categories");
  if (!result?.data.length) return <EmptyState icon={Shapes} title="Categories are not available right now" />;
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {result.data.slice(0, 6).map((category) => <CategoryTile key={category._id} category={category} />)}
    </div>
  );
}

async function Testimonials() {
  const result = await tryGet<Review[]>("/reviews/recent");
  if (!result?.data.length) return null;
  return (
    <section className="container-page pt-20">
      <SectionHeading title="What buyers say" text="Taken from reviews of delivered orders." />
      <div className="grid gap-5 md:grid-cols-3">
        {result.data.map((review) => (
          <figure key={review._id} className="flex flex-col rounded-card bg-white p-6 shadow-card">
            <Stars value={review.rating} />
            <blockquote className="mt-3 line-clamp-5 flex-1 text-lg">{review.comment}</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <Avatar name={review.reviewerId?.name ?? "Buyer"} src={review.reviewerId?.profileImage} />
              <span className="min-w-0">
                <span className="block font-semibold">{review.reviewerId?.name ?? "Former member"}</span>
                <span className="block truncate text-sm text-muted">Bought {review.listingId?.title ?? "an item"}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const popular = await tryGet<Listing[]>("/listings?featured=true&sort=popular&limit=3");
  return (
    <>
      <Hero listings={popular?.data ?? []} />

      <section className="container-page pt-16">
        <SectionHeading title="Featured listings" text="Hand-picked by our team this week." link={{ href: "/listings", label: "See all listings" }} />
        <Suspense fallback={<ListingGridSkeleton />}><Featured /></Suspense>
      </section>

      <section className="container-page pt-20">
        <SectionHeading title="Popular categories" link={{ href: "/categories", label: "All categories" }} />
        <Suspense fallback={<div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="aspect-4/3" />)}</div>}>
          <Categories />
        </Suspense>
      </section>

      <section className="mt-20 border-y border-line bg-white py-16">
        <div className="container-page">
          <SectionHeading title="How it works" />
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="price-tag text-xl">{i + 1}</span>
                <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page grid gap-10 pt-20 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">Why choose Bechedaw?</h2>
          <p className="mt-2 text-lg text-muted">Buying used should not feel like a gamble. These are the checks we put between you and a bad deal.</p>
        </div>
        <ul className="divide-y divide-line">
          {REASONS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 py-5 first:pt-0">
              <Icon className="mt-0.5 size-7 shrink-0 text-leaf" strokeWidth={1.75} aria-hidden />
              <div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Suspense fallback={null}><Testimonials /></Suspense>

      <section className="container-page pt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-marigold px-6 py-10 sm:px-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Got something gathering dust?</h2>
            <p className="mt-1 max-w-xl text-lg">Take a few photos, set your price and submit it. We review it, then buyers across the country can find it.</p>
          </div>
          <ButtonLink href="/become-a-seller" size="lg" className="bg-ink hover:bg-leaf-dark">Sell your first item</ButtonLink>
        </div>
      </section>
    </>
  );
}
