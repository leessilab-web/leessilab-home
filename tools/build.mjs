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
import { BUYER, BUYER_ORDER, ADDRESS_EN } from "./i18n-buyer.mjs";
import { HOME } from "./i18n-home.mjs";
import { PAGES as HPAGES } from "./i18n-home-pages.mjs";
import { PROFILE_EN } from "./i18n-profile-en.mjs";
import { GUIDE as BG, GUIDE_ORDER } from "./i18n-guide.mjs";
import { SIDE, LABELS } from "./i18n-home-side.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.leessilab.com";
const APP_URL = "https://app.leessilab.com";
// ---- 번역 원문 (tools/i18n-src, 영어 원문 = *.en.json)
// base.<code>.json: 나중에 더한 언어(독일어·일본어·중국어 간체·번체)의 기본 문구. trade.<code>.json: 무역 서비스 소개 · 바이어 가이드 · 만든 계기 페이지 문구 (모든 언어)
const SRC_DIR = join(ROOT, "tools", "i18n-src");
const srcJson = (f) => JSON.parse(readFileSync(join(SRC_DIR, f), "utf8"));
for (const c of ["de", "ja", "zh-cn", "zh-tw"]) {
  const b = srcJson(`base.${c}.json`);
  BUYER[c] = b.buyer; HOME[c] = b.home; HPAGES[c] = b.pages; SIDE[c] = b.side; LABELS[c] = b.labels; BG[c] = b.guide;
  BUYER_ORDER.push(c); GUIDE_ORDER.push(c);
}
const TR = Object.fromEntries(BUYER_ORDER.map((c) => [c, srcJson(`trade.${c}.json`)]));
// ---- 환율: 번역본 요금표에 금액을 달러와 그 나라 통화로 같이 적음 (2026-12-07 대표 요청)
// 중앙은행 고시만 씀. 유럽중앙은행 기준환율(달러 환산) · 베트남 중앙은행 중심환율 · 대만 중앙은행 종가와 사우디 고정환율(앱 fx_rates).
// 빌드할 때 받아 적고(못 받으면 tools/fx-cache.json 의 지난 값), 유럽중앙은행 통화는 화면에서 다시 받아 고침 (assets/site.js)
const FX_CCY = { es: "MXN", pt: "BRL", vi: "VND", id: "IDR", ar: "SAR", tr: "TRY", pl: "PLN", hu: "HUF", sk: "EUR", de: "EUR", ja: "JPY", "zh-cn": "CNY", "zh-tw": "TWD" };
const FX_ECB = ["USD", "BRL", "MXN", "IDR", "TRY", "PLN", "HUF", "JPY", "CNY"];
const FX = await (async () => {
  const file = join(ROOT, "tools", "fx-cache.json"), fx = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const get = async (u, o = {}) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(u + " " + r.status); return r.text(); };
  const today = new Date().toISOString().slice(0, 10);
  try {
    const rows = (await get(`https://data-api.ecb.europa.eu/service/data/EXR/D.${FX_ECB.join("+")}.EUR.SP00.A?lastNObservations=1&format=csvdata`)).trim().split(/\r?\n/).map((l) => l.split(","));
    const h = rows[0], ci = h.indexOf("CURRENCY"), ti = h.indexOf("TIME_PERIOD"), vi = h.indexOf("OBS_VALUE"), per = {}; let date = "";
    for (const r of rows.slice(1)) { per[r[ci]] = Number(r[vi]); if (r[ti] > date) date = r[ti]; }
    if (!(per.USD > 0)) throw new Error("ECB USD");
    fx.EUR = { v: 1 / per.USD, date, src: "ECB" };
    for (const c of FX_ECB) if (c !== "USD" && per[c] > 0) fx[c] = { v: per[c] / per.USD, date, src: "ECB" };
  } catch (e) { console.log("FX ECB 못 받음 (지난 값 사용):", e.message); }
  try {
    const m = (await get("https://sbv.gov.vn/vi/trang-chu", { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } })).replace(/<[^>]+>/g, " ").match(/gi\S{1,3}\s+([0-9]{2},[0-9]{3})(?:\.[0-9]+)?\s*VND\s+[-+]?[0-9.]+\s*\(/i);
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
const HL = (c) => ({ "zh-cn": "zh-Hans", "zh-tw": "zh-Hant" })[c] || c; // html lang · hreflang 값
const APP = "https://app.leessilab.com"; // 무역 서비스 (셀러 · 바이어 앱)
const PDF_GUIDE = "/assets/docs/leessilab-seller-guide.pdf";
const PDF_PROFILE = "/assets/docs/leessilab-company-profile.pdf";
const PDF_TRADE = "/assets/docs/leessilab-trade-service.pdf";
const PDF_PROFILE_EN = "/assets/docs/leessilab-company-profile-en.pdf"; // 회사 소개서 영문판 (문구: tools/i18n-profile-en.mjs)
const PDF_BUYER = "/assets/docs/leessilab-buyer-guide.pdf";
const PDF_PROPOSAL = "/assets/docs/leessilab-seller-proposal.pdf"; // 제조사 입점 제안서 (원본: ../입점제안서/build.mjs)
const pdfBuyer = (code) => code === "en" || !code ? PDF_BUYER : `/assets/docs/leessilab-buyer-guide-${code}.pdf`;

const INFO = {
  name: "이씨연구실",
  en: "LEESSI LAB",
  tel: "1668-4355",
  // 사업자등록증과 글자 그대로 일치해야 PG 심사를 통과합니다.
  address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  addressQuery: "수원시 권선구 칠보로129번길 7",
  ceo: "이준연",
  ceoEn: "LEE JUNYEON",   // 여권 영문 표기 (대표 확인 2026-12-06)
  privacyOfficer: "이준연", // 개인정보 보호책임자
  mailOrderNo: "제2026-수원권선-1289호", // 통신판매업 신고번호 (수원시 권선구청, 2026-12-07 신고증)
  lawEffective: "2026년 12월 4일", // 약관·방침 시행일 (/terms/ /privacy/ /refund/)
  email: "leessilab@gmail.com", // 비워 두면 표시하지 않습니다.
  bizNo: "776-49-01255",
  tradeNo: "10838055", // 무역업고유번호 (한국무역협회, 2026-12-07)
};

// 무역 서비스 숫자 (앱 data/countries.js · i18n/langs.js · docs/STRATEGY.md 기준. 바뀌면 여기만 고치세요)
const SVC = {
  countries: 42, // 도착 원가를 계산하는 나라
  langs: 30, // 바이어 화면 언어 (한국어 제외)
  freeDeals: 3, // 회사당 수수료 없는 처음 거래 수
  rateNew: "1%", rate: "0.5%", // 이곳에서 만난 바이어: 먼저 확정한 주문 · 같은 바이어의 그 뒤 주문 (2026-12-10 대표 결정) (상업송장 물품 금액 기준, 직접 데려온 바이어는 무료)
  min: "20달러", max: "2,000달러", cap: "3,000달러", // 건당 최소 · 최대, 회사당 연간 상한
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

// 2026-12-05: 실제 작업실 사진 기준으로 다시 그린 배치도 (뒤쪽 벽 = 위)
// 왼쪽 긴 가죽 소파 · 오른쪽 ㄱ자 가죽 소파와 스툴 · 가운데 낮은 테이블 · 뒤쪽 왼편 작업 데스크와 서가 · 뒤쪽 오른편 개발 데스크와 서가
// 플로어 스탠드 두 개 · 뒤쪽 벽 가로 산수화 · 오른쪽 벽 호랑이 족자 · 왼쪽 벽 산수화 액자
const PLAN_KEY = [
  ["01", "라운지 소파", "검은 가죽 소파 두 조"],
  ["02", "회의 테이블", "소파 사이 낮은 테이블"],
  ["03", "작업 데스크", "문서 · 기획"],
  ["04", "개발 데스크", "모니터 두 대"],
  ["05", "서가", "양쪽 벽 두 개"],
  ["06", "스탠드 조명", "따뜻한 간접 조명"],
];
const floorPlan = (() => {
  const G = "#c9a46a", L = "#e9e2d6", M = "#6f665b", D = "#3a332c";
  const seat = (x, y, w, h, n, vertical) => Array.from({ length: n - 1 }, (_, i) => vertical
    ? `<line x1="${x + 6}" x2="${x + w - 4}" y1="${y + (h / n) * (i + 1)}" y2="${y + (h / n) * (i + 1)}"/>`
    : `<line y1="${y + 6}" y2="${y + h - 4}" x1="${x + (w / n) * (i + 1)}" x2="${x + (w / n) * (i + 1)}"/>`).join("");
  const tag = (x, y, n) => `<g><circle cx="${x}" cy="${y}" r="10" fill="#0b0a09" stroke="${G}" stroke-width="1"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${G}">${n}</text></g>`;
  const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="120" fill="url(#p-glow)"/>`;
  const lampDot = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${G}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="3" fill="${G}"/>`;
  return `
<svg viewBox="0 0 640 540" role="img" aria-label="이씨연구실 지하 1층 작업실 배치도: 라운지 소파, 회의 테이블, 작업 데스크, 개발 데스크, 서가, 조명">
  <defs>
    <radialGradient id="p-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e0a95b" stop-opacity=".30"/><stop offset=".5" stop-color="#e0a95b" stop-opacity=".09"/><stop offset="1" stop-color="#e0a95b" stop-opacity="0"/></radialGradient>
    <pattern id="p-floor" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1d1a17" stroke-width="1"/></pattern>
    <pattern id="p-wall" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${M}" stroke-width="1"/></pattern>
    <clipPath id="p-room"><rect x="48" y="48" width="544" height="400"/></clipPath>
  </defs>
  <g font-family="Pretendard Variable, Pretendard, sans-serif">
    <!-- 바닥 · 조명 -->
    <rect x="48" y="48" width="544" height="400" fill="#0f0d0b"/>
    <rect x="48" y="48" width="544" height="400" fill="url(#p-floor)"/>
    <g clip-path="url(#p-room)">${lamp(300, 78)}${lamp(560, 196)}<rect x="176" y="236" width="300" height="160" fill="#c9a46a" opacity=".05"/></g>
    <!-- 벽 (빗금 두 줄) · 입구 -->
    <path d="M36 36H604V460H372M268 460H36Z" fill="none" stroke="${L}" stroke-width="1.4"/>
    <path d="M48 48H592V448H372M268 448H48Z" fill="none" stroke="${L}" stroke-width="1"/>
    <path d="M36 36H604V460H372V448H592V48H48V448H268V460H36Z" fill="url(#p-wall)" opacity=".55" fill-rule="evenodd"/>
    <path d="M268 448 A104 104 0 0 1 372 448" fill="none" stroke="${M}" stroke-dasharray="3 4"/>
    <text x="320" y="482" text-anchor="middle" font-size="10.5" letter-spacing="2" fill="${M}">ENTRANCE</text>
    <!-- 벽 그림 -->
    <g stroke="${G}" stroke-width="3" stroke-linecap="round"><line x1="262" x2="382" y1="52" y2="52"/><line x1="588" x2="588" y1="230" y2="330"/><line x1="52" x2="52" y1="110" y2="190"/></g>
    <!-- 서가 -->
    <g fill="#16130f" stroke="${G}" stroke-width="1"><rect x="56" y="54" width="70" height="24"/><rect x="548" y="54" width="38" height="70"/></g>
    <g stroke="${D}">${[73, 90, 107].map((x) => `<line x1="${x}" x2="${x}" y1="56" y2="76"/>`).join("")}${[72, 90, 108].map((y) => `<line x1="550" x2="584" y1="${y}" y2="${y}"/>`).join("")}</g>
    <!-- 작업 데스크 (흰 데스크 + 의자) -->
    <rect x="138" y="70" width="112" height="44" rx="2" fill="#e9e2d6" fill-opacity=".9"/>
    <rect x="176" y="124" width="34" height="28" rx="8" fill="none" stroke="${L}" stroke-opacity=".7"/>
    <!-- 낮은 수납장 -->
    <rect x="292" y="62" width="62" height="28" rx="2" fill="#16130f" stroke="${M}"/>
    <!-- 개발 데스크 (모니터 두 대) -->
    <rect x="410" y="56" width="128" height="40" rx="2" fill="#1b1814" stroke="${G}" stroke-width="1"/>
    <g stroke="${L}" stroke-width="2.2" stroke-linecap="round"><line x1="428" x2="466" y1="66" y2="66"/><line x1="480" x2="520" y1="66" y2="66"/></g>
    <rect x="456" y="104" width="34" height="28" rx="8" fill="none" stroke="${L}" stroke-opacity=".7"/>
    <!-- 스탠드 조명 -->
    ${lampDot(300, 78)}${lampDot(560, 196)}
    <!-- 왼쪽 긴 소파 (4인) -->
    <g fill="#060505" stroke="${L}" stroke-width="1.3"><rect x="62" y="176" width="66" height="236" rx="12"/></g>
    <g stroke="${L}" stroke-opacity=".35" fill="none"><rect x="80" y="186" width="40" height="216" rx="6"/>${seat(80, 186, 40, 216, 4, true)}</g>
    <!-- 오른쪽 ㄱ자 소파 + 스툴 -->
    <path d="M330 196H584V412H520V258H330Z" fill="#060505" stroke="${L}" stroke-width="1.3" stroke-linejoin="round"/>
    <g stroke="${L}" stroke-opacity=".35" fill="none"><rect x="338" y="204" width="176" height="46" rx="6"/>${seat(338, 204, 176, 46, 3, false)}<rect x="528" y="258" width="48" height="146" rx="6"/>${seat(528, 258, 48, 146, 3, true)}</g>
    <rect x="270" y="206" width="52" height="52" rx="8" fill="#060505" stroke="${L}" stroke-width="1.1"/>
    <!-- 회의 테이블 -->
    <rect x="300" y="290" width="150" height="88" rx="3" fill="#1b1612" stroke="${G}" stroke-width="1.4"/>
    <rect x="306" y="296" width="138" height="76" rx="2" fill="none" stroke="${G}" stroke-opacity=".35"/>
    <!-- 번호 -->
    ${tag(95, 294, "01")}${tag(375, 334, "02")}${tag(194, 92, "03")}${tag(474, 82, "04")}${tag(91, 66, "05")}${tag(300, 108, "06")}
    <!-- 치수 -->
    <g stroke="${M}" stroke-width=".8"><line x1="48" x2="592" y1="20" y2="20"/><line x1="48" x2="48" y1="15" y2="25"/><line x1="592" x2="592" y1="15" y2="25"/><line x1="620" x2="620" y1="48" y2="448"/><line x1="615" x2="625" y1="48" y2="48"/><line x1="615" x2="625" y1="448" y2="448"/></g>
    <text x="320" y="16" text-anchor="middle" font-size="10" letter-spacing="1.5" fill="${M}" style="paint-order:stroke" stroke="#0b0a09" stroke-width="6">B1 · 약 83㎡ (25평)</text>
    <text x="608" y="522" text-anchor="end" font-size="10" letter-spacing="2" fill="${M}">LEESSI LAB · FLOOR PLAN</text>
  </g>
</svg>`;
})();
const planKey = `<ol class="plan-key">${PLAN_KEY.map(([n, t, d]) => `<li><span>${n}</span><b>${t}</b><em>${d}</em></li>`).join("")}</ol>`;

// Project 02 (회사 소개서 · 홈페이지 공통). 2026-12-05 기획 단계.
const P2 = {
  name: "제조사 지원사업 도우미",
  tag: "Project 02 · 기획 중 (가칭)",
  lead: "정부와 지자체 지원사업 가운데 우리 회사가 받을 수 있는 것만 골라 알려 주고, 신청 준비까지 돕는 서비스입니다.",
  why: [
    ["공고가 흩어져 있습니다", "부처, 지자체, 진흥원마다 따로 올라오는 공고를 매일 찾아볼 사람이 작은 회사에는 없습니다."],
    ["자격 확인이 어렵습니다", "업종, 지역, 업력, 매출 조건을 공고문마다 읽고 따져야 해서, 되는지 알기 전에 포기하게 됩니다."],
    ["신청서 쓸 시간이 없습니다", "사업계획서와 제출 서류는 대표나 실무자가 본업을 하면서 써야 합니다. 마감을 놓치기 쉽습니다."],
  ],
  feats: [
    ["맞춤 공고", "업종, 지역, 업력, 규모를 한 번 입력하면 맞는 공고만 골라 매일 알려 줍니다."],
    ["자격 미리 보기", "공고문 조건을 체크리스트로 풀어 우리 회사가 해당하는지 먼저 보여 줍니다."],
    ["마감 · 서류 관리", "신청 기간과 제출 서류를 일정으로 정리하고 마감 전에 알려 줍니다."],
    ["신청서 초안", "회사 정보와 실적으로 사업계획서 초안을 AI가 만들고, 대표가 다듬어 제출합니다."],
    ["무역 서비스와 연결", "무역 서비스에 등록한 회사 · 상품 정보를 그대로 쓰고, 수출바우처 같은 수출 지원사업은 수출 건과 이어집니다."],
  ],
};

// stage: 1 기획 · 2 만드는 중 · 3 시험 중 · 4 사업화
const PROJECTS = [
  {
    slug: "trade",
    title: "무역해봄",
    kind: "수출입 플랫폼",
    tagline: "한국 제조사와 해외 바이어를 잇고, 도착 원가부터 서류와 통관까지 한 화면에서.",
    stage: 3,
    shot: "/assets/projects/trade-app.jpg", // 앱 첫 화면(assets/trade/app-ko.png)을 두 단계 고품질 축소 (1200x750)
    why: "작은 제조사는 담당자 한두 명이 메일, 엑셀, 전화로 바이어와 관세사, 포워더 사이의 일을 처리합니다. 서류와 관세, 물류가 얽혀 있어 해외 거래를 시작하기가 어렵습니다. 해외 바이어는 한국 공급사를 믿을 수 있는지, 자기 나라에 도착하면 얼마인지 알기 어렵습니다. 이 두 문제를 한 서비스에서 풀려고 만들고 있습니다.",
  },
  {
    slug: "grants",
    title: "제조사 지원사업 도우미",
    kind: "지원사업 찾기 · 가칭",
    tagline: "정부와 지자체 지원사업 가운데 우리 회사가 받을 수 있는 것만 골라 알려 주고, 신청 준비까지 돕습니다.",
    stage: 1,
  },
];

// ---------------------------------------------------------------- layout
// 2026-12-05 개편: 레퍼런스 2 — 첫 화면(어두운 램프 장면)만 연구실 분위기, 본문은 무역 앱과 같은 흰 바탕 · Pretendard.
// 무역 서비스는 항상 "이씨연구실 Project 01"로, 이씨연구실이 만들고 운영한다는 표시와 함께 보여 준다.

const btnArrow = ARROW.replace('class="arrow"', "");
const startBtn = (label = "서비스 바로 가기", cls = "btn") => `<a class="${cls}" href="${APP}" target="_blank" rel="noopener">${label} ${btnArrow}</a>`;
const brandMark = `${logo()}<span class="bn">${INFO.name}</span><span class="be">${INFO.en}</span>`;

// ---- 언어 선택 (2026-12-06): 한국어 사이트 + 해외 바이어용 /{code}/ 페이지. 고른 언어는 localStorage "ll-lang"에 저장 (site.js)
const GLOBE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9M12 3c-2.6 2.6-3.9 5.6-3.9 9s1.3 6.4 3.9 9"/></svg>`;
const LANG_LIST = [["ko", "한국어"], ...BUYER_ORDER.map((c) => [c, BUYER[c].name])];
// 모든 언어에 같은 페이지가 있는 주소 (한국어 /{sub}, 번역본 /{code}/{sub}). 언어를 바꾸면 같은 페이지의 그 언어판으로 감
const KO_SUBS = ["", "lab/", "about/", "projects/trade/", "guide/", "story/"];
const subOf = (path, code) => { const p = code === "ko" ? path.slice(1) : path.startsWith(`/${code}/`) ? path.slice(code.length + 2) : null; return KO_SUBS.includes(p) ? p : null; };
const langSwitch = (code, sub = "") => `<details class="lang"><summary aria-label="${code === "ko" ? "언어" : BUYER[code].langLabel}">${GLOBE}<span>${code === "ko" ? "KO" : BUYER[code].short}</span></summary><ul>${LANG_LIST.map(([c, n]) => `<li><a href="${c === "ko" ? "/" + sub : `/${c}/${sub}`}" lang="${HL(c)}" hreflang="${HL(c)}" data-lang="${c}"${c === code ? ' aria-current="true"' : ""}>${n}</a></li>`).join("")}</ul></details>`;
// 브라우저 언어가 한국어가 아니고 직접 고른 적이 없으면 바이어 페이지로 (바이어 = 브라우저 언어 기본, 직접 고르면 그게 우선)
const langRedirect = (sub) => `<script>(function(){try{if(localStorage.getItem("ll-lang")||/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent))return;var l=((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase(),c=l.split("-")[0];if(!c||c==="ko")return;if(c==="zh")c=/^zh-(tw|hk|mo|hant)/.test(l)?"zh-tw":"zh-cn";var S=${JSON.stringify(BUYER_ORDER)};location.replace("/"+(S.indexOf(c)>=0?c:"en")+"/${sub}")}catch(e){}})()</script>`;
const hreflangsFor = (sub) => [`<link rel="alternate" hreflang="ko" href="${SITE}/${sub}">`, ...BUYER_ORDER.map((c) => `<link rel="alternate" hreflang="${HL(c)}" href="${SITE}/${c}/${sub}">`), `<link rel="alternate" hreflang="x-default" href="${SITE}/en/${sub}">`].join("\n");
// 무역 서비스가 이씨연구실 소속임을 보여 주는 표시 (카드 · 상세 · 바닥글 공통)

// 무역 서비스에 딸린 페이지 (머리글에 '서비스 바로 가기', 본문 위에 무역 서비스 하위 메뉴)
const TRADE_PATHS = ["/projects/trade/", "/guide/", "/story/"];
function layout({ path, title, description, current, body, L = null, code = "ko", lang = null, alts = true }) {
  const url = SITE + path, sub = subOf(path, code), tradeSub = L && sub != null && TRADE_PATHS.includes("/" + sub);
  const fullTitle = L ? title : title ? `${title} — ${INFO.name}` : `${INFO.name} · ${INFO.en}`;
  const nav = [
    ["/lab/", "연구실", "lab"],
    ["/projects/", "프로젝트", "projects"],
    ["/about/", "자료", "about"],
    ["/contact/", "문의", "contact"],
  ]
    .map(([href, label, key]) => `<a href="${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`)
    .join("");
  return `<!doctype html>
<html lang="${HL(lang || code)}"${L && L.dir && (!lang || lang === code) ? ` dir="${L.dir}"` : ""} class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="naver-site-verification" content="ed1883bafda49ec1aa89f8574a900bd857cddfed">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0b0a09">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${L ? INFO.en : INFO.name}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/${L ? `projects/trade-app-${code}.jpg` : "og.png"}">
<meta property="og:locale" content="${L ? L.locale : "ko_KR"}">
${sub != null && alts ? hreflangsFor(sub) : ""}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/fonts/pretendard.css?v=1">
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script>document.documentElement.classList.remove("no-js")</script>
${!L && ["/", "/projects/trade/", "/story/"].includes(path) ? langRedirect(sub) : ""}
</head>
<body>
<a class="skip" href="#main">${L ? L.skip : "본문으로 건너뛰기"}</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${L ? `/${code}/` : "/"}" aria-label="${INFO.name} · ${INFO.en}">${brandMark}</a>
    <nav class="nav${L ? " b" : ""}" aria-label="${L ? "LEESSI LAB" : "주 메뉴"}">${L ? bNav(code) + (tradeSub ? `<a class="nav-cta" href="${APP}" target="_blank" rel="noopener">${TR[code].open}</a>` : "") : nav + (TRADE_PATHS.some((p) => path.startsWith(p)) ? `<a class="nav-cta" href="${APP}" target="_blank" rel="noopener">서비스 바로 가기</a>` : "")}${langSwitch(code, sub || "")}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
${L ? buyerFoot(L, code) : `<footer class="site-footer">
  <div class="wrap">
    <div class="f-top">
      <a class="brand" href="/">${brandMark}</a>
      <nav aria-label="바닥 메뉴"><a href="/lab/">연구실</a><a href="/projects/">프로젝트</a><a href="/about/">자료</a><a href="/contact/">문의</a></nav>
    </div>
    <p class="f-family">무역해봄(app.leessilab.com)은 ${INFO.name}이 개발하고 운영하는 서비스입니다.</p>
    <div class="f-info">
      <p>상호 ${INFO.name} <i class="sep"></i> 대표 ${INFO.ceo} <i class="sep"></i> 사업자등록번호 ${INFO.bizNo} <i class="sep"></i> 무역업고유번호 ${INFO.tradeNo}</p>
      ${INFO.mailOrderNo ? `<p>통신판매업신고 ${INFO.mailOrderNo} <a class="u" href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a></p>` : ""}
      <p>${INFO.address}</p>
      <p>대표번호 <a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>${INFO.email ? ` <i class="sep"></i> <a href="mailto:${INFO.email}">${INFO.email}</a>` : ""} <i class="sep"></i> 개인정보 보호책임자 ${INFO.privacyOfficer}</p>
    </div>
    <p class="legal"><a href="/trade/terms/">이용약관</a><a href="/trade/privacy/"><b>개인정보처리방침</b></a><span>©${new Date().getFullYear()} ${INFO.name} ${INFO.en}</span></p>
  </div>
</footer>`}
<script src="/assets/site.js?v=${ver("site.js")}" defer></script>
<script src="/assets/ls-track.js?v=${ver("ls-track.js")}" data-site="home" defer></script>
</body>
</html>
`;
}

// 번역본 메뉴: 연구실 · 프로젝트 · 자료 · 문의 (한국어 하위 페이지 대신 같은 페이지 안 구역과 영문 가이드로)
function bNav(code) { const H = HOME[code]; return [[`/${code}/lab/`, H.nav[0]], [`/${code}/#now`, H.nav[1]], [`/${code}/about/`, H.nav[2]], [`/${code}/#contact`, H.nav[3]]].map(([h, t]) => `<a href="${h}"${h.endsWith(".pdf") ? " download" : ""}>${t}</a>`).join(""); }
function buyerFoot(L, code) { const H = HOME[code]; return `<footer class="site-footer">
  <div class="wrap">
    <div class="f-top">
      <a class="brand" href="/${code}/">${brandMark}</a>
      <nav aria-label="${INFO.en}">${bNav(code)}</nav>
    </div>
    <p class="f-family">${H.family}</p>
    <div class="f-info">
      <p>${L.company} ${INFO.name} (${INFO.en}) <i class="sep"></i> ${L.rep} ${INFO.ceo} (${INFO.ceoEn}) <i class="sep"></i> ${L.bizNo} ${INFO.bizNo} <i class="sep"></i> KITA ${INFO.tradeNo}</p>
      <p>${ADDRESS_EN}</p>
      <p><a href="mailto:${INFO.email}">${INFO.email}</a></p>
    </div>
    <p class="legal"><a href="/trade/${code}/terms/">${L.terms}</a><a href="/trade/${code}/privacy/"><b>${L.privacy}</b></a><span>©${new Date().getFullYear()} ${INFO.name} ${INFO.en}</span></p>
  </div>
</footer>`; }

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
      <p>이씨연구실은 수원 호매실동의 한 건물 지하 1층, 25평 공간에 있습니다. 가죽 소파와 회의 테이블, 작업 데스크와 서가를 두고 회의실 겸 작업실로 씁니다. 협업 미팅과 방문 상담도 이곳에서 합니다.</p>
      <ul class="facts">
        <li><strong>B1</strong>지하 1층</li>
        <li><strong>25평</strong>약 83㎡</li>
        <li><strong>${PROJECTS.length}</strong>프로젝트</li>
      </ul>
    </div>
    <figure class="plan reveal">
      ${floorPlan}
      <figcaption>${planKey}<span>실제 공간 배치를 바탕으로 그린 평면도입니다.</span></figcaption>
    </figure>
  </div>
</section>`;

// ---------------------------------------------------------------- 공통 블록

// 프로젝트 카드 두 장 (홈 · 프로젝트 목록). 같은 크기로 나란히.
// Project 02 카드 그림: 선 없이 면으로만 (밝은 톤)
const planArt = `<svg viewBox="0 0 480 300" aria-hidden="true" font-family="Pretendard Variable, Pretendard, sans-serif"><rect x="0" y="0" width="480" height="300" rx="12" fill="#fff"/><text x="32" y="52" font-size="19" font-weight="700" fill="#111">우리 회사에 맞는 공고</text><text x="32" y="78" font-size="13" fill="#8b93a1">업종 · 지역 · 업력 · 규모 기준</text>${[0, 1, 2].map((i) => `<g transform="translate(32 ${108 + i * 60})"><rect width="416" height="46" rx="10" fill="#f4f6f9"/><rect x="16" y="13" width="${[190, 150, 172][i]}" height="9" rx="4.5" fill="#c9ced8"/><rect x="16" y="28" width="${[110, 132, 92][i]}" height="7" rx="3.5" fill="#e1e5ec"/><rect x="${i === 2 ? 334 : 346}" y="12" width="${i === 2 ? 58 : 46}" height="22" rx="11" fill="${i === 2 ? "#e6e9ef" : "#1450ff"}"/><text x="${i === 2 ? 363 : 369}" y="27.5" text-anchor="middle" font-size="11.5" font-weight="600" fill="${i === 2 ? "#6b7280" : "#fff"}">${i === 2 ? "확인 필요" : "해당"}</text></g>`).join("")}</svg>`;
const projCards = () => `
<div class="pcards">
  ${PROJECTS.map((p, i) => `<a class="pcard reveal" href="/projects/${p.slug}/">
    <span class="pc-media${p.shot ? "" : " ph"}">${p.shot ? `<img src="${p.shot}" alt="${p.title} 화면" width="1200" height="750" loading="lazy" decoding="async">` : planArt}</span>
    <span class="pc-body"><span class="tag"><i></i>Project ${String(i + 1).padStart(2, "0")}</span><b class="pc-t">${p.title}</b><span class="pc-k">${p.kind}</span><span class="pc-d">${p.tagline}</span><span class="pc-f">${stageBar(p.stage)}${ARROW}</span></span>
  </a>`).join("\n  ")}
</div>`;
const tradeNav = (cur) => `
<nav class="subnav" aria-label="무역 서비스 메뉴"><div class="wrap">${[["/projects/trade/", "서비스 소개"], ["/guide/", "사용자 가이드"], ["/story/", "만든 계기"]].map(([h, t]) => `<a href="${h}"${cur === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<a href="${PDF_TRADE}" download>소개서 PDF</a></div></nav>`;
const tradeCta = `
<section class="section tight">
  <div class="wrap">
    <a class="cbox black reveal" href="${APP}" target="_blank" rel="noopener">
      <div><p class="tag"><i></i>Get started</p><h2>지금 무료로 시작하세요</h2><p>제조사는 가입하고 회사 인증을 마치면 상품을 등록할 수 있습니다. 바이어는 가입만 하면 됩니다.</p></div>
      <span class="btn white">app.leessilab.com ${btnArrow}</span>
    </a>
  </div>
</section>`;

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
      <li>국세청 확인과 사업자등록증 확인을 마치면 상품을 등록하고 견적서를 보낼 수 있습니다.</li>
      <li>제품 사진이나 카탈로그를 올리거나 말로 설명하면 AI가 품명, HS 코드 후보, 사양을 채웁니다.</li>
      <li>바이어 문의와 구매 요청, 견적, 수출 건을 한 화면에서 관리하고 견적서는 앱 안에서 서명합니다.</li>
      <li>상업송장과 포장명세서를 자동으로 만들고, FTA 원산지 기준을 계산합니다. 포워더·관세사는 작업 링크로 결과를 바로 적어 줍니다.</li>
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
      <li>맞는 상품이 없으면 구매 요청을 올리거나, 입점 전 한국 제조사 명부에서 찾아 견적을 요청합니다. 받은 견적은 도착 원가 기준으로 비교합니다.</li>
      <li>대금은 확인된 공급사 계좌로 직접 보내고, 계좌가 바뀌면 알려 줍니다. 이용료는 없습니다.</li>
    </ul>
    <p class="who-note">화면은 브라우저 언어로 열리고, ${SVC.langs}개 언어 중에서 바꿀 수 있습니다.</p>
  </article>
</div>`;

const FEATURES = [
  ["사업자 확인을 거친 공급사", "국세청 사업자 상태를 자동으로 확인하고, 공장등록·나라장터·수출신고 기록과 서류를 대조한 뒤 운영자가 상품을 검토해 공개합니다."],
  ["AI로 상품 등록", "‘상품 등록’ 한 화면에서 제품 사진이나 카탈로그를 올리거나 말로 설명하면 AI가 품명, HS 코드 후보, 재질, 사양을 채웁니다. 가격처럼 자료에 없는 값은 지어내지 않고 비워 둡니다."],
  ["도착 원가 계산", "관세, 추가 관세, 부가세, 운임, 환율을 공식 출처에서 받아 계산하고 기준일과 출처를 함께 표시합니다."],
  ["구매 요청 · 제조사 찾기", "바이어가 찾는 상품을 구매 요청으로 올리면 만들 수 있는 공급사가 값과 납기를 제안합니다. 입점 전 한국 제조사의 공개 자료를 모은 명부에서 찾아 견적을 요청할 수도 있습니다. 명부 회사는 입점하거나 제휴한 회사가 아닙니다."],
  ["수출 서류 작성", "한 번 입력한 거래 정보로 상업송장과 포장명세서를 만듭니다. 서류를 올리면 AI가 읽어 칸을 채우고, 꼭 필요한 값이 빠지면 다음 단계로 넘어가지 않습니다."],
  ["FTA 원산지 판정", "원재료 명세로 협정별 기준을 계산하고, 기준을 충족한 판정은 5년 보관합니다. 판정은 신고 준비를 돕는 참고 자료입니다."],
  ["운송 추적 · 통관 조회", "출항 뒤 해상 · 항공 화물 추적과 관세청 UNI-PASS 통관 진행을 확인합니다. 선사 직접 추적은 연동 예정입니다."],
  ["협력사 작업 링크", "거래하는 포워더, 관세사, 포장·내륙 운송 업체에게 링크를 보내면 로그인 없이 견적, 부킹, 신고 결과를 바로 적습니다. 업체에는 맡은 일에 필요한 정보만 보입니다."],
  ["입금 계좌 확인", "대금은 바이어가 공급사 계좌로 직접 보냅니다. 예금주가 회사 명의와 같은지 확인한 계좌만 견적서에 넣고, 계좌가 바뀌면 바이어에게 알립니다."],
  ["도면 비밀유지 · 팀 계정", "도면 파일은 바이어가 비밀유지에 동의하기 전에는 열 수 없고, 연 기록이 남습니다. 회사 계정에 직원을 초대해 함께 쓸 수 있습니다."],
  ["도착 뒤 문제 신고 · 재주문", "받은 물건에 문제가 있으면 신고하고 합의 내용을 기록합니다. 판정이나 중재는 하지 않습니다. 같은 조건, 같은 금형으로 다시 주문할 수 있습니다."],
  ["AI 도우미 · 시장 정보", "어느 화면에서나 세율, 운임, 환율, 수출 통계를 물을 수 있고 숫자에는 출처와 기준일이 붙습니다. 수출 건은 사내 결재용 한 장 보고서로 만들 수 있습니다."],
];
const featureGrid = (list = FEATURES) => `
<ol class="cards3 reveal">
  ${list.map(([t, d], i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></li>`).join("\n  ")}
</ol>`;

const STEPS = [
  ["가입 · 회사 인증", "사업자등록번호를 국세청 기록으로 확인해 가입하고, 사업자등록증을 올려 회사 인증을 마칩니다."],
  ["상품 등록", "사진, 카탈로그, 설명을 넣으면 AI가 칸을 채우고, 운영자가 검토한 뒤 바이어에게 공개합니다."],
  ["견적", "바이어의 견적 요청과 구매 요청을 앱과 이메일로 알려 드리고, 견적서는 앱 안에서 서명합니다."],
  ["수출", "수출 건을 만들고 서류, 신고, 선적, 도착, 대금까지 같은 화면에서 챙깁니다."],
];

const ITEMS = [
  ["금형 · 정밀가공 부품", "HS 8480 등"],
  ["엔드밀 · 밀링 공구", "HS 8207.70"],
  ["맞대기용접 관이음쇠", "HS 7307.93"],
  ["플랜지", "HS 7307.91"],
  ["다이아몬드 연삭 공구", "HS 6804.21"],
  ["와이어로프", "HS 7312.10"],
];
// 홈페이지 "주력 품목" 칩: 무역 앱 분야 33개를 묶음 9개로 (app.leessilab.com/products/, 2026-12-06). 인쇄 소개서는 ITEMS 그대로
const ITEM_GROUPS = [
  ["공구", "엔드밀 등 6개"],
  ["배관 · 와이어", "플랜지 등 5개"],
  ["금형 · 정밀가공", "사출 금형 등 4개"],
  ["자동차 부품", "엔진 부품 등 4개"],
  ["건설기계", "유압 브레이커 등 4개"],
  ["전력기기", "변압기 등 3개"],
  ["공작기계", "CNC 선반 등 3개"],
  ["용접", "용접기 등 2개"],
  ["산업 설비", "진공 펌프 등 2개"],
];
const itemChips = `
<ul class="item-chips reveal">
  ${ITEM_GROUPS.map(([t, h]) => `<li><b>${t}</b><span>${h}</span></li>`).join("\n  ")}
</ul>
<p class="fine reveal">33개 분야, HS 코드 43개. 분야마다 관세청 최근 12개월 수출 통계와 나라별 도착 가격 예시를 10개 언어 안내 페이지로 공개합니다.</p>`;

const pricing = `
<ul class="price-cards reveal">
  <li><p class="k">가입 · 상품 등록</p><p class="v">무료</p><p>입점비, 등록비, 광고비가 없습니다.</p></li>
  <li><p class="k">해외 바이어</p><p class="v">무료</p><p>도착 원가 확인과 견적 요청 모두 무료입니다.</p></li>
  <li><p class="k">처음 거래</p><p class="v">${SVC.freeDeals}건 무료</p><p>회사마다 처음 ${SVC.freeDeals}건은 수수료가 없습니다.</p></li>
  <li class="hi"><p class="k">이곳에서 만난 바이어</p><p class="v">${SVC.rateNew} → ${SVC.rate}</p><p>같은 바이어와 먼저 주문을 확정한 건 ${SVC.rateNew}, 그 뒤 주문은 대금 받은 순서와 상관없이 ${SVC.rate} (상업송장 물품 금액 기준). 건당 최소 ${SVC.min}, 최대 ${SVC.max}, 회사당 연 ${SVC.cap} 상한. 직접 데려온 바이어와의 거래는 무료입니다.</p></li>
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


// ---------------------------------------------------------------- 무역 서비스 소개 카드 (첫 화면 · 프로젝트 목록)
const T = PROJECTS[0];

const contactBox = `
<section class="section tight">
  <div class="wrap">
    <a class="cbox reveal" href="/contact/">
      <div><p class="tag"><i></i>Work with us</p><h2>협업 · 제휴 문의</h2><p>협업 제안, 제휴, 투자 문의를 받습니다. 미리 연락 주시면 연구실 방문도 가능합니다.</p></div>
      <span class="btn">문의하기 ${btnArrow}</span>
    </a>
  </div>
</section>`;

// ---------------------------------------------------------------- pages

const pages = {};

pages["/"] = layout({
  path: "/",
  title: "",
  description: "이씨연구실은 앱과 웹 서비스를 직접 기획하고 만드는 수원의 작은 스튜디오입니다. 작은 제조사를 위한 무역 서비스와 지원사업 도우미를 만들고 있습니다.",
  current: "",
  body: `
<section class="dark hero">
  <div class="wrap">
    <div class="h-copy">
      <p class="eyebrow"><i></i>LEESSI LAB · B1 Studio</p>
      <h1>쓰고 싶은 것을<br><em>직접 만듭니다.</em></h1>
      <p class="lead">이씨연구실은 앱과 웹 서비스를 만드는 작은 스튜디오입니다. 일하다 불편했던 것을 직접 서비스로 만들고, 지금은 작은 제조사를 위한 프로젝트 두 개를 진행하고 있습니다.</p>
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
      [`${PROJECTS.length}개`, "진행 중인 프로젝트"],
      ["직접", "기획 · 개발 · 운영 · 고객 응대"],
      ["공개", "프로젝트 진행 단계를 그대로 적습니다"],
      ["B1 · 25평", "수원 호매실동 작업실"],
    ])}
  </div>
</section>

<section class="section" id="now">
  <div class="wrap">
    ${secHead("Projects", "이씨연구실이 만들고 있는 것", "두 프로젝트 모두 담당자가 따로 없는 작은 제조사가 혼자서도 할 수 있게 만드는 것이 목표입니다.")}
    ${projCards()}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>About</p><h2>연구실</h2></div>
    <div class="prose reveal"><p>아이디어가 생기면 먼저 써 볼 수 있는 버전을 만들고, 실제 사용자 반응을 보고 계속할지 정합니다. 기획부터 개발, 운영, 고객 응대까지 직접 맡습니다.</p><p class="acts"><a class="h-link" href="/lab/">연구실 소개</a><a class="h-link" href="/about/">회사 소개서 받기</a></p></div>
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
      <p>지금은 작은 제조사를 위한 프로젝트 두 개, ‘무역해봄’와 ‘제조사 지원사업 도우미’를 진행하고 있습니다.</p>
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
    ${secHead("Projects", "진행하는 프로젝트")}
    <div class="reveal">${projectRows(PROJECTS)}</div>
  </div>
</section>

${spaceBand()}`,
});

pages["/projects/"] = layout({
  path: "/projects/",
  title: "프로젝트",
  description: "이씨연구실에서 지금 만들고 있는 프로젝트 — 무역해봄, 제조사 지원사업 도우미.",
  current: "projects",
  body: `
${pageHead("프로젝트", "이씨연구실에서 지금 만들고 있는 것입니다.", "Projects")}

<section class="section">
  <div class="wrap">
    <div class="stage-key reveal"><span>진행 단계</span>${STAGES.map((t, i) => `<b><em>${String(i + 1).padStart(2, "0")}</em>${t}</b>`).join("<i></i>")}</div>
    ${projCards()}
  </div>
</section>`,
});

// ---- Project 02 (기획 중)
pages["/projects/grants/"] = layout({
  path: "/projects/grants/",
  title: P2.name,
  description: `${P2.name} (가칭) — ${P2.lead} 이씨연구실 Project 02, 기획 단계.`,
  current: "projects",
  body: `
${pageHead(P2.name, P2.lead, "이씨연구실 Project 02 · 가칭")}

<section class="section first">
  <div class="wrap">
    <div class="p2-now reveal">${stageBar(1)}<p>지금은 기획 단계입니다. 무역 서비스에 입점한 제조사의 이야기를 먼저 듣고, 실제로 필요한 기능부터 만들 계획입니다.</p></div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Problem", "작은 회사가 지원사업을 놓치는 이유")}
    <div class="reveal">${lineCols(P2.why)}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Plan", "이렇게 만들 계획입니다")}
    ${featureGrid(P2.feats)}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Notes", "데이터와 진행 방식")}
    <div class="reveal">${lineCols([["데이터", "기업마당 등 공공기관이 공개하는 지원사업 공고를 받아 씁니다. 공고 원문 링크를 함께 보여 줍니다."], ["수익 모델 (검토 중)", "공고 찾기와 알림은 무료, 신청서 초안과 서류 준비 지원은 유료로 검토하고 있습니다."], ["의견 받습니다", "어떤 지원사업을 찾기 어려웠는지 알려 주시면 기획에 반영합니다."]])}</div>
  </div>
</section>

${contactBox}`,
});

const FAQ = [
  ["누가 만들고 운영하나요?", `수원에 있는 ${INFO.name}(${INFO.en})이 직접 기획하고 개발해 운영합니다. 사업자등록번호는 ${INFO.bizNo}, 무역업고유번호는 ${INFO.tradeNo}입니다.`],
  ["바이어도 비용을 내나요?", "아니요. 해외 바이어는 가입, 도착 원가 확인, 견적 요청 모두 무료입니다."],
  ["수수료는 언제, 어떻게 내나요?", `회사마다 처음 ${SVC.freeDeals}건은 무료이고, 그 뒤 이곳에서 만난 바이어와의 거래에만 받습니다. 같은 바이어와 먼저 주문을 확정한 건은 상업송장 물품 금액의 ${SVC.rateNew}, 그 뒤 주문은 대금을 받은 순서와 상관없이 ${SVC.rate}이고, 직접 데려온 바이어와의 거래는 무료입니다. 바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구하며, 계좌이체로 냅니다.`],
  ["제조사 연락처가 바이어에게 공개되나요?", "아니요. 바이어와는 앱 안의 견적 요청과 메시지로 연락하고, 새 문의는 이메일로도 알려 드립니다."],
  ["어떤 회사가 입점할 수 있나요?", "국세청 기록상 계속사업자인 한국 제조사입니다. 휴업이나 폐업 상태인 사업자는 가입할 수 없습니다."],
  ["도착 원가는 어떤 기준으로 계산하나요?", `${SVC.countries}개국의 관세율, 부가세, 운임 지수, 환율을 공식 출처에서 받아 계산합니다. 계산 결과에는 기준일과 출처가 함께 표시됩니다. 그 밖의 나라 바이어도 가입, 견적 요청, 주문은 할 수 있지만 도착 원가는 아직 계산하지 않습니다.`],
  ["대금은 어떻게 주고받나요?", "바이어가 공급사의 확인된 계좌로 직접 보냅니다. 계좌가 공급사 회사 명의인지 확인하고, 견적서에 적힌 계좌가 바뀌면 바이어에게 알립니다."],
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
        <p class="intro">이씨연구실이 직접 기획하고 만드는 수출입 플랫폼입니다. 사업자 확인을 거친 한국 제조사의 금형 · 공구 · 배관 부품을 해외 바이어가 자기 나라 도착 원가로 보고, 제조사는 견적부터 서류, 통관까지 같은 화면에서 처리합니다. 영문 이름은 LEESSI LAB입니다. 지금은 서비스를 열기 전 마무리 시험 단계이고, 가입은 열려 있습니다.</p>
        ${stageBar(T.stage)}
        <div class="acts">${startBtn("서비스 바로 가기", "btn white")}<a class="h-link" href="${PDF_TRADE}" download>소개서 PDF</a></div>
      </div>
    </div>
    <div class="visual">${browser("/assets/trade/app-ko.png", "무역해봄 첫 화면", false)}</div>
  </div>
</section>
${tradeNav("/projects/trade/")}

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
    ${secHead("Focus", "주력 품목", "한국이 이미 해외에 많이 파는 산업용 부품·기계 33개 분야를 다룹니다.")}
    ${itemChips}
  </div>
</section>

<section class="section" id="pricing">
  <div class="wrap">
    ${secHead("Pricing", "거래가 성사됐을 때만 수수료를 받습니다")}
    ${pricing}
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

${tradeCta}`,
});

pages["/contact/"] = layout({
  path: "/contact/",
  title: "문의",
  description: `이씨연구실 문의 — 대표번호 ${INFO.tel}, ${INFO.address}.`,
  current: "contact",
  body: `
${pageHead("문의", "협업, 제휴, 투자 문의를 받습니다.", "Contact")}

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
      ["투자 · 언론", "프로젝트 소개 자료가 필요하면 회사 소개서를 먼저 보시거나 메일로 요청해 주세요."],
      ["방문 상담", "미리 연락 주시면 일정을 맞춰 연구실에서 뵙겠습니다."],
    ])}
    <div class="c-note reveal"><p><b>무역 서비스를 쓰시려는 제조사 · 바이어</b>는 따로 문의하지 않아도 됩니다. 앱에서 가입하면 입점까지 바로 진행됩니다. 쓰다가 막히는 부분이 있을 때만 위 번호나 메일로 연락 주세요.</p><p class="acts"><a class="h-link" href="${APP}" target="_blank" rel="noopener">무역 서비스 시작하기</a><a class="h-link" href="/guide/">제조사 사용 가이드</a></p></div>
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

// ---------------------------------------------------------------- 첫 화면 번역본 /{code}/ (2026-12-06)
// 한국어 첫 화면(/)과 같은 구성 · 같은 디자인. 문구는 tools/i18n-home.mjs, 언어 이름표는 i18n-buyer.mjs.
// 무역 서비스 카드 사진은 그 언어로 연 app.leessilab.com 첫 화면 (assets/projects/trade-app-{code}.jpg, 1200x750).
for (const code of BUYER_ORDER) {
  const L = BUYER[code], H = HOME[code], T0 = PROJECTS[0];
  const stage = `<span class="stage" aria-label="${H.stageLabel}: ${H.stages[T0.stage - 1]}">${H.stages.map((_, i) => `<i class="${i < T0.stage ? "on" : ""}"></i>`).join("")}<b>${H.stages[T0.stage - 1]}</b></span>`;
  const scene = heroScene.replace(/aria-label="[^"]*"/, 'aria-hidden="true"').replace('role="img" ', "");
  pages[`/${code}/`] = layout({
    path: `/${code}/`, title: `${INFO.en} · ${H.trade.kind}`, description: H.desc, current: "", L, code,
    body: `
<section class="dark hero">
  <div class="wrap">
    <div class="h-copy">
      <p class="eyebrow"><i></i>LEESSI LAB · B1 Studio</p>
      <h1>${H.h1}</h1>
      <p class="lead">${H.lead}</p>
      <div class="acts">
        <a class="btn white" href="#now">${H.btnNow} ${btnArrow}</a>
        <a class="h-link" href="#lab">${H.btnLab}</a>
      </div>
    </div>
    ${scene}
  </div>
</section>

<section class="section first">
  <div class="wrap">
    ${statsRow([LABELS[code].stat, ...H.stats.slice(1)])}
  </div>
</section>

<section class="section" id="now">
  <div class="wrap">
    ${secHead(LABELS[code].proj, H.projH, LABELS[code].sub)}
    <div class="pcards one">
      <a class="pcard reveal" href="/${code}/projects/trade/">
        <span class="pc-media"><img src="/assets/projects/trade-app-${code}.jpg" alt="${H.trade.alt}" width="1200" height="750" loading="lazy" decoding="async"></span>
        <span class="pc-body"><span class="tag"><i></i>${LABELS[code].p01}</span><b class="pc-t">${H.trade.name}</b><span class="pc-k">${H.trade.kind}</span><span class="pc-d">${H.trade.tagline}</span><span class="pc-f">${stage}${ARROW}</span></span>
      </a>
      <div class="pside reveal">
        <p class="tag"><i></i>${SIDE[code].k}</p>
        <h3>${SIDE[code].h}</h3>
        <ol>${SIDE[code].list.map(([t, d], i) => `<li><span class="n">0${i + 1}</span><div><b>${t}</b><p>${d}</p></div></li>`).join("")}</ol>
        <div class="ps-items"><span>${SIDE[code].itemsK}</span><p>${SIDE[code].items.join(" · ")}</p></div>
        <p class="ps-free">${SIDE[code].free}</p>
      </div>
    </div>
  </div>
</section>

<section class="section" id="lab">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>${LABELS[code].about}</p><h2>${H.aboutH}</h2></div>
    <div class="prose reveal"><p>${H.about}</p><p class="acts"><a class="h-link" href="/${code}/lab/">${HPAGES[code].linkLab}</a><a class="h-link" href="/${code}/about/">${HPAGES[code].linkDocs}</a></p></div>
  </div>
</section>

<section class="section tight" id="contact">
  <div class="wrap">
    <a class="cbox reveal" href="mailto:${INFO.email}">
      <div><p class="tag"><i></i>${H.contactK}</p><h2>${H.contactH}</h2><p>${H.contact} ${LABELS[code].tz}</p></div>
      <span class="btn">${H.contactBtn} ${btnArrow}</span>
    </a>
  </div>
</section>`,
  });
}

// 무역해봄(셀러·바이어 앱) 약관·방침 — 원본 leessilab/docs/legal, 시행일은 문서 안에 있음
// 한국어(원본) · 영어 + 바이어 언어 번역본(content/trade/{terms,privacy}.{code}.md, 이름표 meta.{code}.json). 번역본은 "한국어가 우선" 문구를 맨 위에 둠
// 주소: /trade/terms/ (한국어), /trade/en/terms/, /trade/{code 소문자}/terms/ (예: /trade/zh-cn/terms/)
const TRADE_EFFECTIVE = { terms: "2026-12-04", privacy: "2026-12-13" };   // 방침 2026-12-13 개정: 방문 통계(Cloudflare) 추가
const TRADE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "trade");
const TRADE_META = {
  ko: { termsTitle: "무역해봄 이용약관", termsSub: "수출입 플랫폼 무역해봄(LEESSI LAB)의 이용 조건입니다.", privacyTitle: "무역해봄 개인정보처리방침",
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
    const meta = `${m.effective} ${TRADE_EFFECTIVE[doc]}<br>${others}`;
    const foot = `<p class="meta" style="margin:56px 0 0">${INFO.name} (${INFO.en}) · ${m.rep} ${INFO.ceo} · ${m.bizNo} ${INFO.bizNo} · ${code === "ko" ? "무역업고유번호" : "KITA trade no."} ${INFO.tradeNo} · ${code === "ko" ? `통신판매업신고 ${INFO.mailOrderNo} (<a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a>)` : `Mail-order sales reg. no. ${INFO.mailOrderNo}`} · ${code === "ko" ? INFO.address : ADDRESS_EN} · ${INFO.email}</p>`;
    pages[path] = layout({
      path, title, description: sub, current: "",
      ...(code === "ko" ? {} : { L: BUYER[code] || BUYER.en, code: BUYER[code] ? code : "en", lang: code, alts: false }),
      body: `
${pageHead(title, sub)}
<section class="section">
  <div class="wrap split">
    <div class="label"><h2>${m.section}</h2><p>${INFO.name} · ${INFO.en}</p></div>
    <article class="doc"${code === "ko" ? "" : ` lang="${code}"`}${TRADE_RTL.has(code) ? ' dir="rtl"' : ""}><p class="meta">${meta}</p>${code === "ko" ? tradeDoc(`${doc}.${code}.md`) + foot : (tradeDoc(`${doc}.${code}.md`) + foot).split(INFO.ceo).join(`${INFO.ceo} (${INFO.ceoEn})`)}</article>
  </div>
</section>`,
    });
  }
}

// 창업해봄 약관·방침 — content/startup/{terms,privacy}.ko.md (한국어만). 주소: /startup/terms/, /startup/privacy/
const STARTUP_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "startup");
const STARTUP = {
  terms: { title: "창업해봄 이용약관", sub: "3D 창업 시뮬레이터 창업해봄의 이용 조건입니다.", effective: "2026-12-11" },
  privacy: { title: "창업해봄 개인정보처리방침", sub: "창업해봄이 이용자의 정보를 어떻게 다루는지 알려 드립니다.", effective: "2026-12-11" },
};
for (const doc of ["terms", "privacy"]) {
  const s = STARTUP[doc], path = `/startup/${doc}/`;
  const other = doc === "terms" ? ["privacy", "개인정보처리방침"] : ["terms", "이용약관"];
  const foot = `<p class="meta" style="margin:56px 0 0">${INFO.name} (${INFO.en}) · 대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo} · ${INFO.address} · ${INFO.email}</p>`;
  pages[path] = layout({
    path, title: s.title, description: s.sub, current: "",
    body: `
${pageHead(s.title, s.sub)}
<section class="section">
  <div class="wrap split">
    <div class="label"><h2>창업해봄</h2><p>${INFO.name} · ${INFO.en}</p></div>
    <article class="doc startup"><p class="meta">시행일 ${s.effective}<br><a href="/startup/${other[0]}/">${other[1]}</a></p>${tradeDoc(`${doc}.ko.md`, STARTUP_DIR) + foot}</article>
  </div>
</section>`,
  });
}

// ---------------------------------------------------------------- 만든 계기 (대표 편지)
// 2026-12-05 대표가 직접 들려준 이야기만으로 씀: 1998년생, 커피머신 제조 회사 재직 시 알리바바로 해외 판매를 준비,
// 규모가 작거나 사람이 없는 회사에는 어렵다는 걸 겪고 아이디어를 얻음. 없는 일화는 덧붙이지 말 것.
const STORY = [
  "안녕하세요. 이씨연구실 대표 이준연입니다. 저는 1998년생으로, 제조업에 오래 몸담아 오신 대표님들에 비하면 경험이 짧습니다. 그래서 이 글에서는 경력 대신 제가 직접 겪은 일과, 누구나 다시 확인할 수 있는 근거로 말씀드리려 합니다.",
  "저는 커피머신을 만드는 제조 회사에서 일하면서 회사 제품을 알리바바에 올려 해외 판매를 준비한 적이 있습니다. 상품 하나를 올리기 전부터 해야 할 일이 생각보다 많았습니다.",
  "먼저 알리바바 교육을 직접 찾아가 들으며 연회비가 얼마인지, 그 비용으로 무엇을 얻는지 하나씩 따져 봤습니다. 그다음은 회사의 결정을 받는 일이었습니다. 해마다 적지 않은 비용을 들일 만한지, 누가 맡을지에 대한 답을 자료로 만들어 보고하는 것까지 담당자인 제 몫이었습니다.",
  "결정이 나도 일은 끝나지 않습니다. 영어로 오는 문의에 답하고, 운임과 관세를 따져 견적을 내고, 거래가 되면 인보이스와 통관 서류를 챙겨야 합니다. 큰 회사라면 해외영업팀이 나눠 맡을 일을, 작은 회사에서는 한 사람이 본업과 함께 떠안습니다.",
  "그 과정에서 분명히 알게 됐습니다. 좋은 제품을 가진 회사가 해외 판매를 미루는 이유는 제품이 아니라, 판매를 시작하기까지 거쳐야 하는 절차와 비용인 경우가 많다는 것입니다.",
  "무역해봄은 그 절차를 줄이려고 만들었습니다. 도착 가격은 각국 정부의 공식 관세표와 중앙은행 환율로 계산하고, 공급사는 국세청·관세청 같은 공공 기록으로 확인합니다. 짐작이 아니라 다시 확인할 수 있는 숫자로 일하는 것, 그것이 이 서비스를 운영하는 첫 번째 원칙입니다.",
];
const STORY_FIX = [
  ["연회비 없이", `가입과 상품 등록은 무료이고, 회사마다 처음 ${SVC.freeDeals}건은 수수료도 없습니다. 교육을 들으러 가지 않아도 되게 사용 가이드를 만들었고, 등록은 제가 직접 도와 드립니다.`],
  ["회사 설득", "수출 건이나 상품 화면의 ‘결재 보고서’ 버튼을 누르면 시장, 관세, 원가를 담은 수출 검토 보고서가 만들어집니다. 회사에 올릴 자료를 처음부터 만들지 않아도 됩니다."],
  ["견적", "바이어가 자기 나라 말로 상품을 보고, 관세와 운임까지 더한 도착 가격을 확인한 뒤 견적을 요청합니다. 견적 한 번 내려고 운임표와 관세율표를 뒤지는 일을 줄였습니다."],
  ["서류", "제조사 화면은 한국어입니다. 상품을 한 번 등록해 두면 그 정보가 상업송장과 포장명세서에 그대로 들어갑니다."],
];
const STORY_END = [
  "아직 시작 단계라 부족한 부분도 있을 겁니다. 그래도 공장 일과 해외 일을 같이 떠안고 있는 담당자가 얼마나 바쁜지는 직접 겪어 봐서 압니다. 그런 회사가 ‘우리는 사람이 없어서 수출은 못 해’ 하고 미리 접지 않게 만드는 것이 제 목표입니다.",
  `등록하다 막히거나 궁금한 점이 있으면 편하게 연락 주세요. 대표번호 ${INFO.tel}, 메일 ${INFO.email}로 오는 연락은 제가 직접 받습니다.`,
];

pages["/story/"] = layout({
  path: "/story/",
  title: "만든 계기",
  description: "무역해봄을 만든 계기 — 커피머신 제조 회사에서 알리바바 해외 판매를 준비하며 겪은 일에서 시작했습니다. 이씨연구실 대표 이준연.",
  current: "projects",
  body: `
${pageHead("작은 회사도 수출할 수 있게", "커피머신 제조 회사에서 해외 판매를 준비하며 겪은 일에서 시작했습니다.", "무역해봄 · 만든 계기")}
${tradeNav("/story/")}

<section class="section first">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>From the founder</p><h2>대표가 드리는 글</h2><p>${INFO.name} 대표 ${INFO.ceo}</p><img class="sig" src="/assets/sign-ceo.svg" alt="${INFO.ceo} 서명" width="210" height="195"></div>
    <article class="prose letter reveal">
      ${STORY.map((p) => `<p>${p}</p>`).join("\n      ")}
    </article>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("What we built", "그래서 이렇게 만들었습니다", "해외 판매에서 손이 많이 가던 일을 하나씩 서비스로 옮겼습니다.")}
    ${lineCols(STORY_FIX)}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Promise</p><h2>앞으로</h2></div>
    <article class="prose letter reveal">
      ${STORY_END.map((p) => `<p>${p}</p>`).join("\n      ")}
      <p class="sign">${INFO.name} 대표 ${INFO.ceo} 드림</p>
    </article>
  </div>
</section>

${tradeCta}`,
});

// ---------------------------------------------------------------- 사용 가이드 (제조사용) · 회사 소개서
// 화면은 실제 앱(app.leessilab.com)과 같은 코드의 시연 빌드에서 찍었습니다. 회사·상품 정보는 예시("예시정밀")입니다.
// 앱 화면이 바뀌면 다시 찍어서 assets/guide/ 의 같은 이름으로 바꾸면 됩니다.
const GUIDE = [
  {
    id: "signup", t: "가입하기", shot: "02b-signup", alt: "가입 화면: 회사 정보 입력",
    lead: `${APP.replace("https://", "")}에 들어가 ‘팔고 싶어요’를 고르고 ‘다음’을 누릅니다. ‘가입’ 탭에서 회사 정보를 넣고 국세청 확인을 받은 뒤 계정을 만듭니다.`,
    list: ["상호, 사업자등록번호, 대표자 성명, 개업일자를 사업자등록증과 똑같이 넣습니다.", "‘국세청에서 확인’을 누르면 사업자 상태를 바로 조회합니다.", "다음 화면에서 로그인에 쓸 이메일과 비밀번호를 정하고 약관에 동의합니다."],
    live: true,
  },
  {
    id: "store", t: "입점 순서 보기", shot: "04-store-start", alt: "내 상품: 입점 7단계",
    lead: "로그인한 뒤 위쪽 메뉴의 ‘내 상품’을 누르면 입점까지 남은 단계가 보입니다. 위에서부터 하나씩 ‘지금 하기’를 누르면 됩니다.",
    list: ["회사 인증 → 판매 기획 → 서류·인증(선택) → 상품 등록 → 운영자 검토 → 공개·바이어 문의 순서입니다.", "상품은 ‘상품 등록’ 버튼 하나로 올립니다. 회사 인증을 마쳐야 등록과 견적서 보내기가 열립니다.", "중간에 나가도 입력한 내용은 남아 있습니다."],
  },
  {
    id: "company", t: "회사 정보·사업자 확인", shot: "05-company", alt: "회사 정보·사업자 확인 화면",
    lead: "‘회사 정보·사업자 확인’ 한 화면에서 사업자, 사업자 서류, 회사, 담당자, 수출 등록 번호를 채웁니다. 위쪽 ‘입점 정보 완성도’에서 남은 칸을 볼 수 있습니다.",
    list: ["사업자등록번호, 대표자 성명, 개업일자는 사업자등록증에 적힌 그대로 넣습니다. 세 가지가 모두 맞아야 국세청 확인을 통과합니다.", "가입하는 사람이 대표자 본인인지 직원인지 고릅니다. 직원이면 위임장이 필요합니다.", "영문 상호와 주소는 상업송장, 포장명세서의 수출자(Shipper) 칸에 그대로 들어갑니다. 바이어에게는 상호, 도시, 소개만 보입니다."],
  },
  {
    id: "verify", t: "사업자 서류", shot: "06-verified", alt: "사업자 서류 올리기와 회사 영문 정보",
    lead: "같은 화면의 ‘사업자 서류’에 사업자등록증 사본이나 홈택스에서 발급한 사업자등록증명을 올립니다.",
    list: ["PDF, JPG, PNG 파일을 올릴 수 있고 파일당 10MB까지입니다.", "서류의 번호, 대표자, 상호가 국세청 기록과 맞으면 자동으로 ‘확인됨’이 붙고, 다른 점이 있으면 운영자가 확인합니다. 확인되기 전에는 상품을 등록할 수 없습니다.", "다 적으면 아래 ‘다음: 판매 기획’을 누릅니다."],
  },
  {
    id: "plan", t: "판매 기획", shot: "07-plan", alt: "판매 기획 화면: 사업 형태, 주력 분야",
    lead: "바이어가 공급사를 고를 때 보는 회사 소개입니다. 무엇을, 얼마나, 어떤 방식으로 만들 수 있는지 적습니다.",
    list: ["사업 형태(제조사, 무역·유통사, 제조 + 무역)와 설립 연도, 직원 수를 고릅니다.", "주력 분야는 해당하는 것을 모두 고릅니다. 바이어가 분야로 공급사를 찾을 때 쓰입니다.", "연 매출과 거래처는 운영자만 봅니다."],
  },
  {
    id: "docs", t: "서류·인증 (선택)", shot: "08-docs", alt: "서류·인증 화면",
    lead: "서류를 올리면 운영자가 확인한 뒤 바이어 화면에 ‘서류 확인’, ‘제조사 확인’, 인증 배지가 붙습니다. 건너뛰어도 상품 등록은 할 수 있습니다.",
    list: ["올린 서류는 운영자만 봅니다 (공장 사진 제외).", "공장등록증명서(팩토리온 발급)와 공장관리번호를 넣으면 ‘제조사 확인’ 배지가 붙습니다.", "대표자가 아닌 직원이 가입했다면 위임장을 올려 주세요."],
  },
  {
    id: "photo", t: "AI로 칸 채우기", shot: "09a-photo", alt: "상품 등록 화면: 사진과 설명 넣기",
    lead: "‘내 상품’에서 ‘상품 등록’을 누르고 제품 사진이나 카탈로그를 올리거나 말로 설명한 뒤 ‘AI로 칸 채우기’를 누릅니다.",
    list: ["사진은 8장, 카탈로그 PDF는 2개까지 읽습니다. 명판이나 라벨 사진이 있으면 더 정확합니다.", "AI가 채운 칸에는 ‘AI 추정’이 붙습니다. 맞는지 보고 고쳐 주세요. 자료에 없는 값은 직접 적습니다.", "저장한 초안은 검토 요청 전까지 바이어에게 보이지 않습니다."],
  },
  {
    id: "product", t: "상품 등록", shot: "09-product", alt: "상품 등록: 기본 정보", more: [["10-product-hs", "상품 등록: HS 코드, 원산지, 전략물자"], ["11-product-terms", "상품 등록: 거래 조건"]],
    lead: "같은 화면 아래 칸을 확인합니다. 분류, 영문·한글 품명, 사양을 보고 ‘상품 완성도’에서 남은 항목을 확인합니다.",
    list: ["HS 코드는 숫자 10자리로 적습니다 (6자리도 됩니다). 관세사 확인을 받았다면 확정에 체크해 주세요.", "전략물자 판정 결과를 고릅니다. 판정 전이어도 검토 요청은 할 수 있습니다 (판정: Yes Trade).", "재질, 중량, 포장은 1개 기준으로 적습니다. 운임과 도착 원가 계산, 포장명세서에 쓰입니다.", "가격은 정해진 가격, 가격 범위, 도면 받고 견적 중에서 고르고 통화와 인도 조건(FOB 등), 최소 주문 수량, 생산 기간을 적습니다.", "모델명, 포장, 수량별 단가, 인증, 서류는 ‘더 적기’에 있습니다. 저장한 뒤 ‘검토 요청’을 누릅니다."],
  },
  {
    id: "review", t: "운영자 검토 · 공개", shot: null,
    lead: "검토 요청을 하면 운영자가 HS 코드, 전략물자, 서류를 확인합니다. 보통 1영업일이 걸립니다.",
    list: ["고칠 부분이 있으면 상품이 ‘보완 요청’ 상태가 되고, 상품 화면에 운영자 메모가 표시됩니다. 고친 뒤 다시 검토 요청을 누르면 됩니다.", "공개되면 해외 바이어가 자기 나라 언어와 도착 원가로 상품을 봅니다."],
  },
  {
    id: "inquiry", t: "바이어 문의 · 거래", shot: "14-messages", alt: "바이어 메시지 화면", more: [["15-deals", "거래 화면: 수출 건 목록과 바이어 구매 요청"]],
    lead: "바이어가 견적을 요청하면 ‘홈’에 알려 주고 이메일도 보냅니다. 견적 대화는 ‘메시지’에서 이어지고, 연락처는 서로 공개되지 않습니다.",
    list: ["대화에서 ‘견적서 쓰기’로 견적서를 보냅니다. 바이어가 서명하면 주문이 되고, ‘수출 건 만들기’를 누르면 견적 내용이 그대로 넘어갑니다.", "‘거래’ → ‘바이어 구매 요청’에서는 해외 바이어가 찾는 물건에 우리 상품이나 주문 생산으로 값과 납기를 제안합니다.", "‘거래’ 화면 아래의 ‘판매 성과’에서 문의, 견적, 거래, 대금이 얼마나 이어졌는지 봅니다.", "도면 파일은 바이어가 비밀유지에 동의하기 전에는 열리지 않고, 연 기록이 남습니다."],
  },
  {
    id: "case", t: "수출 건 진행", shot: "18-case", alt: "수출 건 화면: 7단계와 지금 할 일",
    lead: "수출 건은 거래 조건 → 생산 → 수출 요건 → 서류 → 수출신고 → 선적 → 대금, 7단계입니다. 맨 위의 ‘지금 할 일’부터 하면 됩니다.",
    list: ["상업송장과 포장명세서는 입력한 거래 정보로 만들어집니다.", "서류 사진이나 PDF를 ‘AI 도우미’에 올리면 읽은 값을 보여 줍니다. 확인한 것만 칸에 들어가고 되돌릴 수 있습니다.", "꼭 있어야 하는 서류와 값이 빠지면 서류 확정, 수리 완료, 부킹 완료, 출항으로 넘어가지 않습니다.", "FTA를 쓰는 건은 서류 단계의 ‘원산지 증빙’에서 원재료 명세로 협정별 기준을 계산합니다. 기준을 충족한 판정은 5년 보관하고, 참고 자료로 씁니다.", "출항 뒤에는 해상·항공 화물을 추적합니다. 지도 위치는 예상 위치입니다. 선사 직접 추적은 연동 예정입니다.", "수출신고와 적하보험은 앱에서 보내거나 가입하지 않습니다. 관세사, 보험사에 맡기고 결과를 적습니다."],
  },
  {
    id: "tools", t: "AI 도우미와 더보기", shot: "03-intake", alt: "AI 도우미 대화 화면",
    lead: "어느 화면에서나 왼쪽 아래 ‘AI 도우미’를 누르면 세율, 운임, 환율, 수출 통계를 물을 수 있습니다. 답에는 출처와 기준일이 붙습니다.",
    list: ["‘더보기’에는 회사 인증, 입금 계좌, 협력사, 수수료·청구서, 시장 정보가 있습니다.", "‘시장 정보’에서 관세청 월별 수출 통계, 해상 운임, 환율, 세율 변경을 봅니다.", "‘결재 보고서’는 수출 건과 상품 화면의 버튼으로 만듭니다.", "물건이 도착한 뒤 바이어가 문제를 알리면 합의 내용을 기록하고, 같은 조건으로 다시 주문받을 수 있습니다. 직원은 초대해서 함께 쓸 수 있습니다."],
  },
  {
    id: "bank", t: "입금 계좌", shot: "16-bank", alt: "입금 계좌 화면",
    lead: "‘더보기’ → ‘입금 계좌’에서 바이어가 대금을 보낼 계좌를 등록합니다. 대금은 바이어가 이 계좌로 직접 보냅니다.",
    list: ["원화 계좌는 은행 예금주 조회로 예금주가 회사 이름이나 대표자 이름과 같은지 확인합니다. 조회로 확인되지 않으면 통장 사본을, 외화 계좌는 은행 영문 증명서와 발급번호를 올리면 운영자가 확인합니다.", "확인된 계좌만 견적서와 PI에 자동으로 들어갑니다. 확인된 계좌가 없으면 견적서를 보낼 수 없습니다(바이어가 서명한 뒤 송금할 곳이 없어 거래가 멈추기 때문).", "계좌를 바꾸면 확인이 끝나는 순간 진행 중인 바이어에게 ‘계좌가 바뀌었다’는 알림과 메일이 갑니다."],
  },
  {
    id: "partner", t: "협력사", shot: "17-partner", alt: "협력사 초대 화면",
    lead: "‘더보기’ → ‘협력사’에서 거래하는 관세사, 포워더, 포장·내륙 운송 업체, 자문가를 이메일로 초대합니다. 협력사는 자기 계정으로 들어와 맡긴 일의 결과를 바로 적고 서류를 올립니다.",
    list: ["수출 건의 ‘수출신고’ 단계에서는 관세사 작업 링크, ‘선적’ 단계에서는 포워더 작업 링크로 일을 맡깁니다.", "작업 링크는 상대가 로그인 없이 쓸 수 있고, 신고번호나 부킹 결과가 그 수출 건에 바로 들어옵니다.", "포장·내륙 운송 업체도 같은 방식입니다. 협력사는 맡은 일에 필요한 내용만 보고, 금액과 바이어 정보는 업체 종류에 따라 가립니다."],
  },
  {
    id: "fees", t: "수수료", shot: "13-fees", alt: "수수료·청구서 화면",
    lead: `가입, 상품 등록, 바이어 이용은 무료입니다. 회사마다 처음 ${SVC.freeDeals}건은 수수료가 없습니다.`,
    list: [`그 뒤 이곳에서 만난 바이어와 먼저 주문을 확정한 건은 상업송장 물품 금액의 ${SVC.rateNew}, 같은 바이어의 그 뒤 주문은 대금·청구 순서와 상관없이 ${SVC.rate}입니다. 건당 최소 ${SVC.min}, 최대 ${SVC.max}, 회사당 연 ${SVC.cap} 상한이 있습니다.`, "직접 데려온 바이어와의 거래는 수수료가 없습니다.", "바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구하고, 계좌이체로 냅니다.", `${INFO.name}은 간이과세자라서 세금계산서 대신 영수증을 발행합니다.`],
  },
];
const gShot = (n, alt, lazy = true) =>
  `<span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">app.leessilab.com</span></span><img src="/assets/guide/${n}.jpg" alt="${alt}" width="1600" height="1000"${lazy ? ' loading="lazy"' : ""} decoding="async"></span>`;

pages["/guide/"] = layout({
  path: "/guide/",
  title: "제조사 사용 가이드",
  description: "무역해봄 제조사 사용 가이드 — 가입부터 사업자 확인, 상품 등록, 바이어 문의, 수수료까지 실제 화면으로 설명합니다.",
  current: "projects",
  body: `
${pageHead("제조사 사용 가이드", "가입부터 첫 바이어 문의까지, 실제 화면으로 따라 합니다.", "무역해봄 · 사용자 가이드")}
${tradeNav("/guide/")}

<section class="section first">
  <div class="wrap g-top">
    <ol class="g-toc reveal">
      ${GUIDE.map((s, i) => `<li><a href="#${s.id}"><span>${String(i + 1).padStart(2, "0")}</span>${s.t}</a></li>`).join("\n      ")}
    </ol>
    <div class="g-side reveal">
      <p>무역해봄은 ${INFO.name}이 만들고 운영합니다. 화면 예시의 회사와 상품 정보(예시정밀)는 설명을 위한 가상의 값입니다.</p>
      <div class="acts"><a class="btn black sm" href="${PDF_GUIDE}" download>제조사용 가이드 PDF</a><a class="btn sm" href="/en/guide/">바이어용 가이드 (14개 언어)</a><a class="btn sm" href="${APP}" target="_blank" rel="noopener">서비스 바로 가기</a></div>
    </div>
  </div>
</section>

${GUIDE.map((s, i) => `
<section class="section g-step" id="${s.id}">
  <div class="wrap">
    <div class="g-copy reveal">
      <p class="tag"><i></i>Step ${String(i + 1).padStart(2, "0")}</p>
      <h2>${s.t}</h2>
      <p class="g-lead">${s.lead}</p>
      <ul>${s.list.map((l) => `<li>${l}</li>`).join("")}</ul>
    </div>
    ${s.shot ? `<figure class="g-fig reveal">${gShot(s.shot, s.alt)}<figcaption>${s.live ? "실제 화면 · app.leessilab.com" : "화면 예시 · 회사와 상품 정보는 예시"}</figcaption></figure>` : ""}
    ${(s.more || []).map(([n, a]) => `<figure class="g-fig reveal">${gShot(n, a)}<figcaption>${a}</figcaption></figure>`).join("")}
  </div>
</section>`).join("")}

<section class="section">
  <div class="wrap">
    ${secHead("Help", "막히는 곳이 있으면", "대표번호나 메일로 연락 주세요. 화면을 같이 보면서 안내해 드립니다.")}
    ${lineCols([["대표번호", INFO.tel], ["메일", INFO.email], ["등록 도움", "쓰다가 막히는 단계가 있으면 연락 주세요. 화면을 같이 보며 도와 드립니다."]])}
  </div>
</section>

${tradeCta}`,
});

// 나라별 바이어 제안서 PDF (tools/buyer-proposal) — 한국어·번역본 자료 페이지에 같은 목록
const BP_ED = [["US", ["en"]], ["IN", ["en"]], ["VN", ["en", "vi"]], ["SA", ["en", "ar"]], ["MX", ["en", "es"]], ["HU", ["en", "hu"]], ["PL", ["en", "pl"]], ["SK", ["en", "sk"]], ["ID", ["en", "id"]], ["AE", ["en", "ar"]], ["SG", ["en"]]];
const BP_STR = (l) => { const f = join(dirname(fileURLToPath(import.meta.url)), "buyer-proposal", `strings.${l}.json`); const en = JSON.parse(readFileSync(f.replace(`.${l}.json`, ".en.json"), "utf8")); return existsSync(f) ? { ...en, ...JSON.parse(readFileSync(f, "utf8")) } : en; };
const bpChips = (pageLang) => { const dn = new Intl.DisplayNames([pageLang], { type: "region" }), ln = (l) => new Intl.DisplayNames([pageLang === "ko" ? "ko" : l], { type: "language" }).of(l);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  return BP_ED.flatMap(([cc, ls]) => [...ls].sort((a, b) => (a === pageLang ? -1 : b === pageLang ? 1 : 0)).map((l) => `<a class="btn sm" href="/assets/docs/leessilab-buyer-proposal-${cc.toLowerCase()}${l === "en" ? "" : "-" + l}.pdf" download>${dn.of(cc)} · ${cap(ln(l))}</a>`)).join(""); };
const bpCard = (title, desc, tag, pageLang) => `<div class="c-card wide bp reveal"><p class="tag"><i></i>${tag}</p><span class="c-big">${title}</span><p>${desc}</p><p class="bp-list">${bpChips(pageLang)}</p></div>`;

pages["/about/"] = layout({
  path: "/about/",
  title: "소개서 · 가이드",
  description: "이씨연구실 회사 소개서, 무역해봄 소개서, 제조사 입점 제안서, 사용자 가이드(제조사용 · 바이어용 영문) PDF 받기.",
  current: "about",
  body: `
${pageHead("소개서 · 가이드", "회사 소개서, 무역 웹앱 소개서, 제조사 입점 제안서, 나라별 바이어 제안서, 사용자 가이드(제조사용 · 바이어용)를 받을 수 있습니다.", "Downloads")}
<section class="section first">
  <div class="wrap">
    <div class="c-cards docs4">
      <a class="c-card black reveal" href="${PDF_PROFILE}" download><p class="tag"><i></i>PDF · A4 가로 · 11쪽</p><span class="c-big">회사 소개서</span><p>이씨연구실 소개와 프로젝트 요약. 협업 · 제휴 · 투자 상대에게 보내는 자료입니다.</p></a>
      <a class="c-card reveal" href="${PDF_TRADE}" download><p class="tag"><i></i>PDF · A4 가로 · 18쪽</p><span class="c-big">무역 웹앱 소개서</span><p>작동 방식, 기능별 실제 화면, 신뢰 · 보안, 데이터 출처, 다른 플랫폼과 비교, 요금, 시작하는 방법.</p></a>
      <a class="c-card reveal" href="${PDF_GUIDE}" download><p class="tag"><i></i>PDF · A4 세로 · 한국어</p><span class="c-big">사용자 가이드 · 제조사용</span><p>가입부터 상품 등록, 바이어 문의, 수수료까지 실제 화면으로 따라 합니다.</p></a>
      <a class="c-card reveal" href="${PDF_BUYER}" download><p class="tag"><i></i>PDF · A4 세로 · 14개 언어</p><span class="c-big">사용자 가이드 · 바이어용</span><p>해외 바이어용 가이드. 가입, 부품 검색, 도착 원가, 견적 요청, 주문 진행. 여기서는 영어판, 다른 13개 언어(독일어 · 일본어 · 중국어 포함)는 각 언어 홈페이지의 자료 메뉴에서 받습니다.</p></a>
      <a class="c-card wide reveal" href="${PDF_PROPOSAL}" download><p class="tag"><i></i>PDF · A4 세로 · 40쪽 · 한국어</p><span class="c-big">입점 제안서 · 제조사용</span><p>33개 분야마다 한 장씩, 지난 12개월 한국 수출액(관세청)과 많이 사 간 나라, 바이어가 보는 나라별 도착 가격. 앞쪽에는 바이어를 설득하는 방법, 대신 해 드리는 일, 수수료, 등록 방법.</p></a>
      ${bpCard("바이어 제안서 · 나라별", "해외 바이어에게 보내는 5쪽 제안서. 그 나라가 한국에서 이미 많이 사 가는 품목(관세청 최근 12개월), 그 나라 관세·운임을 넣은 도착 가격 예시, LEESSI LAB을 쓰는 이유와 시작 방법. 9개 나라, 영어판과 현지어판.", "PDF · A4 세로 · 5쪽 · 9개 나라", "ko")}
    </div>
    <p class="acts" style="margin-top:28px"><a class="h-link" href="/guide/">제조사용 가이드 웹으로 보기</a><a class="h-link" href="${APP}" target="_blank" rel="noopener">무역 서비스 바로 가기</a></p>
  </div>
</section>
`,
});

// ---- 번역본 하위 페이지: 연구실 소개 /{code}/lab/ · 소개서·자료 /{code}/about/ (2026-12-07, 문구는 tools/i18n-home-pages.mjs)
for (const code of BUYER_ORDER) {
  const L = BUYER[code], H = HOME[code], X = HPAGES[code];
  const koTag = code === "ko" ? "" : ` · ${X.ko}`;
  pages[`/${code}/lab/`] = layout({
    path: `/${code}/lab/`, title: `${H.nav[0]} · ${INFO.en}`, description: X.labSub, current: "", L, code,
    body: `
${pageHead(H.aboutH, X.labSub, LABELS[code].about)}
<section class="section">
  <div class="wrap">
    <p class="tag reveal"><i></i>${X.whoK}</p>
    <p class="statement reveal">${X.who}</p>
    <div class="lab-cols reveal"><p>${X.p1}</p><p>${X.p2}</p></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${secHead("Principles", X.prH)}
    ${featureGrid(X.pr)}
    <p class="acts" style="margin-top:28px"><a class="h-link" href="/${code}/about/">${X.linkDocs}</a><a class="h-link" href="/${code}/#contact">${H.contactBtn}</a></p>
  </div>
</section>`,
  });
  pages[`/${code}/about/`] = layout({
    path: `/${code}/about/`, title: `${X.docsT} · ${INFO.en}`, description: X.docsSub, current: "", L, code,
    body: `
${pageHead(X.docsT, X.docsSub, "Downloads")}
<section class="section first">
  <div class="wrap">
    <div class="c-cards docs4">
      <a class="c-card black reveal" href="${PDF_PROFILE_EN}" download><p class="tag"><i></i>PDF · 11 ${X.pages} · ${BUYER.en.name}</p><span class="c-big">${X.profile}</span><p>${X.profileD}</p></a>
      <a class="c-card reveal" href="${pdfBuyer(code)}" download><p class="tag"><i></i>PDF · ${L.name}</p><span class="c-big">${X.guide}</span><p>${X.guideD}</p></a>
      <a class="c-card wide reveal" href="${PDF_TRADE}" download><p class="tag"><i></i>PDF · 18 ${X.pages}${koTag}</p><span class="c-big">${X.brochure}</span><p>${X.brochureD}</p></a>
      ${bpCard(BP_STR(code).cardT, BP_STR(code).cardD, `PDF · 5 ${X.pages}`, code)}
    </div>
    <p class="acts" style="margin-top:28px"><a class="h-link" href="/${code}/lab/">${X.linkLab}</a><a class="h-link" href="${APP}" target="_blank" rel="noopener">${X.openApp}</a></p>
  </div>
</section>`,
  });
}

// ---- 번역본 무역 서비스 페이지 (2026-12-07): 서비스 소개 /{code}/projects/trade/ · 바이어 가이드 /{code}/guide/ · 만든 계기 /{code}/story/
// 문구는 tools/i18n-src/trade.<code>.json (바이어가 읽는 글이라 바이어 쪽 설명이 앞). 가이드 본문은 바이어 가이드 PDF와 같은 문구(i18n-guide · base.<code>.json)와 같은 화면 그림
const GUIDE_LBL = JSON.parse(readFileSync(join(ROOT, "tools", "guide-labels.json"), "utf8"));
const GUIDE_SHOTS = [["g01-start"], ["g02-country"], ["g03-signup", 1], ["g05-search"], ["g06-bulk"], ["g07-product", 0, ["g07b-product-more"]], ["g08-landed"], ["g09-quote"], ["g11-deals"], ["g12-order"], ["g13-report", 0, ["g14-market"]]];
for (const code of BUYER_ORDER) {
  const L = BUYER[code], H = HOME[code], T0 = PROJECTS[0], base = `/${code}`;
  // 금액 · 비율은 그 나라 표기대로 (예: 독일어 20 $ · 0,5 %, 터키어 %0,5)
  const nloc = L.locale.replace("_", "-") + (code === "ar" ? "-u-nu-latn" : "");
  const usd = (n) => new Intl.NumberFormat(nloc, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n).replace(/ /g, " ");
  const pct = new Intl.NumberFormat(nloc, { style: "percent", maximumFractionDigits: 1 }).format(0.005).replace(/ /g, " ");
  const pctNew = new Intl.NumberFormat(nloc, { style: "percent", maximumFractionDigits: 1 }).format(0.01);
  const ccy = FX_CCY[code], fxr = ccy && FX[ccy];
  const local = (n) => new Intl.NumberFormat(nloc, { style: "currency", currency: ccy, currencyDisplay: ccy === "MXN" || ccy === "TWD" ? "code" : "symbol", maximumFractionDigits: 0 }).format(Math.round(Number((n * fxr.v).toPrecision(3)))).replace(/ /g, " ");
  const both = (n) => fxr ? `${usd(n)} (≈ <span class="fx" data-usd="${n}" data-ccy="${ccy}" data-loc="${nloc}">${local(n)}</span>)` : usd(n);
  const fxSrc = fxr ? ` <span class="fx-src" data-ccy="${ccy}" data-loc="${nloc}">1 USD = ${new Intl.NumberFormat(nloc, { maximumSignificantDigits: 5 }).format(fxr.v)} ${ccy} · ${fxr.src} ${fxr.date}</span>` : "";
  const vals = { countries: SVC.countries, langs: SVC.langs, free: SVC.freeDeals, rate: pct, rateNew: pctNew, min: both(20), max: both(2000), cap: both(3000),
    email: `<a class="u" href="mailto:${INFO.email}">${INFO.email}</a>`, bizNo: INFO.bizNo, tradeNo: INFO.tradeNo,
    terms: `<a class="u" href="/trade/${code}/terms/">${L.terms}</a>`, privacy: `<a class="u" href="/trade/${code}/privacy/">${L.privacy}</a>` };
  const fillT = (v) => typeof v === "string" ? v.replace(/\{(\w+)\}/g, (m, k) => (vals[k] != null ? vals[k] : m)) : Array.isArray(v) ? v.map(fillT) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillT(x)]));
  const t = fillT(TR[code]), plain = (x) => x.replace(/<[^>]+>/g, "");
  const stage = `<span class="stage" aria-label="${H.stageLabel}: ${H.stages[T0.stage - 1]}">${H.stages.map((_, i) => `<i class="${i < T0.stage ? "on" : ""}"></i>`).join("")}<b>${H.stages[T0.stage - 1]}</b></span>`;
  const tNav = (cur) => `
<nav class="subnav" aria-label="${H.trade.name}"><div class="wrap">${[["projects/trade/", t.nav[0]], ["guide/", t.nav[1]], ["story/", t.nav[2]]].map(([h, x]) => `<a href="${base}/${h}"${cur === h ? ' aria-current="page"' : ""}>${x}</a>`).join("")}<a href="${pdfBuyer(code)}" download>${t.nav[3]}</a></div></nav>`;
  const cta = `
<section class="section tight">
  <div class="wrap">
    <a class="cbox black reveal" href="${APP}" target="_blank" rel="noopener">
      <div><p class="tag"><i></i>Get started</p><h2>${t.ctaH}</h2><p>${t.ctaP}</p></div>
      <span class="btn white">app.leessilab.com ${btnArrow}</span>
    </a>
  </div>
</section>`;
  const shot = (src, alt, w, h, lazy = true) => `<span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">app.leessilab.com</span></span><img src="${src}" alt="${alt}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ""} decoding="async"></span>`;
  const who = (w) => `<article class="who-card reveal">
    <p class="tag"><i></i>${w.tag}</p>
    <h3>${w.h}</h3>
    <p class="who-lead">${w.lead}</p>
    <ul>${w.list.map((l) => `<li>${l}</li>`).join("")}</ul>
    <p class="who-note">${w.note}</p>
  </article>`;

  pages[`${base}/projects/trade/`] = layout({
    path: `${base}/projects/trade/`, title: `${H.trade.name} · ${INFO.en}`, description: t.desc, current: "", L, code,
    body: `
<section class="dark app-hero">
  <div class="wrap">
    <nav class="crumb" aria-label="${INFO.en}"><a href="${base}/">${INFO.en}</a><span>/</span><a href="${base}/#now">${t.crumb}</a><span>/</span><b>Project 01</b></nav>
    <div class="copy">
      <div>
        <p class="eyebrow"><i></i>LEESSI LAB Project 01 · ${H.trade.kind}</p>
        <h1>${H.trade.name}</h1>
        <p class="sub">${H.trade.tagline}</p>
      </div>
      <div>
        <p class="intro">${t.intro}</p>
        ${stage}
        <div class="acts">${startBtn(t.open, "btn white")}<a class="h-link" href="${pdfBuyer(code)}" download>${t.nav[3]}</a></div>
      </div>
    </div>
    <div class="visual">${shot(`/assets/trade/app-${code}.jpg`, t.altBuyer, 1920, 1200, false)}</div>
  </div>
</section>
${tNav("projects/trade/")}

<section class="section first">
  <div class="wrap">${statsRow(t.stats)}</div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Who it's for", t.whoH)}
    <div class="who">${who(t.buyers)}${who(t.makers)}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Screens", t.screensH, t.screensSub)}
    <div class="shot-pair reveal">
      <figure>${shot(`/assets/trade/app-${code}.jpg`, t.altBuyer, 1920, 1200)}<figcaption>${t.capBuyer}</figcaption></figure>
      <figure>${shot("/assets/trade/app-ko.png", t.altKo, 2880, 1800)}<figcaption>${t.capKo}</figcaption></figure>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Features", t.featH)}
    ${featureGrid(t.features)}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("How it works", t.stepsH)}
    <div class="reveal">${lineCols(t.steps)}</div>
    <p class="acts reveal" style="margin-top:28px"><a class="h-link" href="${base}/guide/">${t.nav[1]}</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("Focus", t.focusH, t.focusSub)}
    <ul class="item-chips reveal">
      ${t.groups.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("\n      ")}
    </ul>
    <p class="fine reveal">${t.focusNote} <a class="u" href="${APP}${code === "en" ? "" : "/" + ({ "zh-cn": "zh-CN", "zh-tw": "zh-TW" }[code] || code)}/suppliers/" target="_blank" rel="noopener">${t.focusLink}</a></p>
  </div>
</section>

<section class="section" id="pricing">
  <div class="wrap">
    ${secHead("Pricing", t.priceH)}
    <ul class="price-cards reveal">
      ${t.price.map(([k, v, d], i) => `<li${i === 3 ? ' class="hi"' : ""}><p class="k">${k}</p><p class="v">${v}</p><p>${d}</p></li>`).join("\n      ")}
    </ul>
    <p class="fine reveal">${t.priceNote}${fxSrc}</p>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Why</p><h2>${t.whyH}</h2></div>
    <div class="prose reveal"><p>${t.why}</p><p class="acts"><a class="h-link" href="${base}/story/">${t.nav[2]}</a></p></div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>FAQ</p><h2>${t.faqH}</h2></div>
    <div class="faq reveal">
      ${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n      ")}
      <p class="fine">${t.faqFine}</p>
    </div>
  </div>
</section>

${cta}`,
  });

  // 바이어 가이드 (웹): PDF와 같은 문구 · 같은 화면
  const G = BG[code], lab = { ...GUIDE_LBL.en, ...Object.fromEntries(Object.entries(GUIDE_LBL[code] || {}).filter(([, v]) => v)) };
  const gf = (x) => x.replace(/\{(\w+)\}/g, (m, k) => (k === "countries" ? SVC.countries : k === "op" ? INFO.en : lab[k] != null ? lab[k] : m));
  const gdir = code === "en" ? "" : code + "/";
  const gfig = (name, cap) => `<figure class="g-fig reveal">${shot(`/assets/guide-buyer/${gdir}${name}.jpg`, plain(cap), 1600, 1000)}<figcaption>${cap}</figcaption></figure>`;
  pages[`${base}/guide/`] = layout({
    path: `${base}/guide/`, title: `${t.guide.title} · ${H.trade.name}`, description: t.guide.desc, current: "", L, code,
    body: `
${pageHead(t.guide.title, t.guide.sub, t.guide.kicker)}
${tNav("guide/")}

<section class="section first">
  <div class="wrap g-top">
    <ol class="g-toc reveal">
      ${G.steps.map((st, i) => `<li><a href="#s${i + 1}"><span>${String(i + 1).padStart(2, "0")}</span>${plain(st[0])}</a></li>`).join("\n      ")}
    </ol>
    <div class="g-side reveal">
      <p>${G.cover.sub.replace(/<br>/g, " ")}</p>
      <div class="acts"><a class="btn black sm" href="${pdfBuyer(code)}" download>${t.guide.pdf}</a><a class="btn sm" href="${APP}" target="_blank" rel="noopener">${t.open}</a></div>
    </div>
  </div>
</section>

${G.steps.map(([st, lead, list], i) => { const [s0, live, more = []] = GUIDE_SHOTS[i]; return `
<section class="section g-step" id="s${i + 1}">
  <div class="wrap">
    <div class="g-copy reveal">
      <p class="tag"><i></i>${t.guide.stepWord} ${String(i + 1).padStart(2, "0")}</p>
      <h2>${st}</h2>
      <p class="g-lead">${gf(lead)}</p>
      <ul>${list.map((l) => `<li>${gf(l)}</li>`).join("")}</ul>
    </div>
    ${gfig(s0, live ? G.live : G.demo)}
    ${more.map((m) => gfig(m, G.demo)).join("")}
  </div>
</section>`; }).join("")}

<section class="section">
  <div class="wrap">
    ${secHead("Help", G.end.h.replace(/<br>/g, " "), G.end.p)}
    ${lineCols([[G.end.rows[0], `<a class="u" href="mailto:${INFO.email}">${INFO.email}</a>`], [G.end.rows[2], G.end.fees], [G.end.rows[3], G.end.pay]])}
  </div>
</section>

${cta}`,
  });

  const S = t.story;
  pages[`${base}/story/`] = layout({
    path: `${base}/story/`, title: `${S.title} · ${H.trade.name}`, description: S.desc, current: "", L, code,
    body: `
${pageHead(S.h1, S.sub, S.kicker)}
${tNav("story/")}

<section class="section first">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>From the founder</p><h2>${S.labelH}</h2><p>${S.labelP}</p><img class="sig" src="/assets/sign-ceo.svg" alt="${S.sigAlt}" width="210" height="195"></div>
    <article class="prose letter reveal">
      ${S.paras.map((p) => `<p>${p}</p>`).join("\n      ")}
    </article>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${secHead("What we built", S.fixH, S.fixSub)}
    ${lineCols(S.fix)}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><p class="tag"><i></i>Promise</p><h2>${S.endH}</h2></div>
    <article class="prose letter reveal">
      ${S.end.map((p) => `<p>${p}</p>`).join("\n      ")}
      <p class="sign">${S.sign}</p>
    </article>
  </div>
</section>

${cta}`,
  });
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

// ---------------------------------------------------------------- 인쇄용 문서 (회사 소개서 · 사용 가이드)
// _print/*.html 로 쓰고, tools/pdf.mjs 가 Edge로 인쇄해 assets/docs/*.pdf 를 만듭니다.
// 순서: node tools/build.mjs → node tools/pdf.mjs
const PRINT_CSS = `
@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css");
*{box-sizing:border-box}
html,body{margin:0;font-family:"Pretendard Variable",Pretendard,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all;letter-spacing:-.01em}
.pg{position:relative;overflow:hidden;page-break-after:always;break-after:page;padding:var(--pad)}
.pg:last-child{page-break-after:auto;break-after:auto}
.dk{background:#0b0a09;color:#f2ede6}
.tag{display:flex;align-items:center;gap:8px;margin:0;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#6b7280}
.tag i{width:6px;height:6px;border-radius:50%;background:#1450ff}
.dk .tag{color:#9aa4b8}
h1,h2,h3{margin:0;letter-spacing:-.03em}
.lock{display:flex;align-items:center;gap:10px}
.lock svg{width:44px;color:currentColor}
.lock b{font-size:17px}.lock em{font-style:normal;font-size:11px;letter-spacing:.16em;color:#8b8b8b}
.ft{position:absolute;left:var(--pad);right:var(--pad);bottom:calc(var(--pad) * .55);display:flex;justify-content:space-between;font-size:9.5px;color:#9ca3af}
.dk .ft{color:#6b6660}
.browser{display:block;border-radius:10px;overflow:hidden;border:1px solid #e5e7eb;background:#fff;box-shadow:0 20px 40px -24px rgba(17,24,39,.35)}
.browser .bar{display:flex;align-items:center;gap:5px;height:22px;padding:0 10px;background:#f6f7f9;border-bottom:1px solid #e5e7eb}
.browser .bar i{width:7px;height:7px;border-radius:50%;background:#d1d5db}
.browser .bar span{margin-left:10px;font-size:9px;color:#6b7280}
.browser img{display:block;width:100%;height:auto}
.cap{margin:8px 0 0;font-size:10px;color:#6b7280}
`;
const printDoc = (title, size, pad, pages) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${title}</title>
<style>@page{size:${size};margin:0}:root{--pad:${pad}}${PRINT_CSS}</style></head><body>${pages}</body></html>`;
const pShot = (src, alt) => `<span class="browser"><span class="bar"><i></i><i></i><i></i><span>app.leessilab.com</span></span><img src="${src}" alt="${alt}"></span>`;
const lock = `<span class="lock">${logo()}<span><b>${INFO.name}</b><br><em>${INFO.en}</em></span></span>`;
const yymm = "2026년 12월";

// ---- 회사 소개서 (A4 가로)
{
  const W = "297mm", H = "210mm";
  const pg = (n, body, dark = false, lab = `${INFO.name} ${INFO.en} · 회사 소개서`) => `<section class="pg${dark ? " dk" : ""}" style="width:${W};height:${H}">${body}<div class="ft"><span>${lab}</span><span>${String(n).padStart(2, "0")}</span></div></section>`;
  const head = (kicker, h, sub = "") => `<p class="tag"><i></i>${kicker}</p><h2 style="margin-top:14px;font-size:30px;line-height:1.3">${h}</h2>${sub ? `<p style="margin:12px 0 0;font-size:14px;color:#4b5563;line-height:1.75;max-width:620px">${sub}</p>` : ""}`;
  const css = `
.cv{display:flex;flex-direction:column;justify-content:space-between;height:100%}
.cv h1{font-size:46px;line-height:1.22;font-weight:700}.cv h1 em{font-style:normal;color:#c9b79c}
.grid{display:grid;gap:14px}
.card{padding:20px 20px 18px;border-radius:14px;background:#f6f7f9}
.card .n{display:block;font-size:11px;font-weight:600;color:#1450ff;letter-spacing:.06em;margin-bottom:22px}
.card h3{font-size:15.5px;margin-bottom:7px}.card p{margin:0;font-size:11.5px;color:#4b5563;line-height:1.7}
.line{border-top:1.5px solid #111;padding-top:14px}
.line b{display:block;font-size:24px;letter-spacing:-.03em}.line span{display:block;margin-top:6px;font-size:11.5px;color:#4b5563}
.dl{margin:0;display:grid;grid-template-columns:120px 1fr;row-gap:0}
.dl dt,.dl dd{margin:0;padding:11px 0;border-top:1px solid #e5e7eb;font-size:12.5px}
.dl dt{color:#6b7280}.dk .dl dt,.dk .dl dd{border-color:#2a2622}.dk .dl dt{color:#8b847b}
.price .hi{background:#111;color:#fff}.price .hi p{color:#c7cad1}
.big{font-size:26px;font-weight:700;letter-spacing:-.03em;margin:0 0 6px}
`;
  const steps7 = [
    ["회사 정보 · 사업자등록증", "영문 주소와 회사 소개를 적고 사업자등록증을 올립니다."],
    ["사업자 확인", "국세청 기록으로 사업자 상태를 확인합니다."],
    ["판매 기획", "사업 형태, 주력 분야, 생산 능력을 적습니다."],
    ["서류 · 인증 (선택)", "공장등록증명서 등을 올리면 확인 배지가 붙습니다."],
    ["상품 등록", "규격, HS 코드, 원산지, 전략물자, 거래 조건, 사진."],
    ["운영자 검토", "HS 코드, 전략물자, 서류를 확인합니다. 보통 1영업일."],
    ["공개 · 바이어 문의", "견적 요청이 메시지와 이메일로 옵니다."],
  ];
  // 2026-12-05 개편: 연구실 중심 (Project 01 무역 서비스 + Project 02 기획) · 무역 서비스 비교표 · 핵심 기능 9개
  const stageMini = (n, dark = false) => `<div style="display:flex;gap:6px;margin-top:14px">${STAGES.map((s, i) => `<span style="flex:1;padding-top:7px;border-top:2px solid ${i < n ? "#1450ff" : dark ? "#3a332c" : "#e5e7eb"};font-size:10px;color:${i === n - 1 ? (dark ? "#fff" : "#111") : "#9ca3af"};font-weight:${i === n - 1 ? 700 : 400}">${s}</span>`).join("")}</div>`;
  const FEAT9 = [
    ["사업자 확인을 거친 공급사", "국세청 사업자 상태를 자동으로 확인하고, 서류와 상품을 운영자가 검토한 뒤 공개합니다."],
    ["도착 원가", `${SVC.countries}개국 관세, 부가세, 운임, 환율을 공식 출처에서 받아 바이어 나라 도착 가격으로 보여 줍니다. 세율이 바뀌면 알려 줍니다.`],
    ["AI 상품 등록 · 구매 요청", "사진이나 설명을 넣으면 AI가 등록 칸을 채우고, 바이어가 올린 구매 요청에는 공급사가 값과 납기를 제안합니다. 입점 전 제조사 명부에서도 견적을 요청할 수 있습니다."],
    [`${SVC.langs}개 언어`, "제조사 화면은 한국어, 바이어 화면은 브라우저 언어로 열립니다. 상품과 회사 소개도 번역해 보여 줍니다."],
    ["수출 서류 · 원산지", "한 번 입력한 정보로 상업송장과 포장명세서를 만들고, 올린 서류는 AI가 읽어 칸을 채웁니다. FTA 원산지 기준은 원재료 명세로 계산합니다."],
    ["운임 견적 · 작업 링크", "받은 포워더 견적을 같은 통화로 비교해 도착 원가에 반영하고, 포워더 · 관세사 · 포장 · 운송 업체는 작업 링크로 결과를 바로 적습니다."],
    ["운송 추적 · 통관 조회", "출항 뒤 해상 · 항공 화물 추적과 관세청 UNI-PASS 통관 진행을 확인합니다. 선사 직접 추적은 연동 예정입니다."],
    ["결재 보고서 · 시장 정보", "시장, 관세, 원가를 담은 수출 검토 보고서를 만들고, 관세청 월별 수출 통계와 해상 운임, 환율을 보여 줍니다."],
    ["입금 계좌 확인", "대금은 바이어가 공급사 계좌로 직접 보냅니다. 예금주가 회사 명의와 같은지 확인한 계좌만 견적서에 들어가고, 바뀌면 바이어에게 알립니다."],
  ];
  const CMP = [
    ["비용", "무료", "유료 회원 연회비", `가입 · 등록 무료, 처음 ${SVC.freeDeals}건 무료, 이곳에서 만난 바이어만 ${SVC.rateNew}(같은 바이어의 그 뒤 주문 ${SVC.rate})`],
    ["공급사 검증", "등록 상품 별도 검증 없음 (2018 국정감사)", "업체 인증은 유료 등급", "국세청 사업자 확인 + 서류 · 상품 운영자 검토 후 공개"],
    ["품목", "전 품목 종합", "전 세계 공급사가 같은 품목으로 경쟁", "한국 금형 · 정밀가공 · 공구 · 배관 부품 특화"],
    ["바이어가 보는 가격", "도착 원가 계산 확인 안 됨 (공개 안내 기준)", "출고가 · FOB 중심", `관세 · 부가세 · 운임 · 환율을 더한 ${SVC.countries}개국 도착 원가`],
    ["문의 응대", "KOTRA 담당자 매칭 (평일 근무시간)", "셀러가 직접 영어로 응대", "AI가 즉시 정리 · 매칭, 앱 메시지와 이메일 알림"],
    ["수출 서류 · 통관", "공개 안내에서 확인 안 됨", "셀러가 따로 준비", "상업송장 · 포장명세서 자동, 운송 추적, 통관 조회, 운임 견적 비교"],
    ["성과 확인", "방문자 · 등록 수 집계 (2020 국정감사)", "노출 · 문의 통계", "문의 → 견적 → 거래 → 대금, 실제 성사율과 금액"],
    ["제조사 준비", "등록 후 회사가 직접 운영", "교육 수강 · 연회비 · 전담 인력", "한국어 화면, 수출 담당자 없이 시작. 등록은 직접 도와 드림"],
  ];
  // P2 는 맨 위 공통 데이터
  // 2026-12-05 무역 서비스 상세판: 작동 방식 → 기능별 실제 화면 6쪽 → 신뢰 · 보안 → 데이터 출처 → 비교 → 요금 → 시작하기
  const fx = (src) => (src.includes("/") ? `../assets/${src}.jpg` : `../assets/features/${src}.jpg`);
  const DEMO = "화면 예시 · 시연 데이터 (회사와 상품 이름은 예시)";
  const featPage = (kicker, h, sub, pts, main, second) => P(`<div style="display:grid;grid-template-columns:92mm 1fr;gap:11mm;height:100%;padding-bottom:8mm">
      <div><p class="tag"><i></i>${kicker}</p><h2 style="margin-top:12px;font-size:25px;line-height:1.32">${h}</h2><p style="margin:10px 0 0;font-size:12.5px;color:#4b5563;line-height:1.7">${sub}</p>
        <ul class="pts">${pts.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ul></div>
      <div class="shots">${pShot(fx(main[0]), main[1])}${second ? `<div class="s2">${pShot(fx(second[0]), second[1])}</div>` : ""}<p class="cap shots-cap">${DEMO}</p></div>
    </div>`);
  const css2 = `
.pts{list-style:none;margin:16px 0 0;padding:0}
.pts li{padding:8px 0 9px;border-top:1px solid #e5e7eb}
.pts b{display:block;font-size:12.5px;letter-spacing:-.02em}
.pts span{display:block;margin-top:3px;font-size:10.6px;color:#4b5563;line-height:1.62}
.shots{position:relative;padding-top:2mm}
.shots .s2{position:absolute;right:-3mm;top:66mm;width:60%}
.shots .s2 .browser{box-shadow:0 26px 54px -18px rgba(17,24,39,.5)}
.shots-cap{position:absolute;left:0;bottom:0}
.role h3{font-size:18px;margin:12px 0 4px}.role .who{font-size:11px;color:#6b7280;margin:0 0 12px}
.role ul{margin:0;padding:0;list-style:none}.role li{font-size:11.2px;line-height:1.55;padding:6px 0;border-top:1px solid #e5e7eb;color:#374151}
.dk2 li{border-color:#2f2f2f;color:#d1d5db}
.flow{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:16px}
.flow div{position:relative;padding:10px 10px 11px;border-radius:10px;background:#f3f6ff;font-size:10.5px;line-height:1.45}
.flow div b{display:block;font-size:9.5px;color:#1450ff;letter-spacing:.06em;margin-bottom:4px}
.tb{width:100%;border-collapse:collapse;font-size:11.6px;line-height:1.55}
.tb th{text-align:left;padding:7px 10px;border-bottom:1.5px solid #111;font-size:10.8px}
.tb td{padding:11px 12px;border-bottom:1px solid #e5e7eb;vertical-align:top;color:#374151}
.tb td:first-child{font-weight:600;color:#111;width:130px}.tb td:last-child{width:250px}
.chk{list-style:none;margin:12px 0 0;padding:0}.chk li{position:relative;padding:8px 0 8px 18px;border-top:1px solid #e5e7eb;font-size:11.2px;line-height:1.6;color:#374151}
.chk li:before{content:"";position:absolute;left:2px;top:14px;width:7px;height:7px;border-radius:50%;background:#1450ff}
.chk li b{color:#111}
`;

  const P = (body, dark = false) => ({ body, dark });
  const all = [
    P(`<div class="cv">${lock}<div><p class="tag"><i></i>Company profile · ${yymm}</p><h1 style="margin-top:22px">쓰고 싶은 것을<br><em>직접 만듭니다.</em></h1><p style="margin:20px 0 0;font-size:14px;color:#b8b0a5;line-height:1.8;max-width:540px">이씨연구실은 앱과 웹 서비스를 직접 기획하고 만드는 작은 스튜디오입니다. 첫 프로젝트로 한국 제조사와 해외 바이어를 잇는 무역 서비스를 만들었고, 다음 프로젝트를 준비하고 있습니다.</p></div><p style="margin:0;font-size:11px;color:#8b847b">www.leessilab.com · ${INFO.tel} · ${INFO.email}</p></div>`, true),
    P(`${head("About", "앱과 웹 서비스를 직접 기획하고 만드는 작은 스튜디오입니다.")}
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:48px;margin-top:40px">
        <div style="font-size:13.5px;line-height:1.9;color:#374151"><p style="margin:0">아이디어가 생기면 먼저 써 볼 수 있는 버전을 만들고, 실제 사용자 반응을 보고 계속할지 정합니다. 기획, 개발, 운영, 고객 응대까지 이씨연구실이 직접 맡습니다.</p><p style="margin:14px 0 0">우리가 만드는 서비스에는 공통된 질문이 있습니다. 사람과 시간이 부족한 작은 회사도 큰 회사처럼 일할 수 있게 하려면 무엇을 대신해 줘야 할까.</p>
          <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:28px">${[["빨리 만든다", "써 볼 수 있는 버전을 먼저 내놓습니다."], ["진행을 공개한다", "프로젝트 단계를 사이트에 그대로 적습니다."], ["숫자로 판단한다", "사용자 반응과 수치로 다음 단계를 정합니다."]].map(([t, d]) => `<div class="line"><b style="font-size:14px">${t}</b><span>${d}</span></div>`).join("")}</div></div>
        <dl class="dl"><dt>상호</dt><dd>${INFO.name} (${INFO.en})</dd><dt>대표</dt><dd>${INFO.ceo}</dd><dt>사업자등록번호</dt><dd>${INFO.bizNo}</dd><dt>무역업고유번호</dt><dd>${INFO.tradeNo}</dd><dt>통신판매업신고</dt><dd>${INFO.mailOrderNo}</dd><dt>주소</dt><dd>${INFO.address}</dd><dt>대표번호</dt><dd>${INFO.tel}</dd><dt>메일</dt><dd>${INFO.email}</dd><dt>홈페이지</dt><dd>www.leessilab.com</dd><dt>프로젝트</dt><dd>01 무역해봄 (${STAGES[T.stage - 1]})<br>02 ${P2.name} (기획 중)</dd></dl>
      </div>`),
    P(`${head("Projects", "이씨연구실이 만드는 것", "두 프로젝트 모두 담당자가 따로 없는 작은 제조사가 혼자서도 할 수 있게 만드는 것이 목표입니다.")}
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:20px;margin-top:34px">
        <div class="card" style="padding:30px;background:#111;color:#fff"><p class="tag" style="color:#9aa4b8"><i></i>Project 01 · 테스트 마무리 단계</p><h3 style="font-size:24px;margin:18px 0 10px;color:#fff">무역해봄</h3><p style="color:#c7cad1;font-size:13px">${T.tagline}</p>${stageMini(T.stage, true)}<p style="margin-top:18px;font-size:11.5px;color:#9aa4b8">app.leessilab.com</p></div>
        <div class="card" style="padding:30px"><p class="tag"><i></i>${P2.tag}</p><h3 style="font-size:24px;margin:18px 0 10px">${P2.name}</h3><p style="font-size:13px">${P2.lead}</p>${stageMini(1)}<p style="margin-top:18px;font-size:11.5px;color:#6b7280">무역 서비스와 같은 고객, 같은 회사 정보로 이어집니다.</p></div>
      </div>`),
    P(`${head("Project 01 · Why", "무역 서비스를 만드는 이유")}
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:20px;margin-top:36px">
        <div class="card" style="padding:28px"><p class="tag"><i></i>한국 제조사</p><h3 style="font-size:20px;margin:16px 0 12px">해외 거래를 시작하기가 어렵습니다</h3><p style="font-size:13px">작은 제조사는 담당자 한두 명이 메일, 엑셀, 전화로 바이어와 관세사, 포워더 사이의 일을 처리합니다. 서류와 관세, 물류가 얽혀 있어 수출 담당자 없이 해외 거래를 시작하기가 어렵습니다.</p></div>
        <div class="card" style="padding:28px"><p class="tag"><i></i>해외 바이어</p><h3 style="font-size:20px;margin:16px 0 12px">믿을 수 있는지, 도착하면 얼마인지 모릅니다</h3><p style="font-size:13px">해외 바이어는 한국 공급사를 믿을 수 있는지, 자기 나라에 도착하면 관세와 운임을 더해 얼마가 되는지 알기 어렵습니다.</p></div>
      </div>
      <div style="margin:28px 0 0;padding:22px 0 0;border-top:1.5px solid #111;display:grid;grid-template-columns:180px 1fr;gap:28px"><p class="tag"><i></i>대표 ${INFO.ceo}</p><p style="margin:0;font-size:14px;line-height:1.85;color:#111">커피머신 제조 회사에서 일할 때, 회사 제품을 알리바바로 해외에 팔아 보려 했습니다. 직접 교육을 들으러 가고, 연회비를 이해하고, 회사를 설득하는 것부터가 일이었습니다. 규모가 작거나 맡을 사람이 없는 회사는 그 문턱을 넘기 어렵다는 걸 그때 알았습니다. 수출 담당자가 없는 회사도 해외에 팔 수 있게, 그 사이의 일을 서비스가 맡도록 만들었습니다.</p></div>`),
    P(`<div class="grid" style="grid-template-columns:.9fr 1.3fr;gap:40px;align-items:center;height:100%;padding-bottom:20px">
        <div>${head("Project 01", "무역해봄", T.tagline)}
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:22px 18px;margin-top:30px">${TRADE_STATS.map(([b, s]) => `<div class="line"><b>${b}</b><span>${s}</span></div>`).join("")}</div>
          <p style="margin:24px 0 0;font-size:11px;color:#6b7280">app.leessilab.com · 이씨연구실이 만들고 운영합니다</p></div>
        <div>${pShot("../assets/trade/app-ko.png", "무역 서비스 첫 화면")}<p class="cap">실제 화면 · 한국 제조사는 한국어로, 해외 바이어는 브라우저 언어로 같은 앱을 씁니다.</p></div>
      </div>`),
    P(`${head("Project 01 · How it works", "세 주체가 한 앱에서 한 거래를 봅니다", "한국 제조사, 해외 바이어, 운영자(이씨연구실)가 같은 거래를 각자의 화면과 언어로 봅니다. 메일, 엑셀, 메신저로 흩어지던 일이 한곳에 모입니다.")}
      <div class="grid" style="grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:22px">
        <div class="card role"><p class="tag"><i></i>Seller</p><h3>한국 제조사</h3><p class="who">한국어 화면</p><ul>${["사진 · 설명으로 상품 등록", "바이어 문의에 한국어로 답장 (자동 번역)", "견적서 작성 → 수출 건으로 이어 가기", "상업송장 · 포장명세서 자동 작성", "포워더 운임 견적 비교, 운송 추적 · 통관 조회", "작업 링크로 포워더 · 관세사와 협업", "AI 도우미, 시장 정보, 입금 계좌"].map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card role"><p class="tag"><i></i>Buyer</p><h3>해외 바이어</h3><p class="who">브라우저 언어로 열림 · ${SVC.langs}개 언어</p><ul>${["품목 이름이나 HS 코드로 검색, 최대 40줄 한 번에", "자기 나라 도착 원가 확인 (관세 · 운임 포함)", "공급사 확인 배지와 인증 확인", "수량과 조건을 적어 견적 요청", "제조사와 메시지 (자기 언어로 읽기)", "주문 진행과 운송 추적 확인"].map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card role" style="background:#111;color:#fff"><p class="tag" style="color:#9aa4b8"><i></i>Operator</p><h3 style="color:#fff">운영자 · 이씨연구실</h3><p class="who" style="color:#9aa4b8">관리자 화면</p><ul class="dk2">${["회사 확인과 사업자 서류 검토", "상품 검토 후 공개 (보통 1영업일)", "HS 코드 · 전략물자 확인", "성사된 거래와 수수료 정산", "등록이 어려운 제조사 직접 지원"].map((x) => `<li>${x}</li>`).join("")}</ul></div>
      </div>
      <p class="tag" style="margin-top:20px"><i></i>거래 한 건의 흐름</p>
      <div class="flow">${[["상품 등록", "한국어로 등록"], ["검토 · 공개", "운영자 확인 뒤"], ["검색 · 원가", "바이어 나라 기준"], ["견적 요청", "앱 알림 + 이메일"], ["메시지 · 견적서", "자동 번역"], ["수출 건", "7단계로 관리"], ["선적 · 추적", "해상 · 항공"], ["대금 완료", "성사 수수료 정산"]].map(([t, d], i) => `<div><b>${String(i + 1).padStart(2, "0")}</b>${t}<br><span style="color:#6b7280;font-size:9.5px">${d}</span></div>`).join("")}</div>`),
    P(`${head("Project 01 · Features", "핵심 기능", "견적 요청부터 서류, 운임, 통관, 대금까지 수출에 필요한 일을 한 화면에서 처리합니다.")}
      <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:12px;margin-top:26px">${FEAT9.map(([t, d], i) => `<div class="card" style="padding:16px 18px"><span class="n" style="margin-bottom:12px">${String(i + 1).padStart(2, "0")}</span><h3 style="font-size:14.5px">${t}</h3><p style="font-size:11px">${d}</p></div>`).join("")}</div>`),
    featPage("Feature 01 · 바이어 도착 원가", "바이어는 ‘도착하면 얼마’를 먼저 봅니다", "출고가만 보여 주면 바이어가 관세와 운임을 따로 알아봐야 합니다. LEESSI LAB은 바이어 나라에 도착하는 가격을 상품 화면에서 바로 보여 줍니다.", [
      ["무엇을 더하나", "물품 가격, 해상 · 항공 운임, 보험료, 수입 관세, 추가 관세(미국 232조 · 301조 등), 통관 수수료, 항만 · 내륙 배송비. 부가세는 따로 표시합니다."],
      [`${SVC.countries}개국`, "미국 · 캐나다 · 멕시코, EU 27개국, 영국, 튀르키예, 중국, 일본, 대만, 인도, 베트남, 태국, 인도네시아, 사우디아라비아, 아랍에미리트, 싱가포르."],
      ["FTA 협정세율", "한-미 FTA처럼 협정세율이 적용되면 일반 세율보다 얼마나 줄었는지 보여 줍니다."],
      ["출처와 기준일", "금액마다 어느 기관 자료인지와 기준일을 함께 적고, 추정한 값은 ‘추정’으로 표시합니다."],
      ["확정 운임 반영", "제조사가 받은 포워더 견적을 골라 적으면 추정 운임 대신 그 금액으로 바뀝니다."],
      ["세율 변경 알림", "관세율이 바뀌면 화면과 알림으로 알려 줍니다."],
    ], ["b-product", "바이어 상품 화면: 미국 도착 원가"], ["b-landed", "도착 원가 항목별 내역과 출처"]),
    featPage("Feature 02 · 견적 요청과 메시지", "영어 메일 없이 견적까지", "바이어의 견적 요청부터 제조사의 견적서까지 앱 안의 메시지에서 이어집니다. 제조사는 한국어로 읽고 한국어로 답합니다.", [
      ["견적 요청", "바이어가 수량과 조건을 적어 보내면 제조사에게 앱 알림과 이메일이 갑니다."],
      ["자동 번역", "메시지는 각자 자기 언어로 읽습니다. ‘원문 보기’로 언제든 원문을 확인할 수 있습니다."],
      ["견적서 작성", "금형비, 부품 단가, 샘플비, 인코텀즈, T1 · 양산 납기, 분할 결제 조건(예: 40/30/30), DFM 검토 여부를 칸에 채우면 견적서가 됩니다."],
      ["파일 첨부", "도면, 사양서, 사진을 메시지에 올려 주고받습니다."],
      ["연락처 보호", "앱 안에서는 서로의 전화번호와 메일이 보이지 않습니다. 거래가 앱 밖으로 새지 않게 합니다."],
      ["수출 건으로 연결", "합의한 견적은 그대로 수출 건이 되어 서류와 일정 관리로 넘어갑니다."],
    ], ["b-quote", "바이어 견적 요청 창"], ["guide/14-messages", "제조사 바이어 문의 화면"]),
    featPage("Feature 03 · 상품 등록과 검증", "등록은 한국어로, 공개는 확인을 거친 뒤에", "제조사는 한국어로 상품을 등록합니다. 운영자가 확인한 상품만 바이어에게 공개되고, 확인한 내용은 배지로 붙습니다.", [
      ["AI로 칸 채우기", "사진, 카탈로그 PDF, 설명을 넣으면 AI가 품명, 분류, HS 코드 후보, 재질, 사양, 영문 설명을 채웁니다. 추정한 값은 ‘AI 추정’으로 표시하고, 자료에 없는 값은 비워 둡니다."],
      ["사진 배경 정리", "상품 사진 배경을 브라우저 안에서 지웁니다. 사진을 다른 서버로 보내지 않습니다."],
      ["수출에 필요한 칸", "규격, HS 코드, 원산지, 전략물자 여부, 거래 조건을 한 번에 적습니다. 이 정보가 수출 서류에 그대로 들어갑니다."],
      ["회사 인증 먼저", "국세청 확인(계속사업자)과 사업자등록증 확인을 마쳐야 상품 등록이 열리고, 견적서는 입금 계좌 확인까지 끝나야 보낼 수 있습니다."],
      ["운영자 검토", "HS 코드, 전략물자, 서류를 확인한 뒤 공개합니다. 보통 1영업일이며, 제조사가 스스로 공개할 수는 없습니다."],
      ["확인 배지", "사업자 확인, 서류 확인, 제조사 확인, 통관고유부호, 수출 실적, 인증수출자, 보유 인증. 돈을 내고 받는 배지는 없습니다."],
    ], ["guide/09a-photo", "상품 등록: 사진과 설명 넣기"], ["guide/09-product", "제조사 상품 등록 화면"]),
    featPage("Feature 04 · 수출 건과 서류", "수출 한 건을 7단계로 끝까지", "견적이 정해지면 수출 건이 만들어집니다. 단계마다 할 일과 필요한 서류가 정리되어, 담당자가 바뀌어도 어디까지 왔는지 바로 압니다.", [
      ["7단계 관리", "거래 조건 → 생산 → 수출 요건 → 서류 → 수출신고 → 선적 → 대금. 지금 단계와 남은 일을 한 화면에서 봅니다."],
      ["서류 자동 작성", "상업송장(CI)과 포장명세서(PL)를 상품과 거래 정보로 채웁니다. 고칠 때마다 이전 버전이 남습니다."],
      ["견적서 · PI 인쇄", "견적서와 견적 송장(PI)을 바로 인쇄하거나 PDF로 저장해 보냅니다."],
      ["나라별 수출 요건", "미국 ISF · 원산지 표시, EU CBAM · CE · EORI, 중국 CCC, 일본 RCEP 원산지처럼 나라별로 챙길 것을 규정 원문 출처와 함께 보여 줍니다."],
      ["FTA 원산지 판정", "원재료 명세로 협정별 기준을 계산합니다. 기준을 충족한 판정은 5년 보관하고, 참고 자료로 씁니다."],
      ["AI 서류 읽기 · 필수 항목", "서류를 올리면 AI가 읽은 값을 보여 주고 확인한 것만 넣습니다. 꼭 필요한 값이 빠지면 다음 단계로 넘어가지 않습니다."],
    ], ["s-case", "수출 건 7단계 화면"], ["s-invoice", "상업송장 자동 작성과 미국 수출 서류 목록"]),
    featPage("Feature 05 · 운임 견적과 통관", "운임 견적과 통관 진행을 한곳에서", "포워더에게 받은 견적을 한곳에 적어 비교하고, 선적한 뒤에는 관세청 진행 상황을 앱에서 확인합니다.", [
      ["견적 받기", "거래하는 포워더에게 작업 링크를 보내면 포워더가 작업 화면에서 항목별 금액을 적어 보냅니다. 메일이나 전화로 받은 견적을 직접 적어 둘 수도 있습니다. 순위나 추천은 하지 않습니다."],
      ["같은 통화로 비교", "받은 견적을 달러로 맞춰 비교하고, KCCI 주간 운임 지수와 견줘 높은지 낮은지 보여 줍니다."],
      ["바이어 가격에 반영", "고른 견적은 바이어 도착 원가에 ‘확정’ 운임으로 들어갑니다."],
      ["선적 정보 기록", "포워더, 부킹 번호, 출항 · 도착 예정일, 선박명, B/L 번호를 수출 건에 남깁니다."],
      ["작업 링크", "포워더, 관세사, 포장 · 내륙 운송 업체는 로그인 없이 작업 링크로 부킹 결과, 수출신고번호, 수리일을 적고 서류를 올립니다. 결과가 수출 건에 바로 들어옵니다. 금액과 바이어 정보는 업체 종류에 따라 가립니다."],
      ["운송 추적", "출항 뒤 해상 · 항공 화물을 추적합니다. 샘플은 특송으로 보낼 수 있습니다. 지도 위치는 예상 위치입니다. 선사 직접 추적은 연동 예정입니다."],
      ["통관 조회", "수출신고번호로 관세청 UNI-PASS 공식 Open API를 조회해 수리, 선적, 출항 여부를 보여 줍니다."],
    ], ["s-freight", "포워더 운임 견적"], ["s-customs", "관세사 작업 링크와 관세청 통관 조회"]),
    featPage("Feature 06 · 보고서와 숫자", "회사에 올릴 보고서까지 만들어 줍니다", "수출을 할지 말지 회사에서 정하려면 근거가 필요합니다. 공식 통계로 채운 결재 보고서와, 진행 결과를 숫자로 보여 주는 화면을 함께 드립니다.", [
      ["수출 결재 보고서", "수출 건이나 상품 화면의 버튼을 누르면 시장 통계, 관세, 운임, 환율, 도착 원가를 공식 자료로 채운 보고서가 만들어집니다. 작성자와 권고, 의견만 적으면 됩니다."],
      ["결재란 · PDF", "담당, 팀장, 대표 결재란이 들어간 양식으로 인쇄하거나 PDF로 저장합니다. 문서 번호와 작성일이 자동으로 붙습니다."],
      ["시장 정보", "판매 대상 42개국으로 가는 한국 수출을 관세청 품목별 · 국가별 수출입실적으로 월별 · 분기별 · 연도별로 보여 줍니다. 부산 출발 해상 운임(KCCI)과 환율, 세율 변경도 한 화면에서 봅니다."],
      ["판매 성과", "바이어 문의, 답장, 견적, 거래 성사, 대금 완료까지 단계별 숫자와 첫 답장 시간을 봅니다. 나라별 문의와 금액도 나옵니다."],
    ], ["s-report-doc", "수출 결재 보고서"], ["s-market", "시장 정보: 나라별 한국 수출"]),
    P(`${head("Project 01 · Trust & security", "믿고 거래할 수 있게 만드는 장치", "처음 보는 공급사와 처음 보는 바이어가 거래하려면 서로를 확인할 수 있어야 합니다. 확인은 공공 자료로 하고, 공개 여부는 운영자가 정합니다.")}
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:28px;margin-top:22px">
        <div><p class="tag"><i></i>바이어가 믿을 수 있게</p><ul class="chk">${[
          ["사업자 상태 자동 확인", "국세청 기록으로 계속사업자만 가입합니다."],
          ["공공 자료 대조", "공장등록(팩토리온), 조달 등록(나라장터), KC 인증 정보를 대조합니다."],
          ["서류 이중 확인", "올린 서류는 AI가 회사 정보와 비교하고, 운영자가 다시 확인합니다."],
          ["검토 전 비공개", "운영자 검토를 통과한 상품만 바이어에게 보입니다."],
          ["돈으로 살 수 없는 배지", "확인 배지는 확인한 사실에만 붙습니다. 유료 상위 노출이나 유료 인증 등급이 없습니다."],
        ].map(([t, d]) => `<li><b>${t}</b> · ${d}</li>`).join("")}</ul></div>
        <div><p class="tag"><i></i>제조사가 안심할 수 있게</p><ul class="chk">${[
          ["연락처 비공개", "앱 안에서는 서로의 전화번호와 메일이 보이지 않습니다."],
          ["도면 비밀유지", "도면 파일은 바이어가 비밀유지에 동의하기 전에는 열 수 없고, 연 기록이 남습니다."],
          ["서류는 운영자만", "사업자등록증 같은 제출 서류는 운영자만 열어 봅니다."],
          ["바이어 회사 확인", "EU VAT 번호(VIES)와 법인 식별번호 LEI(GLEIF)로 바이어 회사를 확인합니다."],
          ["입금 계좌 확인", "대금 받을 계좌가 회사 명의인지 확인하고, 계좌가 바뀌면 진행 중인 바이어에게 알림과 메일이 갑니다."],
          ["데이터 보관", "서울 리전 서버에 보관하고, 회사마다 자기 데이터만 보이도록 접근 규칙을 걸고 시험했습니다."],
          ["대금은 직접", "바이어가 제조사의 확인된 계좌로 직접 송금합니다."],
        ].map(([t, d]) => `<li><b>${t}</b> · ${d}</li>`).join("")}</ul></div>
      </div>`),
    P(`${head("Project 01 · Data sources", "숫자는 모두 공식 출처에서 가져옵니다", "관세, 환율, 운임, 시장 통계는 각국 정부와 국제기구가 공개하는 자료를 씁니다. 화면에도 출처와 기준일을 함께 보여 줍니다.")}
      <table class="tb" style="margin-top:20px"><thead><tr><th>항목</th><th>출처</th><th>반영 방식</th></tr></thead><tbody>${[
        ["관세율 (자동)", "영국 Trade Tariff, EU TARIC, 캐나다 CBSA, 일본 세관, 태국 관세청, 멕시코 관보(DOF), 두바이 세관", "매일 오전 6시에 자동으로 새로 받습니다."],
        ["관세율 (공식 세율표)", "미국 USITC 세율표 · 232조 · 301조, 중국, 대만, 인도 CBIC, 베트남, 사우디 ZATCA, 한국 관세법령정보포털", "공식 세율표를 넣고, 바뀌면 직접 다시 반영합니다."],
        ["환율", "유럽중앙은행(ECB) 기준환율, 대만 중앙은행, 사우디 리얄 고정 환율", "공식 기준환율로 계산합니다."],
        ["운임", "KCCI 주간 컨테이너 운임 지수, 관세청 수출 물류비 통계", "추정 운임으로 쓰고, 포워더 견적을 고르면 그 금액으로 바꿉니다."],
        ["시장 통계", "관세청 품목별 · 국가별 수출입실적, UN Comtrade, 미국 인구조사국(Census) 무역 통계", "관세청 자료는 매달, 나머지는 매일 일부씩 새로 받습니다."],
        ["통관 진행", "관세청 UNI-PASS Open API (수출 · 수입)", "조회할 때 받습니다. 같은 건은 10분에 한 번."],
        ["운송 추적", "해상 컨테이너 · 항공 화물 추적 서비스", "출항 뒤에 받습니다. 선사 직접 추적은 연동 예정입니다."],
        ["제조사 확인", "국세청 사업자등록 상태조회, 팩토리온 공장등록, 조달청 나라장터, KC 인증", "가입하거나 서류를 낼 때 확인합니다."],
        ["바이어 확인", "EU VIES (VAT 번호), GLEIF (LEI)", "바이어가 번호를 넣을 때 확인합니다."],
        ["수출 요건", "각국 정부 규정 원문, Yes Trade(전략물자관리원)", "요건마다 원문 링크를 함께 보여 줍니다."],
      ].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>
      `),
    P(`${head("Project 01 · Why us", "buyKOREA, 알리바바와 무엇이 다른가요", "다른 곳은 상품을 올려 두는 곳이고, 우리는 거래가 되기까지의 일을 대신합니다.")}
      <table style="width:100%;margin-top:22px;border-collapse:collapse;font-size:10.8px;line-height:1.5">
        <thead><tr>${["", "KOTRA buyKOREA", "알리바바", "무역해봄"].map((h, i) => `<th style="text-align:left;padding:9px 10px;border-bottom:1.5px solid #111;font-size:11.5px;${i === 3 ? "background:#111;color:#fff;border-radius:8px 8px 0 0" : ""}">${h}</th>`).join("")}</tr></thead>
        <tbody>${CMP.map((r) => `<tr>${r.map((c, i) => `<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;vertical-align:top;${i === 0 ? "font-weight:600;width:110px" : i === 3 ? "font-weight:600;background:#f3f6ff;color:#111" : "color:#4b5563"}">${c}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
      <p style="margin:12px 0 0;font-size:9.5px;color:#6b7280;line-height:1.6">buyKOREA는 무료이고 등록된 바이어가 많습니다. 우리는 이제 시작한 서비스라 바이어 수로 경쟁하지 않고, 처음 ${SVC.freeDeals}건 수수료 면제와 품목 특화로 바이어를 모읍니다. 출처: 2018 국정감사(전자신문 2018-10-29), 2020 국정감사(더퍼블릭), KOTRA buyKOREA 안내 자료. 알리바바 항목은 공개된 서비스 안내 기준이며 회원 등급에 따라 다를 수 있습니다.</p>`),
    P(`${head("Project 01 · Focus & pricing", "주력 품목과 요금")}
      <div class="grid" style="grid-template-columns:repeat(6,1fr);gap:10px;margin-top:28px">${ITEMS.map(([t, h]) => `<div class="card" style="padding:16px"><h3 style="font-size:13px">${t}</h3><p style="margin-top:4px;font-size:10.5px">${h}</p></div>`).join("")}</div>
      <p style="margin:10px 0 0;font-size:10px;color:#6b7280">엔드밀, 맞대기용접 관이음쇠, 다이아몬드 연삭 공구, 와이어로프는 한국이 세계 수출 3위인 품목입니다 (UN Comtrade 2024).</p>
      <div class="grid price" style="grid-template-columns:repeat(4,1fr);margin-top:28px">
        <div class="card"><p class="tag" style="margin-bottom:18px">가입 · 상품 등록</p><p class="big">무료</p><p>입점비, 등록비, 광고비, 연회비가 없습니다.</p></div>
        <div class="card"><p class="tag" style="margin-bottom:18px">해외 바이어</p><p class="big">무료</p><p>도착 원가 확인과 견적 요청 모두 무료입니다.</p></div>
        <div class="card"><p class="tag" style="margin-bottom:18px">처음 거래</p><p class="big">${SVC.freeDeals}건 무료</p><p>회사마다 처음 ${SVC.freeDeals}건은 수수료가 없습니다.</p></div>
        <div class="card hi"><p class="tag" style="margin-bottom:18px;color:#9aa4b8">이곳에서 만난 바이어</p><p class="big">${SVC.rateNew} → ${SVC.rate}</p><p>같은 바이어와 먼저 주문을 확정한 건 ${SVC.rateNew}, 그 뒤 주문은 대금 받은 순서와 상관없이 ${SVC.rate} (상업송장 물품 금액 기준). 건당 최소 ${SVC.min}, 최대 ${SVC.max}, 회사당 연 ${SVC.cap} 상한. 직접 데려온 바이어와의 거래는 무료입니다.</p></div>
      </div>
      <p style="margin:12px 0 0;font-size:10px;color:#6b7280">수수료는 바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구합니다. ${INFO.name}은 간이과세자라서 세금계산서 대신 영수증을 발행합니다.</p>`),
    P(`${head("Project 01 · Getting started", "시작하는 방법")}
      <div class="grid" style="grid-template-columns:1.35fr 1fr;gap:36px;margin-top:24px">
        <div><div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">${[
          ["앱에서 가입", "app.leessilab.com에서 ‘팔고 싶어요’를 누르고 국세청 사업자 확인을 거쳐 가입합니다. 따로 신청서를 낼 필요가 없습니다."],
          ["회사 정보 · 사업자등록증", "영문 회사 정보와 사업자등록증을 올립니다. 등록증 확인까지 끝나면 상품 등록이 열립니다."],
          ["상품 등록", "사진이나 설명을 넣으면 AI가 칸을 채웁니다. 규격과 거래 조건을 확인합니다. 막히면 전화로 화면을 같이 보며 도와 드립니다."],
          ["검토 후 공개", "운영자 검토가 끝나면 바이어에게 공개됩니다(보통 1영업일). 문의는 앱 알림과 이메일로 옵니다."],
        ].map(([t, d], i) => `<div class="card" style="padding:18px"><span class="n" style="margin-bottom:12px">STEP ${String(i + 1).padStart(2, "0")}</span><h3 style="font-size:15px">${t}</h3><p>${d}</p></div>`).join("")}</div>
          <p style="margin:14px 0 0;font-size:11px;color:#4b5563;line-height:1.7">도움 자료: 제조사 사용 가이드(PDF · www.leessilab.com/guide/), 전화 · 메일 지원, 연구실 방문 상담.</p></div>
        <div><p class="tag"><i></i>준비하고 있는 것</p><ul class="chk">${[
          ["선사 직접 추적", "선사 기록을 직접 받는 연결을 준비하고 있습니다. 연동 예정입니다."],
          ["통관 · 포워딩 시스템 연동", "협력사가 같은 내용을 두 번 입력하지 않도록 API 연동을 검토합니다. 방식은 상대와 협의해 정합니다."],

        ].map(([t, d]) => `<li><b>${t}</b> · ${d}</li>`).join("")}</ul>
          <p style="margin:14px 0 0;font-size:10px;color:#6b7280;line-height:1.6">입점 제조사의 의견을 듣고 순서를 정합니다. 일정은 홈페이지 프로젝트 페이지에 그대로 적습니다.</p></div>
      </div>`),
    P(`${head(P2.tag, P2.name, P2.lead)}
      <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:32px">${P2.why.map(([t, d], i) => `<div class="line"><b style="font-size:12px;color:#1450ff;letter-spacing:.06em">문제 ${String(i + 1).padStart(2, "0")}</b><b style="font-size:16px;margin-top:10px">${t}</b><span style="font-size:12px;line-height:1.7">${d}</span></div>`).join("")}</div>
      <div style="margin:30px 0 0;padding:22px 26px;border-radius:14px;background:#f3f6ff;display:grid;grid-template-columns:180px 1fr;gap:24px"><p class="tag"><i></i>왜 이씨연구실인가</p><p style="margin:0;font-size:13px;line-height:1.85;color:#111">무역 서비스에서 이미 국세청 확인을 거친 회사 정보, 업종, 품목, 수출 실적을 다루고 있습니다. 같은 제조사가 같은 정보로 지원사업까지 찾고 준비할 수 있으면, 회사 정보를 두 번 쓸 필요가 없습니다. 해외 판매를 준비하며 교육, 비용, 회사 설득을 혼자 감당해 본 경험도 그대로 이어집니다.</p></div>`),
    P(`${head("Project 02 · Plan", "이렇게 만들 계획입니다")}
      <div class="grid" style="grid-template-columns:repeat(5,1fr);gap:12px;margin-top:30px">${P2.feats.map(([t, d], i) => `<div class="card" style="padding:18px"><span class="n" style="margin-bottom:14px">${String(i + 1).padStart(2, "0")}</span><h3 style="font-size:14.5px">${t}</h3><p style="font-size:11px">${d}</p></div>`).join("")}</div>
      <div class="grid" style="grid-template-columns:1fr 1fr 1fr;gap:18px;margin-top:28px">
        <div class="line"><b style="font-size:15px">데이터</b><span style="line-height:1.7">기업마당 등 공공기관이 공개하는 지원사업 공고를 받아 씁니다. 공고 원문 링크를 함께 보여 줍니다.</span></div>
        <div class="line"><b style="font-size:15px">수익 모델 (검토 중)</b><span style="line-height:1.7">공고 찾기와 알림은 무료, 신청서 초안과 서류 준비 지원은 유료로 검토하고 있습니다.</span></div>
        <div class="line"><b style="font-size:15px">진행 단계</b><span style="line-height:1.7">지금은 기획 단계입니다. 무역 서비스 입점 제조사의 의견을 먼저 듣고 만들 기능을 정합니다.</span>${stageMini(1)}</div>
      </div>`),
    P(`<div class="cv">${lock}<div class="grid" style="grid-template-columns:1fr 1fr;gap:48px;align-items:end"><div><p class="tag"><i></i>Contact</p><h2 style="margin-top:16px;font-size:34px;line-height:1.3">협업, 제휴,<br>서비스 문의를 받습니다.</h2><p style="margin:14px 0 0;font-size:13px;color:#b8b0a5;line-height:1.8">무역 서비스 가입과 입점은 app.leessilab.com에서 바로 할 수 있습니다. 등록하다 막히면 연락 주세요. 화면을 같이 보며 도와 드립니다. 다음 프로젝트에 대한 의견도 환영합니다. 미리 연락 주시면 연구실에서 방문 상담도 가능합니다.</p></div>
      <dl class="dl"><dt>대표번호</dt><dd>${INFO.tel}</dd><dt>메일</dt><dd>${INFO.email}</dd><dt>서비스</dt><dd>app.leessilab.com</dd><dt>홈페이지</dt><dd>www.leessilab.com</dd><dt>주소</dt><dd>${INFO.address}</dd><dt>사업자등록번호</dt><dd>${INFO.bizNo} · 대표 ${INFO.ceo}</dd><dt>무역업고유번호</dt><dd>${INFO.tradeNo}</dd></dl></div><span></span></div>`, true),
  ];
  // 2026-12-05: 문서 넷으로 분리 — 회사 소개서(요약) · 무역 웹앱 소개서(상세) · 사용자 가이드(제조사용 · 바이어용)
  const doc = (list, lab) => list.map((p, i) => pg(i + 1, p.body, p.dark, lab)).join("");
  const MORE = `<p style="margin:18px 0 0;padding-top:12px;border-top:1px solid #e5e7eb;font-size:11.5px;color:#4b5563">기능별 실제 화면, 신뢰 · 보안 장치, 데이터 출처, 시작하는 방법은 <b style="color:#111">무역해봄 소개서</b>에 자세히 적었습니다. www.leessilab.com/about/ 에서 받을 수 있습니다.</p>`;
  const prof = [0, 1, 2, 3, 4, 6, 15, 16, 18, 19, 20].map((i) => all[i]);
  prof[5] = { ...prof[5], body: prof[5].body + MORE };
  const tCover = P(`<div class="cv">${lock}<div><p class="tag"><i></i>Service brochure · ${yymm}</p><h1 style="margin-top:22px">LEESSI LAB<br><em>무역 웹앱 소개서</em></h1><p style="margin:20px 0 0;font-size:14px;color:#b8b0a5;line-height:1.8;max-width:600px">한국 금형 · 정밀가공 · 공구 · 배관 부품 제조사와 해외 바이어를 잇는 무역 서비스입니다. 바이어는 자기 나라 도착 원가를 보고 견적을 요청하고, 제조사는 한국어 화면에서 견적, 서류, 운임, 통관까지 처리합니다.</p></div><p style="margin:0;font-size:11px;color:#8b847b">app.leessilab.com · 운영 ${INFO.name} · ${INFO.tel} · ${INFO.email}</p></div>`, true);
  const tEnd = P(`<div class="cv">${lock}<div class="grid" style="grid-template-columns:1fr 1fr;gap:48px;align-items:end"><div><p class="tag"><i></i>Start</p><h2 style="margin-top:16px;font-size:34px;line-height:1.3">가입하면 바로<br>입점이 시작됩니다.</h2><p style="margin:14px 0 0;font-size:13px;color:#b8b0a5;line-height:1.8">app.leessilab.com에서 ‘팔고 싶어요’를 눌러 가입하세요. 따로 신청서를 낼 필요가 없습니다. 등록하다 막히는 부분이 있으면 연락 주세요. 화면을 같이 보며 도와 드립니다.</p></div>
      <dl class="dl"><dt>서비스</dt><dd>app.leessilab.com</dd><dt>사용자 가이드</dt><dd>www.leessilab.com/guide/ (제조사용 · 바이어용)</dd><dt>대표번호</dt><dd>${INFO.tel}</dd><dt>메일</dt><dd>${INFO.email}</dd><dt>운영</dt><dd>${INFO.name} · 대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo} · 무역업고유번호 ${INFO.tradeNo}</dd></dl></div><span></span></div>`, true);
  const partnerPage = featPage("Partner · 관세사와 협력사 작업 화면", "협력사는 로그인 없이, 맡은 건만", "제조사가 보낸 작업 링크를 열면 의뢰 내용이 정리되어 있습니다. 관세사 · 포워더 · 포장 · 내륙 운송 업체가 같은 방식으로 씁니다.", [
      ["의뢰 내용 정리", "사업자번호, 통관고유부호, 품명과 HS, 수량 · 중량 · 금액, 인도 조건, 적재항, 물품 소재지, 환급 여부를 한 화면에서 봅니다."],
      ["금액 견적과 기록", "협력사가 금액과 포함 범위를 적고 제조사가 수락합니다. 수락한 금액은 잠기고 이력이 남습니다."],
      ["결과 입력", "관세사는 수출신고번호와 수리일을 적고 신고필증을 올립니다. 제조사의 수출 건에 바로 들어갑니다."],
      ["대화와 파일", "빠진 자료나 확인할 것을 그 화면에서 묻고 답합니다. 양쪽에 기록이 남습니다."],
      ["비용 없음", "협력사 이용료와 소개료가 없습니다. 계약과 대금은 제조사와 협력사가 직접 정합니다."],
    ], ["s-partner-customs", "관세사 작업 화면: 수출신고 의뢰 내용"], ["s-partner-fee", "협력사 금액 견적"]);
  const trade = [tCover, ...[3, 4, 5, 6, 7, 8, 9].map((i) => all[i]), partnerPage, ...[10, 11, 12, 13, 14, 15, 16, 17].map((i) => all[i]), tEnd];
  mkdirSync(join(ROOT, "_print"), { recursive: true });
  writeFileSync(join(ROOT, "_print", "profile.html"), printDoc("이씨연구실 회사 소개서", "297mm 210mm", "16mm", `<style>${css}${css2}</style>${doc(prof)}`));
  // 회사 소개서 영문판: 한국어판의 글자를 tools/i18n-profile-en.mjs 표로 바꿈 (2026-12-07). 표에 없는 한글이 남으면 경고.
  {
    const miss = new Set();
    const en = readFileSync(join(ROOT, "_print", "profile.html"), "utf8")
      .replace('<html lang="ko">', '<html lang="en">').replace("../assets/trade/app-ko.png", "../assets/trade/app-en.png")
      .replace(/>([^<>]+)</g, (m, t) => { const k = t.trim(); if (!/[가-힣]/.test(k)) return m; const e = PROFILE_EN[k]; if (e == null) { miss.add(k); return m; } return ">" + t.replace(k, e) + "<"; });
    if (miss.size) console.warn("영문 소개서: 영문 없음 " + miss.size + "개: " + [...miss].join(" | "));
    writeFileSync(join(ROOT, "_print", "profile-en.html"), en);
  }
  writeFileSync(join(ROOT, "_print", "trade.html"), printDoc("무역해봄 소개서", "297mm 210mm", "16mm", `<style>${css}${css2}</style>${doc(trade, `무역해봄 소개서 · ${INFO.name}`)}`));
}

// ---- 제조사 사용 가이드 (A4 세로)
{
  const W = "210mm", H = "297mm";
  const pg = (n, body, dark = false) => `<section class="pg${dark ? " dk" : ""}" style="width:${W};height:${H}">${body}<div class="ft"><span>무역해봄 · 제조사 사용 가이드 · ${INFO.name}</span><span>${String(n).padStart(2, "0")}</span></div></section>`;
  const css = `
.st h2{font-size:24px;margin-top:12px}.st .lead{margin:10px 0 0;font-size:13px;line-height:1.8}
.st ul{margin:16px 0 0;padding:0;list-style:none}.st li{position:relative;padding:8px 0 8px 14px;border-top:1px solid #e5e7eb;font-size:11.5px;color:#4b5563;line-height:1.7}
.st li::before{content:"";position:absolute;left:0;top:16px;width:5px;height:5px;border-radius:50%;background:#1450ff}
.st figure{margin:18px 0 0}.cont figure{width:86%;margin:16px auto 0}
.toc{margin:30px 0 0;padding:0;list-style:none;columns:2;column-gap:28px}.toc li{display:flex;gap:10px;padding:9px 0;border-top:1px solid #2a2622;font-size:13px;break-inside:avoid}.toc span{color:#6f8cff;font-size:11px;letter-spacing:.06em;padding-top:2px}
`;
  let n = 1;
  const out = [pg(n++, `<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%">${lock}<div><p class="tag"><i></i>이씨연구실 Project 01 · Guide · ${yymm}</p><h1 style="margin-top:20px;font-size:40px;line-height:1.25">무역해봄<br>제조사 사용 가이드</h1><p style="margin:16px 0 0;font-size:13.5px;color:#b8b0a5;line-height:1.8">가입부터 첫 바이어 문의까지, 실제 화면으로 따라 합니다.<br>화면 예시의 회사와 상품 정보(예시정밀)는 설명을 위한 가상의 값입니다.</p>
    <ol class="toc">${GUIDE.map((s, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span>${s.t}</li>`).join("")}</ol></div><p style="margin:0;font-size:11px;color:#8b847b">app.leessilab.com · 문의 ${INFO.tel} · ${INFO.email}</p></div>`, true)];
  const figs = (s) => [s.shot ? [s.shot, s.live ? "실제 화면 · app.leessilab.com" : "화면 예시 · 회사와 상품 정보는 예시"] : null, ...(s.more || [])].filter(Boolean);
  GUIDE.forEach((s, i) => {
    const f = figs(s);
    const copy = `<div class="st"><p class="tag"><i></i>Step ${String(i + 1).padStart(2, "0")}</p><h2>${s.t}</h2><p class="lead">${s.lead}</p><ul>${s.list.map((l) => `<li>${l}</li>`).join("")}</ul>`;
    const fig = ([src, cap]) => `<figure>${pShot(`../assets/guide/${src}.jpg`, cap)}<p class="cap">${cap}</p></figure>`;
    out.push(pg(n++, `${copy}${f.slice(0, 1).map(fig).join("")}</div>`));
    if (f.length > 1) out.push(pg(n++, `<div class="st cont"><p class="tag"><i></i>Step ${String(i + 1).padStart(2, "0")} · 이어서</p><h2>${s.t}</h2>${f.slice(1).map(fig).join("")}</div>`));
  });
  out.push(pg(n++, `<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%">${lock}<div><p class="tag"><i></i>Help</p><h2 style="margin-top:16px;font-size:30px;line-height:1.3">막히는 곳이 있으면<br>연락 주세요.</h2><p style="margin:14px 0 0;font-size:13px;color:#b8b0a5;line-height:1.8">화면을 같이 보면서 안내해 드립니다. 품목과 목표 국가를 알려 주시면 상품 등록도 도와 드립니다.</p>
    <dl style="margin:28px 0 0;display:grid;grid-template-columns:110px 1fr">${[["대표번호", INFO.tel], ["메일", INFO.email], ["서비스", "app.leessilab.com"], ["웹 가이드", "www.leessilab.com/guide/"], ["운영", `${INFO.name} · 대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo} · 무역업고유번호 ${INFO.tradeNo}`]].map(([a, b]) => `<dt style="padding:10px 0;border-top:1px solid #2a2622;font-size:12px;color:#8b847b">${a}</dt><dd style="margin:0;padding:10px 0;border-top:1px solid #2a2622;font-size:12px">${b}</dd>`).join("")}</dl></div><span></span></div>`, true));
  writeFileSync(join(ROOT, "_print", "guide.html"), printDoc("무역해봄 제조사 사용 가이드", "210mm 297mm", "16mm", `<style>${css}</style>${out.join("")}`));
}
// ---- 바이어 사용 가이드 (A4 세로) — 14개 언어. 문구는 tools/i18n-guide.mjs, 화면 속 버튼 이름은 tools/guide-labels.json (데모 앱에서 뽑음).
// 화면: en = assets/guide-buyer/*.jpg, 그 밖 = assets/guide-buyer/<code>/*.jpg
{
  const W = "210mm", H = "297mm";
  const LBL = JSON.parse(readFileSync(join(ROOT, "tools", "guide-labels.json"), "utf8"));
  const SHOTS = [["g01-start"], ["g02-country"], ["g03-signup", 1], ["g05-search"], ["g06-bulk"], ["g07-product", 0, ["g07b-product-more"]], ["g08-landed"], ["g09-quote"], ["g11-deals"], ["g12-order"], ["g13-report", 0, ["g14-market"]]];
  const css = `
.st h2{font-size:24px;margin-top:12px}.st .lead{margin:10px 0 0;font-size:13px;line-height:1.75}
.st ul{margin:16px 0 0;padding:0;list-style:none}.st li{position:relative;padding:8px 0 8px 14px;border-top:1px solid #e5e7eb;font-size:11.5px;color:#4b5563;line-height:1.65}
.st li::before{content:"";position:absolute;left:0;top:16px;width:5px;height:5px;border-radius:50%;background:#1450ff}
[dir=rtl] .st li{padding:8px 14px 8px 0}[dir=rtl] .st li::before{left:auto;right:0}
.st li b{color:#111}
.st figure{margin:18px 0 0}.cont figure{width:86%;margin:16px auto 0}
.toc{margin:30px 0 0;padding:0;list-style:none;columns:2;column-gap:28px}.toc li{display:flex;gap:10px;padding:9px 0;border-top:1px solid #2a2622;font-size:13px;break-inside:avoid}.toc span{color:#6f8cff;font-size:11px;letter-spacing:.06em;padding-top:2px}
`;
  for (const code of GUIDE_ORDER) {
    const G = BG[code], lab = { ...LBL.en, ...Object.fromEntries(Object.entries(LBL[code] || {}).filter(([, v]) => v)) };
    const fill = (t) => t.replace(/\{(\w+)\}/g, (m, k) => k === "countries" ? SVC.countries : k === "op" ? INFO.en : lab[k] != null ? lab[k] : m);
    const dir = BUYER[code] && BUYER[code].dir === "rtl" ? "rtl" : "ltr";
    const pg = (n, body, dark = false) => `<section class="pg${dark ? " dk" : ""}" style="width:${W};height:${H}">${body}<div class="ft"><span>${fill(G.ft)}</span><span>${String(n).padStart(2, "0")}</span></div></section>`;
    const dirShots = code === "en" ? "" : code + "/";
    const toc = [...G.steps.map((s) => s[0]), G.help];
    const month = new Date().toLocaleString(BUYER[code] ? BUYER[code].locale.replace("_", "-") : "en-US", { month: "long", year: "numeric" });
    let n = 1;
    const out = [pg(n++, `<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><span class="lock">${logo()}<span><b>LEESSI LAB</b><br><em>KOREA SOURCING</em></span></span><div><p class="tag"><i></i>${G.cover.tag} · ${month}</p><h1 style="margin-top:20px;font-size:40px;line-height:1.2">${G.cover.h1}</h1><p style="margin:16px 0 0;font-size:13.5px;color:#b8b0a5;line-height:1.8">${G.cover.sub}</p>
    <ol class="toc">${toc.map((t, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span>${t}</li>`).join("")}</ol></div><p style="margin:0;font-size:11px;color:#8b847b">app.leessilab.com · ${INFO.email}</p></div>`, true)];
    G.steps.forEach(([t, lead, list], i) => {
      const [shot, live, more = []] = SHOTS[i];
      const f = [[shot, live ? G.live : G.demo], ...more.map((m) => [m, G.demo])];
      const fig = ([src, cap]) => `<figure>${pShot(`../assets/guide-buyer/${dirShots}${src}.jpg`, cap)}<p class="cap">${cap}</p></figure>`;
      const num = String(i + 1).padStart(2, "0");
      out.push(pg(n++, `<div class="st"><p class="tag"><i></i>${G.step} ${num}</p><h2>${t}</h2><p class="lead">${fill(lead)}</p><ul>${list.map((l) => `<li>${fill(l)}</li>`).join("")}</ul>${fig(f[0])}</div>`));
      if (f.length > 1) out.push(pg(n++, `<div class="st cont"><p class="tag"><i></i>${G.step} ${num} · ${G.cont}</p><h2>${t}</h2>${f.slice(1).map(fig).join("")}</div>`));
    });
    const E = G.end;
    out.push(pg(n++, `<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><span class="lock">${logo()}<span><b>LEESSI LAB</b><br><em>KOREA SOURCING</em></span></span><div><p class="tag"><i></i>${G.help}</p><h2 style="margin-top:16px;font-size:30px;line-height:1.3">${E.h}</h2><p style="margin:14px 0 0;font-size:13px;color:#b8b0a5;line-height:1.8">${E.p}</p>
    <dl style="margin:28px 0 0;display:grid;grid-template-columns:150px 1fr">${[[E.rows[0], INFO.email], [E.rows[1], "app.leessilab.com"], [E.rows[2], E.fees], [E.rows[3], E.pay], [E.rows[4], `${INFO.en} (${INFO.name}), ${E.reg} ${INFO.bizNo}, KITA trade business no. ${INFO.tradeNo}`]].map(([a, b]) => `<dt style="padding:10px 0;border-top:1px solid #2a2622;font-size:12px;color:#8b847b">${a}</dt><dd style="margin:0;padding:10px 0;border-top:1px solid #2a2622;font-size:12px">${b}</dd>`).join("")}</dl></div><span></span></div>`, true));
    const file = code === "en" ? "buyer-guide.html" : `buyer-guide-${code}.html`;
    writeFileSync(join(ROOT, "_print", file), printDoc(G.title, "210mm 297mm", "16mm", `<style>${css}</style>${out.join("")}`).replace('<html lang="ko">', `<html lang="${HL(code)}" dir="${dir}">`));
  }
}
console.log("wrote _print/profile.html trade.html guide.html buyer-guide.html");
