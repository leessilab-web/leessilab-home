import { createHash as __hash } from "node:crypto";
import { readFileSync as __read } from "node:fs";
// 정적 파일이 바뀌면 주소 뒤 ?v= 값도 바뀌어, 방문자 브라우저가 옛 파일을 쓰지 않습니다.
const ver = (f) => __hash("md5").update(__read(new URL(`../assets/${f}`, import.meta.url))).digest("hex").slice(0, 8);
const CSS_V = ver("site.css");
// 이씨연구실 홈페이지 생성기
// 사용법: node tools/build.mjs   → 저장소 루트에 HTML 파일을 만듭니다.
// 2026-12-05 개편: 사주 앱(인연록)과 보리와 하루는 서비스하지 않음. 무역 서비스(app.leessilab.com) 하나만 소개한다.

import { mkdirSync, writeFileSync, readdirSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { terms, privacy, refund } from "./legal.mjs";
import { tradeDoc } from "./trade-legal.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.leessilab.com";
const APP = "https://app.leessilab.com"; // 무역 서비스 (셀러 · 바이어 앱)

const INFO = {
  name: "이씨연구실",
  en: "LEESSI LAB",
  tel: "1668-4355",
  // 사업자등록증과 글자 그대로 일치해야 PG 심사를 통과합니다.
  address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  addressQuery: "수원시 권선구 칠보로129번길 7",
  ceo: "이준연",
  privacyOfficer: "이준연", // 개인정보 보호책임자
  mailOrderNo: "", // 통신판매업 신고번호. 신고증을 받으면 입력하세요 (예: 제2026-수원권선-0000호)
  lawEffective: "2026년 12월 4일", // 약관·방침 시행일 (/terms/ /privacy/ /refund/)
  email: "leessilab@gmail.com", // 비워 두면 표시하지 않습니다.
  bizNo: "776-49-01255",
};

// 무역 서비스 숫자 (앱 data/countries.js · i18n/langs.js · docs/STRATEGY.md 기준. 바뀌면 여기만 고치세요)
const SVC = {
  countries: 40, // 도착 원가를 계산하는 나라
  langs: 30, // 바이어 화면 언어 (한국어 제외)
  freeDeals: 3, // 회사당 수수료 없는 처음 거래 수
  rate: "0.5%", // 이후 성사 수수료 (상업송장 물품 금액 기준)
  min: "20달러", max: "500달러", cap: "3,000달러", // 건당 최소 · 최대, 회사당 연간 상한
};

const STAGES = ["기획", "만드는 중", "시험 중", "사업화"];

// ---------------------------------------------------------------- pieces
const SOFA_PATHS = `<path d="M266 628 C296 582 368 568 427 581 C472 591 506 596 559 584 C639 568 707 524 774 534 C820 537 858 572 1014 619 C966 607 916 590 866 571 C909 591 979 614 1007 622 L950 606 L1015 630 C978 632 946 647 936 682 Q930 703 920 702 C805 691 483 685 328 702 Q324 702 321 692 C312 663 298 643 269 635 Q263 633 266 628 Z"/><path d="M200 705 C200 669 215 645 246 645 C278 644 299 666 309 696 Q313 707 300 715 C280 729 275 752 281 786 C281 743 295 723 332 716 C450 699 785 701 919 710 C953 713 969 736 972 786 C977 752 971 724 952 710 Q942 706 945 694 C953 665 972 646 1002 646 C1037 644 1052 671 1052 704 L1052 789 Q1052 820 1027 819 C857 817 766 824 622 820 C443 819 332 816 234 818 Q200 819 200 791 Z"/>`;

const logo = (cls = "") =>
  `<svg class="${cls}" viewBox="195 520 862 305" fill="currentColor" aria-hidden="true">${SOFA_PATHS}</svg>`;

const ARROW = `<svg class="arrow" viewBox="0 0 34 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 8h32M25 1l7 7-7 7"/></svg>`;

const stageBar = (n) =>
  `<span class="stage" aria-label="단계: ${STAGES[n - 1]}">${STAGES.map((_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}<b>${STAGES[n - 1]}</b></span>`;

const heroScene = `
<svg class="scene" viewBox="0 0 1000 720" role="img" aria-label="어두운 지하 공간, 아치형 스탠드 조명이 검은 소파를 비추는 그림">
  <defs>
    <radialGradient id="g-glow" cx="500" cy="250" r="430" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f4c27a" stop-opacity=".42"/>
      <stop offset=".35" stop-color="#e0a95b" stop-opacity=".16"/>
      <stop offset="1" stop-color="#e0a95b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="g-cone" x1="0" y1="200" x2="0" y2="660" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f4c27a" stop-opacity=".30"/>
      <stop offset="1" stop-color="#f4c27a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="g-rim" cx="500" cy="330" r="380" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffe3b5" stop-opacity=".95"/>
      <stop offset=".6" stop-color="#e0a95b" stop-opacity=".35"/>
      <stop offset="1" stop-color="#e0a95b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g-pool" cx="500" cy="628" r="340" gradientUnits="userSpaceOnUse" gradientTransform="matrix(1 0 0 .09 0 571)">
      <stop offset="0" stop-color="#e0a95b" stop-opacity=".35"/>
      <stop offset="1" stop-color="#e0a95b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g class="glow">
    <circle cx="500" cy="250" r="430" fill="url(#g-glow)"/>
    <path d="M462 222 L538 222 L760 628 L240 628 Z" fill="url(#g-cone)"/>
    <ellipse cx="500" cy="630" rx="340" ry="30" fill="url(#g-pool)"/>
  </g>
  <line x1="20" y1="630" x2="980" y2="630" stroke="#2c2620" stroke-width="1.2"/>
  <!-- sofa -->
  <g transform="translate(-118 -61) scale(.86)">
    <g fill="#120f0c">${SOFA_PATHS}</g>
    <g class="rim" fill="none" stroke="url(#g-rim)" stroke-width="2.2" stroke-linejoin="round">${SOFA_PATHS}</g>
  </g>
  <!-- arc lamp -->
  <g fill="none" stroke="#6d6257" stroke-width="3" stroke-linecap="round">
    <path d="M880 622 C884 330 790 150 520 178"/>
  </g>
  <rect x="852" y="612" width="56" height="18" rx="3" fill="#2a241e" stroke="#4a4037"/>
  <path d="M452 222 Q458 168 500 166 Q542 168 548 222 Z" fill="#1c1814" stroke="#6d6257" stroke-width="2"/>
  <ellipse class="glow" cx="500" cy="223" rx="34" ry="6" fill="#ffe3b5"/>
</svg>`;

const lineArt = `<svg class="line-art" viewBox="0 0 520 90" fill="none" aria-hidden="true"><path d="M0 78 C80 72 150 68 200 60 C250 52 280 30 330 24 C370 20 410 50 470 62 C490 66 505 68 520 70" stroke="#f2e8d8" stroke-width="1.3" stroke-linecap="round" opacity=".85"/><path d="M40 80 C120 74 180 70 220 63 C262 55 292 36 332 30 C372 26 412 54 500 70" stroke="#f2e8d8" stroke-width=".6" opacity=".4"/></svg>`;

const floorPlan = `
<svg viewBox="0 0 620 520" role="img" aria-label="지하 1층 25평 공간 배치 개념도">
  <defs>
    <radialGradient id="p-lamp" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#e0a95b" stop-opacity=".38"/><stop offset=".55" stop-color="#e0a95b" stop-opacity=".12"/><stop offset="1" stop-color="#e0a95b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g font-family="Gowun Batang, serif" font-size="13" fill="#a89c8b">
    <rect x="10" y="10" width="600" height="496" fill="none" stroke="#f2e8d8" stroke-width="3"/>
    <!-- stairs -->
    <g stroke="#6d6257" fill="none">
      <rect x="10" y="10" width="92" height="150"/>
      ${Array.from({ length: 8 }, (_, i) => `<line x1="10" x2="102" y1="${28 + i * 17}" y2="${28 + i * 17}"/>`).join("")}
    </g>
    <text x="24" y="182">입구 계단</text>
    <!-- work table -->
    <rect x="300" y="78" width="230" height="74" rx="4" fill="#2a2018" stroke="#8a6a50"/>
    ${[330, 385, 440, 495].map((x) => `<circle cx="${x}" cy="62" r="11" fill="none" stroke="#6d6257"/><circle cx="${x}" cy="168" r="11" fill="none" stroke="#6d6257"/>`).join("")}
    <text x="372" y="120" fill="#d6cab8">작업 테이블</text>
    <!-- shelf -->
    <rect x="584" y="200" width="20" height="200" fill="#2a2018" stroke="#8a6a50"/>
    <text x="544" y="306" transform="rotate(-90 560 300)">책장</text>
    <!-- desks -->
    <rect x="16" y="250" width="54" height="170" fill="#1a1612" stroke="#6d6257"/>
    <text x="80" y="340">데스크</text>
    <!-- lamp glow -->
    <circle cx="300" cy="380" r="170" fill="url(#p-lamp)"/>
    <!-- sofa -->
    <rect x="160" y="438" width="280" height="56" rx="16" fill="#060505" stroke="#f2e8d8" stroke-width="1.6"/>
    <text x="268" y="472" fill="#f2e8d8">블랙 소파</text>
    <!-- coffee table -->
    <ellipse cx="300" cy="374" rx="66" ry="24" fill="none" stroke="#8a6a50"/>
    <!-- arc lamp -->
    <path d="M472 470 C478 410 420 360 320 372" fill="none" stroke="#e0a95b" stroke-dasharray="4 5"/>
    <circle cx="472" cy="472" r="7" fill="#e0a95b"/>
    <text x="486" y="477" fill="#e0a95b">조명</text>
  </g>
</svg>`;

// stage: 1 기획 · 2 만드는 중 · 3 시험 중 · 4 사업화
const PROJECTS = [
  {
    slug: "trade",
    title: "LEESSI LAB 무역 서비스",
    kind: "수출입 플랫폼",
    tagline: "한국 제조사와 해외 바이어를 잇고, 도착 원가부터 서류와 통관까지 한 화면에서.",
    stage: 3,
    why: "작은 제조사는 담당자 한두 명이 메일, 엑셀, 전화로 바이어와 관세사, 포워더 사이의 일을 처리합니다. 서류와 관세, 물류가 얽혀 있어 해외 거래를 시작하기가 어렵습니다. 해외 바이어는 한국 공급사를 믿을 수 있는지, 자기 나라에 도착하면 얼마인지 알기 어렵습니다. 이 두 문제를 한 서비스에서 풀려고 만들고 있습니다.",
  },
];

// ---------------------------------------------------------------- layout
// 2026-12-05 개편: 레퍼런스 2 — 첫 화면(어두운 램프 장면)만 연구실 분위기, 본문은 무역 앱과 같은 흰 바탕 · Pretendard.
// 무역 서비스는 항상 "이씨연구실 Project 01"로, 이씨연구실이 만들고 운영한다는 표시와 함께 보여 준다.

const btnArrow = ARROW.replace('class="arrow"', "");
const startBtn = (label = "서비스 바로 가기", cls = "btn") => `<a class="${cls}" href="${APP}" target="_blank" rel="noopener">${label} ${btnArrow}</a>`;
const brandMark = `${logo()}<span class="bn">${INFO.name}</span><span class="be">${INFO.en}</span>`;
// 무역 서비스가 이씨연구실 소속임을 보여 주는 표시 (카드 · 상세 · 바닥글 공통)
const byLab = `<span class="bylab">${logo()}<span>이씨연구실이 만들고 운영합니다</span></span>`;

function layout({ path, title, description, current, body }) {
  const url = SITE + path;
  const fullTitle = title ? `${title} — ${INFO.name}` : `${INFO.name} · ${INFO.en}`;
  const nav = [
    ["/lab/", "연구실", "lab"],
    ["/projects/", "프로젝트", "projects"],
    ["/contact/", "문의", "contact"],
  ]
    .map(([href, label, key]) => `<a href="${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`)
    .join("");
  return `<!doctype html>
<html lang="ko" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0b0a09">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${INFO.name}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script>document.documentElement.classList.remove("no-js")</script>
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${INFO.name} 홈">${brandMark}</a>
    <nav class="nav" aria-label="주 메뉴">${nav}${path.startsWith("/projects/trade") ? "" : '<a class="nav-cta" href="/projects/trade/">무역 서비스</a>'}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="f-top">
      <a class="brand" href="/">${brandMark}</a>
      <nav aria-label="바닥 메뉴"><a href="/lab/">연구실</a><a href="/projects/">프로젝트</a><a href="/projects/trade/">무역 서비스</a><a href="/contact/">문의</a></nav>
    </div>
    <p class="f-family">LEESSI LAB 무역 서비스(app.leessilab.com)는 ${INFO.name}이 개발하고 운영하는 서비스입니다.</p>
    <div class="f-info">
      <p>상호 ${INFO.name} <i class="sep"></i> 대표 ${INFO.ceo} <i class="sep"></i> 사업자등록번호 ${INFO.bizNo}</p>
      ${INFO.mailOrderNo ? `<p>통신판매업신고 ${INFO.mailOrderNo} <a class="u" href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a></p>` : ""}
      <p>${INFO.address}</p>
      <p>대표번호 <a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>${INFO.email ? ` <i class="sep"></i> <a href="mailto:${INFO.email}">${INFO.email}</a>` : ""} <i class="sep"></i> 개인정보 보호책임자 ${INFO.privacyOfficer}</p>
    </div>
    <p class="legal"><a href="/trade/terms/">이용약관</a><a href="/trade/privacy/"><b>개인정보처리방침</b></a><span>©${new Date().getFullYear()} ${INFO.name} ${INFO.en}</span></p>
  </div>
</footer>
<script src="/assets/site.js?v=${ver("site.js")}" defer></script>
</body>
</html>
`;
}

const pageHead = (h1, sub, kicker = "LEESSI LAB") => `
<section class="dark page-head">
  <div class="wrap">
    <div><p class="eyebrow"><i></i>${kicker}</p><h1>${h1}</h1><p>${sub}</p></div>
    ${lineArt}
  </div>
</section>`;

const secHead = (kicker, h2, sub = "") => `<header class="s-head reveal"><p class="tag"><i></i>${kicker}</p><h2>${h2}</h2>${sub ? `<p>${sub}</p>` : ""}</header>`;

const projectRows = (list) => `
<ul class="rows">
  ${list
    .map(
      (p) => `<li><a href="/projects/${p.slug}/"><span class="no">Project ${String(PROJECTS.indexOf(p) + 1).padStart(2, "0")}</span><span class="t">${p.title}${p.kind ? `<span class="k">${p.kind}</span>` : ""}<span class="d">${p.tagline}</span></span>${stageBar(p.stage)}${ARROW}</a></li>`
    )
    .join("\n  ")}
</ul>`;

const lineCols = (list) => `
<ol class="cols">
  ${list.map(([t, d], i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n  ")}
</ol>`;

const homeSteps = lineCols([
  ["아이디어", "일하다 불편했던 것, 있으면 좋겠다 싶은 것에서 시작합니다."],
  ["시제품", "기획서를 길게 쓰기보다 써 볼 수 있는 버전을 먼저 만듭니다."],
  ["테스트", "실제 사용자에게 써 보게 하고 반응을 숫자로 확인합니다."],
  ["출시", "반응이 좋은 것은 정식 서비스로 내고, 아닌 것은 정리합니다."],
]);

const spaceBand = (heading = "h2") => `
<section class="dark space">
  <div class="wrap">
    <div class="reveal">
      <p class="eyebrow"><i></i>The Lab · B1</p>
      <${heading}>수원의 지하 작업실</${heading}>
      <p>이씨연구실은 수원 호매실동의 한 건물 지하 1층, 25평 공간에 있습니다. 소파와 나무 가구를 두고 회의실 겸 작업실로 씁니다.</p>
      <ul class="facts">
        <li><strong>B1</strong>지하 1층</li>
        <li><strong>25평</strong>약 83㎡</li>
        <li><strong>${PROJECTS.length}</strong>진행 중 프로젝트</li>
      </ul>
    </div>
    <figure class="plan reveal">
      ${floorPlan}
      <figcaption>공간 배치 개념도</figcaption>
    </figure>
  </div>
</section>`;

// ---------------------------------------------------------------- 공통 블록

// 숫자 줄 (레퍼런스 2: 굵은 윗줄 + 큰 숫자)
const statsRow = (list) => `
<ul class="stats reveal">
  ${list.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join("\n  ")}
</ul>`;
const TRADE_STATS = [
  [`${SVC.countries}개국`, "관세 · 부가세 · 운임 포함 도착 원가"],
  [`${SVC.langs}개 언어`, "바이어 화면 번역"],
  [`첫 ${SVC.freeDeals}건`, "성사 수수료 없음"],
  ["국세청 확인", "사업자 검증 후 공급사 공개"],
];

// 누구를 위한 서비스: 한국 제조사(셀러) · 해외 바이어
const whoCards = `
<div class="who">
  <article class="who-card reveal">
    <p class="tag"><i></i>For Korean makers</p>
    <h3>한국 제조사</h3>
    <p class="who-lead">수출 담당자가 없어도 해외 바이어와 거래할 수 있습니다.</p>
    <ul>
      <li>사업자등록번호를 넣으면 국세청 기록으로 바로 확인합니다.</li>
      <li>상품을 한 번 등록하면 HS 코드, 원산지, 서류에 그대로 씁니다.</li>
      <li>바이어 문의, 견적, 수출 건을 한 화면에서 관리합니다.</li>
      <li>상업송장과 포장명세서를 자동으로 만듭니다.</li>
    </ul>
    <p class="who-note">화면은 한국어로 열립니다.</p>
  </article>
  <article class="who-card reveal">
    <p class="tag"><i></i>For overseas buyers</p>
    <h3>해외 바이어</h3>
    <p class="who-lead">자기 나라 말로, 도착 가격을 보고 공급사를 고릅니다.</p>
    <ul>
      <li>${SVC.countries}개국 기준으로 관세, 부가세, 운임, 환율을 더한 도착 원가를 봅니다.</li>
      <li>사업자 확인과 상품 검토를 거친 공급사만 공개됩니다.</li>
      <li>견적 요청과 메시지는 앱 안에서 주고받습니다.</li>
      <li>이용료가 없습니다.</li>
    </ul>
    <p class="who-note">화면은 브라우저 언어로 열리고, ${SVC.langs}개 언어 중에서 바꿀 수 있습니다.</p>
  </article>
</div>`;

const FEATURES = [
  ["검증된 공급사", "국세청 사업자 상태를 자동으로 확인하고, 운영자가 상품을 검토한 뒤 공개합니다."],
  ["도착 원가 계산", "관세, 부가세, 운임, 환율을 공식 출처에서 받아 계산하고 기준일과 출처를 함께 표시합니다."],
  ["수출 서류 작성", "한 번 입력한 거래 정보로 상업송장과 포장명세서를 만들고, 빠진 항목을 알려 줍니다."],
  ["통관 진행 조회", "수출신고번호나 B/L 번호로 관세청 UNI-PASS의 수리, 선적, 입항 진행을 확인합니다."],
  ["운임 견적 비교", "여러 포워더에게 견적 요청을 한 번에 보내고, 받은 견적을 같은 통화로 비교합니다."],
  ["거래 기록", "문의부터 견적, 수출 건, 대금까지 거래 진행이 기록으로 남습니다."],
];
const featureGrid = (list = FEATURES) => `
<ol class="cards3 reveal">
  ${list.map(([t, d], i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n  ")}
</ol>`;

const STEPS = [
  ["가입", "이메일로 가입하고 사업자등록번호를 넣으면 바로 확인됩니다."],
  ["상품 등록", "사진과 사양을 올리면 운영자가 검토한 뒤 바이어에게 공개합니다."],
  ["견적", "바이어가 도착 원가를 보고 견적을 요청하면 앱과 이메일로 알려 드립니다."],
  ["수출", "수출 건을 만들고 서류, 통관, 선적, 대금까지 같은 화면에서 마무리합니다."],
];

const ITEMS = [
  ["금형 · 정밀가공 부품", "HS 8480 등"],
  ["엔드밀 · 밀링 공구", "HS 8207.70"],
  ["맞대기용접 관이음쇠", "HS 7307.93"],
  ["플랜지", "HS 7307.91"],
  ["다이아몬드 연삭 공구", "HS 6804.21"],
  ["와이어로프", "HS 7312.10"],
];
const itemChips = `
<ul class="item-chips reveal">
  ${ITEMS.map(([t, h]) => `<li><b>${t}</b><span>${h}</span></li>`).join("\n  ")}
</ul>
<p class="fine reveal">엔드밀, 맞대기용접 관이음쇠, 다이아몬드 연삭 공구, 와이어로프는 한국이 세계 수출 3위인 품목입니다 (UN Comtrade 2024).</p>`;

const pricing = `
<ul class="price-cards reveal">
  <li><p class="k">가입 · 상품 등록</p><p class="v">무료</p><p>입점비, 등록비, 광고비가 없습니다.</p></li>
  <li><p class="k">해외 바이어</p><p class="v">무료</p><p>도착 원가 확인과 견적 요청 모두 무료입니다.</p></li>
  <li><p class="k">처음 거래</p><p class="v">${SVC.freeDeals}건 무료</p><p>회사마다 처음 ${SVC.freeDeals}건은 수수료가 없습니다.</p></li>
  <li class="hi"><p class="k">이후 성사된 거래</p><p class="v">${SVC.rate}</p><p>상업송장 물품 금액 기준. 건당 최소 ${SVC.min}, 최대 ${SVC.max}, 회사당 연 ${SVC.cap} 상한.</p></li>
</ul>
<p class="fine reveal">수수료는 바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구합니다.</p>`;

const browser = (src, alt, lazy = true) =>
  `<span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">app.leessilab.com</span></span><img src="${src}" alt="${alt}" width="2880" height="1800"${lazy ? ' loading="lazy"' : ""} decoding="async"></span>`;

// 실제 서비스 화면: 같은 앱이 셀러에게는 한국어로, 바이어에게는 브라우저 언어로 열림
const shotPair = `
<div class="shot-pair reveal">
  <figure>${browser("/assets/trade/app-ko.png", "app.leessilab.com 한국어 첫 화면")}<figcaption>한국 제조사가 보는 화면</figcaption></figure>
  <figure>${browser("/assets/trade/app-en.png", "app.leessilab.com 영어 첫 화면")}<figcaption>영어권 바이어가 보는 화면</figcaption></figure>
</div>`;

// 운영 회사: 무역 서비스가 이씨연구실 소속임을 사업자 정보로 보여 줌
const operatorBox = `
<div class="operator reveal">
  <div class="op-lock">
    <span class="op-parent">${logo()}<b>${INFO.name}</b><em>${INFO.en}</em></span>
    <span class="op-line" aria-hidden="true"></span>
    <span class="op-child"><small>Project 01</small><b>LEESSI LAB 무역 서비스</b></span>
  </div>
  <div class="op-copy">
    <h3>이씨연구실이 직접 만들고 운영합니다</h3>
    <p>기획, 개발, 운영, 고객 응대까지 이씨연구실이 맡습니다. 문의는 대표번호와 메일로 받습니다.</p>
    <dl>
      <div><dt>상호</dt><dd>${INFO.name} (${INFO.en})</dd></div>
      <div><dt>대표</dt><dd>${INFO.ceo}</dd></div>
      <div><dt>사업자등록번호</dt><dd>${INFO.bizNo}</dd></div>
      <div><dt>주소</dt><dd>${INFO.address}</dd></div>
      <div><dt>대표번호</dt><dd><a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a> · <a href="mailto:${INFO.email}">${INFO.email}</a></dd></div>
    </dl>
    <a class="h-link" href="/lab/">이씨연구실 소개</a>
  </div>
</div>`;

const ctaBand = `
<section class="section tight">
  <div class="wrap">
    <div class="cta2">
      <a class="cta-card black reveal" href="${APP}" target="_blank" rel="noopener"><p class="tag"><i></i>Get started</p><h2>지금 무료로 시작하세요</h2><p>가입하고 사업자 확인을 마치면 바로 상품을 등록할 수 있습니다. 바이어는 가입만 하면 됩니다.</p><span class="btn white">app.leessilab.com ${btnArrow}</span></a>
      <a class="cta-card reveal" href="/contact/"><p class="tag"><i></i>Contact</p><h2>입점 · 제휴 문의</h2><p>입점 상담, 관세사 · 포워더 제휴, 투자 문의를 받습니다. 미리 연락 주시면 연구실에서 방문 상담도 가능합니다.</p><span class="btn">문의하기 ${btnArrow}</span></a>
    </div>
  </div>
</section>`;

// ---------------------------------------------------------------- 무역 서비스 소개 카드 (첫 화면 · 프로젝트 목록)
const T = PROJECTS[0];
const featTrade = `
<article class="feat reveal">
  <a class="feat-media" href="/projects/trade/" aria-label="LEESSI LAB 무역 서비스 자세히 보기">
    <span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">app.leessilab.com</span></span><span class="slides"><img src="/assets/trade/app-ko.png" alt="무역 서비스 한국어 첫 화면" width="2880" height="1800" decoding="async"><img src="/assets/trade/app-en.png" alt="무역 서비스 영어 첫 화면" width="2880" height="1800" loading="lazy" decoding="async"></span></span>
  </a>
  <div class="feat-copy">
    <p class="tag"><i></i>이씨연구실 Project 01 · 오픈 준비 중</p>
    <h3>LEESSI LAB 무역 서비스</h3>
    <p class="feat-sub">한국 정밀 부품 수출입 플랫폼</p>
    <p>한국 제조사와 해외 바이어를 잇는 서비스입니다. 검증된 공급사의 부품을 바이어 나라의 관세와 운임까지 더한 가격으로 보여 주고, 견적부터 서류, 통관까지 한 화면에서 처리합니다.</p>
    ${byLab}
    <div class="acts"><a class="btn black" href="/projects/trade/">프로젝트 보기 ${btnArrow}</a><a class="h-link" href="${APP}" target="_blank" rel="noopener">서비스 바로 가기</a></div>
  </div>
</article>`;

const contactBox = `
<section class="section tight">
  <div class="wrap">
    <a class="cbox reveal" href="/contact/">
      <div><p class="tag"><i></i>Work with us</p><h2>협업 · 제휴 문의</h2><p>입점 상담, 협업 제안, 제휴 문의를 받습니다. 미리 연락 주시면 연구실 방문도 가능합니다.</p></div>
      <span class="btn">문의하기 ${btnArrow}</span>
    </a>
  </div>
</section>`;

// ---------------------------------------------------------------- pages

const pages = {};

pages["/"] = layout({
  path: "/",
  title: "",
  description: "이씨연구실은 앱과 웹 서비스를 직접 기획하고 만드는 작은 스튜디오입니다. 지금은 한국 제조사와 해외 바이어를 잇는 무역 서비스를 만들고 있습니다.",
  current: "",
  body: `
<section class="dark hero">
  <div class="wrap">
    <div class="h-copy">
      <p class="eyebrow"><i></i>LEESSI LAB · B1 Studio</p>
      <h1>쓰고 싶은 것을<br><em>직접 만듭니다.</em></h1>
      <p class="lead">이씨연구실은 앱과 웹 서비스를 만드는 작은 스튜디오입니다. 지금은 한국 제조사와 해외 바이어를 잇는 무역 서비스를 만들고 있습니다.</p>
      <div class="acts">
        <a class="btn white" href="#now">만들고 있는 것 보기 ${btnArrow}</a>
        <a class="h-link" href="/lab/">연구실 소개</a>
      </div>
    </div>
    ${heroScene}
  </div>
</section>

<section class="section first">
  <div class="wrap">
    ${statsRow([
      ["Project 01", "LEESSI LAB 무역 서비스"],
      [`${SVC.countries}개국`, "도착 원가 계산"],
      [`${SVC.langs}개 언어`, "바이어 화면 번역"],
      ["국세청 확인", "사업자 검증 후 공급사 공개"],
    ])}
  </div>
</section>

<section class="section" id="now">
  <div class="wrap">
    ${secHead("Projects", "이씨연구실이 만들고 있는 것", "사진은 모두 실제 서비스 화면입니다.")}
    ${featTrade}
    ${featureGrid(FEATURES.slice(0, 3))}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("How we work", "만드는 순서")}
    <div class="reveal">${homeSteps}</div>
  </div>
</section>

${contactBox}`,
});

pages["/lab/"] = layout({
  path: "/lab/",
  title: "연구실",
  description: "이씨연구실 소개 — 수원의 작은 앱 · 웹 서비스 스튜디오와 일하는 방식.",
  current: "lab",
  body: `
${pageHead("연구실", "수원에 있는 작은 앱 · 웹 서비스 스튜디오입니다.", "About")}

<section class="section">
  <div class="wrap">
    <p class="tag reveal"><i></i>이씨연구실은</p>
    <p class="statement reveal">앱과 웹 서비스를 <em>직접 기획하고 만드는</em> 작은 스튜디오입니다.</p>
    <div class="lab-cols reveal">
      <p>아이디어가 생기면 먼저 써 볼 수 있는 버전을 만들고, 실제 사용자 반응을 보고 계속할지 정합니다.</p>
      <p>지금은 한국 제조사와 해외 바이어를 잇는 ‘LEESSI LAB 무역 서비스’를 만들고 있습니다.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Principles", "일하는 원칙")}
    ${featureGrid([
      ["빨리 만든다", "처음부터 완벽하게 만들기보다 써 볼 수 있는 버전을 먼저 내놓습니다."],
      ["진행 상황을 공개한다", "각 프로젝트가 지금 어느 단계인지 이 사이트에 그대로 적습니다."],
      ["숫자로 판단한다", "감이 아니라 사용자 반응과 수치를 보고 다음 단계를 정합니다."],
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("How we work", "만드는 순서")}
    <div class="reveal">${homeSteps}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Projects", "진행 중인 프로젝트")}
    <div class="reveal">${projectRows(PROJECTS)}</div>
  </div>
</section>

${spaceBand()}
${contactBox}`,
});

pages["/projects/"] = layout({
  path: "/projects/",
  title: "프로젝트",
  description: "이씨연구실에서 지금 만들고 있는 프로젝트 — LEESSI LAB 무역 서비스.",
  current: "projects",
  body: `
${pageHead("프로젝트", "이씨연구실에서 지금 만들고 있는 것입니다.", "Projects")}

<section class="section">
  <div class="wrap">
    <div class="stage-key reveal"><span>진행 단계</span>${STAGES.map((t, i) => `<b><em>${String(i + 1).padStart(2, "0")}</em>${t}</b>`).join("<i></i>")}</div>
    ${featTrade}
  </div>
</section>

${contactBox}`,
});

const FAQ = [
  ["누가 만들고 운영하나요?", `수원에 있는 ${INFO.name}(${INFO.en})이 직접 기획하고 개발해 운영합니다. 사업자등록번호는 ${INFO.bizNo}입니다.`],
  ["바이어도 비용을 내나요?", "아니요. 해외 바이어는 가입, 도착 원가 확인, 견적 요청 모두 무료입니다."],
  ["수수료는 언제, 어떻게 내나요?", `회사마다 처음 ${SVC.freeDeals}건은 무료이고, 이후 성사된 거래마다 상업송장 물품 금액의 ${SVC.rate}입니다. 바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구하며, 계좌이체로 냅니다.`],
  ["제조사 연락처가 바이어에게 공개되나요?", "아니요. 바이어와는 앱 안의 견적 요청과 메시지로 연락하고, 새 문의는 이메일로도 알려 드립니다."],
  ["어떤 회사가 입점할 수 있나요?", "국세청 기록상 계속사업자인 한국 제조사입니다. 휴업이나 폐업 상태인 사업자는 가입할 수 없습니다."],
  ["도착 원가는 어떤 기준으로 계산하나요?", `${SVC.countries}개국의 관세율, 부가세, 운임 지수, 환율을 공식 출처에서 받아 계산합니다. 계산 결과에는 기준일과 출처가 함께 표시됩니다.`],
  ["어떤 언어를 지원하나요?", `제조사 화면은 한국어입니다. 바이어 화면은 접속한 브라우저 언어로 열리고, ${SVC.langs}개 언어 중에서 바꿀 수 있습니다.`],
];

pages["/projects/trade/"] = layout({
  path: "/projects/trade/",
  title: T.title,
  description: `${T.title} — ${T.tagline} 이씨연구실 프로젝트.`,
  current: "projects",
  body: `
<section class="dark app-hero">
  <div class="wrap">
    <nav class="crumb" aria-label="위치"><a href="/">${INFO.name}</a><span>/</span><a href="/projects/">프로젝트</a><span>/</span><b>Project 01</b></nav>
    <div class="copy">
      <div>
        <p class="eyebrow"><i></i>이씨연구실 Project 01 · ${T.kind}</p>
        <h1>${T.title}</h1>
        <p class="sub">${T.tagline}</p>
      </div>
      <div>
        <p class="intro">이씨연구실이 직접 기획하고 만드는 수출입 플랫폼입니다. 검증된 한국 공급사의 금형 · 공구 · 배관 부품을 해외 바이어가 자기 나라 도착 원가로 보고, 제조사는 견적부터 서류, 통관까지 같은 화면에서 처리합니다.</p>
        ${stageBar(T.stage)}
        <div class="acts">${startBtn("서비스 바로 가기", "btn white")}<a class="h-link" href="#operator">운영 회사</a></div>
      </div>
    </div>
    <div class="visual">${browser("/assets/trade/app-ko.png", "LEESSI LAB 무역 서비스 첫 화면", false)}</div>
  </div>
</section>

<section class="section first">
  <div class="wrap">${statsRow(TRADE_STATS)}</div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Who it's for", "제조사와 바이어가 같은 거래를 봅니다")}
    ${whoCards}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Screens", "실제 서비스 화면", "app.leessilab.com 첫 화면입니다. 같은 서비스가 제조사에게는 한국어로, 바이어에게는 브라우저 언어로 열립니다.")}
    ${shotPair}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Features", "주요 기능")}
    ${featureGrid()}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("How it works", "이용 순서")}
    <div class="reveal">${lineCols(STEPS)}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Focus", "주력 품목", "한국이 세계 시장에서 강한 산업용 부품부터 시작합니다.")}
    ${itemChips}
  </div>
</section>

<section class="section" id="pricing">
  <div class="wrap">
    ${secHead("Pricing", "거래가 성사됐을 때만 수수료를 받습니다")}
    ${pricing}
  </div>
</section>

<section class="section" id="operator">
  <div class="wrap">
    ${secHead("Operator", "운영 회사")}
    ${operatorBox}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Why</p><h2>만드는 이유</h2></div>
    <div class="prose reveal"><p>${T.why}</p></div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>FAQ</p><h2>자주 묻는 질문</h2></div>
    <div class="faq reveal">
      ${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n      ")}
      <p class="fine">이용 조건은 <a class="u" href="/trade/terms/">이용약관</a>과 <a class="u" href="/trade/privacy/">개인정보처리방침</a>을 따릅니다.</p>
    </div>
  </div>
</section>

${ctaBand}`,
});

pages["/contact/"] = layout({
  path: "/contact/",
  title: "문의",
  description: `이씨연구실 문의 — 대표번호 ${INFO.tel}, ${INFO.address}.`,
  current: "contact",
  body: `
${pageHead("문의", "협업, 제휴, 무역 서비스 입점 문의를 받습니다.", "Contact")}

<section class="section">
  <div class="wrap">
    <div class="c-cards">
      <a class="c-card black reveal" href="tel:${INFO.tel.replace(/-/g, "")}"><p class="tag"><i></i>Call</p><span class="c-big">${INFO.tel}</span><p>대표번호</p></a>
      ${INFO.email ? `<a class="c-card reveal" href="mailto:${INFO.email}"><p class="tag"><i></i>Mail</p><span class="c-big c-mail">${INFO.email}</span><p>제안서나 자료는 메일로 보내 주세요.</p></a>` : ""}
      <div class="c-card reveal"><p class="tag"><i></i>Visit</p><span class="c-big c-addr">${INFO.address}</span>
        <p class="c-maps"><a class="btn sm" href="https://map.naver.com/p/search/${encodeURIComponent(INFO.addressQuery)}" target="_blank" rel="noopener">네이버 지도</a><a class="btn sm" href="https://map.kakao.com/?q=${encodeURIComponent(INFO.addressQuery)}" target="_blank" rel="noopener">카카오맵</a></p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Inquiry", "문의 유형")}
    ${featureGrid([
      ["협업 · 제휴", "공동 개발이나 관세사 · 포워더 제휴를 제안해 주세요."],
      ["무역 서비스 입점", "수출을 시작하려는 제조사라면 품목과 목표 국가를 알려 주세요."],
      ["방문 상담", "미리 연락 주시면 일정을 맞춰 연구실에서 뵙겠습니다."],
    ])}
  </div>
</section>`,
});

// 옮겨 간 주소: 예전 링크(인스타그램 · 검색 결과)가 끊기지 않게 넘겨 준다
const movedPage = (to, title) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title} — ${INFO.name}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)});</script>
</head><body><a href="${to}">${title}</a></body></html>`;
for (const from of ["/projects/saju/", "/projects/bori/", "/projects/pet/", "/store/", "/store/bori/", "/store/saju/", "/store/order/", "/bori/", "/saju/"])
  pages[from] = movedPage("/", INFO.name);

for (const [slug, title, sub, fn] of [
  ["terms", "이용약관", "서비스 이용에 관한 약속입니다.", terms],
  ["privacy", "개인정보처리방침", "입력하신 정보를 어떻게 다루는지 알려 드립니다.", privacy],
  ["refund", "환불정책", "디지털 콘텐츠의 청약철회와 환불 기준입니다.", refund],
]) {
  pages[`/${slug}/`] = layout({
    path: `/${slug}/`,
    title,
    description: `${INFO.name} ${title}`,
    current: "",
    body: `
${pageHead(title, sub, "Policy")}
<section class="section">
  <div class="wrap split">
    <div class="label"><h2>${title}</h2><p>${INFO.name} · ${INFO.en}</p></div>
    <article class="doc">${fn(INFO)}</article>
  </div>
</section>`,
  });
}


// 예전 스토어용 약관 · 방침 · 환불정책은 무역 서비스 문서로 넘긴다 (2026-12-05, 사전예약 연락처 0건 확인)
pages["/terms/"] = movedPage("/trade/terms/", "이용약관");
pages["/privacy/"] = movedPage("/trade/privacy/", "개인정보처리방침");
pages["/refund/"] = movedPage("/trade/terms/", "이용약관");

// LEESSI LAB 무역 서비스(셀러·바이어 앱) 약관·방침 — 원본 leessilab/docs/legal, 시행일은 문서 안에 있음
// 한국어(원본) · 영어 + 바이어 언어 번역본(content/trade/{terms,privacy}.{code}.md, 이름표 meta.{code}.json). 번역본은 "한국어가 우선" 문구를 맨 위에 둠
// 주소: /trade/terms/ (한국어), /trade/en/terms/, /trade/{code 소문자}/terms/ (예: /trade/zh-cn/terms/)
const TRADE_EFFECTIVE = "2026-12-04";
const TRADE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "trade");
const TRADE_META = {
  ko: { termsTitle: "LEESSI LAB 이용약관", termsSub: "수출입 플랫폼 LEESSI LAB의 이용 조건입니다.", privacyTitle: "LEESSI LAB 개인정보처리방침",
    privacySub: "LEESSI LAB에 입력하신 정보를 어떻게 다루는지 알려 드립니다.", effective: "시행일", rep: "대표", bizNo: "사업자등록번호", section: "무역 서비스", langName: "한국어" },
  en: { termsTitle: "LEESSI LAB Terms of Service", termsSub: "Terms for using the LEESSI LAB trade platform.", privacyTitle: "LEESSI LAB Privacy Policy",
    privacySub: "How LEESSI LAB handles the information you provide.", effective: "Effective", rep: "Representative", bizNo: "Business reg. no.", section: "Trade service", langName: "English" },
};
for (const f of readdirSync(TRADE_DIR).filter((f) => /^meta\.[A-Za-z-]+\.json$/.test(f)).sort()) {
  const code = f.slice(5, -5);
  if (existsSync(join(TRADE_DIR, `terms.${code}.md`)) && existsSync(join(TRADE_DIR, `privacy.${code}.md`)))
    TRADE_META[code] = JSON.parse(readFileSync(join(TRADE_DIR, f), "utf8"));
}
const TRADE_RTL = new Set(["ar"]);
const tradePath = (code, doc) => (code === "ko" ? `/trade/${doc}/` : `/trade/${code.toLowerCase()}/${doc}/`);
for (const code of Object.keys(TRADE_META)) {
  const m = TRADE_META[code];
  for (const doc of ["terms", "privacy"]) {
    const path = tradePath(code, doc), title = m[`${doc}Title`], sub = m[`${doc}Sub`];
    // 다른 언어 링크: 한국어(원본)·영어를 앞에, 나머지는 이름순
    const others = Object.keys(TRADE_META).filter((c) => c !== code)
      .sort((a, b) => (a === "ko" ? -1 : b === "ko" ? 1 : a === "en" ? -1 : b === "en" ? 1 : TRADE_META[a].langName.localeCompare(TRADE_META[b].langName)))
      .map((c) => `<a href="${tradePath(c, doc)}" lang="${c}" hreflang="${c}">${TRADE_META[c].langName}</a>`).join(" · ");
    const meta = `${m.effective} ${TRADE_EFFECTIVE}<br>${others}`;
    const foot = `<p class="meta" style="margin:56px 0 0">${INFO.name} (${INFO.en}) · ${m.rep} ${INFO.ceo} · ${m.bizNo} ${INFO.bizNo} · ${INFO.address} · ${INFO.email}</p>`;
    pages[path] = layout({
      path, title, description: sub, current: "",
      body: `
${pageHead(title, sub)}
<section class="section">
  <div class="wrap split">
    <div class="label"><h2>${m.section}</h2><p>${INFO.name} · ${INFO.en}</p></div>
    <article class="doc"${code === "ko" ? "" : ` lang="${code}"`}${TRADE_RTL.has(code) ? ' dir="rtl"' : ""}><p class="meta">${meta}</p>${tradeDoc(`${doc}.${code}.md`)}${foot}</article>
  </div>
</section>`,
    });
  }
}

pages["/404.html"] = layout({
  path: "/404.html",
  title: "페이지를 찾을 수 없습니다",
  description: "요청하신 페이지가 없습니다.",
  current: "",
  body: `
${pageHead("페이지를 찾을 수 없습니다", "주소가 바뀌었거나 삭제된 페이지입니다.", "404")}
<section class="section"><div class="wrap"><a class="btn" href="/">처음으로 ${ARROW.replace('class="arrow"', "")}</a></div></section>`,
});

// ---------------------------------------------------------------- write

for (const [route, html] of Object.entries(pages)) {
  const file = route.endsWith(".html") ? join(ROOT, route) : join(ROOT, route, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log("wrote", route);
}

const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(pages).filter((r) => !r.endsWith(".html") && !pages[r].includes('content="noindex"'));
writeFileSync(
  join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`
);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(ROOT, "CNAME"), "www.leessilab.com\n");
writeFileSync(join(ROOT, ".nojekyll"), "");
writeFileSync(
  join(ROOT, "assets", "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0b0a09"/><g transform="translate(6 21) scale(.0603)"><g transform="translate(-200 -520)" fill="#f5ede0">${SOFA_PATHS}</g></g></svg>\n`
);
console.log("wrote sitemap.xml robots.txt CNAME .nojekyll favicon.svg");
