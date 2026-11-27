const ASSET_ROOT = "/assets/artists/navjot-ahuja";

const photos = {
  amber: { src: `${ASSET_ROOT}/wall/amber-stage.webp`, position: "58% 42%" },
  violet: { src: `${ASSET_ROOT}/wall/violet-stage.webp`, position: "50% 65%" },
  performance: { src: `${ASSET_ROOT}/performance.jpg`, position: "46% 45%" },
  guitar: { src: `${ASSET_ROOT}/wall/guitar-portrait.webp`, position: "54% 45%", largeWidth: 448 },
  rehearsal: { src: `${ASSET_ROOT}/wall/monochrome-rehearsal.webp`, position: "52% 45%", largeWidth: 448 },
  palace: { src: `${ASSET_ROOT}/wall/palace-portrait.webp`, position: "57% 52%", largeWidth: 448 },
  blueStage: { src: `${ASSET_ROOT}/wall/blue-stage.webp`, position: "67% 50%" },
  library: { src: `${ASSET_ROOT}/wall/library-portrait.webp`, position: "50% 36%" },
  microphone: { src: `${ASSET_ROOT}/wall/live-microphone.webp`, position: "49% 45%" },
  portrait: { src: `${ASSET_ROOT}/wall/management-portrait.webp`, position: "50% 18%" },
  spotlight: { src: `${ASSET_ROOT}/wall/spotlight-live.webp`, position: "54% 49%" },
  ensemble: { src: `${ASSET_ROOT}/wall/stage-ensemble.webp`, position: "50% 72%" },
} as const;

type PhotoId = keyof typeof photos;

type TrackConfig = {
  id: string;
  direction: "up" | "down";
  duration: number;
  offset: number;
  gap: number;
  cards: ReadonlyArray<readonly [PhotoId, number]>;
};

// Neighboring columns use disjoint photo sets. The outer pair also works on phones.
const columns = [
  { id: "left", direction: "up", duration: 50, offset: 0.12, gap: 23, cards: [["amber", 1.04], ["library", 0.98], ["rehearsal", 1.13], ["spotlight", 0.9]] },
  { id: "inner-left", direction: "down", duration: 59, offset: 0.25, gap: 28, cards: [["guitar", 0.92], ["performance", 1.12], ["violet", 1.02], ["microphone", 0.87]] },
  { id: "inner-right", direction: "up", duration: 43, offset: 0.08, gap: 19, cards: [["rehearsal", 1.1], ["palace", 0.98], ["ensemble", 1.12], ["amber", 0.97]] },
  { id: "right", direction: "down", duration: 54, offset: 0.43, gap: 26, cards: [["violet", 1.04], ["portrait", 1.07], ["blueStage", 0.92], ["performance", 1.08]] },
] as const satisfies readonly TrackConfig[];

export { columns, photos };
export type { PhotoId, TrackConfig };
