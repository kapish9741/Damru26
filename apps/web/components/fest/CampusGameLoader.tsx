import { START_LOGO } from "./campus-game-frame";

export default function CampusGameLoader({ progress, ready, reserveTopActions = false }: {
  progress: number;
  ready: boolean;
  reserveTopActions?: boolean;
}) {
  const percent = Math.round(progress * 100);
  return (
    <div
      aria-hidden={ready}
      className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_50%_42%,#340c1c,#0e0409_72%)] transition-opacity duration-300 motion-reduce:transition-none ${reserveTopActions ? "[@media(max-height:480px)]:pt-[calc(64px+env(safe-area-inset-top,0px))]" : ""}`}
      style={{ opacity: ready ? 0 : 1 }}
    >
      <img
        src={START_LOGO}
        alt="Damru '26"
        width={4968}
        height={2701}
        decoding="async"
        draggable={false}
        className="mb-3 h-auto max-h-[22vh] w-[min(280px,64vw)] object-contain drop-shadow-[0_6px_26px_#0009]"
      />
      <p role="status" className={`font-cinzel text-[13px] font-bold uppercase tracking-[0.3em] text-[#d4af37]/85 ${ready ? "" : "motion-safe:animate-pulse"}`}>
        Preparing the campus…
      </p>
      <div
        role="progressbar"
        aria-label="Campus map loading"
        aria-valuenow={percent}
        className="h-[3px] w-[min(220px,60vw)] overflow-hidden rounded-full bg-[#d4af37]/15"
      >
        <div
          className="h-full rounded-full bg-[#d4af37] transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
