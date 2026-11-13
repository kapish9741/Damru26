// Generates the placeholder team portraits in public/team/ (8 distinct tiles, 480x600 WebP, drawn in the site's palette).
// Real photos replace them later: put the files in public/team/ and point each member's `photo` at them in data/team.ts.
// Run from apps/web:  node scripts/make-team-placeholders.mjs
import sharp from "sharp";
import { Buffer } from "node:buffer";
import { mkdir, writeFile } from "node:fs/promises";

const W = 480, H = 600;
// [sky top, sky bottom, figure] per tile, all from the site's plum / ember / gold palette
const TILES = [
  ["#2b1030", "#b85a2a", "#f1d9a3"],
  ["#3a0a24", "#a24a2a", "#f6c98b"],
  ["#1d0a1e", "#7a3326", "#ffe6a8"],
  ["#4a1424", "#c9402f", "#f1e2bf"],
  ["#2a0f2b", "#d9783a", "#fcedcf"],
  ["#37133f", "#8a2f45", "#f3cf8e"],
  ["#241020", "#ef582c", "#ffe6a8"],
  ["#3b1030", "#b8572f", "#f6dfae"],
];
await mkdir("public/team", { recursive: true });
for (const [i, [a, b, fig]] of TILES.entries()) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<radialGradient id="v" cx="50%" cy="40%" r="75%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140505" stop-opacity="0.55"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<g fill="${fig}" opacity="0.07">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<path transform="translate(${c * 110 + (r % 2) * 55 + 20},${r * 110 + 20})" d="M24 0L48 24L24 48L0 24Z"/>`).join("")).join("")}</g>
<ellipse cx="${W / 2}" cy="${H - 20}" rx="215" ry="26" fill="#140505" opacity="0.25"/>
<path d="M60 ${H} C60 ${H - 150} 150 ${H - 215} 240 ${H - 215} C330 ${H - 215} 420 ${H - 150} 420 ${H} Z" fill="${fig}" opacity="0.92"/>
<rect x="212" y="${H - 262}" width="56" height="62" rx="20" fill="${fig}" opacity="0.92"/>
<ellipse cx="240" cy="${H - 330}" rx="82" ry="98" fill="${fig}" opacity="0.96"/>
<rect width="${W}" height="${H}" fill="url(#v)"/>
</svg>`;
  const webp = await sharp(Buffer.from(svg)).webp({ quality: 80, effort: 6 }).toBuffer();
  await writeFile(`public/team/p${i + 1}.webp`, webp);
  console.log(`p${i + 1}.webp`, Math.round(webp.length / 1024) + " KB");
}
