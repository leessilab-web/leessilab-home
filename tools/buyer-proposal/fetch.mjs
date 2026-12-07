// 바이어 제안서(나라별) 데이터 받기 → data.json
// 수출액: 관세청 품목별·국가별 월별 실적 (앱 DB market_monthly_12, 공개 키) · 도착 가격: app.leessilab.com/suppliers/<분야>/ 공개 페이지의 계산 결과
// 사용: node tools/buyer-proposal/fetch.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = "https://app.leessilab.com";
const cats = JSON.parse(fs.readFileSync(path.join(HERE, "../../../입점제안서/data.json"), "utf8")).map(c => ({ slug: c.slug, g: c.g, hs: c.hs, name: c.name }));
const html0 = await (await fetch(SITE + "/")).text();
const cfg = JSON.parse((html0.match(/window\.LEESSI_CONFIG=(\{[^<]*?\})<\/script>/) || [])[1] || "null");
const H = { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` };
const get = async q => { const r = await fetch(`${cfg.supabaseUrl}/rest/v1/${q}`, { headers: H }); if (!r.ok) throw new Error(`${q.split("?")[0]} ${r.status}`); return r.json(); };
const getAll = async q => { const out = []; for (let o = 0; o < 40000; o += 1000) { const r = await get(`${q}&limit=1000&offset=${o}`); out.push(...r); if (r.length < 1000) break; } return out; };
const CC = ["US", "IN", "VN", "SA", "MX", "HU", "PL", "SK", "ID", "AE", "SG"];
const allHs = [...new Set(cats.flatMap(c => c.hs))];
const rows = []; for (const c of cats) { for (let t = 0; t < 3; t++) { try { rows.push(...await getAll(`market_monthly_12?select=partner,hs,usd12,prev12,last_ym&hs=in.(${c.hs.join(",")})`)); break; } catch (e) { if (t === 2) throw e; await new Promise(r => setTimeout(r, 2000)); } } }
const last = rows.find(r => r.last_ym)?.last_ym;
console.log("rows", rows.length, "last", last, "partners", new Set(rows.map(r => r.partner)).size, "sample", JSON.stringify(rows[0]));
const out = { last, fetched: new Date().toISOString().slice(0, 10), countries: {} };
const landed = {};
for (const c of cats) {
  const h = (await (await fetch(`${SITE}/suppliers/${c.slug}/`)).text()).replace(/\n/g, " ");
  landed[c.slug] = JSON.parse((h.match(/var D=(\{.*?\}),L=/) || [])[1] || "null");
  if (!landed[c.slug]) console.log("no landed", c.slug);
}
for (const cc of CC) {
  const list = cats.map(c => {
    const rs = rows.filter(r => r.partner === cc && c.hs.includes(r.hs));
    const world = rows.filter(r => c.hs.includes(r.hs));
    const now = rs.reduce((t, r) => t + Number(r.usd12 || 0), 0), prev = rs.reduce((t, r) => t + Number(r.prev12 || 0), 0);
    const tot = world.reduce((t, r) => t + Number(r.usd12 || 0), 0);
    const byP = {}; world.forEach(r => byP[r.partner] = (byP[r.partner] || 0) + Number(r.usd12 || 0));
    const rank = Object.entries(byP).sort((a, b) => b[1] - a[1]).findIndex(([k]) => k === cc) + 1;
    return { slug: c.slug, g: c.g, hs: c.hs, name: c.name, now, prev, share: tot ? now / tot : 0, rank, tracked: Object.keys(byP).length, L: landed[c.slug]?.[cc] || null };
  }).sort((a, b) => b.now - a.now);
  out.countries[cc] = { total: list.reduce((t, x) => t + x.now, 0), prev: list.reduce((t, x) => t + x.prev, 0), list };
  console.log(cc, Math.round(out.countries[cc].total / 1e6) + "M", list.slice(0, 5).map(x => `${x.slug}:${Math.round(x.now / 1e6)}M r${x.rank} d${x.L?.r}% x${x.L?.x}`).join(" | "));
}
fs.writeFileSync(path.join(HERE, "data.json"), JSON.stringify(out, null, 1));
