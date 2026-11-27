import Navbar from "@/components/fest/Navbar";
import FestHero from "@/components/fest/FestHero";
import FestivalBackdrop from "@/components/fest/FestivalBackdrop";
import ArtistSection from "@/components/artists/ArtistSection";
import EventsSection from "@/components/fest/EventsSection";
import SponsorsSection from "@/components/sponsors/SponsorsSection";
import PostcardGallery from "@/components/past-gallery/PostcardGallery";
import Footer from "@/components/fest/Footer";
import StackedSection from "@/components/fest/StackedSection";
import GameIntro from "@/components/fest/GameIntro";
import JsonLd from "@/components/seo/JsonLd";
import SectionTracker from "@/components/analytics/SectionTracker";
import GeneralPassSection from "@/components/pass/GeneralPassSection";
import { MODE_SCRIPT } from "@/lib/game-mode";
import { artistCDN } from "@/lib/r2";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      {artistCDN && !process.env.NEXT_PUBLIC_R2_PUBLIC_URL && <link rel="preconnect" href={artistCDN} />}
      {/* Schema.org structured data */}
      <JsonLd />
      {/* Track 50% visibility for key sections */}
      <SectionTracker />
      {/* the site opens on the campus game (after the intro loader), with Register Now and Skip to Website on top */}
      <GameIntro />
      {/* decides, before React, whether the game loads now (computers), on tap (phones) or not at all; it needs the
          game's iframe above to be in the page already */}
      <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      {/* fixed navbar: the Damru logo shrinks into it as you scroll away from the hero */}
      <Navbar />
      {/* each page carries a base colour of its own, so nothing ever shows the near-black page behind while art loads */}
      {/* Each of the opening sections holds while the next one scrolls over it. */}
      <StackedSection z={1} pin quietTransition spacer="20vh" bg="linear-gradient(to bottom, #2b1030, #7a3326 60%, #b85a2a)">
        <FestHero />
      </StackedSection>
      <StackedSection z={2} pin tall belowNav spacer="8svh" bg="linear-gradient(to bottom, #2b1030, #5b2230 55%, #a24a2a)">
        <EventsSection />
      </StackedSection>
      <StackedSection z={3} pin tall belowNav quietTransition spacer="8svh" bg="var(--damru-night)">
        <ArtistSection />
      </StackedSection>
      {/* Sponsors, General Pass and the gallery share the About and Events pages' artwork, held still behind them
          while they scroll; the footer keeps its own colour, which the artwork fades into (as on the About page) */}
      <StackedSection z={4} belowNav bg="#140505">
        <FestivalBackdrop />
        <div className="relative z-10">
          <SponsorsSection />
          <GeneralPassSection />
          <PostcardGallery />
        </div>
        <div aria-hidden="true" className="relative z-10 h-32 bg-gradient-to-b from-transparent to-[#260610] sm:h-44" />
        <div className="relative z-10" style={{ background: "linear-gradient(to bottom, #260610 0%, #200510 45%, #170410 100%)" }}>
          <Footer />
        </div>
      </StackedSection>
    </main>
  );
}
