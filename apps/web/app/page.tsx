import FestHero from "@/components/fest/FestHero";
import EventsSection from "@/components/fest/EventsSection";
import PostcardGallery from "@/components/past-gallery/PostcardGallery";
import CastleEntrance from "@/components/castle-entrance/CastleEntrance";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      <FestHero />
      <EventsSection />
      <PostcardGallery />
      <CastleEntrance />
    </main>
  );
}
