// one-off patch (kept for record): dual-currency amounts on translated pricing (USD + local currency at central-bank rates)
import { readFileSync, writeFileSync } from "node:fs";
const F = new URL("../build.mjs", import.meta.url);
let s = readFileSync(F, "utf8");
const rep = (a, b) => { if (!s.includes(a)) throw new Error("not found: " + a.slice(0, 70)); s = s.replace(a, () => b); };

rep(`const SITE = "https://www.leessilab.com";`, `const SITE = "https://www.leessilab.com";
const APP_URL = "https://app.leessilab.com";`);

rep(`const HL = (c) =>`, String.raw`// ---- 환율: 번역본 요금표에 금액을 달러와 그 나라 통화로 같이 적음 (2026-12-07 대표 요청)
// 중앙은행 고시만 씀. 유럽중앙은행 기준환율(달러 환산) · 베트남 중앙은행 중심환율 · 대만 중앙은행 종가와 사우디 고정환율(앱 fx_rates).
// 빌드할 때 받아 적고(못 받으면 tools/fx-cache.json 의 지난 값), 유럽중앙은행 통화는 화면에서 다시 받아 고침 (assets/site.js)
const FX_CCY = { es: "MXN", pt: "BRL", vi: "VND", id: "IDR", ar: "SAR", tr: "TRY", pl: "PLN", hu: "HUF", sk: "EUR", de: "EUR", ja: "JPY", "zh-cn": "CNY", "zh-tw": "TWD" };
const FX_ECB = ["USD", "BRL", "MXN", "IDR", "TRY", "PLN", "HUF", "JPY", "CNY"];
const FX = await (async () => {
  const file = join(ROOT, "tools", "fx-cache.json"), fx = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const get = async (u, o = {}) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(u + " " + r.status); return r.text(); };
  const today = new Date().toISOString().slice(0, 10);
  try {
    const rows = (await get(${"`"}https://data-api.ecb.europa.eu/service/data/EXR/D.${"$"}{FX_ECB.join("+")}.EUR.SP00.A?lastNObservations=1&format=csvdata${"`"})).trim().split(/\r?\n/).map((l) => l.split(","));
    const h = rows[0], ci = h.indexOf("CURRENCY"), ti = h.indexOf("TIME_PERIOD"), vi = h.indexOf("OBS_VALUE"), per = {}; let date = "";
    for (const r of rows.slice(1)) { per[r[ci]] = Number(r[vi]); if (r[ti] > date) date = r[ti]; }
    if (!(per.USD > 0)) throw new Error("ECB USD");
    fx.EUR = { v: 1 / per.USD, date, src: "ECB" };
    for (const c of FX_ECB) if (c !== "USD" && per[c] > 0) fx[c] = { v: per[c] / per.USD, date, src: "ECB" };
  } catch (e) { console.log("FX ECB 못 받음 (지난 값 사용):", e.message); }
  try {
    const m = (await get("https://sbv.gov.vn/vi/trang-chu", { headers: { "User-Agent": "Mozilla/5.0" } })).replace(/<[^>]+>/g, " ").match(/tỷ giá\s+([0-9]{2},[0-9]{3})(?:\.[0-9]+)?\s*VND/i);
    if (!m) throw new Error("SBV 값 없음");
    fx.VND = { v: Number(m[1].replace(",", "")), date: today, src: "SBV" };
  } catch (e) { console.log("FX VND 못 받음 (지난 값 사용):", e.message); }
  try {
    const cfg = JSON.parse(((await get(APP_URL + "/")).match(/window\.LEESSI_CONFIG=(\{[^<]*?\})<\/script>/) || [])[1]);
    const rows = JSON.parse(await get(cfg.supabaseUrl + "/rest/v1/fx_rates?select=currency,per_usd,as_of&currency=in.(TWD,SAR)", { headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey } }));
    for (const r of rows) if (Number(r.per_usd) > 0) fx[r.currency] = { v: Number(r.per_usd), date: r.as_of, src: r.currency === "TWD" ? "CBC" : "SAMA" };
  } catch (e) { console.log("FX TWD·SAR 못 받음 (지난 값 사용):", e.message); }
  writeFileSync(file, JSON.stringify(fx, null, 1));
  return fx;
})();
const HL = (c) =>`);

rep(`rate: pct, min: usd(20), max: usd(500), cap: usd(3000),`, `rate: pct, min: both(20), max: both(500), cap: both(3000),`);
rep(`  const vals = { countries:`, String.raw`  const ccy = FX_CCY[code], fxr = ccy && FX[ccy];
  const local = (n) => new Intl.NumberFormat(nloc, { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(Math.round(Number((n * fxr.v).toPrecision(3)))).replace(/ /g, " ");
  const both = (n) => fxr ? ${"`"}${"$"}{usd(n)} (≈ <span class="fx" data-usd="${"$"}{n}" data-ccy="${"$"}{ccy}" data-loc="${"$"}{nloc}">${"$"}{local(n)}</span>)${"`"} : usd(n);
  const fxSrc = fxr ? ${"`"} <span class="fx-src" data-ccy="${"$"}{ccy}" data-loc="${"$"}{nloc}">1 USD = ${"$"}{new Intl.NumberFormat(nloc, { maximumSignificantDigits: 5 }).format(fxr.v)} ${"$"}{ccy} · ${"$"}{fxr.src} ${"$"}{fxr.date}</span>${"`"} : "";
  const vals = { countries:`);
rep("<p class=\"fine reveal\">${t.priceNote}</p>", "<p class=\"fine reveal\">${t.priceNote}${fxSrc}</p>");
writeFileSync(F, s);
console.log("patched");
