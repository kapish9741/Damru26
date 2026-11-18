import { ArrowLeft } from "lucide-react";
import Footer from "@/components/fest/Footer";
import { FEST_CONFIG, FEST_DATES, FEST_VENUE } from "@/lib/fest";
import { CORE_TEAM, LX_TEAM, PHOTO, TEAM_GROUPS, TECH_TEAM, type TeamGroup, type TeamMember } from "@/data/team";

/*
 * The About Us page. It uses the same look as the Events page (components/events/EventsExplorer.tsx): the plum page with
 * the fixed artwork behind it, gold Rakkas headings with a dark shadow, Yatra labels, and parchment cards in dark ink
 * with the shared paper texture. What is different here: the cards are tilted a little and the tech team's carry a strip
 * of tape, the intro is a letter beside a "festival at a glance" list, and the groups are numbered.
 *
 * It is a server component with no JavaScript of its own and nothing that animates, so it never waits on a scroll
 * callback or an observer: every section is simply there, on phones and everywhere else.
 */

const PAPER = "#f1e2bf";
const INK = "#4a1424";
const PAPER_BG = `${PAPER} url(/assets/events-card-paper.webp) center / cover`;
const TEXT_SHADOW = "[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)]";

/** One line of a details list: a label, a dotted leader, the value (the same line the event cards use). */
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2 text-[15px]">
      <dt className="font-yatra" style={{ color: INK }}>
        {label}
      </dt>
      <span aria-hidden="true" className="min-w-3 flex-1 translate-y-[-3px] border-b border-dotted" style={{ borderColor: `${INK}59` }} />
      <dd className="text-right font-serif font-semibold" style={{ color: INK }}>
        {value}
      </dd>
    </div>
  );
}

/** The two link icons on a card, drawn like the footer's (lucide's brand icons are gone from the version we use). */
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

/** One person: a parchment card with the portrait, the name, the role and their Instagram / LinkedIn links. */
/** How wide a card's photo is drawn, so the browser picks the 400 or the 600 file from the srcset. */
const SIZES_LARGE = "(min-width: 1200px) 210px, (min-width: 1024px) 18vw, (min-width: 768px) 30vw, 46vw";
const SIZES_SMALL = "(min-width: 1200px) 180px, (min-width: 1024px) 15vw, 31vw";

function MemberCard({ member, index, large, eager }: { member: TeamMember; index: number; large: boolean; eager: boolean }) {
  const tilt = index % 2 === 0 ? "-rotate-[1.1deg]" : "rotate-[0.9deg]";
  return (
    <li
      className={`relative flex flex-col shadow-[0_10px_24px_rgba(0,0,0,0.35)] ${
        large
          ? "w-[calc((100%-var(--gx))/2)] p-2 sm:p-2.5 md:w-[calc((100%-2*var(--gx))/3)] lg:w-[calc((100%-4*var(--gx))/5)]"
          : "w-[calc((100%-2*var(--gx))/3)] p-1.5 sm:p-2 lg:w-[calc((100%-5*var(--gx))/6)]"
      } ${tilt}`}
      style={{ background: PAPER_BG, color: INK }}
    >
      {large && (
        <span
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 h-[18px] w-14 -translate-x-1/2 -rotate-3 bg-[#e6c477]/90 shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
        />
      )}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#3a1048] ring-1 ring-[#4a1424]/40">
        {/* a plain <img> on purpose: the photos are already cropped and sized (400 and 600 wide WebP), so there is no
            optimiser round trip; all but the first core cards load lazily, as they near the screen */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={member.photo}
          srcSet={member.srcSet}
          sizes={member.srcSet ? (large ? SIZES_LARGE : SIZES_SMALL) : undefined}
          alt={`${member.name}, ${member.role}`}
          width={PHOTO.width}
          height={PHOTO.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className={`px-0.5 pb-0.5 ${large ? "pt-3" : "pt-2.5"}`}>
        <h3 className={`font-rakkas leading-[1.1] ${large ? "text-[20px] sm:text-[22px]" : "text-[15px] sm:text-[17px]"}`}>{member.name}</h3>
        <p className={`mt-0.5 font-serif italic leading-snug ${large ? "text-[14px]" : "text-[12px] sm:text-[13px]"}`} style={{ color: `${INK}f2` }}>
          {member.role}
        </p>
        {(member.instagram || member.linkedin) && (
          <div className="mt-1.5 flex gap-1">
            {member.instagram && (
              <a
                href={member.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on Instagram`}
                className="-m-1 p-1 opacity-75 transition-opacity hover:opacity-100"
              >
                <InstagramIcon />
              </a>
            )}
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on LinkedIn`}
                className="-m-1 p-1 opacity-75 transition-opacity hover:opacity-100"
              >
                <LinkedinIcon />
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

/** A group: its numbered title, a line about it and its people in a grid that always fills its rows evenly. */
function Group({ group, number, large }: { group: TeamGroup; number: number; large: boolean }) {
  const n = group.members.length;
  return (
    // content-visibility: the browser skips laying out and painting a team (tilted cards, shadows) until it nears the
    // screen; the intrinsic size keeps the scrollbar steady and is replaced by the real height once it has been shown
    <section aria-labelledby={`team-${group.id}`} className={large ? undefined : "[contain-intrinsic-size:auto_900px] [content-visibility:auto]"}>
      <div className={`mb-6 border-b border-[#ffe6a8]/55 pb-3 ${TEXT_SHADOW}`}>
        <p className="font-yatra text-[13px] tracking-[0.18em] text-[#f0d6a0]">No. {String(number).padStart(2, "0")}</p>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <h2 id={`team-${group.id}`} className="font-rakkas text-[clamp(30px,4vw,44px)] leading-none text-[#ffe6a8]">
            {group.title}
          </h2>
          <span className="pb-0.5 font-serif text-[16px] italic text-[#f6e7c1]">
            {n} {n === 1 ? "person" : "people"}
          </span>
        </div>
        <p className="mt-2 max-w-2xl font-serif text-[16px] italic leading-snug text-[#f6e7c1]">{group.blurb}</p>
      </div>
      {/* core: 2 across on a phone, 3 on a tablet, 5 on desktop (14 people: two rows of 5, then 4). Everyone else: 3 across
          on a phone, 6 on desktop. Either way a last row with fewer people is centred, so any count looks balanced */}
      <ul
        className={`list-none p-0 ${
          large
            ? "flex flex-wrap justify-center gap-y-9 [--gx:16px] gap-x-[var(--gx)] sm:[--gx:24px]"
            : "flex flex-wrap justify-center gap-y-6 [--gx:10px] gap-x-[var(--gx)] sm:[--gx:16px]"
        }`}
      >
        {group.members.map((m, i) => (
          <MemberCard key={`${m.name}-${i}`} member={m} index={i} large={large} eager={large && i < 5} />
        ))}
      </ul>
    </section>
  );
}

export default function AboutPage() {
  const glance: [string, string][] = [
    ["Dates", FEST_DATES.formattedDates],
    ["Venue", FEST_VENUE.name],
    ["City", `${FEST_VENUE.addressLocality}, Delhi NCR`],
    ["Events", "25+"],
    ["Performances", "50+"],
    ["Colleges", "30+"],
    ["Footfall", "2000+"],
  ];

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#140505] font-serif text-[#fcedcf]">
      {/* the page's artwork, fixed behind everything and sized to the largest the screen gets (100lvh), so a phone's
          address bar sliding away never resizes it mid-scroll */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/events-page-bg.webp?v=3" alt="" width={1920} height={1080} className="h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140505]/55 via-[#140505]/10 to-[#140505]/60" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-4 pb-16 pt-5 sm:gap-20 sm:px-6 sm:pb-20 lg:pt-8">
        {/* ---- 1. About Damru ---- */}
        <header className={TEXT_SHADOW}>
          {/* a full page load on purpose, like the Events page: the home page opens on the game and its intro scripts */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex items-center gap-2 font-yatra text-[15px] text-[#fff1cf] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b]"
          >
            <ArrowLeft size={16} /> Back to Damru
          </a>
          <p className="mt-8 font-yatra text-[13px] tracking-[0.18em] text-[#f0d6a0] sm:text-[14px]">
            {FEST_CONFIG.name} · {FEST_CONFIG.tagline}
          </p>
          <h1 className="mt-2 font-rakkas text-[clamp(52px,9vw,104px)] leading-[0.95] text-[#ffe6a8]">About Us</h1>
        </header>

        <section aria-labelledby="what-is-damru" className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          {/* the letter */}
          <div
            className="relative -rotate-[0.6deg] px-5 py-7 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-10"
            style={{ background: PAPER_BG, color: INK }}
          >
            <span aria-hidden="true" className="absolute -top-2.5 left-10 h-[18px] w-16 -rotate-2 bg-[#e6c477]/90 shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
            <h2 id="what-is-damru" className="font-rakkas text-[clamp(30px,4vw,42px)] leading-none">
              What is Damru?
            </h2>
            <div className="mt-5 space-y-4 text-[17px] leading-[1.6] sm:text-[18px]">
              <p>
                Damru is the annual cultural festival of Rishihood University in {FEST_VENUE.addressLocality}: two days
                where the folk traditions, royal grandeur and performing arts of Rajasthan meet the energy of a young
                campus.
              </p>
              <p>
                Students from colleges across the country come together for music, dance, theatre, fashion, MUN, tech and
                business, and esports events, for stage shows that fill the evenings, and for a campus dressed as a palace.
              </p>
              <p className="italic">
                {FEST_CONFIG.name} is {FEST_CONFIG.tagline.toLowerCase()}, on {FEST_DATES.formattedDatesFull}. Everything you
                see on this site, and everything behind it, is made by the people below.
              </p>
            </div>
          </div>

          {/* the festival at a glance */}
          <div className="p-5 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:p-6 lg:mt-6 lg:rotate-[0.8deg]" style={{ background: PAPER_BG, color: INK }}>
            <h2 className="font-rakkas text-[26px] leading-none">The festival at a glance</h2>
            <dl className="mt-4 space-y-2 border-t border-[#4a1424]/30 pt-4">
              {glance.map(([label, value]) => (
                <Detail key={label} label={label} value={value} />
              ))}
            </dl>
          </div>
        </section>

        {/* ---- 2. The LX team and the core team (the larger cards), then the tech team, then the rest (all the same, smaller size) ---- */}
        <Group group={LX_TEAM} number={1} large />

        <Group group={CORE_TEAM} number={2} large />

        <Group group={TECH_TEAM} number={3} large={false} />

        {TEAM_GROUPS.map((group, i) => (
          <Group key={group.id} group={group} number={i + 4} large={false} />
        ))}
      </div>

      {/* ---- 4. The footer: the artwork fades into #260610 (the colour the page's artwork ends in, measured, under the page's own 60% dark wash), and the footer's gradient starts from that same colour, so there is no seam ---- */}
      <div aria-hidden="true" className="relative z-10 h-32 bg-gradient-to-b from-transparent to-[#260610] sm:h-44" />
      <div
        className="relative z-10"
        style={{ background: "linear-gradient(to bottom, #260610 0%, #200510 45%, #170410 100%)" }}
      >
        <Footer />
      </div>
    </main>
  );
}
