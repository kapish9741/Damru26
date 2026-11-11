import Navbar from "@/components/fest/Navbar";
import FestHero from "@/components/fest/FestHero";
import EventsSection from "@/components/fest/EventsSection";
import SponsorsSection from "@/components/sponsors/SponsorsSection";
import PostcardGallery from "@/components/past-gallery/PostcardGallery";
import Footer from "@/components/fest/Footer";
import StackedSection from "@/components/fest/StackedSection";
import GameIntro from "@/components/fest/GameIntro";
import JsonLd from "@/components/seo/JsonLd";
import SectionTracker from "@/components/analytics/SectionTracker";
import GeneralPassSection from "@/components/pass/GeneralPassSection";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      {/* Schema.org structured data */}
      <JsonLd />
      {/* Track 50% visibility for key sections */}
      <SectionTracker />
      {/* the site opens on the campus game (after the intro loader), with Register Now and Skip to Website on top */}
      <GameIntro />
      {/* fixed navbar: the Damru logo shrinks into it as you scroll away from the hero */}
      <Navbar />
      {/* each page carries a base colour of its own, so nothing ever shows the near-black page behind while art loads */}
      {/* one-screen pages are pinned and the next page slides up over them; the navbar is a solid-backed glass bar above them */}
      <StackedSection z={1} pin spacer="20vh" bg="linear-gradient(to bottom, #2b1030, #7a3326 60%, #b85a2a)">
        <FestHero />
      </StackedSection>
      <StackedSection z={2} pin belowNav spacer="45vh" bg="linear-gradient(to bottom, #2b1030, #5b2230 55%, #a24a2a)">
        <EventsSection />
      </StackedSection>
      <StackedSection z={3} pin tall belowNav spacer="25vh" bg="#180c14">
        <SponsorsSection />
      </StackedSection>
      {/* the General Pass: an ordinary scrolling section (links through to /general-pass, where it is bought) */}
      <StackedSection z={4} belowNav>
        <GeneralPassSection />
      </StackedSection>
      {/* the gallery and the footer scroll as one ordinary section: no pinning, no slide-over, one shared background */}
      <StackedSection z={5} belowNav>
        <div
          className="relative isolate w-full"
          style={{
            // the gallery's maroon, easing into the footer's warm dark (matches the About/Events page base)
            background:
              "linear-gradient(to bottom, #3a0a24 0%, #3a0a24 45%, #1e0a0a 72%, #160506 86%, #140505 100%)",
          }}
        >
          <PostcardGallery />
          <Footer />
        </div>
      </StackedSection>
    </main>
  );
}
