import { formatRupees, GENERAL_PASS } from "@/lib/pass";
import { INK, PAPER_BG } from "./PassShell";

/** Everything sold on the site, with its price: shown on the General Pass page and both policy pages. */
const PRODUCTS = [GENERAL_PASS];

export default function ProductList() {
  return (
    <section aria-labelledby="products-title" className="w-full max-w-3xl px-6 py-7 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-10 sm:py-9" style={{ background: PAPER_BG, color: INK }}>
      <h2 id="products-title" className="font-rakkas text-[26px] leading-none sm:text-[30px]">
        Products and prices
      </h2>
      <ul className="mt-5 space-y-5 border-t border-[#4a1424]/30 pt-5">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-rakkas text-[21px] leading-tight sm:text-[23px]">
                {p.name}: {p.product}
              </h3>
              <p className="font-rakkas text-[22px] leading-none">{formatRupees(p.price)}</p>
            </div>
            <p className="mt-1.5 text-[16px] leading-snug sm:text-[17px]">{p.description}</p>
            <p className="mt-1.5 font-yatra text-[14px]">
              Valid for {p.validity} · Admits one · Price in INR, all taxes included
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
