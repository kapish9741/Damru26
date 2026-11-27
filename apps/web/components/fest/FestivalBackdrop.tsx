/** The illustrated backdrop behind Sponsors, General Pass and Past Gallery. */
export default function FestivalBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none sticky top-0 -mb-[100lvh] h-[100lvh] w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/events-page-bg.webp?v=3"
        alt=""
        width={1672}
        height={941}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#140505]/55 via-[#140505]/10 to-[#140505]/60" />
    </div>
  );
}
