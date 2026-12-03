// 이씨연구실 홈페이지 생성기
// 사용법: node tools/build.mjs   → 저장소 루트에 HTML 파일을 만듭니다.
// 새 프로젝트를 추가하려면 아래 PROJECTS 배열에 항목 하나를 추가하고 다시 실행하세요.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.leessilab.com";

const INFO = {
  name: "이씨연구실",
  en: "LEESSI LAB",
  tel: "1668-4355",
  address: "경기 수원시 칠보로129번길 7, 지하 1층",
  addressQuery: "수원시 칠보로129번길 7",
  email: "", // 공개할 이메일이 정해지면 입력하세요. 비워 두면 표시하지 않습니다.
};

// stage: 1 기획 · 2 만드는 중 · 3 시험 중 · 4 사업화
const STAGES = ["기획", "만드는 중", "시험 중", "사업화"];

const PROJECTS = [
  {
    slug: "saju",
    title: "사주 앱",
    tagline: "어렵게 느껴지는 사주를, 매일 열어 보고 싶은 짧은 이야기로.",
    stage: 2,
    why: "사주는 많은 사람이 궁금해하지만, 풀이는 어렵고 길고 한 번 보고 끝나는 경우가 많습니다. 쉬운 말과 짧은 형식으로 바꾸면 매일 찾아오는 습관이 될 수 있는지 알아보려 합니다.",
    tests: [
      "사주 풀이를 쉬운 말로 바꿨을 때, 사람들이 다음 날에도 다시 여는가",
      "오늘의 흐름, 궁합, 한 해 흐름 중 어떤 이야기에 가장 오래 머무는가",
      "무료로 충분한 것과 돈을 내고 볼 만한 것의 경계는 어디인가",
    ],
    next: "작은 규모의 테스터를 모아 실제 사용 기록을 봅니다.",
  },
  {
    slug: "pet",
    title: "펫 키우기 앱",
    tagline: "휴대폰 속 작은 친구를 매일 돌보는 즐거움.",
    stage: 2,
    why: "짧은 시간에 들어와 무언가를 돌보고 성장을 지켜보는 경험은 오래 사랑받아 왔습니다. 부담 없이 매일 돌아오고 싶은 돌봄의 리듬을 찾는 것이 목표입니다.",
    tests: [
      "하루 몇 번, 몇 분이면 '돌보고 있다'는 느낌이 드는가",
      "성장, 꾸미기, 기록 중 무엇이 다시 들어오게 만드는가",
      "친구와 함께하는 기능이 재미를 더하는가, 부담을 더하는가",
    ],
    next: "핵심 돌봄 흐름을 완성하고 내부 테스트를 시작합니다.",
  },
  {
    slug: "trade",
    title: "중소기업 해외 무역 서비스",
    tagline: "부품 사진 한 장에서 시작하는 수출 업무.",
    stage: 2,
    why: "작은 제조사에게 수출은 서류, 관세, 물류가 얽힌 높은 벽입니다. 제조사가 부품 사진을 찍으면 HS 코드 분류, 수출 서류 작성, FTA·관세 계산, 배송 추적까지 한 흐름으로 이어지게 만들고, 해외 바이어는 같은 곳에서 서류와 진행 상황을 확인하게 하려 합니다.",
    tests: [
      "AI가 제안한 HS 코드와 서류를 실무자가 그대로 믿고 쓸 수 있는가",
      "제조사와 바이어가 같은 화면을 보면 메일과 전화가 얼마나 줄어드는가",
      "관세·규제 변화를 얼마나 빨리 반영할 수 있는가",
    ],
    next: "시연용 프로토타입으로 제조사·바이어 인터뷰를 진행합니다.",
    link: {
      href: "https://raw.githack.com/leessilab-web/leessilab-showcase/main/index.html",
      label: "프로토타입 보기",
      note: "시연용 예시 데이터로 동작합니다.",
    },
  },
];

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

// ---------------------------------------------------------------- layout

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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Nanum+Myeongjo:wght@400;700;800&display=swap">
<link rel="stylesheet" href="/assets/site.css">
<script>document.documentElement.classList.remove("no-js")</script>
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${INFO.name} 홈">${logo()}<span>${INFO.name}</span></a>
    <nav class="nav" aria-label="주 메뉴">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div>
      <a class="brand" href="/">${logo()}<span>${INFO.name}</span></a>
      <p>${INFO.address}</p>
      <p>대표번호 <a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>${INFO.email ? ` · <a href="mailto:${INFO.email}">${INFO.email}</a>` : ""}</p>
      <p style="margin-top:14px">© ${new Date().getFullYear()} ${INFO.name} ${INFO.en}</p>
    </div>
    <nav aria-label="바닥 메뉴"><a href="/lab/">연구실</a><a href="/projects/">프로젝트</a><a href="/contact/">문의</a></nav>
  </div>
</footer>
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

const pageHead = (h1, sub) => `
<section class="dark page-head">
  <div class="wrap">
    <div><h1>${h1}</h1><p>${sub}</p></div>
    ${lineArt}
  </div>
</section>`;

const projectRows = (list) => `
<ul class="rows">
  ${list
    .map(
      (p) => `<li><a href="/projects/${p.slug}/"><span class="t">${p.title}<span class="d">${p.tagline}</span></span>${stageBar(p.stage)}${ARROW}</a></li>`
    )
    .join("\n  ")}
</ul>`;

const steps = `
<ol class="steps">
  <li><span class="n">01</span><h3>떠올린다</h3><p>소파에 앉아 나눈 이야기 중, 직접 써 보고 싶은 것을 고릅니다.</p></li>
  <li><span class="n">02</span><h3>만든다</h3><p>계획서보다 먼저, 손에 잡히는 시제품을 짧은 기간에 만듭니다.</p></li>
  <li><span class="n">03</span><h3>써 본다</h3><p>실제 사람에게 써 보게 하고, 숫자와 반응을 그대로 기록합니다.</p></li>
  <li><span class="n">04</span><h3>키운다</h3><p>반응이 확인된 것만 사업으로 키우고, 나머지는 배움으로 남깁니다.</p></li>
</ol>`;

const spaceBand = (heading = "h2") => `
<section class="dark space">
  <div class="wrap">
    <div class="reveal">
      <p class="eyebrow">The Lab · B1</p>
      <${heading}>창문 대신 조명 하나,<br>그 아래 검은 소파.</${heading}>
      <p>이씨연구실은 지하 1층, 25평 공간에 있습니다. 미드센츄리 블랙 소파와 나무 가구, 따뜻한 조명 몇 개가 전부입니다.</p>
      <p>바깥의 소음이 닿지 않는 이곳에서 아이디어를 이야기하고, 만들고, 밤늦게 다시 고칩니다.</p>
      <ul class="facts">
        <li><strong>B1</strong>지하 1층</li>
        <li><strong>25평</strong>약 83㎡</li>
        <li><strong>${PROJECTS.length}</strong>진행 중 프로젝트</li>
      </ul>
    </div>
    <figure class="plan reveal" style="margin:0">
      ${floorPlan}
      <figcaption style="font-size:13px;color:#7d7264;margin-top:10px">공간 배치 개념도</figcaption>
    </figure>
  </div>
</section>`;

// ---------------------------------------------------------------- pages

const pages = {};

pages["/"] = layout({
  path: "/",
  title: "",
  description: "이씨연구실은 지하 1층 작은 공간에서 아이디어를 직접 만들고 시험해, 될 것만 사업으로 키우는 연구실입니다.",
  current: "",
  body: `
<section class="dark hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">LEESSI LAB · Since 2026</p>
      <h1>지하 1층에서,<br>작은 것들을<br><em>시험합니다.</em></h1>
      <p class="lead">이씨연구실은 아이디어를 직접 만들어 보고, 써 보고, 반응이 확인된 것만 사업으로 키우는 작은 연구실입니다.</p>
    </div>
    ${heroScene}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>지금 만드는 것</h2><p>연구실에서 진행 중인 프로젝트와 단계입니다.</p></div>
    <div class="reveal">${projectRows(PROJECTS)}</div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>일하는 방식</h2><p>크게 계획하기보다 작게 만들어 확인합니다.</p></div>
    <div class="reveal">${steps}</div>
  </div>
</section>

${spaceBand()}

<section class="cta">
  <div class="wrap reveal">
    <h2>함께 시험해 볼 것이 있다면.</h2>
    <p>협업 제안, 테스터 참여, 제휴 문의 모두 반갑습니다. 연구실에 들러 소파에 앉아 이야기해도 좋습니다.</p>
    <a class="btn" href="/contact/">문의하기 ${ARROW.replace('class="arrow"', "")}</a>
  </div>
</section>`,
});

pages["/lab/"] = layout({
  path: "/lab/",
  title: "연구실",
  description: "이씨연구실 소개 — 지하 1층 25평, 미드센츄리 블랙 소파가 있는 작은 연구실과 일하는 원칙.",
  current: "lab",
  body: `
${pageHead("연구실", "지하 1층, 검은 소파 옆에서.")}

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>이씨연구실은</h2></div>
    <div class="prose reveal">
      <p>이씨연구실은 하나의 사업자 안에서 여러 아이디어를 직접 만들어 보고 시험하는 작은 연구실입니다.</p>
      <p>거창한 계획서보다 작동하는 시제품을 먼저 만듭니다. 실제 사람에게 써 보게 하고, 반응을 숫자로 확인한 뒤, 가능성이 보이는 것만 사업으로 키웁니다. 그렇지 않은 것은 정직하게 접고, 배운 것을 다음 실험에 씁니다.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>세 가지 원칙</h2></div>
    <ol class="steps reveal" style="grid-template-columns:repeat(3,1fr)">
      <li><span class="n">01</span><h3>작게 만든다</h3><p>가장 작은 형태로 빨리 만들어, 생각이 아니라 실물로 이야기합니다.</p></li>
      <li><span class="n">02</span><h3>그대로 공개한다</h3><p>프로젝트가 지금 어느 단계인지, 무엇을 시험하는지 숨기지 않습니다.</p></li>
      <li><span class="n">03</span><h3>알 때까지 한다</h3><p>될 때까지가 아니라 알 때까지. 접은 실험도 하나의 결과입니다.</p></li>
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>일하는 방식</h2></div>
    <div class="reveal">${steps}</div>
  </div>
</section>

${spaceBand()}`,
});

pages["/projects/"] = layout({
  path: "/projects/",
  title: "프로젝트",
  description: "이씨연구실에서 지금 만들고 있는 프로젝트 — 사주 앱, 펫 키우기 앱, 중소기업 해외 무역 서비스.",
  current: "projects",
  body: `
${pageHead("프로젝트", `지금 연구실에서 만들고 있는 ${["한", "두", "세", "네", "다섯"][PROJECTS.length - 1] ?? PROJECTS.length} 가지.`)}

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>개발 중</h2><p>단계: ${STAGES.join(" → ")}</p></div>
    <div class="reveal">${projectRows(PROJECTS)}</div>
  </div>
</section>`,
});

for (const p of PROJECTS) {
  const idx = PROJECTS.indexOf(p);
  const nextP = PROJECTS[(idx + 1) % PROJECTS.length];
  pages[`/projects/${p.slug}/`] = layout({
    path: `/projects/${p.slug}/`,
    title: p.title,
    description: `${p.title} — ${p.tagline} 이씨연구실 프로젝트.`,
    current: "projects",
    body: `
${pageHead(p.title, p.tagline)}

<section class="section">
  <div class="wrap split">
    <div class="label reveal">
      <h2>개요</h2>
      <p style="margin-top:18px">${stageBar(p.stage)}</p>
    </div>
    <div class="prose reveal">
      <h2>왜 하는가</h2>
      <p>${p.why}</p>
      <h2>무엇을 시험하는가</h2>
      <ul>${p.tests.map((t) => `<li>${t}</li>`).join("")}</ul>
      <h2>지금 어디까지</h2>
      <dl class="kv">
        <dt>현재 단계</dt><dd>${STAGES[p.stage - 1]}</dd>
        <dt>다음 할 일</dt><dd>${p.next}</dd>
      </dl>
      ${
        p.link
          ? `<p style="margin-top:40px"><a class="btn" href="${p.link.href}" target="_blank" rel="noopener">${p.link.label} ${ARROW.replace('class="arrow"', "")}</a></p><p style="font-size:14px;color:var(--ink-soft)">${p.link.note}</p>`
          : ""
      }
      <h2>테스터 · 협업</h2>
      <p>이 프로젝트를 먼저 써 보거나 함께 만들고 싶다면 <a href="/contact/">문의</a>로 연락 주세요.</p>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0;border-top:0">
  <div class="wrap split">
    <div class="label"><h2 style="font-size:20px">다음 프로젝트</h2></div>
    ${projectRows([nextP])}
  </div>
</section>`,
  });
}

pages["/contact/"] = layout({
  path: "/contact/",
  title: "문의",
  description: `이씨연구실 문의 — 대표번호 ${INFO.tel}, ${INFO.address}.`,
  current: "contact",
  body: `
${pageHead("문의", "협업, 테스터 참여, 제휴 모두 반갑습니다.")}

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>연락처</h2></div>
    <div class="reveal">
      <p style="margin:0 0 6px;color:var(--ink-soft);font-size:15px">대표번호</p>
      <a class="big-line" href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>
      ${INFO.email ? `<p style="margin:28px 0 6px;color:var(--ink-soft);font-size:15px">이메일</p><a class="big-line" href="mailto:${INFO.email}">${INFO.email}</a>` : ""}
      <p style="margin:34px 0 6px;color:var(--ink-soft);font-size:15px">찾아오는 길</p>
      <p style="margin:0;font-family:var(--serif-display);font-size:clamp(20px,2.2vw,26px);font-weight:700">${INFO.address}</p>
      <p style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn" href="https://map.naver.com/p/search/${encodeURIComponent(INFO.addressQuery)}" target="_blank" rel="noopener">네이버 지도</a>
        <a class="btn" href="https://map.kakao.com/?q=${encodeURIComponent(INFO.addressQuery)}" target="_blank" rel="noopener">카카오맵</a>
      </p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>이런 이야기를<br>기다립니다</h2></div>
    <div class="contact-grid reveal">
      <div><h3>협업 · 제휴</h3><p>함께 만들거나, 연구실의 프로젝트를 사업으로 연결하고 싶은 분.</p></div>
      <div><h3>테스터 참여</h3><p>개발 중인 앱과 서비스를 가장 먼저 써 보고 의견을 주실 분.</p></div>
      <div><h3>공간 방문</h3><p>연구실에 들르고 싶다면 미리 연락 주세요. 소파 자리를 비워 두겠습니다.</p></div>
    </div>
  </div>
</section>`,
});

pages["/404.html"] = layout({
  path: "/404.html",
  title: "페이지를 찾을 수 없습니다",
  description: "요청하신 페이지가 없습니다.",
  current: "",
  body: `
${pageHead("불이 꺼진 방", "찾으시는 페이지가 없습니다.")}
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
const urls = Object.keys(pages).filter((r) => !r.endsWith(".html"));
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
