import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/layout/Cursor";
import Preloader, { introScript } from "@/components/layout/Preloader";
import { getProfile } from "@/lib/data";
import { site } from "@/lib/site";
import { personJsonLd } from "@/lib/seo";
import JsonLd from "@/components/ui/JsonLd";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  keywords: ["Anmol KC", "actor", "Nepali actor", "filmography", "showreel", "Kathmandu"],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
    title: site.title,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0a09",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`.preloader{display:none!important}[data-reveal]{visibility:visible!important}`}</style>
        </noscript>
        <JsonLd data={personJsonLd(profile)} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[300] rounded bg-paper px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <SmoothScroll>
          <Preloader name={profile.name} />
          <Navbar name={profile.name} socials={profile.socials} email={profile.contacts[0].email} />
          <main id="main">{children}</main>
          <Footer profile={profile} />
          <Cursor />
        </SmoothScroll>
        <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden>
          <div className="grain" />
        </div>
      </body>
    </html>
  );
}
