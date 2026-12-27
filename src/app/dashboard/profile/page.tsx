"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/field";
import { AvatarPicker } from "@/components/ui/image-picker";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";

function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { busy, run } = useAction();
  const [photo, setPhoto] = useState<File | null>(null);
  const isSeller = profile.role === "seller";
  return (
    <form
      className="grid max-w-2xl gap-4 rounded-card bg-white p-6 shadow-card sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        const values: Record<string, FormDataEntryValue> = Object.fromEntries(new FormData(event.currentTarget));
        run("save", async () => {
          if (photo) values.profileImage = await api.uploadImage(photo);
          return api.patch("/auth/me", values);
        }, () => router.refresh());
      }}
    >
      <div className="sm:col-span-2"><AvatarPicker file={photo} current={profile.profileImage} onPick={setPhoto} /></div>
      <Input label="Name" name="name" required minLength={2} maxLength={80} defaultValue={profile.name} autoComplete="name" />
      <Input label="Email" value={profile.email} disabled readOnly hint="Your email cannot be changed." />
      <Input label="Mobile number" name="phone" type="tel" defaultValue={profile.phone} placeholder="01712345678" pattern="(\+?88)?01[3-9][0-9]{8}" title="A Bangladeshi mobile number, such as 01712345678" autoComplete="tel" />
      <Input label="Address" name="address" maxLength={200} defaultValue={profile.address} autoComplete="street-address" />
      {isSeller && (
        <>
          <div className="sm:col-span-2"><Input label="Business name" name="businessName" maxLength={80} defaultValue={profile.businessName} /></div>
          <div className="sm:col-span-2"><Textarea label="Business description" name="businessDescription" maxLength={1000} defaultValue={profile.businessDescription} hint="Shown to buyers on your listings." /></div>
        </>
      )}
      <Button type="submit" loading={busy === "save"} className="justify-self-start">Save changes</Button>
    </form>
  );
}

export default function ProfilePage() {
  const { data, error, loading, reload } = useApi<Profile>("/auth/me");
  return (
    <>
      <PageTitle title="Profile" text="Your phone and address are filled in for you at checkout." />
      {loading ? <Skeleton className="h-96 max-w-2xl" /> : error || !data ? <ErrorState message={error ?? ""} onRetry={reload} /> : <ProfileForm profile={data} />}
    </>
  );
}
