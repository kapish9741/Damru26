// Bundles the campus game (public/map/js + its three.js / ez-tree libraries) into one minified file, public/map/js/game.js,
// and points public/map/index.html at it with a content hash, so browsers can keep it cached until it changes.
//
// Why: the game used to load as ~25 separate ES modules through an import map. Import maps only exist from iOS 16.4, so on
// older iPhones the game never started, and every module was its own request, found one after another. The bundle is
// down-levelled for Safari 15 (the first iOS with WebGL 2, which the game needs anyway).
//
// Run it after changing anything in public/map/js or public/map/lib (`pnpm --filter web build:map`); `build` runs it too.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { exit } from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAP = join(dirname(fileURLToPath(import.meta.url)), "../public/map");
const OUT = join(MAP, "js/game.js");
const HTML = join(MAP, "index.html");
const html = readFileSync(HTML, "utf8");

// Upstream map releases are built before being copied into public/map.
if (/<script type="module" src="js\/app-[a-f0-9]{10}\.js"><\/script>/.test(html)) {
  for (const page of [html, readFileSync(join(MAP, "embed.html"), "utf8")]) {
    const assets = [...page.matchAll(/(?:src|href)="((?:js|css)\/[^"]+-([a-f0-9]{10})\.(?:js|css))"/g)];
    if (!assets.length) throw new Error("map: missing hashed runtime files");
    for (const [, path, expected] of assets) {
      const hash = createHash("sha256").update(readFileSync(join(MAP, path))).digest("hex").slice(0, 10);
      if (hash !== expected) throw new Error(`map: content hash does not match ${path}`);
    }
  }
  console.log("map: verified upstream runtime files");
  exit(0);
}

await build({
  entryPoints: [join(MAP, "js/main.js")],
  outfile: OUT,
  bundle: true,
  format: "esm",
  minify: true,
  legalComments: "none",
  target: ["safari15", "chrome90", "firefox90", "edge90"],
  // the same names the import map used to resolve
  alias: { three: join(MAP, "lib/three.module.js"), "ez-tree": join(MAP, "lib/ez-tree.js") },
  plugins: [
    {
      name: "three-addons",
      setup(b) {
        b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: join(MAP, "lib/addons", a.path.slice("three/addons/".length)) }));
      },
    },
  ],
  // ez-tree copies its presets with structuredClone, which iOS has only from 15.4; the presets are plain data
  banner: { js: "globalThis.structuredClone||(globalThis.structuredClone=(v)=>JSON.parse(JSON.stringify(v)));" },
});

const hash = createHash("sha256").update(readFileSync(OUT)).digest("hex").slice(0, 10);
const withScript = html.replace(/<script type="module" src="js\/game\.js(\?v=\w+)?"><\/script>/, `<script type="module" src="js/game.js?v=${hash}"></script>`);
if (withScript === html && !html.includes(`game.js?v=${hash}`)) throw new Error("index.html has no <script type=\"module\" src=\"js/game.js\"> tag to update");
// the stylesheet is kept by browsers for an hour (and reused for a day while it is re-checked, next.config.js), but index.html
// is always re-checked: without its own version, a visitor who has been before gets the new page with the old stylesheet
const cssHash = createHash("sha256").update(readFileSync(join(MAP, "css/game.css"))).digest("hex").slice(0, 10);
const next = withScript.replace(/<link rel="stylesheet" href="css\/game\.css(\?v=\w+)?">/, `<link rel="stylesheet" href="css/game.css?v=${cssHash}">`);
if (next === withScript && !withScript.includes(`game.css?v=${cssHash}`)) throw new Error("index.html has no <link rel=\"stylesheet\" href=\"css/game.css\"> tag to update");
writeFileSync(HTML, next);
console.log(`map: js/game.js ${(readFileSync(OUT).length / 1e6).toFixed(2)} MB, v=${hash}`);
