"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import HourglassIcon from "@/components/timeline/HourglassIcon";
import { EVENTS, EVENT_CATEGORIES, registerLink, type EventCategory, type FestEvent } from "@/lib/events";
import { trackEvent } from "@/lib/analytics";

/**
 * The page's background artwork (a path under /public, e.g. "/assets/events-page-bg.webp?v=3"). Leave it null for the plain
 * plum-and-ember backdrop; set it once the artwork is in place.
 */
const PAGE_BACKGROUND: string | null = "/assets/events-page-bg.webp?v=3";

type Filter = "All" | EventCategory;

const PAPER = "#f1e2bf";
const INK = "#4a1424";

function matches(event: FestEvent, query: string) {
  if (!query) return true;
  const hay = `${event.title} ${event.category} ${event.blurb} ${event.venue}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

/** One line of the details list: a label, a dotted leader, the value. */
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2 text-[14px]">
      <dt className="font-yatra text-[14px]" style={{ color: `${INK}` }}>
        {label}
      </dt>
      <span aria-hidden="true" className="min-w-3 flex-1 translate-y-[-3px] border-b border-dotted" style={{ borderColor: `${INK}59` }} />
      <dd className="text-right font-serif font-semibold" style={{ color: INK }}>
        {value}
      </dd>
    </div>
  );
}

/** One event: its poster, then everything about it written out beneath. Nothing moves on hover. */
function EventTile({ event }: { event: FestEvent }) {
  return (
    <article
      className="flex w-full max-w-[320px] sm:max-w-[360px] flex-col p-3 shadow-[0_10px_24px_rgba(0,0,0,0.35)] ring-1 ring-[#d9a441]/60"
      style={{ background: `${PAPER} url(/assets/events-card-paper.webp) center / cover`, color: INK }}
    >
      <div className="relative aspect-[255/411] overflow-hidden bg-[#3a1048] ring-1 ring-[#4a1424]/40">
        {event.image ? (
          <Image
            src={event.image}
            alt={event.title}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 320px, (max-width: 1024px) 360px, 320px"
            draggable={false}
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#5b1f7a] font-rozha text-[28px] text-[#f1e2bf]">
            {event.category}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="font-rakkas text-[22px] sm:text-[24px] leading-[1.1]">{event.title}</h3>
        <p className="mt-2 line-clamp-3 font-serif text-[13px] sm:text-[14px] italic leading-snug" style={{ color: `${INK}f2` }}>
          {event.blurb}
        </p>

        <dl className="mb-5 mt-4 space-y-1.5 border-t border-[#4a1424]/30 pt-3">
          <Detail label="Category" value={event.category} />
          <Detail label="Venue" value={event.venue} />
          {event.prizePool && <Detail label="Prize pool" value={event.prizePool} />}
        </dl>

        <a
          {...registerLink(event)}
          onClick={() =>
            trackEvent("unstop_click", {
              event_name: event.title,
              event_category: event.category,
              link_location: "events_page",
            })
          }
          aria-label={`Register for ${event.title}`}
          className="mt-auto block bg-[#4a1424] py-2.5 text-center font-yatra text-[15px] text-[#f1e2bf] transition-colors hover:bg-[#340b18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4a1424]"
        >
          Register
        </a>
      </div>
    </article>
  );
}

/** One category's events in a responsive grid: 1 on mobile, 2 on tablet, then 3 and 4 on desktop. */
function CategoryRow({ category, events }: { category: EventCategory; events: FestEvent[] }) {
  return (
    <section aria-label={`${category} events`}>
      <div className="mb-4 flex items-end gap-3 border-b border-[#ffe6a8]/55 pb-2">
        <h2 className="font-rakkas text-[clamp(24px,3vw,36px)] leading-none text-[#ffe6a8]">{category}</h2>
        <span className="pb-0.5 font-serif text-[14px] italic text-[#f6e7c1] sm:text-[16px]">
          {events.length} {events.length === 1 ? "event" : "events"}
        </span>
      </div>

      <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:justify-items-start">
        {events.map((event) => (
          <EventTile key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}

/** The dedicated events page: a sidebar to search and pick a category, and a responsive grid of event cards per category. */
export default function EventsExplorer() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const matched = useMemo(() => EVENTS.filter((e) => matches(e, query.trim())), [query]);
  const rows = useMemo(
    () =>
      EVENT_CATEGORIES.map((category) => ({ category, events: matched.filter((e) => e.category === category) })).filter(
        (r) => r.events.length > 0,
      ),
    [matched],
  );
  const visible = filter === "All" ? rows : rows.filter((r) => r.category === filter);
  const countOf = (c: Filter) => (c === "All" ? matched.length : matched.filter((e) => e.category === c).length);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#140505] font-serif text-[#fcedcf]">
      {/* backdrop: the artwork when there is one, otherwise a plum sky with an ember glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        {PAGE_BACKGROUND ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={PAGE_BACKGROUND} alt="" className="h-full w-full object-cover" draggable={false} />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(ellipse 80% 45% at 50% 100%, rgba(239,88,44,0.22), transparent 70%), linear-gradient(180deg, #1d0a1e 0%, #2a0f2b 45%, #140505 100%)",
            }}
          />
        )}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-col px-4 pb-24 pt-5 sm:px-6 lg:flex-row lg:gap-12 lg:pt-0">
        {/* ── Mobile header: back link + title + search (compact, stacked) ── */}
        <div className="lg:hidden [text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)]">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex items-center gap-2 font-yatra text-[14px] text-[#fff1cf] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b]"
          >
            <ArrowLeft size={14} /> Back to Damru
          </a>

          <div className="mt-3 flex items-end gap-4">
            <h1 className="font-rakkas text-[36px] leading-none text-[#ffe6a8]">Events</h1>
            <label className="relative flex-1">
              <span className="sr-only">Search events</span>
              <Search size={14} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[#e8d7a7]/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                autoComplete="off"
                className="w-full border-b border-[#ffe6a8]/70 bg-transparent py-1 pl-5 pr-6 text-[15px] text-white placeholder:italic placeholder:text-[#f6e7c1]/80 focus:border-[#f2b84b] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#f6e7c1] transition-colors hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </label>
          </div>

          {/* Mobile horizontal pill filter bar */}
          <nav
            aria-label="Categories"
            className="mt-4 -mx-4 sm:-mx-6 flex gap-2 overflow-x-auto px-4 sm:px-6 pb-3 [scrollbar-width:none] [-webkit-overflow-scrolling:touch]"
          >
            {(["All", ...EVENT_CATEGORIES] as Filter[]).map((c) => {
              const on = filter === c;
              const n = countOf(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(c)}
                  className={`flex shrink-0 items-baseline gap-1.5 rounded-full px-4 py-1.5 font-yatra text-[15px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b84b] ${
                    on
                      ? "bg-[#ffe6a8] text-[#4a1424] shadow-[0_2px_8px_rgba(255,230,168,0.35)]"
                      : "bg-[#1c0612]/70 text-[#fff3d6] hover:bg-[#1c0612]/90"
                  } ${n === 0 && !on ? "opacity-40" : ""}`}
                >
                  {c}
                  <span className="font-serif text-[12px] italic opacity-80">{n}</span>
                </button>
              );
            })}
          </nav>

          {/* Sands of Time Timeline Banner for Mobile */}
          <Link
            href="/timeline"
            className="mt-3 flex items-center justify-between rounded-xl border border-[#d4af37]/40 bg-gradient-to-r from-[#2e0915] via-[#431024] to-[#2e0915] p-3 text-[#fcedcf] shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all hover:border-[#f5d77f]"
          >
            <div className="flex items-center gap-2">
              <HourglassIcon size={16} className="text-[#f5d77f] shrink-0" />
              <div>
                <span className="font-cinzel text-[12px] font-bold text-[#ffe6a8] block">
                  Sands of Time Timeline
                </span>
                <span className="font-serif text-[11px] italic text-[#fcedcf]/80 block">
                  Hour-by-hour schedule · 28–29 Nov
                </span>
              </div>
            </div>
            <span className="text-[#f5d77f] font-cinzel text-[11.5px] font-bold">
              View →
            </span>
          </Link>
        </div>

        {/* ── Desktop sidebar (hidden on mobile) ── */}
        <aside className="hidden lg:block [text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)] lg:sticky lg:top-36 lg:mt-36 lg:max-h-[calc(100vh-11rem)] lg:w-[220px] lg:shrink-0 lg:self-start lg:overflow-y-auto [scrollbar-width:none]">
          {/* a full page load on purpose: the home page opens on the game and its intro scripts, which only run on a real load */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex items-center gap-2 font-yatra text-[15px] text-[#fff1cf] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b]"
          >
            <ArrowLeft size={16} /> Back to Damru
          </a>
          <h1 className="mt-6 font-rakkas text-[clamp(38px,4.4vw,52px)] leading-none text-[#ffe6a8]">Events</h1>

          <label className="relative mt-6 block">
            <span className="sr-only">Search events</span>
            <Search size={15} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[#e8d7a7]/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              autoComplete="off"
              className="w-full border-b border-[#ffe6a8]/70 bg-transparent py-1.5 pl-6 pr-6 text-[16px] text-white placeholder:italic placeholder:text-[#f6e7c1]/80 focus:border-[#f2b84b] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[#f6e7c1] transition-colors hover:text-white"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <nav aria-label="Categories" className="mt-7 flex flex-col gap-1 overflow-visible">
            {(["All", ...EVENT_CATEGORIES] as Filter[]).map((c) => {
              const on = filter === c;
              const n = countOf(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(c)}
                  className={`flex shrink-0 items-baseline gap-2 rounded-r-lg border-l-2 border-[#f0d6a0] py-1 pl-3 pr-3 text-left font-yatra text-[18px] [text-shadow:0_0_2px_#140510,0_0_5px_#140510,0_0_10px_rgba(20,5,16,0.95),0_0_20px_rgba(20,5,16,0.85),0_1px_2px_#000] transition-colors backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b84b] ${
                    on ? "bg-[#1c0612]/70 text-white" : "border-transparent bg-[#1c0612]/50 text-[#fff3d6] hover:bg-[#1c0612]/70 hover:text-white"
                  } ${n === 0 && !on ? "opacity-40" : ""}`}
                >
                  {c}
                  <span className="font-serif text-[14px] italic opacity-90">{n}</span>
                </button>
              );
            })}
          </nav>

          {/* Sands of Time Timeline Desktop Sidebar Promo */}
          <Link
            href="/timeline"
            className="group mt-8 block rounded-xl border border-[#d4af37]/40 bg-gradient-to-b from-[#2e0915] to-[#1e050e] p-3.5 text-[#fcedcf] shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all hover:border-[#f5d77f] hover:shadow-[0_4px_20px_rgba(245,215,127,0.25)]"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <HourglassIcon size={16} className="text-[#f5d77f]" />
              <span className="font-cinzel text-[12px] font-bold tracking-wider text-[#ffe6a8]">
                Sands of Time
              </span>
            </div>
            <p className="font-serif text-[12px] italic text-[#fcedcf]/80 leading-snug">
              Every moment has its hour. Explore the interactive festival timeline.
            </p>
            <div className="mt-2.5 flex items-center gap-1 font-cinzel text-[11.5px] font-bold text-[#f5d77f] group-hover:translate-x-0.5 transition-transform">
              <span>View Timeline</span>
              <span>→</span>
            </div>
          </Link>
        </aside>

        {/* category rows in responsive grid */}
        <div className="min-w-0 flex-1 lg:py-8 [&_h2]:[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)] [&_section>div:first-child_span]:[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_12px_rgba(20,4,12,0.8)]" aria-live="polite">
          {visible.length > 0 ? (
            <div className="flex flex-col gap-10 lg:gap-12">
              {visible.map((r) => (
                <CategoryRow key={r.category} category={r.category} events={r.events} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center lg:py-16 lg:text-left">
              <p className="font-rakkas text-[26px] text-[#ffe6a8] lg:text-[30px]">Nothing matches that.</p>
              <p className="mt-2 text-[15px] italic text-[#f6e7c1] lg:text-[17px]">Try another word, or look through every category.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                }}
                className="mt-5 border-b border-[#f0d6a0] font-yatra text-[16px] text-[#f0d6a0] transition-colors hover:text-[#fff5db]"
              >
                Show all events
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
