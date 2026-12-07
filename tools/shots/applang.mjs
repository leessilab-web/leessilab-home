// app.leessilab.com 첫 화면을 바이어 언어별로 캡처 (Edge 헤드리스, 언어마다 새 프로필)
import { spawn, execSync } from "node:child_process";
// 헤드리스 Edge 는 자식 프로세스가 남으므로 끝낼 때 딸린 것까지 같이 끔
const killTree = (p) => { try { execSync(`taskkill /F /T /PID ${p.pid}`, { stdio: "ignore" }); } catch { try { p.kill(); } catch {} } };
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const OUT = process.argv[2], codes = process.argv.slice(3);
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LOC = { en: "en-US", es: "es-MX", pt: "pt-BR", vi: "vi-VN", id: "id-ID", ar: "ar-SA", tr: "tr-TR", pl: "pl-PL", hu: "hu-HU", sk: "sk-SK", de: "de-DE", ja: "ja-JP", "zh-cn": "zh-CN", "zh-tw": "zh-TW" };
let port = 9440;
for (const c of codes) {
  const PORT = port++, loc = LOC[c];
  const proc = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), "ll-al-" + c + Date.now())}`, `--lang=${loc}`, `--accept-lang=${loc},${c}`, "about:blank"], { stdio: "ignore" });
  let t; for (let i = 0; i < 80; i++) { try { t = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (t.find((x) => x.type === "page")) break; } catch {} await sleep(250); }
  const ws = new WebSocket(t.find((x) => x.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pend = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await send("Emulation.setLocaleOverride", { locale: loc });
  await send("Page.navigate", { url: "https://app.leessilab.com/" });
  await sleep(7000); for (let i = 0; i < 30; i++) { const q = await send("Runtime.evaluate", { expression: "document.body.innerText.length", returnByValue: true }); if ((q.result?.result?.value || 0) > 300) break; await sleep(1000); } await sleep(1500);
  const info = await send("Runtime.evaluate", { expression: "document.documentElement.lang+' | '+document.body.innerText.slice(0,160).replace(/\n/g,' / ')", returnByValue: true });
  const r = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `app-${c}.png`), Buffer.from(r.result.data, "base64"));
  console.log(c, info.result.result.value);
  ws.close(); killTree(proc);
  await sleep(500);
}
process.exit(0);
