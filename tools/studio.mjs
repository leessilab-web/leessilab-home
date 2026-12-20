// 새 홈페이지 만들기: 머리·바닥글과 쪽 내용을 합친다. node tools/studio.mjs
// 글은 홈페이지-기획/글.md 와 같아야 한다. 새로 쓴 문장은 [새 글] 로 표시해 둔다
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://www.leessilab.com";
const { NAMES, CURSORS } = await import("../assets/ws02-data.js");
const INFO = { // tools/build.mjs 의 INFO 를 그대로 옮김 (무역업고유번호는 뺌)
  name: "이씨연구실", en: "LEESSI LAB", tel: "1668-4355", address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  ceo: "이준연", privacyOfficer: "이준연", mailOrderNo: "제2026-수원권선-1289호", email: "leessilab@gmail.com", bizNo: "776-49-01255",
};
const TITLE = "이씨연구실 | 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오", DESC = "첫 번째 프로젝트, 워크스테이션 WS-02. 1990년대의 공학용 컴퓨터를 원형으로 삼아 컴퓨터 안에 작업실을 지었다.";
const WS = '<span class="nw">WS-02</span>', ver = Date.now().toString(36);
const sec = (cls, body, id) => `<section class="${cls}"${id ? ` id="${id}"` : ""}>${body}</section>\n`;
const img = (n, w, h, alt, lazy = true) => `<img src="/assets/studio/${n}.webp" width="${w}" height="${h}" alt="${alt}"${lazy ? ' loading="lazy"' : ""}>`;
const contact = `<p><a href="mailto:${INFO.email}">${INFO.email}</a><br><a href="tel:${INFO.tel}">${INFO.tel}</a></p>`;

const floorText = "가운데를 비웠다. 메뉴는 위에 28픽셀, 작업 막대는 아래에 38픽셀로 얇게 붙이고, 남은 곳은 모두 일하는 자리로 두었다.";
const storeText = "폴더와 파일 아이콘을 모두 새로 그렸다. 가로세로 32픽셀의 같은 칸 안에서 그려, 종류가 달라도 한 벌로 읽힌다.";
const matText = "바탕은 회청색, 손이 닿는 판은 따뜻한 회색, 글이 놓이는 곳은 종이색이다. 주황은 지금 고른 것과 진행 중인 것에만 썼다.";
const offText = "나가는 길은 들어온 길을 거꾸로 밟는다. 세 음이 내려가고, 칸이 하나씩 줄고, 화면이 한 줄로 모였다가 꺼진다.";
const chips = `<ul class="chips">${[["바탕", "3D4E66"], ["제목", "303D52"], ["판", "C1BDBA"], ["도구 줄", "C4C2BE"], ["종이", "DAD9D5"], ["선택", "DA8C52"], ["포인트", "CB722F"], ["밤", "243043"]].map(([n, c]) => `<li><i style="background:#${c}"></i>${n}<span>${c}</span></li>`).join("")}</ul>`;
const plan = `<svg class="plan" viewBox="-110 -110 2160 1210" role="img" aria-label="WS-02 바탕화면 평면도. 화면 1920 × 1080, 위 메뉴 28, 작업 막대 38, 창 제목 27, 아이콘 32 픽셀">
<g fill="none" stroke="#8b8881" stroke-width="1.8"><rect width="1920" height="1080"/><path d="M0 28H1920M0 1042H1920"/><rect x="620" y="210" width="860" height="560"/><path d="M620 237H1480M820 237V770"/><g stroke-width="1.4"><path d="M38 44h32v32h-32zM38 122h32v32h-32zM38 200h32v32h-32zM38 278h32v32h-32z"/><rect x="1600" y="48" width="304" height="180"/><path d="M1600 75H1904"/></g></g>
<g fill="none" stroke="#cb722f" stroke-width="1.8"><path d="M0 -50H1920M0 -62V-38M1920 -62V-38M-60 0V1080M-72 0H-48M-72 1080H-48M1950 0V28M1940 0H1990M1940 28H1990M1950 1042V1080M1940 1042H1990M1940 1080H1990M1500 210V237M1490 210H1540M1490 237H1540M38 345H70M38 338V420M70 338V420"/></g>
<g><text x="925" y="-68">1920</text><text x="-84" y="560" transform="rotate(-90 -84 560)">1080</text><text x="2002" y="24">28</text><text x="2002" y="1068">38</text><text x="1552" y="231">27</text><text x="80" y="418">32</text></g></svg>`;
const wave = '<canvas class="wave" aria-hidden="true"></canvas>';
const hand = (cls, h, lead = "") => sec(`live ${cls}`, `<h2 id="h-hand">${h}</h2>${wave}<textarea aria-labelledby="h-hand" placeholder="여기를 누르고 아무 글이나 쳐 보십시오." spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
<div class="pick" role="group" aria-label="키보드 소리 고르기"></div><p class="say" aria-live="polite"></p>${lead}<p>친 글은 저장하지도 보내지도 않습니다.</p>`, "hand"); // [새 글]
const ear = (cls, h, text) => sec(`live ${cls}`, `<h2>${h}</h2>${wave}<div class="pick" role="group" aria-label="시스템 소리 듣기" style="margin-top:8px"></div><p>${text}</p>`, "ear");

const home = sec("", `<div class="pair">${img("folder", 272, 272, "새로 그린 폴더 아이콘", false)}<i>+</i>${img("color", 272, 272, "WS-02에 쓴 여덟 가지 색", false)}</div><h1>컴퓨터 안에<br>작업실을 지었다.</h1><p>이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다. 첫 번째 프로젝트는 1990년대의 공학용 컴퓨터를 원형으로 삼은 워크스테이션, ${WS}다.</p>`) +
sec("w", `<div class="stage"><picture><source media="(max-width:700px)" srcset="/assets/studio/desk-m.webp"><img class="still" src="/assets/studio/desk.webp" width="1040" height="620" alt="WS-02 바탕화면. 폴더 창과 설정 창이 열려 있다"></picture><canvas role="img" aria-label="만져 볼 수 있는 WS-02 바탕화면"></canvas><input hidden aria-label="프로그램 찾기" spellcheck="false" autocomplete="off"><button class="power" hidden>전원 켜기</button></div>
<div class="under"><div><h2>워크스테이션 ${WS}</h2><p>${floorText}</p><p class="mouse">만져 볼 수 있다. 창을 끌고, 폴더를 두 번 눌러 열고, 왼쪽 아래 Program에서 전원을 끈다. 누르면 소리가 난다.</p><p class="touch">만져 볼 수 있다. 폴더를 눌러 열고, 왼쪽 아래 Program에서 전원을 끈다. 누르면 소리가 난다.</p></div><p class="acts" hidden><button>껐다 켜기</button><button>제자리로</button></p></div>`, "desk") + // [새 글]
sec("r", `<h2>왜 워크스테이션인가</h2><p>1990년대의 연구소와 설계실에는 워크스테이션이라 불리는 컴퓨터가 있었다. 건물과 기계의 도면을 그리던, 일하는 사람을 위한 컴퓨터다.</p><p>우리는 하루의 많은 시간을 화면 앞에서 보낸다. 책상과 의자는 오래 고르면서 화면 안은 처음 받은 그대로 쓴다. 그 안쪽을 설계하는 첫 작업으로, 우리가 매일 앉는 자리인 작업실을 골랐다. 그 원형은 오래 앉아 일하는 사람을 위해 만들어진 워크스테이션에서 찾았다.</p><a class="more" href="/projects/ws-02/">설계 설명 읽기</a>`) +
hand("", "쳐 보십시오") + ear("r", "들어 보십시오", "세 음이 올라가면 켜지고, 내려가면 꺼진다.") +
sec("", `<h2>자재</h2><div class="rows">${[["아이콘", "폴더와 파일, 도구", 84, "icons"], ["커서", "한 벌", 14, "cursors"], ["키보드 소리", "타자기부터 물방울까지", 15, "hand"], ["시스템 소리", "켜짐, 알림, 복사, 종료", 16, "ear"]].map(([a, b, n, h]) => `<a href="/materials/#${h}"><b>${a}</b><span>${b}</span><span>${n}</span></a>`).join("")}</div>`) +
sec("r", `<h2>다음 공간을<br>설계하고 있다.</h2>${contact}`);

const projects = sec("", "<h1>프로젝트</h1>") + sec("work", `<div><p><a href="/projects/ws-02/"><b>워크스테이션</b></a></p><p>${WS}, 컴퓨터 안의 작업실</p><p>2026</p></div><a href="/projects/ws-02/">${img("desk", 1040, 620, "WS-02 바탕화면", false)}</a>`);

const table = [["프로젝트", `워크스테이션 ${WS}`], ["용도", "작업실"], ["대지", "Windows 11 PC 한 대"], ["규모", "1920 × 1080 픽셀 기준"], ["범위", "부팅, 잠금 화면, 바탕화면, 창, 폴더, 아이콘, 커서, 소리, 종료"], ["재료", "색 8가지, 아이콘 84개, 커서 14개, 소리 31가지"], ["설계와 시공", "이씨연구실"], ["연도", "2026"], ["상태", "마감 공사 중. 설계한 사람이 먼저 쓰고 있다. 아직 판매하지 않는다."]];
const why = [["자리", "우리는 하루의 많은 시간을 화면 앞에서 보낸다. 책상과 의자와 조명은 오래 고르면서, 화면 안은 처음 받은 그대로 쓴다. 이씨연구실은 그 안쪽을 설계하기로 했다."], ["용도", "첫 대지는 우리가 쓰는 컴퓨터였다. 일하는 컴퓨터이니 용도는 작업실로 정했다. 설계한 사람이 매일 쓰는 공간이라, 불편한 곳이 있으면 다음 날 바로 고칠 수 있다."], ["원형", "작업실의 원형은 1990년대의 워크스테이션에서 찾았다. 연구소와 공학 설계실에서 도면을 그리고 계산을 돌리던 전문가용 컴퓨터다. 회색의 차분한 화면, 얇은 메뉴, 늘 같은 자리에 있는 상태 표시. 오래 앉아 일하는 사람에게 필요한 것이 그 화면에 이미 있었다."], ["설계", "그 시절의 화면을 그대로 옮기지는 않았다. 얇은 막대와 직각의 창, 작은 아이콘, 상태를 드러내는 방식을 가져와 지금의 PC에 맞게 다시 그렸다. 쓰던 파일과 프로그램은 제자리에 있다."], ["번호", "WS는 워크스테이션의 머리글자다. 우리는 컴퓨터를 시대로 나누어 유형을 정했고, 02는 1990년대를 가리킨다. 여러 유형 가운데 작업실에 가장 알맞은 02부터 짓기 시작했다."]];
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, FITTS = src("피츠의 법칙, 마우스 처리량", "https://www.yorku.ca/mack/hfes2009.html"), WCAG = (t, p) => src(t, `https://www.w3.org/WAI/WCAG22/Understanding/${p}.html`);
const calc = [ // [이름, 값, 사람, 계산, 근거]
  ["기준 화면", "1920 × 1080", "한국 데스크톱에서 가장 많이 쓰는 해상도다. 여기에 맞춰 치수를 정했다.", "2026년 11월 41.14%", src("StatCounter, 한국 데스크톱 화면 해상도", "https://gs.statcounter.com/screen-resolution-stats/desktop/south-korea")],
  ["작업 면적", "93.9%", "막대를 얇게 하고 나머지를 일하는 자리로 남겼다.", "(1080 − 28 − 38) ÷ 1080 = 93.9%"],
  ["작업 막대", "38픽셀", "하루에도 수없이 누르는 자리다. 처음에는 30픽셀로 그렸다가 써 보고 38픽셀로 키웠다. 목표가 커지면 손은 그만큼 덜 망설인다. 500픽셀 떨어진 곳에서 움직인다고 계산하면 한 번에 약 0.07초가 줄어든다.", "log₂(500 ÷ 30 + 1) − log₂(500 ÷ 38 + 1) = 0.32비트, 초당 4.5비트로 나누면 0.07초", FITTS],
  ["창 제목 줄", "27픽셀", "창을 잡아 옮기는 손잡이다. 23픽셀로 그렸다가 27픽셀로 키웠다. 같은 거리에서 계산하면 약 0.05초가 줄어든다.", "log₂(500 ÷ 23 + 1) − log₂(500 ÷ 27 + 1) = 0.22비트, 초당 4.5비트로 나누면 0.05초", FITTS],
  ["위 메뉴", "화면 맨 위 끝", "커서는 화면 끝에서 멈춘다. 메뉴를 끝에 붙이면 위로 밀기만 해도 닿고, 위쪽으로는 지나칠 수 없다.", "메뉴가 눌리는 자리는 화면의 0번째 줄부터 시작한다", src("화면 가장자리에서 가리키기, 2008", "https://doi.org/10.1145/1385569.1385590")],
  ["누르는 자리의 높이", "28, 38, 27", "자주 누르는 세 자리를 웹 접근성 기준의 최소 크기보다 크게 두었다.", "28, 38, 27 > 24", WCAG("누르는 자리의 최소 크기, WCAG 2.2", "target-size-minimum")],
  ["바탕화면 아이콘", "32픽셀", "한 칸은 가로 92, 세로 78픽셀이다. 그림보다 칸이 넓어 조금 빗나가도 옆 것을 건드리지 않고, 이름이 두 줄 들어간다.", "24인치 화면을 67.6cm에서 보면 32픽셀은 시야각 0.75도", src("컴퓨터로 일하는 109명의 눈과 화면 거리, 2020. 누진 안경을 쓰는 사람들을 잰 값이다", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7038098/")],
  ["아이콘 크기", "일곱 가지", "화면 배율을 바꾸면 그림을 늘리지 않고 그 크기에 맞춰 그린 것을 꺼낸다. 1픽셀 선을 1.25배로 늘리면 1.25픽셀이 되어 번지기 때문이다.", "16, 20, 24, 32, 40, 48, 64픽셀. 16 × 1.25 = 20, 32 × 1.25 = 40"],
  ["글 읽는 바탕", "12.2 대 1", "종이색 바탕에 먹색 글자를 놓았다. 밝은 바탕의 어두운 글이 읽기에 유리하다는 연구를 따랐다. 흰색 대신 종이색을 써서 넓은 면의 밝기는 낮췄다.", "기준 4.5 대 1의 2.7배. 바탕의 휘도는 흰색의 69%", WCAG("글자 대비, WCAG 2.2", "contrast-minimum") + " / " + src("밝은 바탕의 어두운 글, 2009", "https://madoc.bib.uni-mannheim.de/26118/")],
  ["막대와 창의 판", "C1BDBA", "하루 종일 보이는 넓은 면이라 색기를 거의 뺐다.", "먹색 글자와 대비 9.2 대 1. 채도 2, 주황은 59"],
  ["바탕화면", "3D4E66", "창보다 어두워 창이 앞으로 나와 보인다.", "휘도 7.4%, 판은 51.3%. 아이콘 이름과 대비 6.6 대 1"],
  ["주황", "CB722F", "회색과 남색뿐인 화면에서 가장 멀리 떨어진 색이다. 그래서 지금 고른 것과 진행 중인 것에만 썼다.", "바탕, 제목, 판, 종이색과의 색 차이(ΔE) 60 이상. 고른 줄(DA8C52)의 글자 대비 6.4 대 1"],
  ["자리", "늘 같은 곳", "메뉴는 위, 막대는 아래에 둔다. 손은 모양보다 자리를 먼저 외운다. 자리를 외워 쓰게 한 화면은 익숙한 사람에게 더 빨랐고, 처음 쓰는 사람에게는 차이가 없었다.", "", src("CommandMaps, 2012", "https://hci.cs.umanitoba.ca/publications/details/improving-command-selection-with-commandmaps")],
  ["켜지고 꺼지는 세 음", "2 : 3 : 4", "켤 때는 올라가고 끌 때는 같은 음이 내려온다. 보지 않아도 시작과 끝을 안다.", "587, 880, 1175Hz. 오차 0.2% 안"],
  ["알림과 오류", "위로, 아래로", "알림은 높게 올라가고 오류는 낮게 내려간다. 두 소리를 헷갈리지 않게 했다.", "알림 1047 → 1397Hz, 3 : 4. 오류 196 → 165Hz, 0.84배"],
  ["자주 나는 소리", "8dB 작게", "메뉴처럼 자주 나는 소리는 작게, 오류처럼 꼭 들어야 하는 소리는 크게 했다.", "메뉴 −27dB, 오류 −19dB. 소리의 진폭으로 약 2.5배"],
  ["종료 화면의 칸", "18칸", "칸이 하나씩 줄어, 기다리는 동안 멈춘 것이 아님을 안다.", "18 × 0.105초 = 약 1.9초", src("진행 표시를 처음 실험한 1985년의 연구", "https://hcii.cmu.edu/news/nyt-highlights-myers-role-popularizing-progress-bars")],
];
const ws02 = sec("near", `<h1>워크스테이션</h1><p>${WS}, 컴퓨터 안의 작업실</p>`) + sec("r", `<dl>${table.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>`) +
sec("", `<h2>왜 워크스테이션인가</h2>${why.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join("")}`, "why") +
sec("near r", `${img("loading", 880, 495, "남색 바탕에 주황 칸이 차오르는, 컴퓨터가 켜지는 화면")}<h2 style="margin-top:24px">진입</h2><p>전원을 누르고 자리에 앉기까지를 하나의 진입로로 보았다. 점검 화면에서 부품을 하나씩 읽고, 불러오는 화면에서 칸이 차오른다. 세 음이 올라가면 도착이다.</p>`) +
sec("near", "<h2>문</h2><p>문 앞에서 이미 안의 색이 보이게 했다. 잠금 화면과 사용자 그림을 실내와 같은 색으로 맞췄다. 시계와 암호 칸은 Windows의 것을 그대로 두었다.</p>") +
sec("near r", `<h2>작업실</h2><p>${floorText}</p><a class="more" href="/#desk">바탕화면 만져 보기</a>`) + sec("near", `<h2>수납</h2><p>${storeText}</p>`) +
sec("near r", "<h2>설비</h2><p>설비는 감추지 않았다. 프로세서와 메모리, 디스크가 얼마나 일하고 있는지 작은 창에 그대로 드러냈다.</p>") +
sec("near live", `<h2>음향</h2>${wave}<p>방마다 울림이 다르듯, 이 작업실에도 정해진 소리가 있다. 글쇠를 누르는 소리는 열다섯 가지 가운데 고른다. 켜질 때와 꺼질 때는 같은 세 음을 쓰고, 순서만 뒤집었다.</p><div class="pick" style="margin:12px 0 0"><button data-hear="ready">켤 때 듣기</button><button data-hear="down">끌 때 듣기</button></div>`) +
sec("r", `<h2>소등</h2><p>${offText}</p>`) +
sec("w", `<section class="near"><h2>평면도</h2><p>${floorText}</p></section>${plan}<p class="cap">${WS} 바탕화면, 1920 × 1080, 단위 픽셀</p>`, "plan") + sec("r", `<h2>재료</h2><p>${matText}</p>${chips}`) +
sec("w", `<section class="near"><h2>계산서</h2><p>1990년대 워크스테이션의 모습에서 출발해 값을 정했고, 써 보며 고쳤고, 그 값이 사람에게 맞는지 계산했다. 시간은 계산으로 얻은 추정값이며 사용자 실험을 한 것은 아니다.</p></section><ul class="calc">${calc.map(([n, v, t, c, s]) => `<li><div><h3>${n}</h3><strong>${v}</strong></div><div><p>${t}</p>${c ? `<small>계산: ${c}</small>` : ""}${s ? `<small>근거: ${s}</small>` : ""}</div></li>`).join("")}</ul><p class="cap">계산에 쓴 가정: 24인치 1920 × 1080 화면은 1픽셀이 0.277mm, 눈과 화면의 거리는 67.6cm, 마우스 처리량은 초당 4.5비트.</p>`, "calc");

const CUR = { arrow: "가리킴", hand: "누름", ibeam: "글 고름", wait: "기다림", start: "시작하는 중", cross: "정밀", up: "위", all: "옮김", we: "좌우로 늘임", ns: "위아래로 늘임", nwse: "비스듬히 늘임", nesw: "비스듬히 늘임", no: "안 됨", help: "도움말" }; // [새 글]
const materials = sec("", "<h1>자재</h1><p>워크스테이션에 쓴 아이콘과 커서, 소리를 모았다. 모두 이씨연구실에서 만들었다.</p>") +
sec("w", `<div class="big"><i></i><div><h3>아이콘 <span class="no">1</span> / 84</h3><p style="max-width:400px;margin:0">가로세로 32픽셀의 칸 안에서 그렸다. 크기가 달라지면 늘리지 않고 그 크기에 맞춰 다시 그렸다.</p></div></div><div class="icons" role="group" aria-label="아이콘 84개. 누르면 크게 보인다">${NAMES.map((n, i) => `<button aria-label="아이콘 ${i + 1}"${i ? ' tabindex="-1"' : ""}><i style="background-position-x:${-64 * i}px"></i></button>`).join("")}</div>`, "icons") +
sec("w", `<section class="near r" style="margin-bottom:50px"><h2>커서 14</h2><p>가리키고, 기다리고, 늘이고, 옮기는 손.<span class="mouse"><br>칸 위에 마우스를 올리면 그 커서로 바뀐다.</span></p></section><ul class="curs">${Object.entries(CUR).map(([k, t]) => `<li style="cursor:url(/assets/ws02/c_${k}-32.png) ${CURSORS[k].join(" ")},auto"><img src="/assets/ws02/c_${k}-64.png" alt="" loading="lazy">${t}</li>`).join("")}</ul>`, "cursors") +
hand("", "키보드 소리 15", "<p>글쇠마다 높낮이가 조금씩 달라, 이어서 쳐도 같은 소리가 되풀이되지 않는다.</p>") + ear("r", "시스템 소리 16", "켜지고, 알리고, 옮기고, 꺼지는 순간의 소리.") + sec("", `<h2>색 8</h2>${chips}`, "colors") +
`<script>(()=>{const b=[...document.querySelectorAll(".icons button")],g=document.querySelector(".big i"),n=document.querySelector(".no");const p=(i,f)=>{b.forEach((x,j)=>{x.setAttribute("aria-pressed",i===j);x.tabIndex=i===j?0:-1});g.style.backgroundPositionX=-2*i*g.clientWidth+"px";n.textContent=i+1;if(f)b[i].focus()};b.forEach((x,i)=>{x.onclick=()=>p(i);x.onkeydown=e=>{const c=getComputedStyle(x.parentNode).gridTemplateColumns.split(" ").length,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:c,ArrowUp:-c}[e.key];if(d){e.preventDefault();p(Math.max(0,Math.min(83,i+d)),1)}}});p(${NAMES.indexOf("folder")})})()</script>`;

const studio = sec("", "<h1>스튜디오</h1><p>이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다. 수원 호매실동의 지하 작업실에서 일한다.</p><p>방을 설계할 때 벽과 조명과 손잡이를 함께 정하듯, 우리는 배경과 아이콘, 창과 소리를 한 번에 정한다. 전원을 켜는 순간부터 끄는 순간까지를 한 공간으로 본다.</p><p>지은 것은 우리가 먼저 쓴다. 며칠을 살아 보고 걸리는 곳을 고친 다음에 내놓는다.</p>") +
sec("r", `<h2>일하는 순서</h2><dl>${[["조사", "공간의 용도를 정하고, 원형이 될 시대와 물건을 찾는다."], ["설계", "치수와 색을 먼저 정한다. 평면도와 재료표가 이때 나온다."], ["시공", "아이콘과 커서를 그리고, 소리를 만들고, 실제 컴퓨터에 입힌다."], ["입주", "설계한 사람이 먼저 쓰면서 고친다."]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>`);
const contactPage = sec("near", `<h1>문의</h1><p>설계에 관해 궁금한 점이 있으면 메일이나 전화로 연락 주십시오.</p>`) + sec("r", `<dl><dt>메일</dt><dd><a class="more" href="mailto:${INFO.email}">${INFO.email}</a></dd><dt>전화</dt><dd><a href="tel:${INFO.tel}">${INFO.tel}</a></dd><dt>주소</dt><dd>${INFO.address}</dd></dl>`);
const lost = sec("", '<h1>도면에 없는 방입니다.</h1><a class="more" href="/">처음으로 돌아가기</a>');

const page = (path, title, desc, body, { sound } = {}) => {
  const nav = [["/projects/", "프로젝트"], ["/materials/", "자재"], ["/studio/", "스튜디오"], ["/contact/", "문의"]].map(([u, t]) => `<a href="${u}"${path.startsWith(u) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="naver-site-verification" content="ed1883bafda49ec1aa89f8574a900bd857cddfed">
<title>${title}</title><meta name="description" content="${desc}">${path === "/404.html" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${INFO.name}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/assets/og-studio.png"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/studio/icon.png" type="image/png"><link rel="stylesheet" href="/assets/fonts/pretendard.css"><link rel="stylesheet" href="/assets/studio.css?${ver}"></head>
<body><header><a class="name" href="/">${INFO.name}</a><nav aria-label="메뉴">${nav}</nav></header>
<main>${body}</main>
<footer><p>${INFO.name} ${INFO.en}<br>대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener"><u>사업자정보 확인</u></a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email} · 개인정보 보호책임자 ${INFO.privacyOfficer}</p><p class="law"><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a><a href="/refund/">환불정책</a></p></footer>
${sound ? `<script type="module" src="/assets/listen.js?${ver}"></script>` : ""}</body></html>\n`;
  const out = path.endsWith("/") ? join(ROOT, path, "index.html") : join(ROOT, path); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(path);
};
page("/", TITLE, DESC, home, { sound: true });
page("/projects/", "프로젝트 | 이씨연구실", "이씨연구실이 설계한 컴퓨터 안의 공간. 첫 번째는 워크스테이션 WS-02다.", projects);
page("/projects/ws-02/", "워크스테이션 WS-02 | 이씨연구실", DESC, ws02, { sound: true });
page("/materials/", "자재 | 이씨연구실", "워크스테이션에 쓴 아이콘과 커서, 소리를 모았다. 모두 이씨연구실에서 만들었다.", materials, { sound: true });
page("/studio/", "스튜디오 | 이씨연구실", "이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다.", studio);
page("/contact/", "문의 | 이씨연구실", "설계에 관해 궁금한 점이 있으면 메일이나 전화로 연락 주십시오.", contactPage);
// 약관·방침·환불: tools/legal.md 를 쪽으로 바꾼다. 시행일(LAW_DATE)은 올리는 날에 적는다. 비어 있으면 초안이라고 보인다
const LAW_DATE = "", line = (s) => s.replace(/(www\.[\w.]+|privacy\.kisa\.or\.kr|ecrm\.police\.go\.kr)/g, '<a href="https://$1" target="_blank" rel="noopener"><u>$1</u></a>').replace(/WS-02/g, WS);
for (const part of readFileSync(join(ROOT, "tools/legal.md"), "utf8").replace(/\r/g, "").split(/^## /m).slice(1)) {
  const [, title, path] = /^(.+?) `(.+?)`/.exec(part), body = part.slice(part.indexOf("\n")).replace("[시행일]", LAW_DATE || "초안. 올리는 날에 적습니다").trim().split(/\n{2,}/).map((b) => {
    const v = b.split("\n"), out = []; if (v[0].startsWith("### ")) out.push(`<h3>${v.shift().slice(4)}</h3>`); if (!v.length) return out.join("");
    if (v[0].startsWith("|")) { const [head, , ...rows] = v.map((r) => r.split("|").slice(1, -1).map((c) => c.trim())); out.push(...rows.map((r) => `<dl class="law-row">${r.map((c, i) => `<dt>${head[i]}</dt><dd>${line(c)}</dd>`).join("")}</dl>`)); }
    else if (v[0].startsWith("- ")) out.push(`<ul class="dots">${v.map((l) => `<li>${line(l.slice(2))}</li>`).join("")}</ul>`); else out.push(`<p>${v.map(line).join("<br>")}</p>`); return out.join("");
  }).join("\n");
  page(path, `${title} | 이씨연구실`, `이씨연구실 홈페이지의 ${title}.`, sec("near", `<h1>${title}</h1>`) + sec("r law-text", body));
}
for (const old of ["about", "lab"]) { mkdirSync(join(ROOT, old), { recursive: true }); writeFileSync(join(ROOT, old, "index.html"), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>스튜디오 | 이씨연구실</title><link rel="canonical" href="${SITE}/studio/"><meta http-equiv="refresh" content="0; url=/studio/"></head><body><a href="/studio/">스튜디오</a></body></html>\n`); }
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/projects/", "/projects/ws-02/", "/materials/", "/studio/", "/contact/", "/terms/", "/privacy/", "/refund/"].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
page("/404.html", "없는 쪽 | 이씨연구실", "도면에 없는 방입니다.", lost);
