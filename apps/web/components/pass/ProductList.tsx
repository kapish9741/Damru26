import { LEGAL_ENTITY } from "@/lib/fest";
import { formatRupees, PASS_LIST, type PassId } from "@/lib/pass";
const INK = "#4a1424";
const PAPER_BG = "#f1e2bf url(/assets/events-card-paper.webp) center / cover";

/** Everything sold on the site, with its price and who sells it: shown on the General Pass page and both policy pages. */
const PRODUCTS = PASS_LIST;

export default function ProductList({ selectedPass }: { selectedPass?: PassId }) {
  const products = selectedPass ? PRODUCTS.filter((product) => product.id === selectedPass) : PRODUCTS;
  return (
    <section aria-labelledby="products-title" className={`relative w-full max-w-3xl px-6 py-7 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-10 sm:py-9 ${selectedPass ? "product-pages" : ""}`} style={{ background: PAPER_BG, color: INK }}>
      <h2 id="products-title" className="font-rakkas text-[26px] leading-none sm:text-[30px]">Products and prices</h2>
      <div>
      <ul className="mt-5 space-y-5 border-t border-[#4a1424]/30 pt-5">
        {products.map((p) => (
          <li key={p.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-rakkas text-[21px] leading-tight sm:text-[23px]">
                {p.name}: {p.product}
              </h3>
              <p className="font-rakkas text-[22px] leading-none">{formatRupees(p.price)}</p>
            </div>
            <p className="mt-1.5 text-[16px] leading-snug sm:text-[17px]">{p.description}</p>
            <p className="mt-1.5 font-yatra text-[14px]">
              Valid for {p.validity} · Admits one · Non-refundable · Price in INR, all taxes included
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 border-t border-dashed border-[#4a1424]/40 pt-4 text-[15px] leading-snug">
        <span className="font-yatra">Legal name:</span> {LEGAL_ENTITY.name} ·{" "}
        <a href={`mailto:${LEGAL_ENTITY.email}`} className="break-all underline underline-offset-2 hover:text-[#4a1424]">
          {LEGAL_ENTITY.email}
        </a>{" "}
        ·{" "}
        <a href={`tel:${LEGAL_ENTITY.tel}`} className="whitespace-nowrap underline underline-offset-2 hover:text-[#4a1424]">
          {LEGAL_ENTITY.phone}
        </a>
      </p>
      </div>
    </section>
  );
}
