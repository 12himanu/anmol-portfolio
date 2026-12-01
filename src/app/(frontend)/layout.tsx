import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/layout/Cursor";
import Preloader from "@/components/layout/Preloader";
import { introScript } from "@/components/layout/intro";
import { getProfile, getSettings } from "@/lib/data";
import { personJsonLd, websiteJsonLd } from "@/lib/seo";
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

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.siteUrl),
    title: { default: s.metaTitle, template: s.titleTemplate },
    description: s.metaDescription,
    applicationName: s.siteName,
    authors: [{ name: s.siteName }],
    keywords: s.keywords,
    openGraph: {
      type: "website",
      siteName: s.siteName,
      locale: "en_US",
      url: "/",
      title: s.metaTitle,
      description: s.metaDescription,
      ...(s.ogImage ? { images: [{ url: s.ogImage.src, width: s.ogImage.width, height: s.ogImage.height }] } : {}),
    },
    twitter: { card: "summary_large_image", title: s.metaTitle, description: s.metaDescription, ...(s.twitterHandle ? { creator: s.twitterHandle, site: s.twitterHandle } : {}) },
    alternates: { canonical: "/" },
    robots: s.noIndex ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1 },
    ...(s.googleVerification ? { verification: { google: s.googleVerification } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0a09",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [profile, settings] = await Promise.all([getProfile(), getSettings()]);
  const fx = settings.experience;

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript(fx.preloader) }} />
        <noscript>
          <style>{`.preloader{display:none!important}[data-reveal]{visibility:visible!important}`}</style>
        </noscript>
        <JsonLd data={personJsonLd(profile, settings.siteUrl)} />
        <JsonLd data={websiteJsonLd(settings)} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[300] rounded bg-paper px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <SmoothScroll enabled={fx.smoothScroll}>
          {fx.preloader && <Preloader name={profile.name} />}
          <Navbar name={profile.name} socials={profile.socials} email={profile.contacts[0]?.email ?? ""} nav={settings.nav} />
          <main id="main">{children}</main>
          <Footer profile={profile} nav={settings.nav} note={settings.footerNote} />
          {fx.customCursor && <Cursor />}
        </SmoothScroll>
        {fx.grain && (
          <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden>
            <div className="grain" />
          </div>
        )}
      </body>
    </html>
  );
}
