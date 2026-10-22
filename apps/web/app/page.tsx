import Navbar from "@/components/fest/Navbar";
import FestHero from "@/components/fest/FestHero";
import EventsSection from "@/components/fest/EventsSection";
import PostcardGallery from "@/components/past-gallery/PostcardGallery";
import SponsorsSection from "@/components/sponsors/SponsorsSection";
// import CastleEntrance from "@/components/castle-entrance/CastleEntrance"; // castle page temporarily removed
import StackedSection from "@/components/fest/StackedSection";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      {/* fixed navbar: the Damru logo shrinks into it as you scroll away from the hero */}
      <Navbar />
      {/* one-screen pages are pinned and the next page slides up over them; the navbar is a solid-backed glass bar above them */}
      <StackedSection z={1} pin spacer="20vh">
        <FestHero />
      </StackedSection>
      <StackedSection z={2} pin belowNav spacer="45vh">
        <EventsSection />
      </StackedSection>
      <StackedSection z={3} pin tall belowNav>
        <PostcardGallery />
      </StackedSection>
      <StackedSection z={4}>
        <SponsorsSection />
      </StackedSection>
      {/* castle page temporarily removed
      <StackedSection z={5}>
        <CastleEntrance />
      </StackedSection>
      */}
    </main>
  );
}
