// _print/*.html 을 Edge(헤드리스)로 인쇄해 assets/docs/*.pdf 를 만듭니다.
// 먼저 node tools/build.mjs 를 실행하세요.
import { spawn, spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EDGE = process.env.EDGE || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const JOBS = [
  ["profile.html", "leessilab-company-profile.pdf", 11.69, 8.27],
  ["profile-en.html", "leessilab-company-profile-en.pdf", 11.69, 8.27],
  ["trade.html", "leessilab-trade-service.pdf", 11.69, 8.27],
  ["guide.html", "leessilab-seller-guide.pdf", 8.27, 11.69],
  ["buyer-guide.html", "leessilab-buyer-guide.pdf", 8.27, 11.69],
  ...["es", "pt", "vi", "id", "ar", "tr", "pl", "hu", "sk", "de", "ja", "zh-cn", "zh-tw"].map((c) => [`buyer-guide-${c}.html`, `leessilab-buyer-guide-${c}.pdf`, 8.27, 11.69]),
  // 나라별 바이어 제안서 (tools/buyer-proposal/build.mjs 가 _print/ 에 만든 것)
  ...readdirSync(join(ROOT, "_print")).filter((f) => /^buyer-proposal-[a-z-]+.html$/.test(f)).map((f) => [f, `leessilab-${f.replace(".html", ".pdf")}`, 8.27, 11.69]),
];
const ONLY = process.env.ONLY; if (ONLY) JOBS.splice(0, JOBS.length, ...JOBS.filter((j) => ONLY.split(",").includes(j[0]))); // ONLY=profile-en.html node tools/pdf.mjs → 그 문서만
const PORT = 9361;
// 임시 브라우저 프로필 (1회 약 0.4GB) — 끝나면 지웁니다. 예전엔 남아서 C: Temp 를 채웠음 (2026-12-06)
const PROFILE = join(process.env.PDF_TMP || "D:/이씨연구실/작업임시", "leessi-pdf-" + Date.now()); // 임시 프로필 위치 (PDF_TMP 로 바꿀 수 있음)
const proc = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (targets.find((t) => t.type === "page")) break; } catch {} await sleep(250); }
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
mkdirSync(join(ROOT, "assets", "docs"), { recursive: true });
for (const [src, out, w, h] of JOBS) {
  await send("Page.navigate", { url: pathToFileURL(join(ROOT, "_print", src)).href });
  for (let i = 0; i < 60; i++) {
    const r = await send("Runtime.evaluate", { expression: "document.readyState==='complete' && document.fonts.status==='loaded' && [...document.images].every(i=>i.complete)", returnByValue: true });
    if (r.result?.result?.value) break; await sleep(250);
  }
  await sleep(800);
  const r = await send("Page.printToPDF", { paperWidth: w, paperHeight: h, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, printBackground: true, preferCSSPageSize: true });
  writeFileSync(join(ROOT, "assets", "docs", out), Buffer.from(r.result.data, "base64"));
  console.log("wrote assets/docs/" + out);
}
ws.close();
try { spawnSync(process.execPath, ["D:/이씨연구실/작업임시/scap/kill.mjs", String(PORT), PROFILE, String(proc.pid)], { stdio: "ignore", timeout: 60000 }); } catch {}
process.exit(0);
