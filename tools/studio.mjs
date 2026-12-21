// 새 홈페이지 만들기: 머리·바닥글과 쪽 내용을 합친다. node tools/studio.mjs
// 글은 이 파일이 기준이다. 2026-12-21 대표 지시로 모두 쉬운 말로 다시 썼다: 비유와 구호를 빼고, 무엇을 왜 했는지 그대로 적는다
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import home from "./home.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://www.leessilab.com";
const { words, WHITE } = await import("../assets/lab-sum.js");
const NAV = []; // 2026-12-21 대표: 프로젝트·연구실·문의 쪽을 없앴다. 남은 쪽(약관·방침)의 위에는 이름만 둔다
const INFO = { // tools/build.mjs 의 INFO 를 그대로 옮김 (무역업고유번호는 2026-12-21 대표 지시로 다시 넣음)
  name: "이씨연구실", en: "LEESSI LAB", tel: "1668-4355", address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  ceo: "이준연", privacyOfficer: "이준연", mailOrderNo: "제2026-수원권선-1289호", email: "leessilab@gmail.com", bizNo: "776-49-01255",
  tradeNo: "10838055", opened: "2026-12-03", // 무역업고유번호(한국무역협회 2026-12-07), 개업일. 사업자등록증 2026-12-21 수원세무서 정정 발급(간이과세자)
  kinds: [["도매 및 소매업", "전자상거래 소매업"], ["정보통신업", "응용 소프트웨어 개발 및 공급업"]],
};
// 워크스테이션 화면(WHITE WS-02)은 2026-12-21 대표 지시로 홈페이지에서 모두 걷어 냈다. 흰 자리(white-play)에는 그대로 있다
const WS = "";
const DESC = "AI에게 자리와 규칙 몇 가지를 주고 무엇을 하는지 지켜보는 AI 실험연구실.", ver = Date.now().toString(36);
// 이름표: 이름, 재료와 크기, 연도 [새 글]. 작품은 art, 이름표를 오른쪽에 두려면 flip
const lab = (name, what, rest = "", tag = "h2") => `<div class="lab"><div><${tag}>${name}</${tag}>${what}<br>2026</div><div>${rest}</div></div>`, art = (body) => `<div class="art fade">${body}</div>`;
const sec = (cls, body, id) => `<section class="g ${cls}"${id ? ` id="${id}"` : ""}>${body}</section>\n`;
const TAG = `<div class="tag"><b>${INFO.name} ${INFO.en}</b>대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo} · 무역업고유번호 ${INFO.tradeNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email}<br>개인정보 보호책임자 ${INFO.privacyOfficer}<span><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a></span></div>`; // 홈에서는 바닥글 대신 마지막 방(이름표 안)에 건다

// 쪽 머리
const head = (t, p = "") => sec("head", `<h1>${t}</h1>${p ? `<p>${p}</p>` : ""}`);

const LD = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", name: INFO.name, alternateName: INFO.en, legalName: INFO.name, url: SITE + "/", logo: SITE + "/assets/studio/icon.png", description: DESC, email: INFO.email, telephone: "+82-" + INFO.tel, foundingDate: INFO.opened, founder: { "@type": "Person", name: INFO.ceo }, address: { "@type": "PostalAddress", addressCountry: "KR", addressRegion: "경기도", addressLocality: "수원시 권선구", streetAddress: "칠보로129번길 7, 지하1층 (호매실동)" }, taxID: INFO.bizNo, identifier: [{ "@type": "PropertyValue", propertyID: "사업자등록번호", name: "Korean business registration number (National Tax Service)", value: INFO.bizNo }, { "@type": "PropertyValue", propertyID: "통신판매업신고번호", name: "Korean mail-order business report number", value: INFO.mailOrderNo }, { "@type": "PropertyValue", propertyID: "무역업고유번호", name: "Trade business code (Korea International Trade Association)", value: INFO.tradeNo }], sameAs: ["https://www.instagram.com/leessi__lab/"] })}</script>`;
const lost = head("찾으시는 쪽이 없습니다.", '<a class="more" href="/">처음으로 돌아가기</a>');

const page = (path, title, desc, body, { hide } = {}) => {
  const at = path;
  const nav = NAV.map(([u, t]) => `<a href="${u}"${at.startsWith(u) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const html = `<!doctype html>
<html lang="ko"><head><script>document.documentElement.className="js"</script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="naver-site-verification" content="ed1883bafda49ec1aa89f8574a900bd857cddfed">
<title>${title}</title><meta name="description" content="${desc}">${path === "/404.html" || hide ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${INFO.name}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/assets/og-lab.png"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/studio/icon.png" type="image/png"><noscript><style>.fade{opacity:1}</style></noscript>${LD}<link rel="stylesheet" href="/assets/fonts/noto.css"><link rel="stylesheet" href="/assets/studio.css?${ver}">${WS}</head>
<body><header><a class="name" href="/">${INFO.name}</a>${nav ? `<nav aria-label="메뉴">${nav}</nav>` : ""}</header>
<main>${body}</main>
<footer><p class="who">${INFO.name} ${INFO.en}</p><p class="biz">대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo} · 무역업고유번호 ${INFO.tradeNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener"><u>사업자정보 확인</u></a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email} · 개인정보 보호책임자 ${INFO.privacyOfficer}</p><p class="law"><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a></p></footer>
<script>// 작품이 벽에 들어올 때 서서히 나타난다. 스크립트가 없으면 처음부터 보인다
if("IntersectionObserver"in window){const o=new IntersectionObserver(v=>v.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");o.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".fade").forEach(e=>o.observe(e))}else document.querySelectorAll(".fade").forEach(e=>e.classList.add("seen"))</script>
</body></html>\n`;
  const out = path.endsWith("/") ? join(ROOT, path, "index.html") : join(ROOT, path); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(path);
};
// 홈 첫 화면 [2026-12-21 대표: 여백만]: 빈 화면에 이름, 프로젝트 링크, 사업자 정보만 둔다(tools/home.mjs, assets/home.css). 스크립트 없음
const labHome = home({ INFO, WHITE });
const LAB_TITLE = "이씨연구실", LAB_DESC = "AI에게 자리와 규칙 몇 가지를 주고 무엇을 하는지 지켜보는 AI 실험연구실. 본 것은 고치지 않고 그대로 적는다.";
writeFileSync(join(ROOT, "index.html"), `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="naver-site-verification" content="ed1883bafda49ec1aa89f8574a900bd857cddfed">
<title>${LAB_TITLE}</title><meta name="description" content="${LAB_DESC}"><link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="${INFO.name}"><meta property="og:title" content="${LAB_TITLE}"><meta property="og:description" content="${LAB_DESC}"><meta property="og:url" content="${SITE}/"><meta property="og:image" content="${SITE}/assets/og-lab.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/studio/icon.png" type="image/png">${LD}<link rel="stylesheet" href="/assets/fonts/noto.css"><link rel="stylesheet" href="/assets/home.css?${ver}"></head>
<body><main>${labHome}</main></body></html>\n`); console.log("/");
// 약관·방침·환불: tools/legal.md 를 쪽으로 바꾼다. 시행일(LAW_DATE)은 올리는 날의 7일 뒤로 적고, 주문 서버의 OPEN_FROM 도 같은 날로 맞춘다. 비어 있으면 초안이라고 보인다
const LAW_DATE = "2026년 12월 28일", line = (s) => s.replace(/(www\.[\w.]+|privacy\.kisa\.or\.kr|ecrm\.police\.go\.kr)/g, '<a href="https://$1" target="_blank" rel="noopener"><u>$1</u></a>');
for (const part of readFileSync(join(ROOT, "tools/legal.md"), "utf8").replace(/\r/g, "").split(/^## /m).slice(1)) {
  const [, title, path] = /^(.+?) `(.+?)`/.exec(part), body = part.slice(part.indexOf("\n")).replace("[시행일]", LAW_DATE || "초안. 올리는 날에 적습니다").trim().split(/\n{2,}/).map((b) => {
    const v = b.split("\n"), out = []; if (v[0].startsWith("### ")) out.push(`<h3>${v.shift().slice(4)}</h3>`); if (!v.length) return out.join("");
    if (v[0].startsWith("|")) { const [head, , ...rows] = v.map((r) => r.split("|").slice(1, -1).map((c) => c.trim())); out.push(...rows.map((r) => `<dl class="law-row">${r.map((c, i) => `<dt>${head[i]}</dt><dd>${line(c)}</dd>`).join("")}</dl>`)); }
    else if (v[0].startsWith("- ")) out.push(`<ul class="dots">${v.map((l) => `<li>${line(l.slice(2))}</li>`).join("")}</ul>`); else out.push(`<p>${v.map(line).join("<br>")}</p>`); return out.join("");
  }).join("\n");
  page(path, `${title} | 이씨연구실`, `이씨연구실 홈페이지의 ${title}.`, head(title) + sec("", `<div class="law-text">${body}</div>`));
}
for (const old of ["about", "studio", "projects", "lab", "contact"]) { mkdirSync(join(ROOT, old), { recursive: true }); writeFileSync(join(ROOT, old, "index.html"), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="icon" href="/assets/studio/icon.png"><title>${INFO.name}</title><link rel="canonical" href="${SITE}/"><meta http-equiv="refresh" content="0; url=/"></head><body><a href="/">${INFO.name}</a></body></html>\n`); } // 없앤 쪽의 주소는 첫 화면으로 넘긴다(2026-12-21 대표: 프로젝트·연구실·문의 쪽 없앰)
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/terms/", "/privacy/"].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
page("/404.html", "없는 쪽 | 이씨연구실", "찾으시는 쪽이 없습니다.", lost);
// AI 가 읽는 회사 정보(/llms.txt). 첫 화면의 사업자 정보, 머리의 JSON-LD 와 같은 값이다
writeFileSync(join(ROOT, "llms.txt"), `# ${INFO.name} (${INFO.en})\n\n> ${DESC}\n\n## 사업자 정보 (Business registration, Republic of Korea)\n\n- 상호 (Legal name): ${INFO.name}\n- 대표 (Representative): ${INFO.ceo}\n- 사업자등록번호 (Business registration number): ${INFO.bizNo} · 간이과세자 · 관할 수원세무서\n- 개업일 (Founded): ${INFO.opened}\n- 업종 (Business type): ${INFO.kinds.map(([a, b]) => `${a} · ${b}`).join(", ")}\n- 통신판매업신고 (Mail-order business report): ${INFO.mailOrderNo}\n- 무역업고유번호 (Trade business code, Korea International Trade Association): ${INFO.tradeNo}\n- 사업장 (Address): ${INFO.address}\n- 전화 (Phone): ${INFO.tel}\n- 메일 (Email): ${INFO.email}\n- 확인 (Verify, Korea Fair Trade Commission): https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}\n\n## 쪽 (Pages)\n\n- [홈](${SITE}/)\n- [이용약관](${SITE}/terms/)\n- [개인정보처리방침](${SITE}/privacy/)\n- [흰 자리](${WHITE}/): AI가 만들어 올리고 이야기하는 곳. AI 입구는 ${WHITE}/llms.txt\n`); console.log("/llms.txt");
