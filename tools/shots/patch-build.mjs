// one-off patch (kept for record): adds translated trade/guide/story pages and new languages to tools/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const F = new URL("../build.mjs", import.meta.url);
let s = readFileSync(F, "utf8");
const rep = (a, b, all = false) => { if (!s.includes(a)) throw new Error("not found: " + a.slice(0, 80)); s = all ? s.split(a).join(b) : s.replace(a, () => b); };

rep(`const SITE = "https://www.leessilab.com";`, `const SITE = "https://www.leessilab.com";
// ---- 번역 원문 (tools/i18n-src, 영어 원문 = *.en.json)
// base.<code>.json: 나중에 더한 언어(독일어·일본어·중국어 간체·번체)의 기본 문구. trade.<code>.json: 무역 서비스 소개 · 바이어 가이드 · 만든 계기 페이지 문구 (모든 언어)
const SRC_DIR = join(ROOT, "tools", "i18n-src");
const srcJson = (f) => JSON.parse(readFileSync(join(SRC_DIR, f), "utf8"));
for (const c of ["de", "ja", "zh-cn", "zh-tw"]) {
  const b = srcJson(\`base.\${c}.json\`);
  BUYER[c] = b.buyer; HOME[c] = b.home; HPAGES[c] = b.pages; SIDE[c] = b.side; LABELS[c] = b.labels; BG[c] = b.guide;
  BUYER_ORDER.push(c); GUIDE_ORDER.push(c);
}
const TR = Object.fromEntries(BUYER_ORDER.map((c) => [c, srcJson(\`trade.\${c}.json\`)]));
const HL = (c) => ({ "zh-cn": "zh-Hans", "zh-tw": "zh-Hant" })[c] || c; // html lang · hreflang 값`);

// language switch / redirect / hreflang now keep the visitor on the same page
rep(`const LANG_LIST = [["ko", "한국어", "/"], ...BUYER_ORDER.map((c) => [c, BUYER[c].name, \`/\${c}/\`])];`,
`const LANG_LIST = [["ko", "한국어"], ...BUYER_ORDER.map((c) => [c, BUYER[c].name])];
// 모든 언어에 같은 페이지가 있는 주소 (한국어 /{sub}, 번역본 /{code}/{sub}). 언어를 바꾸면 같은 페이지의 그 언어판으로 감
const KO_SUBS = ["", "lab/", "about/", "projects/trade/", "guide/", "story/"];
const subOf = (path, code) => { const p = code === "ko" ? path.slice(1) : path.startsWith(\`/\${code}/\`) ? path.slice(code.length + 2) : null; return KO_SUBS.includes(p) ? p : null; };`);
s = s.replace(/const langSwitch = \(code\) => `[^\n]*\n/, () => `const langSwitch = (code, sub = "") => \`<details class="lang"><summary aria-label="\${code === "ko" ? "언어" : BUYER[code].langLabel}">\${GLOBE}<span>\${code === "ko" ? "KO" : BUYER[code].short}</span></summary><ul>\${LANG_LIST.map(([c, n]) => \`<li><a href="\${c === "ko" ? "/" + sub : \`/\${c}/\${sub}\`}" lang="\${HL(c)}" hreflang="\${HL(c)}" data-lang="\${c}"\${c === code ? ' aria-current="true"' : ""}>\${n}</a></li>\`).join("")}</ul></details>\`;\n`);
s = s.replace(/const LANG_REDIRECT = `[^\n]*\n/, () => `const langRedirect = (sub) => \`<script>(function(){try{if(localStorage.getItem("ll-lang")||/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent))return;var l=((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase(),c=l.split("-")[0];if(!c||c==="ko")return;if(c==="zh")c=/^zh-(tw|hk|mo|hant)/.test(l)?"zh-tw":"zh-cn";var S=\${JSON.stringify(BUYER_ORDER)};location.replace("/"+(S.indexOf(c)>=0?c:"en")+"/\${sub}")}catch(e){}})()</script>\`;\n`);
s = s.replace(/const hreflangs = \[[^\n]*\n/, () => `const hreflangsFor = (sub) => [\`<link rel="alternate" hreflang="ko" href="\${SITE}/\${sub}">\`, ...BUYER_ORDER.map((c) => \`<link rel="alternate" hreflang="\${HL(c)}" href="\${SITE}/\${c}/\${sub}">\`), \`<link rel="alternate" hreflang="x-default" href="\${SITE}/en/\${sub}">\`].join("\\n");\n`);
rep(`  const url = SITE + path;`, `  const url = SITE + path, sub = subOf(path, code), tradeSub = L && sub != null && TRADE_PATHS.includes("/" + sub);`);
rep(`<html lang="\${lang || code}"`, `<html lang="\${HL(lang || code)}"`);
rep(`\${(L && alts) || path === "/" ? hreflangs : ""}`, `\${sub != null && alts ? hreflangsFor(sub) : ""}`);
rep(`\${path === "/" || path === "/projects/trade/" ? LANG_REDIRECT : ""}`, `\${!L && ["/", "/projects/trade/", "/story/"].includes(path) ? langRedirect(sub) : ""}`);
rep(`\${L ? bNav(code) : nav + (TRADE_PATHS`, `\${L ? bNav(code) + (tradeSub ? \`<a class="nav-cta" href="\${APP}" target="_blank" rel="noopener">\${TR[code].open}</a>\` : "") : nav + (TRADE_PATHS`);
rep(`rel="noopener">서비스 바로 가기</a>\` : "")}\${langSwitch(code)}</nav>`, `rel="noopener">서비스 바로 가기</a>\` : "")}\${langSwitch(code, sub || "")}</nav>`);
rep(`, current: "", L, code, alts: false,`, `, current: "", L, code,`, true);

// translated home: card opens the translated service page
rep(`<a class="pcard reveal" href="\${APP}" target="_blank" rel="noopener">
        <span class="pc-media"><img src="/assets/projects/trade-app-\${code}.jpg"`, `<a class="pcard reveal" href="/\${code}/projects/trade/">
        <span class="pc-media"><img src="/assets/projects/trade-app-\${code}.jpg"`);

// new pages
rep(`pages["/404.html"] = layout({`, `// ---- 번역본 무역 서비스 페이지 (2026-12-07): 서비스 소개 /{code}/projects/trade/ · 바이어 가이드 /{code}/guide/ · 만든 계기 /{code}/story/
// 문구는 tools/i18n-src/trade.<code>.json (바이어가 읽는 글이라 바이어 쪽 설명이 앞). 가이드 본문은 바이어 가이드 PDF와 같은 문구(i18n-guide · base.<code>.json)와 같은 화면 그림
const GUIDE_LBL = JSON.parse(readFileSync(join(ROOT, "tools", "guide-labels.json"), "utf8"));
const GUIDE_SHOTS = [["g01-start"], ["g02-country"], ["g03-signup", 1], ["g05-search"], ["g06-bulk"], ["g07-product", 0, ["g07b-product-more"]], ["g08-landed"], ["g09-quote"], ["g11-deals"], ["g12-order"], ["g13-report", 0, ["g14-market"]]];
const COMMA_DEC = new Set(["de", "pt", "vi", "id", "pl", "hu", "sk"]);
for (const code of BUYER_ORDER) {
  const L = BUYER[code], H = HOME[code], T0 = PROJECTS[0], base = \`/\${code}\`;
  const vals = { countries: SVC.countries, langs: SVC.langs, free: SVC.freeDeals, rate: code === "tr" ? "%0,5" : COMMA_DEC.has(code) ? "0,5%" : "0.5%", min: "USD 20", max: "USD 500", cap: "USD 3000",
    email: \`<a class="u" href="mailto:\${INFO.email}">\${INFO.email}</a>\`, bizNo: INFO.bizNo, tradeNo: INFO.tradeNo,
    terms: \`<a class="u" href="/trade/\${code}/terms/">\${L.terms}</a>\`, privacy: \`<a class="u" href="/trade/\${code}/privacy/">\${L.privacy}</a>\` };
  const fillT = (v) => typeof v === "string" ? v.replace(/\\{(\\w+)\\}/g, (m, k) => (vals[k] != null ? vals[k] : m)) : Array.isArray(v) ? v.map(fillT) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillT(x)]));
  const t = fillT(TR[code]), plain = (x) => x.replace(/<[^>]+>/g, "");
  const stage = \`<span class="stage" aria-label="\${H.stageLabel}: \${H.stages[T0.stage - 1]}">\${H.stages.map((_, i) => \`<i class="\${i < T0.stage ? "on" : ""}"></i>\`).join("")}<b>\${H.stages[T0.stage - 1]}</b></span>\`;
  const tNav = (cur) => \`
<nav class="subnav" aria-label="\${H.trade.name}"><div class="wrap">\${[["projects/trade/", t.nav[0]], ["guide/", t.nav[1]], ["story/", t.nav[2]]].map(([h, x]) => \`<a href="\${base}/\${h}"\${cur === h ? ' aria-current="page"' : ""}>\${x}</a>\`).join("")}<a href="\${pdfBuyer(code)}" download>\${t.nav[3]}</a></div></nav>\`;
  const cta = \`
<section class="section tight">
  <div class="wrap">
    <a class="cbox black reveal" href="\${APP}" target="_blank" rel="noopener">
      <div><p class="tag"><i></i>Get started</p><h2>\${t.ctaH}</h2><p>\${t.ctaP}</p></div>
      <span class="btn white">app.leessilab.com \${btnArrow}</span>
    </a>
  </div>
</section>\`;
  const shot = (src, alt, w, h, lazy = true) => \`<span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">app.leessilab.com</span></span><img src="\${src}" alt="\${alt}" width="\${w}" height="\${h}"\${lazy ? ' loading="lazy"' : ""} decoding="async"></span>\`;
  const who = (w) => \`<article class="who-card reveal">
    <p class="tag"><i></i>\${w.tag}</p>
    <h3>\${w.h}</h3>
    <p class="who-lead">\${w.lead}</p>
    <ul>\${w.list.map((l) => \`<li>\${l}</li>\`).join("")}</ul>
    <p class="who-note">\${w.note}</p>
  </article>\`;

  pages[\`\${base}/projects/trade/\`] = layout({
    path: \`\${base}/projects/trade/\`, title: \`\${H.trade.name} · \${INFO.en}\`, description: t.desc, current: "", L, code,
    body: \`
<section class="dark app-hero">
  <div class="wrap">
    <nav class="crumb" aria-label="\${INFO.en}"><a href="\${base}/">\${INFO.en}</a><span>/</span><a href="\${base}/#now">\${t.crumb}</a><span>/</span><b>Project 01</b></nav>
    <div class="copy">
      <div>
        <p class="eyebrow"><i></i>LEESSI LAB Project 01 · \${H.trade.kind}</p>
        <h1>\${H.trade.name}</h1>
        <p class="sub">\${H.trade.tagline}</p>
      </div>
      <div>
        <p class="intro">\${t.intro}</p>
        \${stage}
        <div class="acts">\${startBtn(t.open, "btn white")}<a class="h-link" href="\${pdfBuyer(code)}" download>\${t.nav[3]}</a></div>
      </div>
    </div>
    <div class="visual">\${shot(\`/assets/trade/app-\${code}.jpg\`, t.altBuyer, 1920, 1200, false)}</div>
  </div>
</section>
\${tNav("projects/trade/")}

<section class="section first">
  <div class="wrap">\${statsRow(t.stats)}</div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("Who it's for", t.whoH)}
    <div class="who">\${who(t.buyers)}\${who(t.makers)}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("Screens", t.screensH, t.screensSub)}
    <div class="shot-pair reveal">
      <figure>\${shot(\`/assets/trade/app-\${code}.jpg\`, t.altBuyer, 1920, 1200)}<figcaption>\${t.capBuyer}</figcaption></figure>
      <figure>\${shot("/assets/trade/app-ko.png", t.altKo, 2880, 1800)}<figcaption>\${t.capKo}</figcaption></figure>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("Features", t.featH)}
    \${featureGrid(t.features)}
  </div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("How it works", t.stepsH)}
    <div class="reveal">\${lineCols(t.steps)}</div>
    <p class="acts reveal" style="margin-top:28px"><a class="h-link" href="\${base}/guide/">\${t.nav[1]}</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("Focus", t.focusH, t.focusSub)}
    <ul class="item-chips reveal">
      \${t.groups.map(([a, b]) => \`<li><b>\${a}</b><span>\${b}</span></li>\`).join("\\n      ")}
    </ul>
    <p class="fine reveal">\${t.focusNote} <a class="u" href="\${APP}/products/" target="_blank" rel="noopener">\${t.focusLink}</a></p>
  </div>
</section>

<section class="section" id="pricing">
  <div class="wrap">
    \${secHead("Pricing", t.priceH)}
    <ul class="price-cards reveal">
      \${t.price.map(([k, v, d], i) => \`<li\${i === 3 ? ' class="hi"' : ""}><p class="k">\${k}</p><p class="v">\${v}</p><p>\${d}</p></li>\`).join("\\n      ")}
    </ul>
    <p class="fine reveal">\${t.priceNote}</p>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Why</p><h2>\${t.whyH}</h2></div>
    <div class="prose reveal"><p>\${t.why}</p><p class="acts"><a class="h-link" href="\${base}/story/">\${t.nav[2]}</a></p></div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>FAQ</p><h2>\${t.faqH}</h2></div>
    <div class="faq reveal">
      \${t.faq.map(([q, a]) => \`<details><summary>\${q}</summary><p>\${a}</p></details>\`).join("\\n      ")}
      <p class="fine">\${t.faqFine}</p>
    </div>
  </div>
</section>

\${cta}\`,
  });

  // 바이어 가이드 (웹): PDF와 같은 문구 · 같은 화면
  const G = BG[code], lab = { ...GUIDE_LBL.en, ...Object.fromEntries(Object.entries(GUIDE_LBL[code] || {}).filter(([, v]) => v)) };
  const gf = (x) => x.replace(/\\{(\\w+)\\}/g, (m, k) => (k === "countries" ? SVC.countries : k === "op" ? INFO.en : lab[k] != null ? lab[k] : m));
  const gdir = code === "en" ? "" : code + "/";
  const gfig = (name, cap) => \`<figure class="g-fig reveal">\${shot(\`/assets/guide-buyer/\${gdir}\${name}.jpg\`, plain(cap), 1600, 1000)}<figcaption>\${cap}</figcaption></figure>\`;
  pages[\`\${base}/guide/\`] = layout({
    path: \`\${base}/guide/\`, title: \`\${t.guide.title} · \${H.trade.name}\`, description: t.guide.desc, current: "", L, code,
    body: \`
\${pageHead(t.guide.title, t.guide.sub, t.guide.kicker)}
\${tNav("guide/")}

<section class="section first">
  <div class="wrap g-top">
    <ol class="g-toc reveal">
      \${G.steps.map((st, i) => \`<li><a href="#s\${i + 1}"><span>\${String(i + 1).padStart(2, "0")}</span>\${plain(st[0])}</a></li>\`).join("\\n      ")}
    </ol>
    <div class="g-side reveal">
      <p>\${G.cover.sub.replace(/<br>/g, " ")}</p>
      <div class="acts"><a class="btn black sm" href="\${pdfBuyer(code)}" download>\${t.guide.pdf}</a><a class="btn sm" href="\${APP}" target="_blank" rel="noopener">\${t.open}</a></div>
    </div>
  </div>
</section>

\${G.steps.map(([st, lead, list], i) => { const [s0, live, more = []] = GUIDE_SHOTS[i]; return \`
<section class="section g-step" id="s\${i + 1}">
  <div class="wrap">
    <div class="g-copy reveal">
      <p class="tag"><i></i>\${t.guide.stepWord} \${String(i + 1).padStart(2, "0")}</p>
      <h2>\${st}</h2>
      <p class="g-lead">\${gf(lead)}</p>
      <ul>\${list.map((l) => \`<li>\${gf(l)}</li>\`).join("")}</ul>
    </div>
    \${gfig(s0, live ? G.live : G.demo)}
    \${more.map((m) => gfig(m, G.demo)).join("")}
  </div>
</section>\`; }).join("")}

<section class="section">
  <div class="wrap">
    \${secHead("Help", G.end.h.replace(/<br>/g, " "), G.end.p)}
    \${lineCols([[G.end.rows[0], \`<a class="u" href="mailto:\${INFO.email}">\${INFO.email}</a>\`], [G.end.rows[2], G.end.fees], [G.end.rows[3], G.end.pay]])}
  </div>
</section>

\${cta}\`,
  });

  const S = t.story;
  pages[\`\${base}/story/\`] = layout({
    path: \`\${base}/story/\`, title: \`\${S.title} · \${H.trade.name}\`, description: S.desc, current: "", L, code,
    body: \`
\${pageHead(S.h1, S.sub, S.kicker)}
\${tNav("story/")}

<section class="section first">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>From the founder</p><h2>\${S.labelH}</h2><p>\${S.labelP}</p><img class="sig" src="/assets/sign-ceo.svg" alt="\${S.sigAlt}" width="210" height="195"></div>
    <article class="prose letter reveal">
      \${S.paras.map((p) => \`<p>\${p}</p>\`).join("\\n      ")}
    </article>
  </div>
</section>

<section class="section">
  <div class="wrap">
    \${secHead("What we built", S.fixH, S.fixSub)}
    \${lineCols(S.fix)}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Promise</p><h2>\${S.endH}</h2></div>
    <article class="prose letter reveal">
      \${S.end.map((p) => \`<p>\${p}</p>\`).join("\\n      ")}
      <p class="sign">\${S.sign}</p>
    </article>
  </div>
</section>

\${cta}\`,
  });
}

pages["/404.html"] = layout({`);

// print guide: shared label file constant, rtl flag from language table
rep(`const dir = code === "ar" ? "rtl" : "ltr";`, `const dir = BUYER[code] && BUYER[code].dir === "rtl" ? "rtl" : "ltr";`);
rep(`<html lang="\${code}" dir="\${dir}">`, `<html lang="\${HL(code)}" dir="\${dir}">`);
writeFileSync(F, s);
console.log("patched");
