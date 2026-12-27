import { ListingForm } from "@/components/dashboard/listing-form";
import { PageTitle } from "@/components/dashboard/page-title";

export default function CreateListingPage() {
  return (
    <>
      <PageTitle title="Create a listing" text="An admin reviews it first. You get a notification when it is live." />
      <ListingForm />
    </>
  );
}
