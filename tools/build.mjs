import { createHash as __hash } from "node:crypto";
import { readFileSync as __read } from "node:fs";
// 정적 파일이 바뀌면 주소 뒤 ?v= 값도 바뀌어, 방문자 브라우저가 옛 파일을 쓰지 않습니다.
const ver = (f) => __hash("md5").update(__read(new URL(`../assets/${f}`, import.meta.url))).digest("hex").slice(0, 8);
const CSS_V = ver("site.css");
const TASTE_V = ver("taste.js");
const PET_V = ver("pet.js");
// 이씨연구실 홈페이지 생성기
// 사용법: node tools/build.mjs   → 저장소 루트에 HTML 파일을 만듭니다.
// 새 프로젝트를 추가하려면 아래 PROJECTS 배열에 항목 하나를 추가하고 다시 실행하세요.

import { mkdirSync, writeFileSync, readdirSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { terms, privacy, refund } from "./legal.mjs";
import { tradeDoc } from "./trade-legal.mjs";
import { PRODUCTS, PAY_READY, SIGNAL } from "./store.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.leessilab.com";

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
  lawEffective: "2026년 12월 4일", // 약관·방침 시행일
  email: "leessilab@gmail.com", // 비워 두면 표시하지 않습니다.
  bizNo: "776-49-01255",
};

// stage: 1 기획 · 2 만드는 중 · 3 시험 중 · 4 사업화
const STAGES = ["기획", "만드는 중", "시험 중", "사업화"];

const PROJECTS = [
  {
    slug: "saju",
    title: "인연록 人緣錄",
    kind: "사주 앱",
    tagline: "사주로 찾는 나의 색. 태어난 순간의 기운을 컬러칩 한 장으로.",
    stage: 3,
    why: "사주는 오래도록 사람들이 자신과 인연을 이해해 온 방식입니다. 그러나 많은 풀이는 어렵거나, 지나치게 단정적입니다. 인연록은 계산은 명리의 원칙대로, 말은 쉽고 조심스럽게 전하는 사주를 지향합니다.",
    tests: [
      "하루 한 번, 다시 펼치고 싶은 글이 되는가",
      "나의 사주와 두 사람의 궁합 중, 어디에 더 오래 머무는가",
      "기꺼이 값을 치를 만한 깊이는 어디서 시작되는가",
    ],
    next: "소수의 테스터와 함께 첫 버전을 다듬습니다.",
    app: {
      intro: "생년월일과 태어난 시각으로 사주를 세우고, 그 기운을 나만의 컬러칩 한 장으로 보여 줍니다. 나의 색, 가까이하면 좋은 색, 멀리하면 좋은 색까지. 오행의 균형과 타고난 성향, 올해의 흐름을 카드로 넘겨 읽습니다.",
      demo: { href: "/store/saju/", label: "스토어에서 보기", note: "상품 구성과 가격을 확인하고 바로 구매할 수 있습니다." },
      heroScreen: 0,
      taste: "saju",
      flowTitle: "세 번의 손길로",
      flow: [
        { title: "적는다", text: "이름 또는 별명, 생년월일, 태어난 시각. 시각을 모르면 모른다고 두어도 괜찮습니다." },
        { title: "읽는다", text: "명식을 세우고, 오행의 균형과 타고난 기질을 풀어 냅니다." },
        { title: "잇는다", text: "친구, 연인과의 궁합을 보고, 낯선 한자는 명리사전에서 바로 찾습니다." },
      ],
      screensNote: "실제 서비스 화면입니다. 결과 화면은 가상의 정보로 만든 예시입니다.",
      screens: [
        { file: "c-home.webp", title: "처음", caption: "사주로 찾는 나의 색." },
        { file: "c-color.webp", title: "나의 컬러칩", caption: "일간의 기운이 나의 색이 됩니다. 색 이름과 번호, 사주의 온도까지." },
        { file: "c-elements.webp", title: "오행의 균형", caption: "강한 기운과 부족한 기운, 곁에 두면 좋은 색." },
        { file: "c-tengods.webp", title: "타고난 성향", caption: "열 가지 역할을 다섯 갈래로 묶어 읽습니다." },
        { file: "c-price.webp", title: "상품", caption: "기본 풀이는 무료. 깊이 보고 싶은 주제만 한 장씩." },
        { file: "c-dict.webp", title: "명리사전", caption: "명식의 글자를 눌러 뜻을 확인합니다." },
      ],
      features: [
        { title: "시간까지 담은 명식", text: "양력과 음력, 태어난 시각과 지역의 태양시까지 반영해 명식을 세웁니다." },
        { title: "컬러칩 한 장", text: "타고난 기운을 색 이름과 번호, 사주의 온도로. 저장하고 나누기 좋은 한 장으로 전합니다." },
        { title: "정직한 표기", text: "일반 설명인지, 전문가 검수를 거쳤는지 해석마다 밝힙니다." },
        { title: "조심스러운 정보", text: "입력한 정보는 암호화해 저장하고, 분석 외의 목적으로 쓰지 않습니다." },
      ],
      // price에 "4,900원"처럼 적으면 표시됩니다. null이면 "출시 시 공개".
      plans: [
        { title: "기본 사주 풀이", price: "0원", text: "컬러칩, 명식, 일간 성향, 오행 균형, 십성, 대운, 신년운세 12개월까지 카드로 전부." },
        { title: "주제별 사주 1회권", price: "990원", text: "연애 · 커리어 · 재물 타이밍 등 열네 가지 주제 중 하나를 엽니다." },
        { title: "3회권 · 5회권", price: "2,670원 · 4,200원", text: "10%, 15% 할인. 남은 장은 다른 주제, 다른 사주에도." },
        { title: "질문권 5회", price: "990원", text: "내 사주를 근거로 답하는 질문 다섯 번." },
        { title: "월 구독", price: "9,900원<small>/월</small>", text: "고른 두 요일 아침, 그날의 일진과 내 명식을 맞대어 읽은 풀이. 언제든 해지." },
      ],
      roadmap: [
        { title: "기획", text: "명리 계산 원칙과 해석의 어조 정의" },
        { title: "시제품", text: "사주 · 궁합 · 명리사전 웹 버전 동작" },
        { title: "베타 테스트", text: "전문가 검수, 기기 간 기록 복구" },
        { title: "정식 출시", text: "웹과 앱 마켓 공개" },
      ],
      roadmapNow: 2,
      ctaTitle: "당신의 기운을 먼저 읽어 보세요.",
      ctaText: "베타 테스터로 함께하거나, 인연록의 다음 단계를 함께 그리고 싶다면 연락 주세요.",
    },
  },
  {
    slug: "pet",
    title: "펫 키우기 앱",
    tagline: "사진 한 장에서 태어나는, 손안의 작은 친구.",
    stage: 2,
    why: "곁에 있는 아이와의 시간은 늘 모자라고, 보호소의 많은 아이들은 아직 이름을 기다립니다. 사진 한 장으로 시작하는 작은 돌봄이 곁의 아이를 더 자주 떠올리게 하고, 기다리는 아이에게 한 번 더 눈길이 머물게 하기를 바랍니다.",
    tests: [
      "사진 한 장으로 '우리 아이 같다'는 마음이 생기는가",
      "하루 몇 분의 돌봄이 다음 날 다시 찾게 만드는가",
      "앨범에 쌓인 기억이 오래 머무는 이유가 되는가",
      "어떤 꾸미기 아이템에 기꺼이 값을 치르는가",
    ],
    next: "핵심 돌봄 흐름을 완성하고 내부 시험을 시작합니다.",
    app: {
      intro: "강아지 사진을 찍으면, 그 아이를 꼭 닮은 픽셀 캐릭터가 태어납니다. 간식을 건네고, 함께 걷고, 이름을 부르며 하루 몇 분의 다정함을 쌓아 갑니다.",
      heroScreen: 0,
      taste: "pet",
      flowTitle: "사진 한 장에서",
      flow: [
        { title: "찍는다", text: "함께 사는 아이, 보호소에서 만난 아이. 사진 한 장이면 충분합니다." },
        { title: "태어난다", text: "털 색과 무늬, 귀 모양까지 닮은 픽셀 캐릭터로 다시 그려집니다." },
        { title: "함께한다", text: "돌봄, 산책, 앨범. 함께한 날이 하루하루 쌓여 갑니다." },
      ],
      screens: [
        { file: "care.webp", title: "돌봄", caption: "간식을 건네면, 꼬리로 답합니다." },
        { file: "call.webp", title: "부르기", caption: "이름을 부르면 고개를 돌려 바라봅니다." },
        { file: "walk.webp", title: "산책", caption: "사진관 앞 골목처럼, 익숙한 동네를 함께 걷습니다." },
        { file: "album.webp", title: "앨범", caption: "함께한 순간은 한 장의 사진으로 남습니다." },
      ],
      features: [
        { title: "꼭 닮은 얼굴", text: "어디에도 없는, 내 아이를 닮은 단 하나의 캐릭터." },
        { title: "짧고 다정한 하루", text: "몇 번의 손길이면 충분합니다. 부담 없이 매일 돌아오는 리듬." },
        { title: "쌓이는 기억", text: "함께한 날수와 순간들이 앨범에 조용히 남습니다." },
        { title: "입히는 즐거움", text: "모자, 안경, 목도리. 돌봄으로 모은 발자국과 친밀도로 얻고, 특별한 옷은 직접 골라 소장합니다." },
      ],
      // 앱 안의 꾸미기 아이템으로 수익을 냅니다. price에 "1,200원"처럼 적으면 표시됩니다.
      plans: [
        { title: "기본 돌봄", price: "0원", text: "캐릭터 만들기, 돌봄, 산책, 앨범. 발자국과 친밀도로 얻는 기본 아이템." },
        { title: "프리미엄 아이템", price: null, text: "왕관, 화관처럼 특별한 꾸미기 아이템을 하나씩 구매해 소장합니다. 구매 전 미리 입혀 볼 수 있습니다." },
        { title: "시즌 한정 의상", price: null, text: "계절마다 바뀌는 한정 의상 묶음. 겨울 목도리부터 시작합니다." },
      ],
      roadmap: [
        { title: "기획", text: "사진에서 캐릭터로, 핵심 경험 정의" },
        { title: "시제품", text: "돌봄 · 산책 · 앨범 화면과 흐름 구현" },
        { title: "베타 테스트", text: "소수의 보호자와 함께 다듬기" },
        { title: "정식 출시", text: "앱 마켓 공개" },
      ],
      roadmapNow: 1,
      ctaTitle: "가장 먼저 만나 보세요.",
      ctaText: "베타 테스터로 함께하거나, 이 프로젝트의 다음 단계를 함께 그리고 싶다면 연락 주세요.",
    },
  },
  {
    slug: "trade",
    title: "중소기업 해외 무역 서비스",
    kind: "무역 업무 서비스",
    tagline: "작은 제조사의 수출과 수입을, 한 화면에서.",
    stage: 2,
    why: "작은 제조사에게 수출은 서류와 관세, 물류가 얽힌 높은 벽입니다. 담당자 한두 사람이 메일과 엑셀, 전화로 관세사와 포워더, 바이어 사이를 잇습니다. 문의부터 서류, 통관, 선적, 대금까지를 한 흐름으로 묶고, 해외 바이어는 같은 거래를 자기 나라의 도착 원가로 확인하게 합니다.",
    tests: [
      "자동으로 만든 서류와 계산을 실무자가 믿고 쓸 수 있는가",
      "같은 화면을 보는 것만으로 오가는 메일과 전화가 줄어드는가",
      "바뀌는 관세와 규제를 얼마나 빨리 담아낼 수 있는가",
    ],
    next: "시연용 프로토타입으로 제조사·바이어 인터뷰를 진행합니다.",
    app: {
      frame: "browser",
      url: "LEESSI LAB · 무역 업무 시연판",
      intro: "견적 문의부터 서류, 수출신고, 선적, 대금까지. 기한이 가까운 일부터 알려 주고, 서류는 한 번 적은 거래 정보로 만듭니다. 해외 바이어는 같은 거래를 자기 나라 기준의 도착 원가와 준비 상태로 봅니다.",
      demo: {
        href: "https://raw.githack.com/leessilab-web/leessilab-showcase/main/index.html",
        label: "프로토타입 직접 써 보기",
        note: "브라우저에서 바로 동작하는 시연판입니다. 로그인 화면의 시연용 계정으로 들어갈 수 있습니다.",
      },
      heroScreen: "lane",
      flowTitle: "문의에서 대금까지",
      flow: [
        { title: "받는다", text: "여러 나라 말로 온 바이어 문의를, 버튼 하나로 수출 건으로 옮깁니다." },
        { title: "챙긴다", text: "단계마다 누가, 무엇을, 언제까지. 관세사와 포워더의 일까지 기한으로 보입니다." },
        { title: "마친다", text: "서류는 자동으로, 선적과 대금 확인까지 한 흐름 안에서 끝냅니다." },
      ],
      screensNote: "시연용 프로토타입 화면입니다. 회사명, 금액, 세율은 모두 예시 데이터입니다.",
      screenGroups: [
        {
          title: "수출 — 한국 제조사",
          screens: [
            { file: "today.jpg", title: "오늘 할 일", caption: "수출과 수입의 할 일을 기한이 가까운 순서로. 누르면 그 단계로 바로 갑니다." },
            { file: "inquiry.jpg", title: "바이어 문의", caption: "영어, 중국어, 독일어로 온 문의를 그대로 수출 건으로 옮깁니다." },
            { file: "lane.jpg", title: "수출 건", caption: "우리 쪽과 바이어 쪽, 바다를 사이에 둔 한 줄의 진행 상황." },
            { file: "docs.jpg", title: "서류", caption: "상업송장과 포장명세서를 자동으로 작성하고, 빠진 칸은 짚어 줍니다." },
          ],
        },
        {
          title: "수입 — 해외 바이어와 국내 제조사",
          screens: [
            { file: "catalog.jpg", title: "제품 찾기", caption: "한국 공급사의 제품을 자기 나라에 도착하는 가격으로 봅니다." },
            { file: "verdict.jpg", title: "수입 판정", caption: "지금 사는 단가와 비교해, 수입할 만한지를 한 줄로 답합니다." },
            { file: "cost.jpg", title: "도착 원가", caption: "운임, 보험, 관세, 수수료까지 항목마다 근거를 붙여 나눕니다." },
            { file: "sourcing.jpg", title: "소싱", caption: "해외 부품을 한국 도착 원가와 수입 규제까지 함께 비교합니다." },
          ],
        },
      ],
      features: [
        { title: "기한을 먼저", text: "선적 기한, 관세 납부일처럼 놓치기 쉬운 날짜를 할 일로 바꿉니다." },
        { title: "서류는 한 번만", text: "한 번 적은 거래 정보로 여러 서류를 만들고, 서류 사이의 불일치를 찾아냅니다." },
        { title: "양쪽이 같은 사실을", text: "제조사와 바이어가 같은 거래를 각자의 언어와 기준으로 봅니다." },
        { title: "근거를 밝히는 계산", text: "세율과 비용마다 기준일과 출처를 남기고, 확인이 필요한 값은 그렇게 표시합니다." },
      ],
      roadmap: [
        { title: "기획", text: "수출입 업무 흐름과 나라별 규정 정리" },
        { title: "프로토타입", text: "수출 · 수입 양방향 시연판, 예시 데이터로 동작" },
        { title: "현장 검증", text: "제조사 · 바이어 인터뷰와 시범 운영" },
        { title: "연동", text: "관세사 · 포워더 · 은행 시스템과 연결" },
      ],
      roadmapNow: 1,
      ctaTitle: "함께 시험해 볼 제조사와 바이어를 찾습니다.",
      ctaText: "수출입 업무를 맡고 계신 실무자라면 시범 사용으로, 이 서비스의 다음 단계를 함께 그리고 싶다면 투자 · 제휴로 연락 주세요.",
      ctaButtons: ["시범 사용 신청", "투자 · 제휴 문의"],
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
    ["/store/", "스토어", "store"],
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
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script>document.documentElement.classList.remove("no-js")</script>
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${INFO.name} 홈">${logo()}<span>${INFO.name}</span></a>
    <nav class="nav" aria-label="주 메뉴">${nav}${path.startsWith("/store/bori") ? "" : '<a class="nav-cta" href="/store/bori/#notify">보리 사전예약</a>'}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div>
      <a class="brand" href="/">${logo()}<span>${INFO.name}</span></a>
      <p>상호 ${INFO.name} <i class="sep"></i> 대표 ${INFO.ceo} <i class="sep"></i> 사업자등록번호 ${INFO.bizNo}</p>
      ${INFO.mailOrderNo ? `<p>통신판매업신고 ${INFO.mailOrderNo} <a class="u" href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a></p>` : ""}
      <p>${INFO.address}</p>
      <p>대표번호 <a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>${INFO.email ? ` <i class="sep"></i> <a href="mailto:${INFO.email}">${INFO.email}</a>` : ""} <i class="sep"></i> 개인정보 보호책임자 ${INFO.privacyOfficer}</p>
      <p class="legal"><a href="/terms/">이용약관</a><a href="/privacy/"><b>개인정보처리방침</b></a><a href="/refund/">환불정책</a></p>
      <p style="margin-top:14px">©${new Date().getFullYear()} ${INFO.name} ${INFO.en}</p>
    </div>
    <nav aria-label="바닥 메뉴"><a href="/lab/">연구실</a><a href="/projects/">프로젝트</a><a href="/store/">스토어</a><a href="/contact/">문의</a></nav>
  </div>
</footer>
<script src="/assets/site.js" defer></script>
${body.includes('data-taste="saju"') ? `<script src="/assets/taste.js?v=${TASTE_V}" defer></script>\n` : ""}${body.includes('data-taste="pet"') ? `<script src="/assets/pet.js?v=${PET_V}" defer></script>\n` : ""}</body>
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
      (p) => `<li><a href="/projects/${p.slug}/"><span class="t">${p.title}${p.kind ? `<span class="k"> · ${p.kind}</span>` : ""}<span class="d">${p.tagline}</span></span>${stageBar(p.stage)}${ARROW}</a></li>`
    )
    .join("\n  ")}
</ul>`;

// ---------------------------------------------------------------- 맛보기 (동작은 assets/taste.js)
const tasteSaju = (more) => `
<div class="taste-card taste-saju" data-taste="saju">
  <p class="taste-kicker">인연록 · 맛보기</p>
  <h3>나의 일주 읽어 보기</h3>
  <p class="taste-lead">태어난 날의 기둥, 일주(日柱)는 사주에서 ‘나’를 뜻합니다. 양력 생년월일을 골라 보세요.</p>
  <form class="saju-form">
    <select name="y" aria-label="태어난 해"></select><select name="m" aria-label="태어난 달"></select><select name="d" aria-label="태어난 날"></select>
    <button class="btn" type="submit">읽어 보기</button>
  </form>
  <div class="saju-out" aria-live="polite" hidden></div>
  <p class="taste-note">입력한 날짜는 이 화면 안에서만 계산되며, 어디에도 저장하거나 보내지 않습니다. 일주 계산은 실제 명리 방식이고, 풀이는 맛보기용 예시 문장입니다. 인연록 앱은 태어난 시각과 절기까지 반영해 네 기둥 전체를 읽습니다.</p>
  ${more ? `<p class="taste-more"><a href="/projects/saju/">인연록 자세히 보기 ${ARROW}</a></p>` : ""}
</div>`;

const tastePet = (more) => `
<div class="pet-feature" data-taste="pet">
  <div class="pet-copy">
    <p class="taste-kicker">펫 키우기 · 맛보기</p>
    <h3>보리와 하루 보내기</h3>
    <p class="taste-lead">개발 중인 앱을 그대로 옮겨 온 체험판입니다. 휴대폰 화면 속 보리를 직접 돌봐 보세요.</p>
    <ul class="pet-list">
      <li><b>홈</b><span>밥그릇, 공, 침대를 눌러 밥을 주고, 놀아 주고, 재웁니다. 매일 바뀌는 오늘의 미션도 있습니다.</span></li>
      <li><b>산책</b><span>사진관 앞 골목을 걸으며 발자국과 꽃을 줍고, 동네 친구를 만나 인사합니다.</span></li>
      <li><b>옷장</b><span>모은 발자국으로 옷을 사고, 프리미엄 의상은 미리 입어 봅니다.</span></li>
      <li><b>앨범</b><span>찍은 사진과 함께, 함께한 하루하루가 일기로 남습니다.</span></li>
    </ul>
    <div class="pet-rename"><label>이름 지어 주기 <input type="text" maxlength="6" value="보리" autocomplete="off"></label><button type="button" class="pet-reset">처음부터</button></div>
    <p class="taste-note">진행 상황은 이 브라우저에만 저장되어 다음에 와도 이어집니다. 앱에서는 사진 한 장으로 우리 아이를 꼭 닮은 캐릭터가 태어나고, 꾸미기 아이템은 앱 안에서 구매합니다.</p>
    ${more ? `<p class="taste-more"><a href="/projects/pet/">펫 키우기 자세히 보기 ${ARROW}</a></p>` : ""}
  </div>
  <div class="pet-phone"><div class="pp-screen pet-app"><noscript><img src="/assets/projects/pet/care.webp" alt="펫 키우기 돌봄 화면"></noscript></div></div>
</div>`;
const TASTES = { saju: tasteSaju, pet: tastePet };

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

// ---------------------------------------------------------------- 첫 화면 (2026-12 개편: 실제 화면을 크게, 출시 예정인 보리를 맨 앞에)
const B = "/assets/store/bori/pc/";
const BORI_SLIDES = ["pc-gift", "pc-made", "pc-coffee", "pc-party", "pc-closet"];
const homeHero = `
<section class="dark hero hero2">
  <div class="wrap">
    <div class="h-copy">
      <p class="eyebrow">LEESSI LAB · B1 Studio</p>
      <h1>작게 만들고,<br>직접 써 보고,<br><em>될 것만 키웁니다.</em></h1>
      <p class="lead">이씨연구실은 지하 1층 작은 공간에서 앱과 서비스를 직접 만들고 시험하는 연구실입니다. 지금 네 가지를 만들고 있고, 그중 하나가 곧 세상에 나갑니다.</p>
      <div class="h-acts">
        <a class="btn lamp" href="/store/bori/#notify">보리와 하루 무료 사전예약 ${ARROW.replace('class="arrow"', "")}</a>
        <a class="h-link" href="#now">만들고 있는 것 보기</a>
      </div>
    </div>
    ${heroScene}
  </div>
  <a class="h-now" href="/store/bori/">
    <img src="${B}pc-gift.webp" alt="" width="1200" height="900" decoding="async">
    <span><small>곧 출시 · 설치 무료</small><b>보리와 하루</b><em>PC 바탕화면에 사는 작은 강아지</em></span>
    ${ARROW}
  </a>
</section>`;

const featBori = `
<article class="feat feat-bori reveal">
  <a class="feat-media" href="/store/bori/" aria-label="보리와 하루 자세히 보기">
    <span class="monitor"><span class="slides">${BORI_SLIDES.map((n, i) => `<img src="${B}${n}.webp" alt="" width="1200" height="900"${i ? ' loading="lazy"' : ""} decoding="async">`).join("")}</span></span>
  </a>
  <div class="feat-copy">
    <p class="feat-tag"><i></i>곧 출시 · 설치 · 기본 이용 무료</p>
    <h3>보리와 하루</h3>
    <p class="feat-sub">PC 바탕화면에 사는 작은 강아지</p>
    <p>엑셀을 켜면 커피를 타 오고, 회의가 끝나면 수고했다고 말해 주는 강아지. 대화로 부탁하면 세상에 하나뿐인 아이템을 만들어 선물할 수 있어요. 안드로이드 휴대폰에서도 같이 지냅니다.</p>
    <ul class="feat-points"><li><b>AI 대화</b>갖고 싶은 걸 직접 만들어 줘요</li><li><b>눈치</b>하는 일에 따라 반응해요</li><li><b>기록</b>도감 · 미션 · 다이어리</li></ul>
    <div class="feat-acts"><a class="btn lamp" href="/store/bori/#notify">무료 사전예약 ${ARROW.replace('class="arrow"', "")}</a><a class="h-link" href="/store/bori/">영상으로 보기</a></div>
  </div>
</article>`;

const featSaju = (p) => `
<article class="feat feat-card reveal">
  <a class="feat-media phones" href="/projects/saju/" aria-label="인연록 자세히 보기">
    <img src="/assets/projects/saju/c-home.webp" alt="인연록 첫 화면" width="780" height="1688" loading="lazy" decoding="async">
    <img src="/assets/projects/saju/c-color.webp" alt="인연록 컬러칩 화면" width="375" height="812" loading="lazy" decoding="async">
  </a>
  <div class="feat-copy">
    ${stageBar(p.stage)}
    <h3>인연록 <span class="han">人緣錄</span></h3>
    <p>${p.tagline}</p>
    <div class="feat-acts"><a class="h-link" href="/projects/saju/">프로젝트 보기</a><a class="h-link" href="/store/saju/">스토어</a></div>
  </div>
</article>`;

const featTrade = (p) => `
<article class="feat feat-card reveal">
  <a class="feat-media browserish" href="/projects/trade/" aria-label="무역 서비스 자세히 보기">
    <span class="bar"><i></i><i></i><i></i></span>
    <img src="/assets/projects/trade/lane.jpg" alt="무역 업무 시연판 수출 건 화면" width="1920" height="1200" loading="lazy" decoding="async">
  </a>
  <div class="feat-copy">
    ${stageBar(p.stage)}
    <h3>중소기업 해외 무역 서비스</h3>
    <p>${p.tagline}</p>
    <div class="feat-acts"><a class="h-link" href="/projects/trade/">프로젝트 보기</a><a class="h-link" href="${p.app.demo.href}" target="_blank" rel="noopener">시연판 써 보기</a></div>
  </div>
</article>`;

const featPet = (p) => `
<a class="feat-row reveal" href="/projects/pet/">
  <img src="/assets/projects/pet/care.webp" alt="" width="853" height="1844" loading="lazy" decoding="async">
  <span class="t">${p.title}<span class="d">${p.tagline}</span></span>
  ${stageBar(p.stage)}
  ${ARROW}
</a>`;

const homeSteps = `
<ol class="h-steps">
  <li><span class="n">01</span><h3>떠올린다</h3><p>소파에 앉아 나눈 이야기 중, 직접 써 보고 싶은 것을 고릅니다.</p></li>
  <li><span class="n">02</span><h3>만든다</h3><p>계획서보다 먼저, 손에 잡히는 시제품을 짧게 만듭니다.</p></li>
  <li><span class="n">03</span><h3>써 본다</h3><p>실제 사람에게 써 보게 하고, 숫자와 반응을 그대로 기록합니다.</p></li>
  <li><span class="n">04</span><h3>키운다</h3><p>반응이 확인된 것만 사업으로 키우고, 나머지는 배움으로 남깁니다.</p></li>
</ol>`;

const P_ = (slug) => PROJECTS.find((p) => p.slug === slug);
pages["/"] = layout({
  path: "/",
  title: "",
  description: "이씨연구실은 지하 1층 작은 공간에서 앱과 서비스를 직접 만들고 시험해, 될 것만 사업으로 키우는 연구실입니다. 곧 출시: PC 바탕화면 강아지 보리와 하루.",
  current: "",
  body: `
${homeHero}

<section class="section h-now-sec" id="now">
  <div class="wrap">
    <header class="h-head reveal"><p class="kicker">Now in the Lab</p><h2>지금 연구실에서<br>만들고 있는 것</h2><p>모두 실제로 동작하는 화면입니다.</p></header>
    ${featBori}
    <div class="feat-pair">${featSaju(P_("saju"))}${featTrade(P_("trade"))}</div>
    ${featPet(P_("pet"))}
  </div>
</section>

<section class="section taste">
  <div class="wrap">
    <header class="h-head reveal"><p class="kicker">Try it here</p><h2>직접 만져 보기</h2><p>개발 중인 앱을 이 자리에서 바로 써 볼 수 있습니다.</p></header>
    <div class="reveal">${tastePet(true)}</div>
    <div class="taste-row reveal">${tasteSaju(true)}</div>
  </div>
</section>

<section class="section h-way">
  <div class="wrap">
    <header class="h-head reveal"><p class="kicker">How we work</p><h2>크게 계획하기보다,<br>작게 만들어 확인합니다.</h2></header>
    <div class="reveal">${homeSteps}</div>
  </div>
</section>

${spaceBand()}

<section class="h-cta">
  <div class="wrap">
    <a class="h-cta-card dark-card reveal" href="/store/bori/#notify"><p class="kicker">Coming soon</p><h2>보리와 하루,<br>가장 먼저 만나기</h2><p>설치와 기본 이용은 무료예요. 사전예약하시면 출시하는 날 가장 먼저 알려 드립니다.</p><span class="btn lamp">무료 사전예약 ${ARROW.replace('class="arrow"', "")}</span></a>
    <a class="h-cta-card reveal" href="/contact/"><p class="kicker">Work with us</p><h2>함께 시험해 볼<br>것이 있다면</h2><p>협업 제안, 테스터 참여, 제휴 문의 모두 반갑습니다. 연구실 소파에 앉아 이야기해도 좋습니다.</p><span class="btn">문의하기 ${ARROW.replace('class="arrow"', "")}</span></a>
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
    <ol class="steps reveal" style="--cols:3">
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
  description: "이씨연구실에서 지금 만들고 있는 프로젝트 — 보리와 하루, 사주 앱, 펫 키우기 앱, 중소기업 해외 무역 서비스.",
  current: "projects",
  body: `
${pageHead("프로젝트", `지금 연구실에서 만들고 있는 ${["한", "두", "세", "네", "다섯"][PROJECTS.length] ?? PROJECTS.length + 1} 가지.`)}

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>개발 중</h2><p>단계: ${STAGES.join(" → ")}</p></div>
    <div class="reveal">
      <a class="proj-launch" href="/store/bori/"><img src="/assets/store/bori/pc/pc-gift.webp" alt="보리와 하루 PC 화면" width="1200" height="900" loading="lazy"><span><small>곧 출시 · 설치 무료</small><b>보리와 하루</b><em>PC 바탕화면과 휴대폰 홈 화면에 사는 작은 강아지</em></span>${ARROW}</a>
      ${projectRows(PROJECTS)}
    </div>
  </div>
</section>`,
});

const phone = (src, alt, eager = false) =>
  `<figure class="phone"><img src="${src}" alt="${alt}" width="853" height="1844"${eager ? "" : ' loading="lazy"'} decoding="async"></figure>`;

// 데스크톱 웹 서비스용 브라우저 프레임 (캡처: 1280×800 @1.5x)
const browser = (url) => (src, alt, eager = false) =>
  `<figure class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">${url}</span></span><img src="${src}" alt="${alt}" width="1920" height="1200"${eager ? "" : ' loading="lazy"'} decoding="async"></figure>`;

const mailto = (subject) => `mailto:${INFO.email}?subject=${encodeURIComponent(subject)}`;

function appPage(p, nextP) {
  const a = p.app;
  const wide = a.frame === "browser";
  const frame = wide ? browser(a.url) : phone;
  const img = (s) => `/assets/projects/${p.slug}/${s.file}`;
  const groups = a.screenGroups ?? [{ screens: a.screens }];
  const all = groups.flatMap((g) => g.screens);
  const hero = typeof a.heroScreen === "string" ? all.find((s) => s.file.startsWith(a.heroScreen)) : all[a.heroScreen ?? 0];
  const [cta1, cta2] = a.ctaButtons ?? ["베타 테스터 신청", "투자 · 제휴 문의"];
  const demoBtn = a.demo
    ? `<p class="demo"><a class="btn" href="${a.demo.href}" target="_blank" rel="noopener">${a.demo.label} ${ARROW.replace('class="arrow"', "")}</a></p>`
    : "";
  return `
<section class="dark app-hero${wide ? " wide" : ""}">
  <div class="wrap">
    <div class="copy">
      <div>
        <p class="eyebrow">LEESSI LAB · ${p.kind ?? "Project"}</p>
        <h1>${p.title}</h1>
        <p class="tag">${p.tagline}</p>
      </div>
      <div>
        <p class="intro">${a.intro}</p>
        ${stageBar(p.stage)}
        ${demoBtn}
      </div>
    </div>
    <div class="visual">${frame(img(hero), `${p.title} ${hero.title} 화면`, true)}</div>
  </div>
</section>

${a.taste ? `
<section class="section taste taste-one">
  <div class="wrap split">
    <div class="label reveal"><h2>맛보기</h2><p>앱의 한 장면을 이 자리에서 직접 써 보세요.</p></div>
    <div class="reveal">${TASTES[a.taste](false)}</div>
  </div>
</section>
` : ""}
<section class="section app-flow">
  <div class="wrap split">
    <div class="label reveal"><h2>${a.flowTitle}</h2></div>
    <ol class="steps reveal" style="--cols:${a.flow.length}">
      ${a.flow.map((f, i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${f.title}</h3><p>${f.text}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="label reveal" style="margin-bottom:clamp(48px,6vw,80px)"><h2 style="font-family:var(--serif-display);font-weight:400;font-size:clamp(21px,2vw,26px);margin:0">화면</h2><p>${a.screensNote ?? "실제 개발 중인 앱 화면입니다."}</p></div>
    ${groups.map((g) => `${g.title ? `<h3 class="screens-group reveal">${g.title}</h3>` : ""}
    <ul class="screens${wide ? " wide" : ""} reveal">
      ${g.screens.map((s) => `<li>${wide ? `<a class="zoom" href="${img(s)}" target="_blank" rel="noopener" title="크게 보기">` : ""}${frame(img(s), `${p.title} ${s.title} 화면`)}${wide ? "</a>" : ""}<h3>${s.title}</h3><p>${s.caption}</p></li>`).join("\n      ")}
    </ul>`).join("\n")}
    ${a.demo ? `<p class="screens-demo reveal"><a href="${a.demo.href}" target="_blank" rel="noopener">${a.demo.label} ${ARROW}</a><span>${a.demo.note}</span></p>` : ""}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>핵심 경험</h2></div>
    <ol class="steps reveal${a.features.length === 4 ? ` two"` : `" style="--cols:${a.features.length}"`}>
      ${a.features.map((f) => `<li><h3 style="margin-top:0">${f.title}</h3><p>${f.text}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

${a.plans ? `
<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>요금</h2><p>부가세 포함 가격입니다.</p></div>
    <div class="reveal">
      <ul class="plans">
        ${a.plans.map((pl) => `<li><h3>${pl.title}</h3><p class="price">${pl.price ?? "출시 시 공개"}</p><p>${pl.text}</p></li>`).join("\n        ")}
      </ul>
      <p class="plans-note">유료 상품의 내용, 가격, 청약철회 제한 여부는 결제 전에 결제 화면에서 다시 안내합니다. 환불 기준은 <a href="/refund/">환불정책</a>을 따릅니다.</p>
    </div>
  </div>
</section>` : ""}

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>왜 만드는가</h2></div>
    <div class="prose reveal">
      <p>${p.why}</p>
      <h2>무엇을 확인하려 하는가</h2>
      <ul>${p.tests.map((t) => `<li>${t}</li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>로드맵</h2><p>지금 위치를 표시했습니다.</p></div>
    <ol class="roadmap reveal">
      ${a.roadmap.map((r, i) => `<li class="${i < a.roadmapNow ? "done" : i === a.roadmapNow ? "now" : ""}"><span class="k">${i < a.roadmapNow ? "완료" : i === a.roadmapNow ? "진행 중" : "예정"}</span><h3>${r.title}</h3><p>${r.text}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="dark app-cta">
  <div class="wrap reveal">
    <div>
      <h2>${a.ctaTitle}</h2>
      <p>${a.ctaText}</p>
    </div>
    <div class="actions">
      <a class="btn" href="${mailto(`[${p.title}] ${cta1.replace(/ · /g, "·")}`)}">${cta1}</a>
      <a class="btn" href="${mailto(`[${p.title}] ${cta2.replace(/ · /g, "·")}`)}">${cta2}</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label"><h2>다음 프로젝트</h2></div>
    ${projectRows([nextP])}
  </div>
</section>`;
}

for (const p of PROJECTS) {
  const idx = PROJECTS.indexOf(p);
  const nextP = PROJECTS[(idx + 1) % PROJECTS.length];
  pages[`/projects/${p.slug}/`] = layout({
    path: `/projects/${p.slug}/`,
    title: p.title,
    description: `${p.title} — ${p.tagline} 이씨연구실 프로젝트.`,
    current: "projects",
    body: p.app ? appPage(p, nextP) : `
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
    <div class="label"><h2>다음 프로젝트</h2></div>
    ${projectRows([nextP])}
  </div>
</section>`,
  });
}

// ---------------------------------------------------------------- 스토어 (상품 데이터: tools/store.mjs)
const won = (n) => n.toLocaleString("ko-KR") + "원";
const buyBtn = (id, label = "구매하기") => `<a class="btn buy" href="/store/order/?item=${id}">${label} ${ARROW.replace('class="arrow"', "")}</a>`;
const storeCard = (p) => `
<li class="shop-card reveal">
  <a class="shop-img${p.phone ? " is-phone" : ""}" href="/store/${p.slug}/">${p.phone ? phone(p.cover, `${p.name} 화면`) : `<img src="${p.cover}" alt="${p.name} 대표 이미지" width="1260" height="1000" loading="lazy" decoding="async">`}</a>
  <div class="shop-body">
    <p class="k">${p.kind}</p>
    <h2><a href="/store/${p.slug}/">${p.name}</a></h2>
    <p class="d">${p.tagline}</p>
    <p class="price">${p.presale ? `<small class="soon">출시 예정</small> ` : ""}${p.from}</p>
    <p class="acts"><a class="btn" href="/store/${p.slug}/">자세히 보기 ${ARROW.replace('class="arrow"', "")}</a></p>
  </div>
</li>`;

pages["/store/"] = layout({
  path: "/store/",
  title: "스토어",
  description: `${INFO.name} 스토어 — ${PRODUCTS.map((p) => p.name).join(", ")}.`,
  current: "store",
  body: `
${pageHead("스토어", "연구실에서 만든 것을, 쓰는 분께.")}

<section class="section">
  <div class="wrap">
    <ul class="shop-grid">${PRODUCTS.map(storeCard).join("")}
    </ul>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>구매 안내</h2></div>
    <dl class="kv reveal">
      <dt>가격</dt><dd>모든 가격은 부가세 포함입니다.</dd>
      <dt>결제</dt><dd>신용 · 체크카드, 간편결제</dd>
      <dt>제공</dt><dd>디지털 상품으로, 결제 완료 즉시 화면과 이메일로 제공합니다. 배송은 없습니다.</dd>
      <dt>환불</dt><dd>사용 전이면 7일 이내 전액 환불합니다. 자세한 기준은 <a class="u" href="/refund/">환불정책</a>을 따릅니다.</dd>
      <dt>문의</dt><dd><a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a> · <a href="mailto:${INFO.email}">${INFO.email}</a></dd>
    </dl>
  </div>
</section>`,
});

// 출시 전: 알림 신청 버튼 · 기다릴게요 · 반응 기록 (서버: leessilab-signal)
const notifyBtn = (label = "출시 알림 받기") => `<a class="btn buy" href="#notify" data-go="notify">${label} ${ARROW.replace('class="arrow"', "")}</a>`;
const chipSet = (name, legend, opts, hint) => opts.length ? `<fieldset class="chips"><legend>${legend}${hint ? ` <em>${hint}</em>` : ""}</legend>${opts.map((o) => `<label><input type="radio" name="${name}" value="${o}"><span>${o}</span></label>`).join("")}</fieldset>` : "";
const notifySection = (p) => `
<section class="section notify-sec" id="notify">
  <div class="wrap split">
    <div class="label reveal"><h2>${p.notify.title}</h2><p>${p.notify.lead}</p></div>
    <form class="notify reveal" id="notifyForm" novalidate>
      <div class="field-row">
        <label class="field"><span>이메일</span><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.com"></label>
        <label class="field"><span>휴대폰 번호 (문자)</span><input type="tel" name="phone" autocomplete="tel" inputmode="numeric" placeholder="010-0000-0000" maxlength="13"></label>
      </div>
      <p class="field-hint">둘 중 하나만 적어도 괜찮아요. 둘 다 적으면 두 곳 모두로 알려 드려요.</p>
      ${chipSet("platform", "어디서 쓰고 싶으세요?", p.notify.platforms, "")}
      ${chipSet("price", p.notify.priceQ || "얼마면 쓰시겠어요?", p.notify.prices, "선택")}
      <label class="check"><input type="checkbox" name="consent"><span><b>[필수]</b> 개인정보 수집 · 이용에 동의합니다<small>항목: 이메일 또는 휴대폰 번호, 고른 답 · 목적: 출시 알림 발송(이메일 · 문자) · 보유: 출시 알림을 보낸 뒤 바로 파기 (신청일로부터 최대 1년) · 동의하지 않을 수 있지만, 그러면 알림을 보내 드릴 수 없어요 · <a href="/privacy/">개인정보처리방침</a></small></span></label>
      <label class="check"><input type="checkbox" name="marketing"><span><b>[선택]</b> 할인 · 이벤트 등 광고성 정보를 받겠습니다<small>받는 방법: 남겨 주신 이메일 · 문자 · 보내는 곳: 이씨연구실 · 보유: 수신 동의를 철회할 때까지 · 동의하지 않아도 출시 알림은 그대로 받으실 수 있어요. 받은 메일과 문자의 수신 거부 안내로 언제든 그만 받을 수 있어요.</small></span></label>
      <div class="notify-acts"><button class="btn buy" type="submit">${p.notify.submit || "알림 신청하기"} ${ARROW.replace('class="arrow"', "")}</button><button class="btn heart" type="button" data-heart>♥ 기다릴게요<span class="n"></span></button></div>
      <p class="msg" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
const signalScript = (slug) => `
<script>
(() => {
  const API = ${JSON.stringify(SIGNAL)}, P = ${JSON.stringify(slug)}, WORD = ${JSON.stringify((PRODUCTS.find((x) => x.slug === slug) || {}).notify?.word || "")};
  const q = new URLSearchParams(location.search), ua = navigator.userAgent, ref = document.referrer;
  let src = (q.get("utm_source") || q.get("src") || sessionStorage.getItem("lsrc") || "").toLowerCase();
  if (!src) src = /Instagram/i.test(ua) ? "instagram" : /KAKAOTALK/i.test(ua) ? "kakao" : /NAVER\\(/i.test(ua) ? "naver"
    : ref && !ref.includes(location.host) ? ((ref.match(/instagram|threads|naver|kakao|google|facebook|youtube/) || [])[0] || new URL(ref).hostname.replace(/^www\\./, "")) : "direct";
  if (src === "ig") src = "instagram";
  sessionStorage.setItem("lsrc", src);
  const send = (kind) => { try { fetch(API + "/e", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ product: P, kind, src }), keepalive: true }).catch(() => {}); } catch (e) {} };
  send("view"); window.lsSend = send;
  let scrolled = false, shot = false;
  addEventListener("scroll", () => { if (!scrolled && scrollY + innerHeight > document.documentElement.scrollHeight * 0.7) { scrolled = true; send("scroll"); } }, { passive: true });
  document.querySelectorAll("[data-go=notify]").forEach((a) => a.addEventListener("click", () => send("buy")));
  document.querySelectorAll(".shots a, .screens li").forEach((a) => a.addEventListener("click", () => { if (!shot) { shot = true; send("shot"); } }));

  const f = document.getElementById("notifyForm"); if (!f) return;
  const msg = f.querySelector(".msg"), hb = f.querySelector("[data-heart]"), hn = hb.querySelector(".n");
  const HK = "lheart_" + P; let typed = false;
  f.addEventListener("input", () => { if (!typed) { typed = true; send("form"); } });
  const paintHeart = () => { if (localStorage.getItem(HK)) { hb.classList.add("on"); hb.firstChild.textContent = "♥ 기다리는 중"; } };
  paintHeart();
  fetch(API + "/count?product=" + P).then((r) => r.json()).then((c) => { const n = (c.heart || 0) + (c.signup || 0); if (n >= 20) hn.textContent = " · " + n.toLocaleString("ko-KR") + "명"; }).catch(() => {});
  hb.addEventListener("click", () => { if (localStorage.getItem(HK)) return; localStorage.setItem(HK, "1"); send("heart"); paintHeart(); msg.textContent = "고마워요. 출시하는 날 바로 알고 싶다면 이메일이나 번호도 남겨 주세요."; });
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = f.email.value.trim(), phone = f.phone.value.replace(/\\D/g, "");
    if (!email && !phone) { msg.textContent = "이메일이나 휴대폰 번호 중 하나는 적어 주세요."; f.email.focus(); return; }
    if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email)) { msg.textContent = "이메일 주소를 확인해 주세요."; f.email.focus(); return; }
    if (phone && !/^01[016789]\\d{7,8}$/.test(phone)) { msg.textContent = "휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)"; f.phone.focus(); return; }
    if (!f.consent.checked) { msg.textContent = "개인정보 수집 · 이용에 동의해 주세요."; return; }
    const pick = (n) => (f.querySelector("input[name=" + n + "]:checked") || {}).value || "";
    const btn = f.querySelector("[type=submit]"); btn.disabled = true; msg.textContent = "보내는 중…";
    try {
      const r = await fetch(API + "/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, phone, product: P, platform: pick("platform"), price: pick("price"), consent: true, marketing: f.marketing.checked, src }) });
      const d = await r.json();
      if (!d.ok) throw 0;
      f.classList.add("done");
      const to = [email, phone && phone.replace(/(\\d{3})(\\d{3,4})(\\d{4})/, "$1-$2-$3")].filter(Boolean).join(", ");
      msg.textContent = d.isNew ? (WORD && d.no ? d.no.toLocaleString("ko-KR") + "번째 " + WORD + " 완료! " : "신청됐어요. ") + "출시하는 날 " + to + "(으)로 가장 먼저 알려 드릴게요." : "이미 신청돼 있어요. 고른 답은 새로 바꿔 두었어요.";
      if (d.mkt) { const sm = document.createElement("small"); sm.textContent = "광고성 정보 수신 동의 완료 · " + d.mktDate.replace(/-/g, ". ") + ". · 이씨연구실 · 언제든 수신을 거부할 수 있어요."; msg.appendChild(sm); }
    } catch (e2) { btn.disabled = false; msg.textContent = "잠시 연결이 안 됐어요. 조금 뒤에 다시 눌러 주세요."; }
  });
})();
</script>`;

// ── 출시 예정 상품: 맨 위 플레이 영상 · 휴대폰 아래 고정 버튼 ───────────
const attr = (o) => JSON.stringify(o).replace(/&/g, "&amp;").replace(/'/g, "&#39;");
const demoHtml = (p) => {
  const d = p.demo;
  const inner = d.video
    ? `<video class="pv-video" src="${d.video}" poster="${d.poster}" muted loop playsinline preload="metadata" data-cues='${attr(d.cues)}'></video>`
    : `<div class="pv-scenes" data-scenes='${attr(d.scenes)}'></div>`;
  const pf = d.pc && d.first === "pc";
  const pc = d.pc ? `<video class="pv-video pv-pc" src="${d.pc.video}" poster="${d.pc.poster}" muted loop playsinline preload="${pf ? "metadata" : "none"}" data-cues='${attr(d.pc.cues)}'></video>` : "";
  const tabs = d.pc ? '<div class="pv-tabs" role="tablist" aria-label="영상 고르기"><button type="button" role="tab" aria-selected="true" data-tab="m">📱 휴대폰 앱</button><button type="button" role="tab" aria-selected="false" data-tab="pc">💻 PC 버전</button></div>' : "";
  const tabsHtml = pf ? tabs.replace('aria-selected="true" data-tab="m">📱 휴대폰 앱</button><button type="button" role="tab" aria-selected="false" data-tab="pc">💻 PC 버전</button>', 'aria-selected="true" data-tab="pc">💻 PC 버전</button><button type="button" role="tab" aria-selected="false" data-tab="m">📱 휴대폰 앱</button>') : tabs;
  return `<figure class="pv${d.video ? " cap-top is-video" : ""}${pf ? " show-pc" : ""}" data-pv>${tabsHtml}<div class="pv-screen">${inner}${pc}<div class="pv-bar"><i></i></div><p class="pv-cap"><span></span></p><button class="pv-play" type="button" aria-label="다시 재생">▶</button>${d.video && d.sound ? '<button class="pv-sound" type="button" aria-pressed="false">소리 켜기</button>' : ""}</div><figcaption data-m="${d.note}"${d.pc ? ` data-pc="${d.pc.note}"` : ""}>${pf ? d.pc.note : d.note}</figcaption></figure>`;
};
const presaleHero = (p) => `<section class="dark app-hero product-hero presale-hero">
  <div class="wrap">
    <div class="ph-head">
      <p class="eyebrow">LEESSI LAB · ${p.kind} · 출시 예정</p>
      <h1>${p.name}</h1>
      <p class="tag">${p.tagline}</p>
    </div>
    <div class="ph-visual">${demoHtml(p)}</div>
    <div class="ph-body">
      <p class="intro">${p.intro}</p>
      <p class="demo">${notifyBtn(p.notify.title)}</p>
      <p class="ph-note">출시하는 날 이메일이나 문자로 가장 먼저 알려 드려요. 신청은 무료예요.</p>
    </div>
  </div>
</section>`;
const highlightsHtml = (p) => `<section class="section hl-sec">
  <div class="wrap">
    <div class="label reveal"><h2>보리랑 할 수 있는 것</h2><p>아래 장면은 모두 실제 앱에서 녹화한 화면이에요.</p></div>
    <ul class="hl-grid reveal">
      ${p.highlights.map((h, i) => `<li class="hl${(h.main ?? i === 0) ? " hl-main" : ""}${h.wide ? " hl-wide" : ""}"><div class="hl-imgs">${h.imgs.map((src) => `<img src="${src}" alt="${p.name} ${h.tag} 장면" width="${h.wide ? 1200 : 720}" height="${h.wide ? 900 : 1280}" loading="lazy" decoding="async">`).join("")}</div><div class="hl-copy"><span class="hl-tag">${h.tag}</span><h3>${h.title}</h3><p>${h.text}</p></div></li>`).join("\n      ")}
    </ul>
  </div>
</section>`;
const stickyCta = (p) => `
<div class="sticky-cta" aria-hidden="true"><div><b>${p.name}</b><span>${(p.notify.sticky || [])[0] || "출시 알림 · 무료로 신청"}</span></div><a class="btn buy" href="#notify" data-go="notify" tabindex="-1">${(p.notify.sticky || [])[1] || "알림 받기"}</a></div>`;
const DEMO_SCRIPT = `
<script>
(() => {
  document.querySelectorAll("[data-pv]").forEach((fig) => {
    const cap = fig.querySelector(".pv-cap span"), bar = fig.querySelector(".pv-bar i");
    const setCap = (t) => { if (cap.textContent === t) return; cap.parentNode.classList.remove("on"); void cap.offsetWidth; cap.textContent = t; if (t) cap.parentNode.classList.add("on"); };
    const seen = (fn) => new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold: 0.3 }).observe(fig);
    const vids = [...fig.querySelectorAll("video")];
    if (vids.length) {
      let v = fig.classList.contains("show-pc") && vids[1] ? vids[1] : vids[0], visible = false;
      const play = () => v.play().then(() => fig.classList.remove("paused")).catch(() => fig.classList.add("paused"));
      const ping = (k) => { try { window.lsSend && window.lsSend(k); } catch (e) {} }, sent = {};
      vids.forEach((x) => { const cues = JSON.parse(x.dataset.cues); x.addEventListener("playing", () => { if (!sent.play) { sent.play = 1; ping("play"); } }); x.addEventListener("timeupdate", () => { if (!sent.w && x.duration && x.currentTime / x.duration > .9) { sent.w = 1; ping("watched"); } if (x !== v) return; const t = x.currentTime; let c = ""; for (const [s, y] of cues) if (t >= s) c = y; setCap(c); bar.style.width = (t / (x.duration || 1)) * 100 + "%"; }); });
      seen((on) => { visible = on; if (on) play(); else v.pause(); });
      fig.querySelector(".pv-play").addEventListener("click", play);
      fig.querySelectorAll(".pv-tabs button").forEach((b) => b.addEventListener("click", () => {
        const pc = b.dataset.tab === "pc", nv = vids[pc ? 1 : 0]; if (nv === v) return;
        fig.querySelectorAll(".pv-tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
        v.pause(); v = nv; fig.classList.toggle("show-pc", pc); if (pc && !sent.pc) { sent.pc = 1; ping("pc"); } setCap(""); bar.style.width = "0%";
        const fc = fig.querySelector("figcaption"); fc.textContent = pc ? fc.dataset.pc : fc.dataset.m;
        if (pc) v.preload = "auto"; v.currentTime = 0; if (visible) play();
      }));
      const snd = fig.querySelector(".pv-sound");
      if (snd) { // 배경 음악: 자동 재생은 소리 없이, 누르면 소리 켜기
        const set = (on) => { vids.forEach((x) => (x.muted = !on)); snd.setAttribute("aria-pressed", on); snd.textContent = on ? "소리 끄기" : "소리 켜기"; fig.classList.toggle("sound-on", on); if (on) { snd.classList.add("used"); v.play().then(() => fig.classList.remove("paused")).catch(() => {}); } };
        snd.addEventListener("click", (e) => { e.stopPropagation(); set(v.muted); });
        vids.forEach((x) => x.addEventListener("click", () => { if (x.muted) set(true); }));
      }
      return;
    }
    const box = fig.querySelector(".pv-scenes"), S = JSON.parse(box.dataset.scenes);
    const PIL = [["丁", "#e8737a"], ["壬", "#4a5fa8"], ["庚", "#cfc8b8"], ["辛", "#cfc8b8"], ["酉", "#d9d3c6"], ["寅", "#7c8b4a"], ["辰", "#c9a46a"], ["亥", "#4a5fa8"]];
    const els = S.map((s) => {
      const el = document.createElement("div"); el.className = "scene";
      if (s.img) el.innerHTML = '<img src="' + s.img + '" alt="" decoding="async">' + (s.tap ? '<i class="tap" style="left:' + s.tap[0] + '%;top:' + s.tap[1] + '%"></i>' : "");
      else if (s.form) el.innerHTML = '<div class="s-form"><b>✱ 인연록</b><h4>내 사주 컬러 찾기</h4><label>이름<span data-t="하늘"></span></label><label>생년월일 · 양력<span data-t="1997. 03. 14"></span></label><label>태어난 시간<span data-t="오전 09 : 30"></span></label><label>태어난 곳<span data-t="서울"></span></label><em>컬러칩 만들기</em></div>';
      else el.innerHTML = '<div class="s-load"><div class="pillars">' + PIL.map((x, i) => '<span style="--i:' + i + ';background:' + x[1] + '">' + x[0] + "</span>").join("") + "</div><p>명식을 세우는 중…</p></div>";
      box.appendChild(el); return el;
    });
    let i = -1, timer = 0, typing = [];
    const type = (el) => {
      typing.forEach(clearTimeout); typing = [];
      const spans = [...el.querySelectorAll("[data-t]")]; spans.forEach((sp) => { sp.textContent = ""; sp.className = ""; });
      let at = 250;
      spans.forEach((sp) => { const txt = sp.dataset.t; typing.push(setTimeout(() => sp.className = "typing", at)); for (let k = 1; k <= txt.length; k++) typing.push(setTimeout(() => (sp.textContent = txt.slice(0, k)), at + k * 85)); at += txt.length * 85 + 160; typing.push(setTimeout(() => (sp.className = ""), at)); });
    };
    const next = () => {
      i = (i + 1) % S.length;
      els.forEach((e, k) => e.classList.toggle("on", k === i));
      const el = els[i]; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
      if (S[i].form) type(el);
      setCap(S[i].cap); bar.style.width = ((i + 1) / S.length) * 100 + "%";
      timer = setTimeout(next, S[i].ms);
    };
    seen((on) => { clearTimeout(timer); if (on) { i = i < 0 ? -1 : i - 1; next(); } });
  });
  // 휴대폰: 아래 고정 '알림 받기' — 맨 위 버튼이 지나가면 보이고, 신청 칸이 보이면 숨김
  const bar = document.querySelector(".sticky-cta"); if (!bar) return;
  let pastHero = false, atForm = false;
  const paint = () => bar.classList.toggle("show", pastHero && !atForm);
  const heroBtn = document.querySelector(".presale-hero .btn.buy"), form = document.getElementById("notify");
  if (heroBtn) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; paint(); }).observe(heroBtn);
  if (form) new IntersectionObserver(([e]) => { atForm = e.isIntersecting; paint(); }, { rootMargin: "0px 0px -30% 0px" }).observe(form);
})();
</script>`;

for (const p of PRODUCTS) {
  const one = p.items.length === 1 ? p.items[0] : null;
  const shotsHtml = p.phone
    ? `<ul class="screens reveal">${p.shots.map((s) => `<li>${phone(s.file, `${p.name} ${s.title} 화면`)}<h3>${s.title}</h3><p>${s.caption}</p></li>`).join("")}</ul>`
    : `<ul class="shots reveal">${p.shots.map((s, i) => `<li${i === 0 ? ' class="wide"' : ""}><a class="zoom" href="${s.file}" target="_blank" rel="noopener" title="크게 보기">${s.m ? `<picture><source media="(max-width: 700px)" srcset="${s.m}" width="1200" height="900">` : ""}<img src="${s.file}" alt="${p.name} ${s.title}" width="1920" height="1080" loading="lazy" decoding="async">${s.m ? "</picture>" : ""}</a><h3>${s.title}</h3><p>${s.caption}</p></li>`).join("")}</ul>`;
  const itemsHtml = `<section class="section" id="items">
  <div class="wrap split">
    <div class="label reveal"><h2>상품 구성</h2><p>${p.presale ? "출시 예정 가격입니다. 부가세 포함." : "부가세 포함 가격입니다."}</p></div>
    <ul class="items reveal">
      ${p.items.map((it) => `<li><div><h3>${it.title}</h3><p>${it.text}</p></div><div class="buy-col"><p class="price">${it.price}${it.sub ? "<small>/월</small>" : ""}</p><p class="unit">${it.unit}</p>${p.presale ? `<span class="free">출시 예정</span>` : it.amount ? buyBtn(it.id, it.sub ? "구독하기" : "구매하기") : `<span class="free">회원가입 없이 바로</span>`}</div></li>`).join("\n      ")}
    </ul>
  </div>
</section>`;
  const classicHero = `<section class="dark app-hero product-hero${p.phone ? "" : " wide-img"}">
  <div class="wrap">
    <div class="copy">
      <div>
        <p class="eyebrow">LEESSI LAB STORE · ${p.kind}</p>
        <h1>${p.name}</h1>
        <p class="tag">${p.tagline}</p>
      </div>
      <div>
        <p class="intro">${p.intro}</p>
        <p class="hero-price">${p.presale ? '<span class="soon">출시 예정</span>' : ""}${one ? `${one.price}<small>${one.unit}</small>` : `${p.from}<small>기본 풀이 무료</small>`}</p>
        <p class="demo">${p.presale ? notifyBtn(p.notify.title) : one ? buyBtn(one.id) : `<a class="btn buy" href="#items">상품 고르기 ${ARROW.replace('class="arrow"', "")}</a>`}</p>
      </div>
    </div>
    <div class="visual">${p.phone ? phone(p.cover, `${p.name} 화면`, true) : `<img class="cover" src="${p.cover}" alt="${p.name} 대표 이미지" width="1260" height="1000">`}</div>
  </div>
</section>`;
  pages[`/store/${p.slug}/`] = layout({
    path: `/store/${p.slug}/`,
    title: `${p.name} — 스토어`,
    description: `${p.name} · ${p.tagline} ${p.from}.`,
    current: "store",
    body: `
${p.demo ? presaleHero(p) : classicHero}

${p.demo ? "" : itemsHtml}
${p.highlights ? highlightsHtml(p) : ""}

<section class="section">
  <div class="wrap">
    <div class="label reveal" style="margin-bottom:clamp(48px,6vw,80px)"><h2 style="font-family:var(--serif-display);font-weight:400;font-size:clamp(21px,2vw,26px);margin:0">화면</h2><p>${p.shotsNote ?? "실제 앱 화면입니다. 기록은 예시 데이터입니다."}</p></div>
    ${shotsHtml}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>무엇이 좋은가</h2></div>
    <ol class="steps two reveal">
      ${p.features.map((f) => `<li><h3 style="margin-top:0">${f.title}</h3><p>${f.text}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

${p.presale ? notifySection(p) : ""}
${p.demo ? itemsHtml : ""}
<section class="section">
  <div class="wrap split">
    <div class="label reveal"><h2>상품 정보</h2><p>「전자상거래법」에 따른 정보 제공 고시입니다.</p></div>
    <div class="reveal">
      <dl class="kv info">
        <dt>판매자</dt><dd>${INFO.name} (대표 ${INFO.ceo}) · 사업자등록번호 ${INFO.bizNo}${INFO.mailOrderNo ? ` · 통신판매업신고 ${INFO.mailOrderNo}` : ""}</dd>
        ${p.info.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("\n        ")}
        <dt>고객 문의</dt><dd><a href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a> · <a href="mailto:${INFO.email}">${INFO.email}</a> · ${INFO.address}</dd>
      </dl>
      <p class="plans-note">구매 전에 <a href="/terms/">이용약관</a>과 <a href="/refund/">환불정책</a>을 확인해 주세요. 개인정보는 <a href="/privacy/">개인정보처리방침</a>에 따라 처리합니다.</p>
    </div>
  </div>
</section>

<section class="dark app-cta">
  <div class="wrap reveal">
    <div>
      <h2>${p.slug === "bori" ? "오늘부터, 보리와 하루." : "나의 색을 먼저 찾아보세요."}</h2>
      <p>${p.presale ? "곧 출시합니다. 알림을 신청하면 가장 먼저 알려 드릴게요." : one ? `${one.price}, ${one.unit}.` : "기본 풀이는 무료입니다. 더 깊이 보고 싶은 주제만 990원부터."}</p>
    </div>
    <div class="actions">${p.presale ? notifyBtn(p.notify.title) : one ? buyBtn(one.id) : buyBtn("saju-1", "1회권 구매하기") + buyBtn("saju-sub", "월 구독하기")}</div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="label"><h2>스토어</h2></div>
    <ul class="rows">${PRODUCTS.filter((q) => q !== p).map((q) => `<li><a href="/store/${q.slug}/"><span class="t">${q.name}<span class="k"> · ${q.kind}</span><span class="d">${q.tagline} ${q.from}</span></span>${ARROW}</a></li>`).join("")}</ul>
  </div>
</section>
${p.presale ? signalScript(p.slug) : ""}${p.demo ? stickyCta(p) + DEMO_SCRIPT : ""}`,
  });
}

// 인스타그램 프로필 링크용 짧은 주소: www.leessilab.com/bori → 보리 상품 페이지 (경로 표시 ?src=instagram 은 그대로 넘긴다)
for (const p of PRODUCTS) {
  pages[`/${p.slug}/`] = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${p.name} — ${INFO.name}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE}/store/${p.slug}/">
<script>(() => { const q = new URLSearchParams(location.search); if (!q.get("src") && !q.get("utm_source")) q.set("src", /Instagram/i.test(navigator.userAgent) ? "instagram" : "link"); location.replace("/store/${p.slug}/?" + q + (location.hash || ${JSON.stringify(p.notify?.word ? "#notify" : "")})); })();</script>
</head><body><a href="/store/${p.slug}/">${p.name}</a></body></html>`;
}

// 주문 페이지 — 상품 확인, 구매자 정보, 필수 동의, 결제
const ORDER_ITEMS = PRODUCTS.flatMap((p) => p.items.filter((it) => it.amount).map((it) => ({ id: it.id, product: p.name, title: it.title, amount: it.amount, sub: !!it.sub, unit: it.unit, slug: p.slug })));
pages["/store/order/"] = layout({
  path: "/store/order/",
  title: "주문하기",
  description: `${INFO.name} 스토어 주문`,
  current: "store",
  body: `
${pageHead("주문하기", "결제 전에 상품과 조건을 한 번 더 확인해 주세요.")}

<section class="section">
  <div class="wrap order">
    <form class="order-form" id="orderForm" novalidate>
      <fieldset>
        <legend>상품</legend>
        <label class="field"><span>상품 선택</span>
          <select name="item" id="oItem" required>
            ${PRODUCTS.map((p) => `<optgroup label="${p.name}">${p.items.filter((it) => it.amount).map((it) => `<option value="${it.id}">${it.title} — ${it.price}${it.sub ? " / 월" : ""}</option>`).join("")}</optgroup>`).join("")}
          </select>
        </label>
      </fieldset>
      <fieldset>
        <legend>구매자</legend>
        <label class="field"><span>이름</span><input name="name" id="oName" autocomplete="name" required maxlength="30"></label>
        <label class="field"><span>이메일</span><input name="email" id="oEmail" type="email" autocomplete="email" required maxlength="80"><em>다운로드 링크와 영수증을 이 주소로 보내 드립니다.</em></label>
      </fieldset>
      <fieldset class="agree">
        <legend>동의</legend>
        <label class="check all"><input type="checkbox" id="oAll"><span>아래 내용을 모두 확인하고 동의합니다</span></label>
        <label class="check"><input type="checkbox" class="req" required><span><b>[필수]</b> <a href="/terms/" target="_blank">이용약관</a>에 동의합니다</span></label>
        <label class="check"><input type="checkbox" class="req" required><span><b>[필수]</b> 개인정보 수집 · 이용에 동의합니다<small>수집 항목: 이름, 이메일, 결제 기록 · 목적: 주문 처리와 상품 제공, 고객 문의 응대 · 보유 기간: 「전자상거래법」에 따라 5년 (<a href="/privacy/" target="_blank">개인정보처리방침</a>)</small></span></label>
        <label class="check"><input type="checkbox" class="req" required><span><b>[필수]</b> 디지털 콘텐츠의 청약철회 제한을 확인했습니다<small>디지털 상품은 다운로드하거나 열람을 시작하면 「전자상거래법」 제17조 제2항 제5호에 따라 청약철회가 제한됩니다. 사용 전에는 결제일로부터 7일 이내 전액 환불됩니다 (<a href="/refund/" target="_blank">환불정책</a>).</small></span></label>
        <label class="check sub-only" hidden><input type="checkbox" class="req-sub"><span><b>[필수]</b> 매월 자동결제에 동의합니다<small>해지할 때까지 매월 같은 날 같은 금액이 결제됩니다. 언제든 해지할 수 있고, 해지하면 다음 결제일부터 청구되지 않습니다.</small></span></label>
      </fieldset>
    </form>

    <aside class="order-sum" aria-label="주문 요약">
      <p class="k">주문 요약</p>
      <h2 id="sTitle"></h2>
      <p class="d" id="sProduct"></p>
      <dl>
        <dt>상품 금액</dt><dd id="sPrice"></dd>
        <dt>결제 방식</dt><dd id="sType"></dd>
        <dt>결제 수단</dt><dd>신용 · 체크카드, 간편결제</dd>
        <dt>제공</dt><dd>결제 완료 즉시 (디지털 상품, 배송 없음)</dd>
      </dl>
      <p class="total"><span>총 결제 금액</span><b id="sTotal"></b></p>
      <button class="btn pay" type="submit" form="orderForm" id="oPay">결제하기</button>
      <p class="msg" id="oMsg" role="status" aria-live="polite"></p>
      <p class="seller">판매자 ${INFO.name} · 대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}${INFO.mailOrderNo ? ` · 통신판매업신고 ${INFO.mailOrderNo}` : ""}</p>
    </aside>
  </div>
</section>
<script>
(() => {
  const ITEMS = ${JSON.stringify(ORDER_ITEMS)}, PAY_READY = ${PAY_READY}, MAIL = ${JSON.stringify(INFO.email)};
  const $ = (id) => document.getElementById(id), f = $("orderForm");
  const won = (n) => n.toLocaleString("ko-KR") + "원";
  const q = new URLSearchParams(location.search).get("item");
  if (q && ITEMS.some((i) => i.id === q)) $("oItem").value = q;
  const cur = () => ITEMS.find((i) => i.id === $("oItem").value);
  function show() {
    const it = cur();
    $("sTitle").textContent = it.title; $("sProduct").textContent = it.product;
    $("sPrice").textContent = won(it.amount) + (it.sub ? " / 월" : "");
    $("sType").textContent = it.sub ? "매월 자동결제 (언제든 해지)" : "1회 결제";
    $("sTotal").textContent = won(it.amount);
    const s = f.querySelector(".sub-only"); s.hidden = !it.sub; s.querySelector("input").required = it.sub;
  }
  $("oItem").onchange = show; show();
  const boxes = () => [...f.querySelectorAll(".req, .req-sub")].filter((b) => !b.closest("[hidden]"));
  $("oAll").onchange = (e) => boxes().forEach((b) => (b.checked = e.target.checked));
  f.addEventListener("change", (e) => { if (e.target.id !== "oAll") $("oAll").checked = boxes().every((b) => b.checked); });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("oMsg"); msg.className = "msg";
    if (!$("oName").value.trim()) { msg.textContent = "이름을 적어 주세요."; $("oName").focus(); return; }
    if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test($("oEmail").value.trim())) { msg.textContent = "이메일 주소를 확인해 주세요."; $("oEmail").focus(); return; }
    if (!boxes().every((b) => b.checked)) { msg.textContent = "필수 항목에 모두 동의해 주세요."; return; }
    const it = cur();
    if (!PAY_READY) {
      const body = "상품: " + it.product + " · " + it.title + " (" + won(it.amount) + (it.sub ? "/월" : "") + ")\\n이름: " + $("oName").value.trim() + "\\n이메일: " + $("oEmail").value.trim();
      msg.className = "msg on";
      msg.innerHTML = "카드 결제 연결을 준비하고 있습니다. 그동안은 메일로 주문해 주시면 결제 방법을 바로 안내해 드립니다.<br><a class=\\"u\\" href=\\"mailto:" + MAIL + "?subject=" + encodeURIComponent("[주문] " + it.title) + "&body=" + encodeURIComponent(body) + "\\">메일로 주문하기</a>";
      return;
    }
  });
})();
</script>`,
});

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
      <p class="meta-label">대표번호</p>
      <a class="big-line" href="tel:${INFO.tel.replace(/-/g, "")}">${INFO.tel}</a>
      ${INFO.email ? `<p class="meta-label" style="margin-top:44px">이메일</p><a class="big-line" href="mailto:${INFO.email}">${INFO.email}</a>` : ""}
      <p class="meta-label" style="margin-top:44px">찾아오는 길</p>
      <p class="big-line" style="margin:0">${INFO.address}</p>
      <p style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap">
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
${pageHead(title, sub)}
<section class="section">
  <div class="wrap split">
    <div class="label"><h2>${title}</h2><p>${INFO.name} · ${INFO.en}</p></div>
    <article class="doc">${fn(INFO)}</article>
  </div>
</section>`,
  });
}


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
const urls = Object.keys(pages).filter((r) => !r.endsWith(".html") && !PRODUCTS.some((p) => r === `/${p.slug}/`));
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
