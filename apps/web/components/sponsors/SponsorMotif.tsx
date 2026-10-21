import type { SponsorMotif as Motif } from "@/data/sponsors";

/**
 * Illustrated scene printed at the top of each sponsor postcard. Every tier has its own scene, drawn in the
 * palette of the desert, sky and festival bunting used across the site.
 */
export default function SponsorMotif({ motif }: { motif: Motif }) {
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="150" fill="#bfe3ef" />
      <circle cx="30" cy="22" r="10" fill="#fff4d6" opacity="0.7" />
      <path d="M0 96Q28 84 56 94T112 92T168 86T200 92V150H0Z" fill="#f4c81c" opacity="0.35" />

      {motif === "palace" && (
        <>
          <circle cx="150" cy="40" r="17" fill="#f4c81c" />
          <path
            d="M14 132V88H30V70H46V88H58V52H78V34H96V52H112V76H128V60H144V88H160V70H176V88H188V132Z"
            fill="#b5500c"
            opacity="0.82"
          />
          <path d="M88 132V110Q88 96 100 96Q112 96 112 110V132Z" fill="#7a2a12" />
          <path d="M92 60V52M100 60V52M108 60V52" stroke="#fff4d6" strokeWidth="2" strokeLinecap="round" />
          <path d="M0 122Q50 106 100 118T200 112V150H0Z" fill="#f08a1c" />
          <path d="M0 138Q60 124 120 136T200 130V150H0Z" fill="#c4143f" />
        </>
      )}

      {motif === "sun" && (
        <>
          <circle cx="100" cy="64" r="34" fill="#f08a1c" />
          <circle cx="100" cy="64" r="46" fill="none" stroke="#f4c81c" strokeWidth="2" strokeDasharray="4 6" />
          <path d="M0 118Q40 98 80 112T160 104T200 110V150H0Z" fill="#e8337f" opacity="0.85" />
          <path d="M0 134Q70 118 130 132T200 128V150H0Z" fill="#c4143f" />
        </>
      )}

      {motif === "kite" && (
        <>
          <path d="M56 22L74 44L56 66L38 44Z" fill="#e8337f" />
          <path d="M56 22V66M38 44H74" stroke="#fff4d6" strokeWidth="1.5" />
          <path d="M56 66q-7 9 0 16t-2 18" fill="none" stroke="#1759a8" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M142 14L158 34L142 54L126 34Z" fill="#1d8a5c" />
          <path d="M142 14V54M126 34H158" stroke="#fff4d6" strokeWidth="1.5" />
          <path d="M142 54q-6 8 0 14t-2 16" fill="none" stroke="#1759a8" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M0 116Q50 100 100 112T200 106V150H0Z" fill="#f4c81c" opacity="0.9" />
          <path d="M0 132Q60 118 120 130T200 124V150H0Z" fill="#1759a8" opacity="0.8" />
        </>
      )}
    </svg>
  );
}
