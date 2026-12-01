import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import type { HomeSectionKey } from "@/types";
import Hero from "@/components/sections/Hero";
import AboutTeaser from "@/components/sections/AboutTeaser";
import Showreel from "@/components/sections/Showreel";
import SelectedWorks from "@/components/sections/SelectedWorks";
import VideoWall from "@/components/sections/VideoWall";
import QuoteScrub from "@/components/sections/QuoteScrub";
import Brands from "@/components/sections/Brands";
import GalleryPreview from "@/components/sections/GalleryPreview";
import Recognition from "@/components/sections/Recognition";
import Upcoming from "@/components/sections/Upcoming";
import ContactCTA from "@/components/sections/ContactCTA";
import {
  getAwards,
  getBrands,
  getFeaturedProjects,
  getFeaturedVideos,
  getGallery,
  getPage,
  getPress,
  getProfile,
  getSettings,
  getUpcomingProjects,
} from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, page, profile] = await Promise.all([getSettings(), getPage("home"), getProfile()]);
  return buildMetadata(settings, { path: "/", seo: page.seo, fallback: { title: settings.metaTitle, description: profile.shortBio }, type: "profile" });
}

export default async function HomePage() {
  const [profile, settings, page, featured, upcoming, brands, gallery, awards, press, videos] = await Promise.all([
    getProfile(),
    getSettings(),
    getPage("home"),
    getFeaturedProjects(),
    getUpcomingProjects(),
    getBrands(),
    getGallery(),
    getAwards(),
    getPress(),
    getFeaturedVideos(),
  ]);

  const heroProfile = settings.experience.heroVideo ? profile : { ...profile, heroVideo: undefined };

  // Numbered sections get their index from the order chosen in the dashboard
  const numbered: HomeSectionKey[] = ["about", "showreel", "works", "watch", "brands", "gallery", "recognition", "upcoming"];
  const visible = page.sections.filter((s) => {
    if (s === "works") return featured.length > 0;
    if (s === "watch") return videos.length > 0;
    if (s === "upcoming") return upcoming.length > 0;
    if (s === "brands") return brands.length > 0;
    if (s === "gallery") return gallery.length > 0;
    if (s === "recognition") return awards.length + press.length > 0;
    if (s === "quote") return Boolean(profile.quote.text);
    return true;
  });
  const indexOf = (s: HomeSectionKey) => String(visible.filter((v) => numbered.includes(v)).indexOf(s) + 1).padStart(2, "0");

  const render: Record<HomeSectionKey, () => ReactNode> = {
    about: () => <AboutTeaser profile={profile} index={indexOf("about")} />,
    showreel: () => <Showreel profile={profile} index={indexOf("showreel")} />,
    works: () => <SelectedWorks projects={featured} index={indexOf("works")} />,
    watch: () => <VideoWall videos={videos} index={indexOf("watch")} />,
    quote: () => <QuoteScrub text={profile.quote.text} author={profile.quote.author} />,
    brands: () => <Brands brands={brands} index={indexOf("brands")} />,
    gallery: () => <GalleryPreview items={gallery} index={indexOf("gallery")} />,
    recognition: () => <Recognition awards={awards.slice(0, 5)} press={press} index={indexOf("recognition")} />,
    upcoming: () => <Upcoming projects={upcoming} index={indexOf("upcoming")} />,
    contact: () => <ContactCTA profile={profile} />,
  };

  return (
    <>
      <Hero profile={heroProfile} />
      {visible.map((s) => (
        <Fragment key={s}>{render[s]()}</Fragment>
      ))}
    </>
  );
}
