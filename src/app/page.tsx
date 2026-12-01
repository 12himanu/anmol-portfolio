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
import { getAwards, getBrands, getFeaturedProjects, getFeaturedVideos, getGallery, getPress, getProfile, getUpcomingProjects } from "@/lib/data";

export default async function HomePage() {
  const [profile, featured, upcoming, brands, gallery, awards, press, videos] = await Promise.all([
    getProfile(),
    getFeaturedProjects(),
    getUpcomingProjects(),
    getBrands(),
    getGallery(),
    getAwards(),
    getPress(),
    getFeaturedVideos(),
  ]);

  return (
    <>
      <Hero profile={profile} />
      <AboutTeaser profile={profile} />
      <Showreel profile={profile} />
      <SelectedWorks projects={featured} />
      <VideoWall videos={videos} index="04" />
      <QuoteScrub text={profile.quote.text} author={profile.quote.author} />
      <Brands brands={brands} />
      <GalleryPreview items={gallery} />
      <Recognition awards={awards.slice(0, 5)} press={press} />
      <Upcoming projects={upcoming} />
      <ContactCTA profile={profile} />
    </>
  );
}
