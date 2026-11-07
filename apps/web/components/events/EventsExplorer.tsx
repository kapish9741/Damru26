"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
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
      className="flex w-[260px] shrink-0 snap-start flex-col p-3 shadow-[0_10px_24px_rgba(0,0,0,0.35)] ring-1 ring-[#d9a441]/60 sm:w-[280px]"
      style={{ background: `${PAPER} url(/assets/events-card-paper.webp) center / cover`, color: INK }}
    >
      <div className="relative aspect-[255/411] overflow-hidden bg-[#3a1048] ring-1 ring-[#4a1424]/40">
        {event.image ? (
          <Image
            src={event.image}
            alt={event.title}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 260px, 280px"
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
        <h3 className="font-rakkas text-[24px] leading-[1.1]">{event.title}</h3>
        <p className="mt-2 line-clamp-3 font-serif text-[14px] italic leading-snug" style={{ color: `${INK}f2` }}>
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
          className="mt-auto block bg-[#4a1424] py-2.5 text-center font-yatra text-[15px] text-[#f1e2bf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4a1424]"
        >
          Register
        </a>
      </div>
    </article>
  );
}

/** One category's events in a single horizontally scrolling row. */
function CategoryRow({ category, events }: { category: EventCategory; events: FestEvent[] }) {
  const track = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * Math.max(280, track.current.clientWidth * 0.8), behavior: "smooth" });

  return (
    <section aria-label={`${category} events`}>
      <div className="mb-4 flex items-end gap-4 border-b border-[#ffe6a8]/55 pb-2">
        <h2 className="font-rakkas text-[clamp(28px,3vw,36px)] leading-none text-[#ffe6a8]">{category}</h2>
        <span className="pb-0.5 font-serif text-[16px] italic text-[#f6e7c1]">
          {events.length} {events.length === 1 ? "event" : "events"}
        </span>
        {events.length > 2 && (
          <div className="ml-auto hidden gap-1 pb-0.5 md:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => scrollBy(dir)}
                aria-label={`Scroll ${category} ${dir < 0 ? "left" : "right"}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f0d6a0]/45 bg-[#1c0612]/80 text-[#fff1cf] transition-colors hover:bg-[#4a0a1c] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b84b]"
              >
                {dir < 0 ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        ref={track}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] [scrollbar-color:rgba(240,214,160,0.35)_transparent] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
      >
        {events.map((event) => (
          <EventTile key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}

/** The dedicated events page: a sidebar to search and pick a category, and one horizontal row of cards per category. */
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

      <div className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-col gap-6 px-4 pb-24 pt-5 sm:px-6 lg:flex-row lg:gap-12 lg:pt-0">
        {/* sidebar: back link, search, categories (pinned on wide screens, a strip on phones) */}
        <aside className="[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)] lg:sticky lg:top-36 lg:mt-36 lg:max-h-[calc(100vh-11rem)] lg:w-[220px] lg:shrink-0 lg:self-start lg:overflow-y-auto [scrollbar-width:none]">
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

          <nav aria-label="Categories" className="mt-7 flex gap-5 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible">
            {(["All", ...EVENT_CATEGORIES] as Filter[]).map((c) => {
              const on = filter === c;
              const n = countOf(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(c)}
                  className={`flex shrink-0 items-baseline gap-2 border-[#f0d6a0] py-1 text-left font-yatra text-[18px] [text-shadow:0_0_2px_#140510,0_0_5px_#140510,0_0_10px_rgba(20,5,16,0.95),0_0_20px_rgba(20,5,16,0.85),0_1px_2px_#000] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b84b] max-lg:rounded-t-lg max-lg:border-b-2 max-lg:px-3 lg:rounded-r-lg lg:border-l-2 lg:pl-3 lg:pr-3 backdrop-blur-sm ${
                    on ? "bg-[#1c0612]/70 text-white" : "border-transparent bg-[#1c0612]/50 text-[#fff3d6] hover:bg-[#1c0612]/70 hover:text-white"
                  } ${n === 0 && !on ? "opacity-40" : ""}`}
                >
                  {c}
                  <span className="font-serif text-[14px] italic opacity-90">{n}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* one row per category */}
        <div className="min-w-0 flex-1 lg:py-8 [&_h2]:[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)] [&_section>div:first-child_span]:[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_12px_rgba(20,4,12,0.8)]" aria-live="polite">
          {visible.length > 0 ? (
            <div className="flex flex-col gap-12">
              {visible.map((r) => (
                <CategoryRow key={r.category} category={r.category} events={r.events} />
              ))}
            </div>
          ) : (
            <div className="py-16">
              <p className="font-rakkas text-[30px] text-[#ffe6a8]">Nothing matches that.</p>
              <p className="mt-2 text-[17px] italic text-[#f6e7c1]">Try another word, or look through every category.</p>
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
