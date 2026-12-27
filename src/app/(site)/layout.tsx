import { Assistant } from "@/components/assistant/assistant";
import { WishlistProvider } from "@/components/listing/wishlist-provider";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { getOptionalUser } from "@/lib/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getOptionalUser();
  return (
    <WishlistProvider user={user}>
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
      <Assistant />
    </WishlistProvider>
  );
}
