import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAP_DIR = (() => {
  const direct = path.resolve(process.cwd(), "map");
  if (existsSync(path.join(direct, "index.html"))) return direct;
  return path.resolve(process.cwd(), "apps/web/map");
})();

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
) {
  const { path: segments } = await context.params;

  if (!segments || segments.length === 0) {
    return NextResponse.redirect(new URL("/map/index.html", request.url), 307);
  }

  // Block hidden files/directories (e.g. .git, .gitignore) and traversal segments
  if (segments.some((seg) => !seg || seg.startsWith(".") || seg.includes("..") || seg.includes("\\"))) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const resolved = path.resolve(MAP_DIR, ...segments);
  if (!resolved.startsWith(MAP_DIR + path.sep)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  try {
    const info = await stat(resolved);
    if (!info.isFile()) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const body = await readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(body.byteLength),
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
