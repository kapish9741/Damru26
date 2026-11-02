// Every image the live site uses, as [path under /public, folder, Cloudinary delivery transformation].
// Read by scripts/upload-to-r2.mjs. (The third column is the old Cloudinary transformation, now unused.)
export const AUTO = "f_auto,q_auto";

export const INVENTORY = [
  // logos
  ["/assets/Group 1.svg", "logos"],
  ["/assets/new_favicon-192.png", "logos"],
  ...["googlecloud", "apple", "adobe", "nestle", "redbull", "dominos", "pizzahut", "zerodha", "lapinoz", "abhibus", "coolberg", "fastnup", "kpmg", "krafton", "baskinrobbins", "plum", "ramada", "realme", "unstop"].map((n) => [`/sponsors/${n}.webp`, "logos/sponsors", AUTO]),
  ["/sponsors/haldirams.svg", "logos/sponsors"],
  // backgrounds
  ...["/assets/new_bg-fx.webp", "/assets/new_fg_plate-fx.webp", "/clouds2.png", "/assets/water_ripples.png", "/assets/water_ripples_fine.png", "/assets/events-book.webp", "/assets/events-card-bg.webp", "/assets/SUNSETFOOTER.webp", "/assets/sponsors_new_bg.webp", "/assets/image copy 4.webp", "/pinkcity-sun.webp"].map((p) => [p, "backgrounds", AUTO]),
  // masks (alpha must stay exact)
  ["/assets/cloud_mask_web.png", "masks"],
  ["/assets/river_mask.png", "masks"],
  ["/marqueefinal/corridor.webp", "masks"],
  ...["jaipur", "chhatri", "peacock", "elephant", "dancer", "camel"].map((id) => [`/pastgallery/masks/${id}.webp`, "masks/postcards"]),
  // event posters
  ...["sur darbar", "shabd sangram", "bandish breakouts", "one take solo dance", "take over group dance", "collition", "banjare", "kathputli", "shahi libas", "draven", "founders on the loose", "tinder for startups", "caffeine", "clone and conq", "bgmi", "real cricket", "eafc"].map((n) => [`/assets/events 2/${n}.png`, "posters", AUTO]),
  // gallery photos
  ...["Damru Day 2 Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (15)", "Damru Fest 2.0 Nov 29 2025 (17)", "Damru Day 2 Nov 30 2025 (4)", "Damru Fest 2.0 Nov 29 2025 (12)"].map((n) => [`/pastglory/pastgalleryimages/${n}.webp`, "gallery/marquee", AUTO]),
  ...["Damru Fest 2.0 Nov 29 2025 (1)", "Damru Fest 2.0 Nov 29 2025 (19)_portrait", "Damru Day 2 Nov 30 2025", "Damru Day 2 Photo Nov 30 2025_portrait", "Damru Day 2 Photo Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (3)", "Damru Day 2 Nov 30 2025 (10)", "Damru Day 2 Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (12)", "Damru Fest 2.0 Nov 29 2025 (1)_portrait"].map((n) => [`/pastglory/pastgalleryimages/p/${n}.webp`, "gallery/postcards", AUTO]),
  // general artwork
  ...["/assets/loader-mascot.webp", "/assets/events.webp", "/assets/past_sponsors_heading.webp", "/pastglory/past.png", "/pastglory/Gallery.webp", "/marqueefinal/potladyfinal2-web.webp", "/pastgallery/potfinal.webp", "/assets/contact_us_door.webp", "/assets/contact_us_door_left.webp", "/assets/contact_us_door_right.webp"].map((p) => [p, "general", AUTO]),
  ...["jaipur", "chhatri", "peacock", "elephant", "dancer", "camel"].map((id) => [`/pastgallery/frames/${id}.webp`, "general/postcard-frames", AUTO]),
  ...[1, 2, 3, 4].flatMap((n) => [`/assets/puppet-${n}.webp`, `/assets/puppet-${n}-320.webp`]).map((p) => [p, "general/puppets", AUTO]),
  ...["base", "flames"].flatMap((k) => ["", "-512", "-768"].map((s) => `/assets/campfire_${k}${s}.webp`)).map((p) => [p, "general/campfire", AUTO]),
  // past glory corridor (knocking on the gallery door) and the /past-glory page
  ...Array.from({ length: 35 }, (_, i) => [`/assets/corridor/corridor-${String(i + 1).padStart(2, "0")}.webp`, "gallery/corridor", AUTO]),
  ["/pastglory/photo-frame.webp", "general", AUTO],
  ["/assets/corridor-logo-2024-v2.webp", "logos", AUTO],
  ["/assets/corridor-logo.webp", "logos", AUTO],
  ["/pastgallery/doorpage/pastgloryinsidedoorbg.svg", "backgrounds"],
];
