import PassShell, { INK, PAPER_BG } from "@/components/pass/PassShell";
import ProductList from "@/components/pass/ProductList";

/*
 * The policy pages (Terms and Conditions, Refunds and Cancellations): the About page's frame with one parchment sheet of
 * numbered sections, then the list of products and prices. The text itself lives in data/legal.ts.
 */

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <PassShell title={title} back={{ href: "/", label: "Back to Damru" }}>
      <article className="relative w-full max-w-3xl px-6 py-8 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-10 sm:py-11" style={{ background: PAPER_BG, color: INK }}>
        <span aria-hidden="true" className="absolute -top-2.5 left-10 h-[18px] w-16 -rotate-2 bg-[#e6c477]/90 shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
        <p className="font-yatra text-[13px] tracking-[0.18em]">Last updated {updated}</p>
        <p className="mt-3 text-[17px] leading-[1.6]">{intro}</p>
        <ol className="mt-6 space-y-6 border-t border-[#4a1424]/30 pt-6">
          {sections.map((s, i) => (
            <li key={s.heading}>
              <h2 className="font-rakkas text-[22px] leading-tight sm:text-[24px]">
                {i + 1}. {s.heading}
              </h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-2 text-[16px] leading-[1.6] sm:text-[17px]">
                  {p}
                </p>
              ))}
            </li>
          ))}
        </ol>
      </article>
      <ProductList />
    </PassShell>
  );
}
