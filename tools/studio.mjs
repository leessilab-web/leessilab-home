// 새 홈페이지 만들기: 머리·바닥글과 쪽 내용을 합친다. node tools/studio.mjs
// (지금은 홈 하나. 글은 홈페이지-기획/글.md 와 글자까지 같아야 한다)
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const INFO = { // tools/build.mjs 의 INFO 를 그대로 옮김 (무역업고유번호는 뺌)
  name: "이씨연구실", en: "LEESSI LAB", tel: "1668-4355",
  address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  ceo: "이준연", privacyOfficer: "이준연", mailOrderNo: "제2026-수원권선-1289호",
  email: "leessilab@gmail.com", bizNo: "776-49-01255",
};
const TITLE = "이씨연구실 | 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오";
const DESC = "첫 번째 프로젝트, 워크스테이션 WS-02. 1990년대의 공학용 컴퓨터를 원형으로 삼아 컴퓨터 안에 작업실을 지었다.";
const WS = '<span class="nw">WS-02</span>';

// 사진: [이름, 큰 가로, 큰 세로, 설명, 휴대폰용 확대 사진]
function pic(name, w, h, alt, { m, lazy = true, one, sizes = "100vw" } = {}) {
  const src = `/assets/studio/${name}-960.webp`;
  return `<picture>${m ? `<source media="(max-width:760px)" srcset="/assets/studio/${m}-960.webp" width="${m === "hero-m" ? 960 : 960}" height="${m === "hero-m" ? 720 : 798}">` : ""}` +
    `<img src="${src}"${one ? "" : ` srcset="${src} 960w, /assets/studio/${name}-1600.webp 1600w" sizes="${sizes}"`} width="${w}" height="${h}" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></picture>`;
}
const cap = (a, b) => `<figcaption class="cap"><b>${a}</b><span>${b}</span></figcaption>`;

const plan = `<svg class="plan" viewBox="-150 -110 2230 1210" role="img" aria-label="WS-02 바탕화면 평면도. 화면 1920 × 1080, 위 메뉴 28, 작업 막대 38, 창 제목 27, 아이콘 32 픽셀">
<g fill="none" stroke="#8b8881" stroke-width="1.6"><rect width="1920" height="1080"/><path d="M0 28H1920M0 1042H1920"/><rect x="620" y="210" width="860" height="560"/><path d="M620 237H1480M820 237V770"/>
<g stroke-width="1.3"><path d="M38 60h32v32h-32zM38 138h32v32h-32zM38 216h32v32h-32zM38 294h32v32h-32z"/><rect x="1600" y="48" width="304" height="180"/><path d="M1600 75H1904"/></g></g>
<g fill="none" stroke="#cb722f" stroke-width="1.6"><path d="M0 -50H1920M0 -62V-38M1920 -62V-38M-60 0V1080M-72 0H-48M-72 1080H-48M1950 0V28M1940 0H1990M1940 28H1990M1950 1042V1080M1940 1042H1990M1940 1080H1990M1500 210V237M1490 210H1540M1490 237H1540M38 345H70M38 338V420M70 338V420"/></g>
<g class="num"><text x="925" y="-68">1920</text><text x="-84" y="560" transform="rotate(-90 -84 560)">1080</text><text x="2002" y="24">28</text><text x="2002" y="1068">38</text><text x="1552" y="231">27</text><text x="80" y="418">32</text></g></svg>`;

const chips = [["바탕", "3D4E66"], ["제목", "303D52"], ["판", "C1BDBA"], ["도구 줄", "C4C2BE"], ["종이", "DAD9D5"], ["선택", "DA8C52"], ["포인트", "CB722F"], ["밤", "243043"]];
const stock = [["아이콘", "폴더와 파일, 도구", 84], ["커서", "한 벌", 14], ["키보드 소리", "타자기부터 물방울까지", 15], ["시스템 소리", "켜짐, 알림, 복사, 종료", 16]];
const basis = [["작업 면적", "93.9%", "위아래 막대를 뺀 화면은 모두 일하는 자리다."], ["글자 대비", "12.2 대 1", "종이색 바탕에 먹색 글자를 놓았다."], ["켜짐과 꺼짐의 음", "2 : 3 : 4", "세 음이 올라가면 켜지고, 내려가면 꺼진다."]];

const home = `
<div class="g hero">
  <h1>컴퓨터 안에<br>작업실을 지었다.</h1>
  <p class="sub">이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다. 첫 번째 프로젝트는 1990년대의 공학용 컴퓨터를 원형으로 삼은 워크스테이션, ${WS}다.</p>
  <figure>${pic("hero", 1600, 820, "회색 판 위에 놓인 WS-02 폴더 창. 폴더와 파일이 아이콘으로 놓여 있다", { m: "hero-m", lazy: false, sizes: "(max-width:760px) 100vw, 95vw" })}${cap(`워크스테이션 ${WS}`, "전경, 2026")}</figure>
</div>

<section class="g why">
  <h2>왜 워크스테이션인가</h2>
  <div>
    <p>1990년대의 연구소와 설계실에는 워크스테이션이라 불리는 컴퓨터가 있었다. 건물과 기계의 도면을 그리던, 일하는 사람을 위한 컴퓨터다.</p>
    <p>우리는 하루의 많은 시간을 화면 앞에서 보낸다. 책상과 의자는 오래 고르면서 화면 안은 처음 받은 그대로 쓴다. 그 안쪽을 설계하는 첫 작업으로, 우리가 매일 앉는 자리인 작업실을 골랐다. 그 원형은 오래 앉아 일하는 사람을 위해 만들어진 워크스테이션에서 찾았다.</p>
    <a class="more" href="/projects/ws-02/">설계 설명 읽기</a>
  </div>
</section>

<section class="g entry">
  <figure class="big">${pic("sound", 1600, 1091, "설정 창의 소리 쪽. 시스템 시작과 부팅 완료 같은 때마다 나는 소리 목록", { m: "sound-m", sizes: "(max-width:760px) 100vw, 56vw" })}${cap("진입", "켜질 때 나는 소리, 설정 창")}</figure>
  <div class="side">
    <div class="txt"><h2>진입</h2><p>전원을 누르고 자리에 앉기까지를 하나의 진입로로 보았다. 부품을 하나씩 점검하고, 칸이 차오르고, 세 음이 올라가면 도착이다.</p></div>
    <figure>${pic("loading", 960, 1200, "남색 바탕에 칸이 차오르는 불러오는 화면", { one: true })}${cap("진입", "컴퓨터가 켜지는 화면")}</figure>
  </div>
</section>

<section class="g store">
  <div class="txt"><h2>수납</h2><p>폴더와 파일 아이콘을 모두 새로 그렸다. 가로세로 32픽셀의 같은 칸 안에서 그려, 종류가 달라도 한 벌로 읽힌다.</p></div>
  <figure>${pic("list", 960, 1200, "폴더 창 목록 보기. 고른 폴더가 주황색으로 표시되어 있다", { one: true })}${cap("수납", "폴더와 파일")}</figure>
</section>

<section class="g ctl">
  <div class="txt"><h2>조작</h2><p>누르는 것은 튀어나오고, 고른 것은 주황으로 바뀐다. 설명을 읽지 않아도 무엇을 누를 수 있는지 알아보게 했다.</p></div>
  <figure class="big">${pic("keys", 1600, 1091, "설정 창의 키보드 쪽. 소리 종류 목록과 크기 조절 막대", { m: "keys-m", sizes: "(max-width:760px) 100vw, 64vw" })}${cap("조작", "설정 창")}</figure>
  <figure class="zoom">${pic("keys-zoom", 960, 336, "크기 조절 미끄럼 막대와 들어 보기 단추를 크게 본 것", { one: true })}</figure>
</section>

<section class="g floor">
  <div class="txt"><h2>평면도</h2><p>가운데를 비웠다. 메뉴는 위에 28픽셀, 작업 막대는 아래에 38픽셀로 얇게 붙이고, 남은 곳은 모두 일하는 자리로 두었다.</p></div>
  <figure class="all">${plan}${cap("평면도", `${WS} 바탕화면, 1920 × 1080, 단위 픽셀`)}</figure>
  <ul class="basis all">${basis.map(([k, v, t]) => `<li><a href="/projects/ws-02/"><span>${k}</span><b>${v}</b><span>${t}</span></a></li>`).join("")}</ul>
</section>

<section class="g mat">
  <div class="txt"><h2>재료</h2><p>바탕은 회청색, 손이 닿는 판은 따뜻한 회색, 글이 놓이는 곳은 종이색이다. 주황은 지금 고른 것과 진행 중인 것에만 썼다.</p></div>
  <ul class="chips">${chips.map(([n, c]) => `<li><i style="background:#${c}"></i>${n}<span>${c}</span></li>`).join("")}</ul>
  <figure class="icons">${pic("icons", 960, 789, "종이색 바탕에 늘어놓은 WS-02 아이콘 스무 개", { one: true })}</figure>
</section>

<section class="g">
  <a class="stock all" href="/materials/">${stock.map(([a, b, n]) => `<span class="row"><span>${a}</span><span>${b}</span><span>${n}</span></span>`).join("")}</a>
</section>

<section class="g off">
  <div class="txt"><h2>소등</h2><p>나가는 길은 들어온 길을 거꾸로 밟는다. 세 음이 내려가고, 칸이 하나씩 줄고, 화면이 한 줄로 모였다가 꺼진다.</p></div>
  <figure>${pic("notice", 1600, 1091, "설정 창의 화면·알림 쪽", { m: "notice-m", sizes: "(max-width:760px) 100vw, 64vw" })}${cap("소등", "화면과 알림, 설정 창")}</figure>
</section>

<section class="g end">
  <p class="h">다음 공간을<br>설계하고 있다.</p>
  <p class="who"><a href="mailto:${INFO.email}">${INFO.email}</a><br><a href="tel:${INFO.tel}">${INFO.tel}</a></p>
</section>`;

const page = (title, desc, body) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts/pretendard.css">
<link rel="stylesheet" href="/assets/studio.css">
</head>
<body>
<header><a class="name" href="/">${INFO.name}</a><nav><a href="/projects/">프로젝트</a><a href="/materials/">자재</a><a href="/studio/">스튜디오</a><a href="/contact/">문의</a></nav></header>
<main>${body}
</main>
<footer>
  <p>${INFO.name} ${INFO.en}</p>
  <p>대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email} · 개인정보 보호책임자 ${INFO.privacyOfficer}</p>
  <p><a href="/terms/">이용약관</a> <a href="/privacy/">개인정보처리방침</a> <a href="/refund/">환불정책</a></p>
</footer>
<script>
// 사진이 화면에 들어올 때 서서히 나타남. 스크립트가 없으면 처음부터 보인다.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("wait"); io.unobserve(e.target); } }));
  document.querySelectorAll("figure").forEach((f) => { if (f.getBoundingClientRect().top > innerHeight) { f.classList.add("wait"); io.observe(f); } });
}
</script>
</body>
</html>
`;

writeFileSync(join(ROOT, "index.html"), page(TITLE, DESC, home));
console.log("index.html");
