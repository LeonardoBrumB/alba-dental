import type { Metadata } from "next";
import { Figtree, Instrument_Serif } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { clinic } from "@/config/clinic";
import SmoothScroll from "@/components/SmoothScroll";
import TextFx from "@/components/TextFx";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const display = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const sans = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: { default: `${clinic.name} | Gentle dentistry with online booking`, template: `%s | ${clinic.name}` },
  description: clinic.description,
  openGraph: { title: clinic.name, description: clinic.description, type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme={clinic.theme} className={`${display.variable} ${sans.variable}`}>
      <body>
        <SmoothScroll />
        <TextFx variant="mask" />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-paper">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
