import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const anek = Anek_Bangla({ variable: "--font-anek", subsets: ["latin", "bengali"] });
const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["latin", "bengali"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Bechedaw.com: Community buy & sell marketplace", template: "%s | Bechedaw.com" },
  description:
    "Buy and sell second-hand phones, furniture, vehicles, books and more across Bangladesh, with verified sellers, reviewed listings and card payments.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
