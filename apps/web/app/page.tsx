import FestHero from "@/components/fest/FestHero";
import EventsSection from "@/components/fest/EventsSection";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-clip bg-[#140505]">
      <FestHero />
      <EventsSection />
    </main>
  );
}
