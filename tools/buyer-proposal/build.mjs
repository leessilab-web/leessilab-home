// 나라별 바이어 제안서 HTML 만들기 → _print/buyer-proposal-<나라>[-<언어>].html  (PDF는 tools/pdf.mjs)
// 데이터: data.json (fetch.mjs) · 문구: strings.<언어>.json · 분야 이름: leessilab/tools/seo-pages.i18n.json
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../..");
const D = JSON.parse(fs.readFileSync(path.join(HERE, "data.json"), "utf8"));
const CATS = JSON.parse(fs.readFileSync(path.join(ROOT, "../leessilab/tools/seo-pages.i18n.json"), "utf8"));
export const EDITIONS = [["US", ["en"]], ["IN", ["en"]], ["VN", ["en", "vi"]], ["SA", ["en", "ar"]], ["MX", ["en", "es"]], ["HU", ["en", "hu"]], ["PL", ["en", "pl"]], ["SK", ["en", "sk"]], ["ID", ["en", "id"]], ["AE", ["en", "ar"]], ["SG", ["en"]]];
export const fileOf = (cc, l) => `buyer-proposal-${cc.toLowerCase()}${l === "en" ? "" : "-" + l}`;
const LOC = { en: "en-US", vi: "vi-VN", ar: "ar-SA-u-nu-latn", es: "es-MX", hu: "hu-HU", pl: "pl-PL", sk: "sk-SK", id: "id-ID" };
const logo = (fs.readFileSync(path.join(ROOT, "_print/buyer-guide.html"), "utf8").match(/<svg class="" viewBox="195 520 862 305"[\s\S]*?<\/svg>/) || [""])[0];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const CSS = `@page{size:210mm 297mm;margin:0}:root{--pad:16mm}
@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css");
*{box-sizing:border-box}html,body{margin:0;font-family:"Pretendard Variable",Pretendard,"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;letter-spacing:-.01em}
.pg{position:relative;width:210mm;height:297mm;overflow:hidden;page-break-after:always;break-after:page;padding:var(--pad)}.pg:last-child{page-break-after:auto;break-after:auto}
.dk{background:#0b0a09;color:#f2ede6}
.tag{display:flex;align-items:center;gap:8px;margin:0;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#6b7280}.tag i{width:6px;height:6px;border-radius:50%;background:#1450ff}.dk .tag{color:#9aa4b8}
[lang=ar] .tag,[lang=vi] .tag{letter-spacing:0}
h1,h2,h3,p{margin:0}h1,h2,h3{letter-spacing:-.03em}
.lock{display:flex;align-items:center;gap:10px}.lock svg{width:44px;color:currentColor}.lock b{font-size:17px}.lock em{font-style:normal;font-size:11px;letter-spacing:.16em;color:#8b8b8b}
.ft{position:absolute;left:var(--pad);right:var(--pad);bottom:calc(var(--pad)*.55);display:flex;justify-content:space-between;font-size:9.5px;color:#9ca3af}.dk .ft{color:#6b6660}
.cover h1{margin-top:58mm;font-size:35px;line-height:1.22;max-width:150mm}.cover .lead{margin-top:18px;font-size:14px;line-height:1.75;color:#b9b6b0;max-width:140mm}
.kp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:22mm}.kp div{background:#191715;border-radius:14px;padding:18px 16px}.kp b{display:block;font-size:22px;letter-spacing:-.03em;line-height:1.2}.kp span{display:block;margin-top:8px;font-size:10.5px;line-height:1.55;color:#a39f98}
.toc{margin:14mm 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.toc li{display:flex;gap:10px;align-items:baseline;font-size:12.5px;color:#d9d5ce}.toc span{color:#6f8cff;font-size:10.5px;font-weight:600}
h2{font-size:25px;margin-top:12px;line-height:1.25}.lead{margin-top:12px;font-size:12.5px;line-height:1.75;color:#4b5563;max-width:165mm}
.bars{margin-top:20px;display:grid;gap:7px}.bar{display:grid;grid-template-columns:54mm 1fr 27mm 20mm 18mm;gap:10px;align-items:center;background:#f6f7f9;border-radius:12px;padding:11px 14px;font-size:11.5px}
.bar.hd{background:none;padding:0 14px 2px;font-size:9.5px;color:#6b7280;line-height:1.35;align-items:end}.bar b{font-size:12.5px}.bar .t{height:9px;border-radius:5px;background:#e3e7ee;overflow:hidden}.bar .t i{display:block;height:100%;border-radius:5px;background:#1450ff}
.bar .v{font-weight:700;text-align:end}.bar .c,.bar .r{text-align:end;color:#4b5563}.up{color:#0a7a45!important}.dn{color:#b4372a!important}
.note{margin-top:16px;font-size:10px;line-height:1.65;color:#6b7280}
.lc{margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.lcc{background:#f6f7f9;border-radius:14px;padding:13px 15px 12px}.lcc h3{font-size:14px}.lcc small{display:block;margin-top:3px;font-size:9.5px;color:#6b7280}
.lcc dl{margin:8px 0 0;display:grid;grid-template-columns:1fr auto;gap:3px 10px;font-size:10.5px;line-height:1.45}.lcc dt{color:#4b5563}.lcc dd{margin:0;text-align:end;font-variant-numeric:tabular-nums}
.lcc .tot{margin-top:8px;background:#fff;border-radius:10px;padding:8px 12px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:11.5px;font-weight:700}.lcc .tot b{font-size:16px}.lcc .sub{margin-top:6px;font-size:9.5px;color:#6b7280;line-height:1.5}
.mh{margin-top:18px;font-size:13.5px}.bars.mini{margin-top:8px;gap:5px}.bars.mini .bar{grid-template-columns:1fr 26mm 26mm 34mm;padding:8px 14px;font-size:11px}.bars.mini .bar.hd{padding:0 14px 2px;font-size:9.5px}.bars.mini .bar b{font-size:11.5px}.bars.mini .v{font-weight:600}.bars.mini .hd .v{font-weight:400}
.shot{margin:14px 0 0}.shot img{display:block;width:100%;height:82mm;object-fit:cover;object-position:center top;border-radius:14px;box-shadow:0 18px 40px -26px rgba(17,24,39,.45)}.shot figcaption{margin-top:8px;font-size:9.5px;color:#6b7280}
.pts{margin-top:14px;display:grid;gap:7px}.pts p{background:#eef2ff;border-radius:12px;padding:9px 14px;font-size:11px;line-height:1.6;color:#1f2a44}
.why{margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.why div{background:#f6f7f9;border-radius:14px;padding:18px 18px 20px}.why span{font-size:10.5px;font-weight:700;color:#1450ff}.why h3{margin-top:10px;font-size:14.5px}.why p{margin-top:7px;font-size:11px;line-height:1.7;color:#4b5563}
.steps{margin-top:22px;display:grid;gap:10px}.steps>div{display:grid;grid-template-columns:40px 1fr;gap:16px;background:#f6f7f9;border-radius:16px;padding:22px 22px;align-items:start}.steps span{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#111;color:#fff;font-size:13px;font-weight:700}.steps h3{font-size:16px;margin-top:2px}.steps p{margin-top:6px;font-size:12.5px;line-height:1.7;color:#4b5563}
.cta{margin-top:18px;background:#0b0a09;color:#f2ede6;border-radius:18px;padding:28px 26px}.cta b{font-size:26px;letter-spacing:-.02em}.cta p{margin-top:10px;font-size:12px;line-height:1.75;color:#b9b6b0}
.op{margin-top:16px;font-size:9.5px;line-height:1.7;color:#6b7280}`;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (k in o ? o[k] : `{${k}}`));
function page(cc, lang) {
  const S = { ...JSON.parse(fs.readFileSync(path.join(HERE, "strings.en.json"), "utf8")), ...(lang === "en" ? {} : JSON.parse(fs.readFileSync(path.join(HERE, `strings.${lang}.json`), "utf8"))) };
  const loc = LOC[lang], C = D.countries[cc];
  const country = lang === "en" && cc === "AE" ? "the United Arab Emirates" : lang === "en" && cc === "US" ? "the United States" : new Intl.DisplayNames([loc], { type: "region" }).of(cc);
  const Country = country.replace(/^the /, "");
  const month = new Date(`${D.last}-01T00:00:00Z`).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  const fetched = new Date(`${D.fetched}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const nf = (v, o = {}) => new Intl.NumberFormat(loc, o).format(v);
  const usd = v => ltr(usd0(v));
  const usd0 = v => v >= 1e9 ? `US$${nf(v / 1e9, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}B` : v >= 1e6 ? `US$${nf(v / 1e6, { maximumFractionDigits: 1 })}M` : `US$${nf(Math.round(v / 1e3))}K`;
  const ltr = t => lang === "ar" ? `<bdi dir="ltr">${t}</bdi>` : t;
  const cur = c => v => ltr(new Intl.NumberFormat(lang === "ar" ? "en-US" : loc, { style: "currency", currency: c, maximumFractionDigits: 0 }).format(v).replace(/^$/, "US$"));
  const name = x => (lang !== "en" && CATS[lang]?.cats?.[x.slug]?.name) || x.name;
  const T = (k, o = {}) => { const t = esc(fill(S[k], { country: ["tag", "footer", "docTitle", "p2colRank"].includes(k) ? Country : country, month, fetched, ...o })); return lang === "ar" && k !== "docTitle" ? t.replace(/[0-9]+–[0-9]+/g, '<bdi dir="ltr">$&</bdi>') : t; };
  const withL = C.list.filter(x => x.L), zero = withL.filter(x => x.L.r === 0 && !x.L.x).length, extra = withL.filter(x => x.L.x > 0).length;
  const top = C.list.slice(0, 12), mx = top[0].now, days = withL[0].L.days;
  const ex = C.list.filter(x => x.L).slice(0, 4), more = C.list.filter(x => x.L).slice(4, 7);
  const pct = v => nf(v, { maximumFractionDigits: 1 }) + "%";
  const img = `../assets/guide-buyer/${lang === "en" ? "" : lang + "/"}g08-landed.jpg`;
  const ft = n => `<div class="ft"><span>${T("footer")}</span><span>app.leessilab.com · ${String(n).padStart(2, "0")}</span></div>`;
  const chg = x => { if (!x.prev) return "–"; const p = (x.now / x.prev - 1) * 100; if (p > 500) return "–"; return `<span class="${p >= 0 ? "up" : "dn"}">${ltr(`${p >= 0 ? "+" : "−"}${nf(Math.abs(p), { maximumFractionDigits: 0 })}%`)}</span>`; };
  const lcc = x => { const L = x.L, m = cur(L.c);
    return `<div class="lcc"><h3>${esc(name(x))}</h3><small>HS ${x.hs.map(h => h.slice(0, 4) + "." + h.slice(4)).join(", ")}</small><dl>
<dt>${T("goods")}</dt><dd>${m(L.g)}</dd><dt>${T("freight")}</dt><dd>${m(L.f)}</dd>
<dt>${T("duty")} · ${nf(L.r)}% · ${L.fta ? T("dutyFta", { fta: L.fta }) : T("dutyStd")}</dt><dd>${m(L.d)}</dd>
${L.x ? `<dt>${T("extra")}</dt><dd>${m(L.x)}</dd>` : ""}<dt>${T("fees")}</dt><dd>${m(L.o)}</dd></dl>
<div class="tot"><span>${T("landed")}</span><b>${m(L.t)}</b></div>
<p class="sub">${L.c !== "USD" ? T("approx", { u: nf(L.u) }) + " · " : ""}${L.v ? `${T("vat")}: ${m(L.v)} · ` : ""}${T("days", { a: L.days[0], b: L.days[1] })}</p></div>`; };
  const pts = [zero ? T("p3noteZero", { n: zero, m: withL.length }) : "", extra ? T("p3noteExtra", { n: extra, m: withL.length }) : "", !extra && zero < withL.length ? T("p3noteDuty") : ""].filter(Boolean);
  const stat3 = zero >= withL.length / 2 ? [`${zero} / ${withL.length}`, T("stat3Zero", { n: zero, m: withL.length })] : [ltr(`${days[0]}–${days[1]}`), T("stat3Days", { a: days[0], b: days[1] })];
  return `<!doctype html><html lang="${lang}"${lang === "ar" ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><title>LEESSI LAB · ${T("docTitle")}</title><style>${CSS}</style></head><body>
<section class="pg dk cover"><span class="lock">${logo}<span><b>LEESSI LAB</b><br><em>KOREA SOURCING</em></span></span>
<h1>${T("h1")}</h1><p class="lead">${T("coverLead")}</p>
<div class="kp"><div><b>${usd(C.total)}</b><span>${T("stat1")}</span></div><div><b>${esc(name(top[0]))}</b><span>${T("stat2")} · ${usd(top[0].now)}</span></div><div><b>${stat3[0]}</b><span>${stat3[1]}</span></div></div>
<ol class="toc">${["s1", "s2", "s3", "s4"].map((k, i) => `<li><span>0${i + 1}</span>${T(k)}</li>`).join("")}</ol>
<div class="ft"><span>${T("tag")} · ${T("date")}</span><span>app.leessilab.com</span></div></section>
<section class="pg"><p class="tag"><i></i>01</p><h2>${T("s1")}</h2><p class="lead">${T("p2lead")}</p>
<div class="bars"><div class="bar hd"><span>${T("p2colCat")}</span><span></span><span class="v">${T("p2colVal")}</span><span class="c">${T("p2colChg")}</span><span class="r">${T("p2colRank")}</span></div>
${top.map(x => `<div class="bar"><b>${esc(name(x))}</b><span class="t"><i style="width:${Math.max(2, x.now / mx * 100).toFixed(1)}%"></i></span><span class="v">${usd(x.now)}</span><span class="c">${chg(x)}</span><span class="r">${T("rank", { r: x.rank })}</span></div>`).join("")}</div>
<p class="note">${T("p2note")}</p>${ft(2)}</section>
<section class="pg"><p class="tag"><i></i>02</p><h2>${T("s2")}</h2><p class="lead">${T("p3lead")}</p>
<div class="lc">${ex.map(lcc).join("")}</div><h3 class="mh">${T("moreH")}</h3><div class="bars mini"><div class="bar hd"><span>${T("p2colCat")}</span><span class="v">${T("duty")}</span><span class="v">${T("extra")}</span><span class="v">${T("moreLanded")}</span></div>${more.map(x => `<div class="bar"><b>${esc(name(x))}</b><span class="v">${pct(x.L.r)}</span><span class="v">${x.L.x ? pct(x.L.x / x.L.g * 100) : "–"}</span><span class="v">${pct(x.L.t / x.L.g * 100)}</span></div>`).join("")}</div><div class="pts">${pts.map(p => `<p>${p}</p>`).join("")}</div>${ft(3)}</section>
<section class="pg"><p class="tag"><i></i>03</p><h2>${T("s3")}</h2>
<div class="why">${[1, 2, 3, 4, 5, 6].map(i => `<div><span>0${i}</span><h3>${T(`w${i}h`)}</h3><p>${T(`w${i}p`)}</p></div>`).join("")}</div><figure class="shot"><img src="${img}" alt=""><figcaption>${T("cap")}</figcaption></figure>${ft(4)}</section>
<section class="pg"><p class="tag"><i></i>04</p><h2>${T("s4")}</h2>
<div class="steps">${[1, 2, 3, 4].map(i => `<div><span>${i}</span><div><h3>${T(`st${i}h`)}</h3><p>${T(`st${i}p`)}</p></div></div>`).join("")}</div>
<div class="cta"><b>app.leessilab.com</b><p>${T("stage")}</p><p>${T("guide")} · ${T("contact")}: leessilab@gmail.com</p></div>
<p class="op">${T("operator")}: 이씨연구실 (LEESSI LAB) · LEE JUNYEON · Business reg. no. 776-49-01255 · KITA trade no. 10838055 · B1, 7 Chilbo-ro 129beon-gil, Gwonseon-gu, Suwon-si, Gyeonggi-do, Republic of Korea</p><p class="op">${T("p3disc")}</p>${ft(5)}</section>
</body></html>`;
}
const only = process.argv[2];
for (const [cc, langs] of EDITIONS) for (const l of langs) {
  if (!fs.existsSync(path.join(HERE, `strings.${l}.json`))) { console.log("skip (no strings)", cc, l); continue; }
  if (only && only !== fileOf(cc, l)) continue;
  fs.writeFileSync(path.join(ROOT, "_print", fileOf(cc, l) + ".html"), page(cc, l)); console.log("wrote _print/" + fileOf(cc, l) + ".html");
}
