import { Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Logo } from "./logo";
import { Newsletter } from "./newsletter";

const COLUMNS = [
  { title: "Marketplace", links: [["Browse listings", "/listings"], ["Categories", "/categories"], ["Become a seller", "/become-a-seller"]] },
  { title: "Company", links: [["About us", "/about"], ["Contact", "/contact"], ["Terms", "/terms"]] },
];
const SOCIAL = [
  { label: "Facebook", href: "https://www.facebook.com", icon: FaFacebookF },
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "Instagram", href: "https://www.instagram.com", icon: FaInstagram },
  { label: "YouTube", href: "https://www.youtube.com", icon: FaYoutube },
];

export function Footer() {
  return (
    <footer className="no-print mt-20 bg-ink text-white/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.5fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs">A community marketplace for giving good things a second owner, anywhere in Bangladesh.</p>
          <ul className="mt-5 flex gap-2">
            {SOCIAL.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-lg bg-white/10 text-white hover:bg-marigold hover:text-ink">
                  <Icon aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-semibold text-white">{column.title}</h2>
            <ul className="mt-4 grid gap-2.5">
              {column.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-marigold">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="font-semibold text-white">New listings by email</h2>
          <Newsletter />
          <address className="mt-6 grid gap-2 not-italic">
            <span className="flex items-center gap-2"><MapPin className="size-4" aria-hidden /> Dhaka, Bangladesh</span>
            <Link href="/contact" className="flex items-center gap-2 hover:text-marigold"><Mail className="size-4" aria-hidden /> Send us a message</Link>
          </address>
        </div>
      </div>
      <div className="border-t border-white/15 py-5 text-center text-sm">
        © {new Date().getFullYear()} Bechedaw.com. A student project. Payments run in test mode.
      </div>
    </footer>
  );
}
