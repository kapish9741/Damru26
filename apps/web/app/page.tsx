import FestHero from "@/components/fest/FestHero";
import EventsSection from "@/components/fest/EventsSection";
import PostcardGallery from "@/components/past-gallery/PostcardGallery";
import TornEdge from "@/components/past-gallery/TornEdge";
import SponsorsSection from "@/components/sponsors/SponsorsSection";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      <FestHero />
      <EventsSection />
      <PostcardGallery />
      <TornEdge />
      <SponsorsSection />
    </main>
  );
}
