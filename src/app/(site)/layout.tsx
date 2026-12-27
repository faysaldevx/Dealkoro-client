import { Assistant } from "@/components/assistant/assistant";
import { WishlistProvider } from "@/components/listing/wishlist-provider";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { getSessionUser } from "@/lib/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Public pages stay up even if the session lookup fails.
  const user = await getSessionUser().catch(() => null);
  return (
    <WishlistProvider user={user}>
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
      <Assistant />
    </WishlistProvider>
  );
}
