// 내 PC 에서 홈페이지 보기: node tools/serve.mjs  →  http://localhost:4176
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), PORT = process.env.PORT || 4176;
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "text/xml", ".txt": "text/plain; charset=utf-8" };
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)); if (p.endsWith("\\") || p.endsWith("/")) p += "index.html";
  const f = join(ROOT, p); if (!f.startsWith(ROOT)) return r.writeHead(403).end();
  try { const b = await readFile(extname(f) ? f : join(f, "index.html")); r.writeHead(200, { "content-type": TYPE[extname(f) || ".html"] || "application/octet-stream", "cache-control": "no-store" }).end(b); }
  catch { r.writeHead(404, { "content-type": TYPE[".html"] }).end(await readFile(join(ROOT, "404.html")).catch(() => "404")); }
}).listen(PORT, () => console.log("http://localhost:" + PORT));
