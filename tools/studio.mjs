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
// 이름표: 이름, 재료와 크기, 연도 [새 글]. 작품은 art, 이름표를 오른쪽에 두려면 flip
const lab = (name, what, rest = "", tag = "h2") => `<div class="lab"><div><${tag}>${name}</${tag}>${what}<br>2026</div><div>${rest}</div></div>`, art = (body) => `<div class="art fade">${body}</div>`;
const sec = (cls, body, id) => `<section class="g ${cls}"${id ? ` id="${id}"` : ""}>${body}</section>\n`;
const img = (n, w, h, alt, lazy = true) => `<img src="/assets/studio/${n}.webp" width="${w}" height="${h}" alt="${alt}"${lazy ? ' loading="lazy"' : ""}>`;

const floorText = "가운데를 비웠다. 메뉴는 위에 28픽셀, 작업 막대는 아래에 38픽셀로 얇게 붙이고, 남은 곳은 모두 일하는 자리로 두었다.";
const storeText = "폴더와 파일 아이콘을 모두 새로 그렸다. 가로세로 32픽셀의 같은 칸 안에서 그려, 종류가 달라도 한 벌로 읽힌다.";
const matText = "바탕은 회청색, 손이 닿는 판은 따뜻한 회색, 글이 놓이는 곳은 종이색이다. 주황은 지금 고른 것과 진행 중인 것에만 썼다.";
const offText = "나가는 길은 들어온 길을 거꾸로 밟는다. 세 음이 내려가고, 칸이 하나씩 줄고, 화면이 한 줄로 모였다가 꺼진다.";
const chips = `<ul class="chips">${[["바탕", "3D4E66"], ["제목", "303D52"], ["판", "C1BDBA"], ["도구 줄", "C4C2BE"], ["종이", "DAD9D5"], ["선택", "DA8C52"], ["포인트", "CB722F"], ["밤", "243043"]].map(([n, c]) => `<li><i style="background:#${c}"></i>${n}<span>${c}</span></li>`).join("")}</ul>`;
const plan = `<svg class="plan" viewBox="-110 -110 2160 1210" role="img" aria-label="WS-02 바탕화면 평면도. 화면 1920 × 1080, 위 메뉴 28, 작업 막대 38, 창 제목 27, 아이콘 32 픽셀">
<g fill="none" stroke="#8b8881" stroke-width="1.8"><rect pathLength="1" width="1920" height="1080"/><path pathLength="1" d="M0 28H1920M0 1042H1920"/><rect pathLength="1" x="620" y="210" width="860" height="560"/><path pathLength="1" d="M620 237H1480M820 237V770"/><g stroke-width="1.4"><path pathLength="1" d="M38 44h32v32h-32zM38 122h32v32h-32zM38 200h32v32h-32zM38 278h32v32h-32z"/><rect pathLength="1" x="1600" y="48" width="304" height="180"/><path pathLength="1" d="M1600 75H1904"/></g></g>
<g fill="none" stroke="#cb722f" stroke-width="1.8"><path pathLength="1" d="M0 -50H1920M0 -62V-38M1920 -62V-38M-60 0V1080M-72 0H-48M-72 1080H-48M1950 0V28M1940 0H1990M1940 28H1990M1950 1042V1080M1940 1042H1990M1940 1080H1990M1500 210V237M1490 210H1540M1490 237H1540M38 345H70M38 338V420M70 338V420"/></g>
<g><text x="925" y="-68">1920</text><text x="-84" y="560" transform="rotate(-90 -84 560)">1080</text><text x="2002" y="24">28</text><text x="2002" y="1068">38</text><text x="1552" y="231">27</text><text x="80" y="418">32</text></g></svg>`;
const wave = '<canvas class="wave" aria-hidden="true"></canvas>';
const hand = (flip) => sec(`live ${flip}`, art(`<textarea aria-label="쳐 보기" placeholder="여기를 누르고 아무 글이나 쳐 보십시오." spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><canvas class="score" aria-hidden="true"></canvas><div class="pick" role="group" aria-label="키보드 소리 고르기"></div>`) +
  lab("키보드 소리", "15가지, 계산으로 만든 소리", `<p>글쇠 하나의 소리가 그림 하나가 된다. 치는 차례대로 벽에 걸린다.</p><p class="say" aria-live="polite"></p><p>글쇠마다 높낮이가 조금씩 달라, 이어서 쳐도 같은 소리가 되풀이되지 않는다.</p><p>친 글은 저장하지도 보내지도 않습니다.</p>`), "hand"); // [새 글]
const iconGrid = (tag) => NAMES.map((n, i) => `<${tag}${tag === "button" ? ` aria-label="아이콘 ${i + 1}"${i ? ' tabindex="-1"' : ""}` : ""}><i style="background-position-x:${-64 * i}px"></i></${tag}>`).join("");
// 색이 실제로 차지하는 넓이: 1920 × 1080 바탕화면에 폴더 창 하나를 열고 점을 모두 센 값(%)
const AREA = [["바탕", "3D4E66", 51.564], ["선택", "DA8C52", .026], ["종이", "DAD9D5", 34.571], ["포인트", "CB722F", .005], ["판", "C1BDBA", 9.034], ["제목", "303D52", 1.466], ["도구 줄", "C4C2BE", .208], ["밤", "243043", 0]];
const tones = `<button class="tones" aria-label="여덟 색. 누르면 같은 폭과 실제 넓이가 서로 바뀐다">${AREA.map(([, c, a]) => `<i style="background:#${c};--a:${a};${a ? "" : "min-width:0"}"></i>`).join("")}</button><ul class="names">${AREA.map(([n, c, a]) => `<li>${n}<span>${c}<br>${a}%</span></li>`).join("")}</ul>`;
const power = `<div class="cells" aria-hidden="true">${"<i></i>".repeat(18)}</div><div class="duo"><button data-hear="ready">켜짐</button><button data-hear="down">꺼짐</button></div>`;
const bleed = (body, label, id) => sec("bleed", `<div class="wide">${body}</div>${label}`, id); // 벽 끝에서 끝까지 거는 작품
// 홈: 마침표 속으로 들어가 방 아홉 개를 지난다. 방의 이름은 들어온 문의 이름이다 [새 글]
const TAG = `<div class="tag"><b>${INFO.name} ${INFO.en}</b>대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email}<br>개인정보 보호책임자 ${INFO.privacyOfficer}<span><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a><a href="/refund/">환불정책</a></span></div>`; // 홈에서는 바닥글 대신 마지막 방(이름표 안)에 건다
// 앞 문장은 줄을 그어 지우고 뒤 문장이 남는다 [새 글]
const vows = [["프로그램을 하나 더 만든다.", "프로그램이 놓일 자리를 짓는다."], ["눈에 띄게 그린다.", "일하는 자리를 먼저 비운다."], ["옛 화면을 그대로 옮긴다.", "그 시절의 치수를 지금의 손과 눈에 맞춘다."], ["다 지으면 떠난다.", "먼저 들어가 살면서 고친다."]];
// WS-02 의 창. 구매 방과 구매 쪽이 같이 쓴다
const win = (title, body, foot = "Windows 11") => `<div class="win"><div class="win-t"><span>${title}</span><i></i><i></i><i></i></div><div class="win-in">${body}</div><div class="win-s"><span>${foot}</span><span class="led"></span></div></div>`, ICO = `${-64 * 2 * NAMES.indexOf("desk")}px -120px;background-size:${64 * 2 * NAMES.length}px auto`;
const room = (id, name, bg, dark, body) => `<section class="room${dark ? " dim" : ""}" id="${id}" data-name="${name}" style="background-color:${bg}">${body}</section>`;
const home = `<div class="dive"><div class="box"><canvas class="air" aria-hidden="true"></canvas>
${room("wall", "흰 벽", "#fff", 0, `<p class="lead">이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다. 첫 번째 프로젝트는 1990년대의 공학용 컴퓨터를 원형으로 삼은 워크스테이션, ${WS}다.<br><br>내리거나 마침표를 누르면 그 안으로 들어간다.</p><canvas class="field" data-toward=".dot" aria-hidden="true"></canvas><h1 class="wall">컴퓨터 안에<br>작업실을 지었다<span class="dot"><span>.</span></span></h1>`)}
${room("dot", "마침표 안", "#1d1d1d", 1, `<h2 class="say-big">마침표 안에<br>컴퓨터가 있다.</h2><p class="say-sub">1990년대의 연구소와 설계실에는 워크스테이션이라 불리는 컴퓨터가 있었다. 건물과 기계의 도면을 그리던, 일하는 사람을 위한 컴퓨터다.</p><p class="say-sub two">24인치 화면에서 이 마침표는 지름 <span class="dotmm">3</span>밀리미터쯤이다. 오른쪽 아래의 글은 그것이 지금 얼마나 커졌는지를 센다.</p>`)}
${room("enter", "화면 안", "#1c2637", 1, `<h2 class="say-big">진입</h2><p class="say-sub">전원을 누르고 자리에 앉기까지를 하나의 진입로로 보았다. 부품을 하나씩 점검하고, 칸이 차오르고, 세 음이 올라가면 도착이다.</p>`)}
${room("hand", "주황 칸 안", "#cb722f", 0, `<h2 class="sr">키보드 소리</h2><textarea aria-label="쳐 보기" placeholder="아무 글이나 쳐 보십시오." spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><canvas class="score" data-ink="29,29,29" data-faint="158,86,32" data-hot="255,255,255" aria-hidden="true"></canvas><div class="pick" role="group" aria-label="키보드 소리 고르기"></div><p class="note">글쇠 하나의 소리가 그림 하나가 된다. <span class="say" aria-live="polite"></span><br>친 글은 저장하지도 보내지도 않습니다.</p>`)}
${room("desk", "작업실", "#3d4e66", 1, `<h2 class="sr">워크스테이션 ${WS}</h2><div class="stage"><canvas role="img" aria-label="만져 볼 수 있는 WS-02 바탕화면"></canvas><input hidden aria-label="프로그램 찾기" spellcheck="false" autocomplete="off"><button class="power" hidden>전원 켜기</button></div><div class="tell"><p class="mouse">만져 볼 수 있다. 창을 끌고, 폴더를 두 번 눌러 연다.</p><p class="acts" hidden><button>껐다 켜기</button><button>제자리로</button></p></div>`)}
${room("store", "폴더 안", "#e2ba5f", 0, `<div class="slip"><h2>수납</h2><p>${storeText}</p><a class="more" href="/materials/">자재 모두 보기</a></div>`)}
${room("why", "종이 안", "#f3f0e9", 0, `<div class="read"><h2>왜 워크스테이션인가</h2><p>우리는 하루의 많은 시간을 화면 앞에서 보낸다. 책상과 의자는 오래 고르면서 화면 안은 처음 받은 그대로 쓴다. 그 안쪽을 설계하는 첫 작업으로, 우리가 매일 앉는 자리인 작업실을 골랐다. 그 원형은 오래 앉아 일하는 사람을 위해 만들어진 워크스테이션에서 찾았다.</p><a class="more" href="/projects/ws-02/">설계 설명 읽기</a><p class="deeper"><span class="sq"></span>그 컴퓨터는 왜 그렇게 생겼나</p></div>`)}
${room("c256", "글머리표 안", "#c1bdba", 0, `<div class="tale"><h2>색이 256개뿐이었다.</h2><p>그 시절에는 한 번에 256색만 내는 화면이 있었다. 그 색을 화면의 모든 프로그램이 나눠 썼다. 창과 막대가 색을 많이 가져가면 도면과 그림에 쓸 색이 모자랐다.</p><p>그래서 그 시절의 데스크톱은 화면 부품이 쓸 색을 보통 22가지, 많아야 42가지로 묶어 두었다. 설명서는 그 수를 12가지, 2가지까지 줄이는 방법도 알려 주었다. 화면 부품은 색을 아껴야 했다.</p><p class="hint"><span class="mouse">마우스를 오른쪽으로 옮기면 화면 부품이 색을 더 가져간다. </span>그림은 남은 색을 고르게 나눠 그린 것이다.</p><p class="src">근거: <a href="https://docs.oracle.com/cd/E19455-01/806-1361/6jaldfjma/index.html" target="_blank" rel="noopener">그 시절 데스크톱의 관리자 설명서</a></p></div>`)}
${room("outline", "색 한 칸 안", "#3d4e66", 1, `<div class="tale"><h2>창은 테두리만<br>움직였다.</h2><p>그 시절 널리 쓰인 창 관리 프로그램은, 따로 설정하지 않으면 창을 끌 때 창 대신 네모난 테두리만 움직였다. 손을 놓으면 창이 그 자리로 옮겨졌다.</p><p class="hint">창을 끌어 보십시오.</p><p class="src">근거: <a href="https://manpages.debian.org/testing/mwm/mwm.1.en.html" target="_blank" rel="noopener">창 관리 프로그램의 설명서</a></p></div><div class="grab" role="img" aria-label="끌 수 있는 창"></div>`)}
${room("years", "창 안", "#dad9d5", 0, `<p class="year" aria-hidden="true">1990</p><div class="tale"><h2>그리고 책상에서<br>사라졌다.</h2><p>1990년대 초중반, 값이 높은 워크스테이션은 한 대에 1만 5천 달러에서 10만 달러였다. 기술과 과학 일을 하는 한 사람을 위한 기계였다.</p><p>PC가 그만큼 빨라지자, 2000년대 초에는 워크스테이션도 PC와 같은 부품으로 만들게 되었다. 회색 화면도 함께 자리를 내주었다. ${WS}는 그 화면을 지금의 PC에 맞게 다시 그린 것이다.</p><p class="src">근거: <a href="https://en.wikipedia.org/wiki/Workstation" target="_blank" rel="noopener">위키백과, 워크스테이션</a></p></div><div class="hang" aria-hidden="true"></div>`)}
${room("tones", "그림 안", "#3d4e66", 1, `<div class="card"><h2>여덟 색의 넓이</h2><p>1920 × 1080픽셀, 2026</p><p>바탕화면의 점을 모두 세어, 색마다 차지한 넓이로 벽을 나누었다. 주황 두 가지를 더해도 0.03%다.</p><p>그 가는 주황 선이 다음 문이다.</p></div>`)}
${room("hours", "주황 선 안", "#243043", 1, `<div class="tale"><h2>하루 <span class="hrs">8</span>시간이면<br>한 해에 <span class="days">122</span>일.</h2><input class="hours" type="range" min="1" max="16" value="8" aria-label="하루에 화면 앞에서 보내는 시간"><p class="hint">막대를 밀어 화면 앞에서 보내는 시간에 맞춰 보십시오.</p><p>한 칸은 하루다. 채워진 칸은 화면 안에서 지내는 날이다.</p><p>그만큼 머무는 방이라면 벽지 한 장도 골랐을 것이다. 그런데 화면 안은 처음 받은 그대로 쓴다. 이씨연구실은 그 방을 설계한다.</p><p class="src">계산: 하루 시간 × 365 ÷ 24</p></div>`)}
${room("vows", "하루 안", "#da8c52", 0, `<div class="vows"><h2>이씨연구실이 정한 것</h2><ul>${vows.map(([a, b]) => `<li><s>${a}</s><b>${b}</b></li>`).join("")}</ul><p class="deeper"><span class="sq"></span>그렇게 지은 첫 번째 방</p></div>`)}
${room("buy", "남색 칸 안", "#3d4e66", 1, `<h2 class="say-big">이 방에<br>들어와 산다.</h2><p class="say-sub">보던 작업실을 자기 컴퓨터에 들인다. 한 번 값을 치르면 계속 쓴다. 다달이 내는 돈은 없다.</p>${win("구매", `<i class="ico" style="background-position:${ICO}"></i><h3 class="what">워크스테이션 ${WS}</h3><p class="price">9,900원</p><p>바탕화면과 창, 폴더와 아이콘 84개, 커서 14개, 소리 31가지.</p><p>Windows 11 PC</p><a class="go" href="/buy/">구매 창 열기</a>`)}`)}
${room("end", "전원 등 안", "#fff", 0, `<p class="wall">다음 공간을<br>설계하고 있다<span class="dot"><span>.</span></span></p>${TAG}<div class="last"><div class="cells" aria-hidden="true">${"<i></i>".repeat(18)}</div><div class="duo"><button data-hear="ready">켜짐</button><button data-hear="down">꺼짐</button></div></div>`)}
<div class="depth"><b aria-hidden="true">흰 벽</b><button class="next">안으로</button><span aria-hidden="true">×1</span><em class="size" aria-hidden="true"></em></div></div></div>`;

const head = (t, p = "") => sec("head", `<h1>${t}</h1>${p ? `<p>${p}</p>` : ""}`);
const projects = head("프로젝트") + sec("", `<a class="lab" href="/projects/ws-02/"><b>워크스테이션</b>${WS}, 컴퓨터 안의 작업실<br>2026</a><a class="art" href="/projects/ws-02/">${img("desk", 1040, 620, "WS-02 바탕화면", false)}</a>`);

const table = [["프로젝트", `워크스테이션 ${WS}`], ["용도", "작업실"], ["대지", "Windows 11 PC 한 대"], ["규모", "1920 × 1080 픽셀 기준"], ["범위", "부팅, 잠금 화면, 바탕화면, 창, 폴더, 아이콘, 커서, 소리, 종료"], ["재료", "색 8가지, 아이콘 84개, 커서 14개, 소리 31가지"], ["설계와 시공", "이씨연구실"], ["연도", "2026"], ["상태", "설계한 사람이 먼저 쓰고 있다."], ["값", `9,900원, 한 번 결제 <a class="more" style="margin-left:14px" href="/buy/">구매 창 열기</a>`]];
const why = [["자리", "우리는 하루의 많은 시간을 화면 앞에서 보낸다. 책상과 의자와 조명은 오래 고르면서, 화면 안은 처음 받은 그대로 쓴다. 이씨연구실은 그 안쪽을 설계하기로 했다."], ["용도", "첫 대지는 우리가 쓰는 컴퓨터였다. 일하는 컴퓨터이니 용도는 작업실로 정했다. 설계한 사람이 매일 쓰는 공간이라, 불편한 곳이 있으면 다음 날 바로 고칠 수 있다."], ["원형", "작업실의 원형은 1990년대의 워크스테이션에서 찾았다. 연구소와 공학 설계실에서 도면을 그리고 계산을 돌리던 전문가용 컴퓨터다. 회색의 차분한 화면, 얇은 메뉴, 늘 같은 자리에 있는 상태 표시. 오래 앉아 일하는 사람에게 필요한 것이 그 화면에 이미 있었다."], ["설계", "그 시절의 화면을 그대로 옮기지는 않았다. 얇은 막대와 직각의 창, 작은 아이콘, 상태를 드러내는 방식을 가져와 지금의 PC에 맞게 다시 그렸다. 쓰던 파일과 프로그램은 제자리에 있다."], ["번호", "WS는 워크스테이션의 머리글자다. 우리는 컴퓨터를 시대로 나누어 유형을 정했고, 02는 1990년대를 가리킨다. 여러 유형 가운데 작업실에 가장 알맞은 02부터 짓기 시작했다."]];
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, FITTS = src("피츠의 법칙, 마우스 처리량", "https://www.yorku.ca/mack/hfes2009.html"), WCAG = (t, p) => src(t, `https://www.w3.org/WAI/WCAG22/Understanding/${p}.html`);
const calc = [ // [이름, 값, 사람, 계산, 근거]
  ["기준 화면", "1920 × 1080", "한국 데스크톱에서 가장 많이 쓰는 해상도다. 여기에 맞춰 치수를 정했다.", "2026년 11월 41.14%", src("StatCounter, 한국 데스크톱 화면 해상도", "https://gs.statcounter.com/screen-resolution-stats/desktop/south-korea")],
  ["작업 면적", "93.9%", "막대를 얇게 하고 나머지를 일하는 자리로 남겼다.", "(1080 − 28 − 38) ÷ 1080 = 93.9%"],
  ["작업 막대", "38픽셀", "하루에도 수없이 누르는 자리다. 처음에는 30픽셀로 그렸다가 써 보고 38픽셀로 키웠다. 목표가 커지면 손은 그만큼 덜 망설인다. 500픽셀 떨어진 곳에서 움직인다고 계산하면 한 번에 약 0.07초가 줄어든다.", "log₂(500 ÷ 30 + 1) − log₂(500 ÷ 38 + 1) = 0.32비트, 초당 4.5비트로 나누면 0.07초", FITTS],
  ["창 제목 줄", "27픽셀", "창을 잡아 옮기는 손잡이다. 23픽셀로 그렸다가 27픽셀로 키웠다. 같은 거리에서 계산하면 약 0.05초가 줄어든다.", "log₂(500 ÷ 23 + 1) − log₂(500 ÷ 27 + 1) = 0.22비트, 초당 4.5비트로 나누면 0.05초", FITTS],
  ["위 메뉴", "화면 맨 위 끝", "커서는 화면 끝에서 멈춘다. 메뉴를 끝에 붙이면 위로 밀기만 해도 닿고, 위쪽으로는 지나칠 수 없다.", "메뉴가 눌리는 자리는 화면의 0번째 줄부터 시작한다"],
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
  ["종료 화면의 칸", "18칸", "칸이 하나씩 줄어, 기다리는 동안 멈춘 것이 아님을 안다.", "18 × 0.105초 = 약 1.9초"],
];
const rooms = [["진입", `<p>전원을 누르고 자리에 앉기까지를 하나의 진입로로 보았다. 점검 화면에서 부품을 하나씩 읽고, 불러오는 화면에서 칸이 차오른다. 세 음이 올라가면 도착이다.</p>${img("loading", 880, 495, "남색 바탕에 주황 칸이 차오르는, 컴퓨터가 켜지는 화면")}`], ["문", "<p>문 앞에서 이미 안의 색이 보이게 했다. 잠금 화면과 사용자 그림을 실내와 같은 색으로 맞췄다. 시계와 암호 칸은 Windows의 것을 그대로 두었다.</p>"], ["작업실", `<p>${floorText}</p><a class="more" href="/#desk">바탕화면 만져 보기</a>`], ["수납", `<p>${storeText}</p>`], ["설비", "<p>설비는 감추지 않았다. 프로세서와 메모리, 디스크가 얼마나 일하고 있는지 작은 창에 그대로 드러냈다.</p>"], ["음향", "<p>방마다 울림이 다르듯, 이 작업실에도 정해진 소리가 있다. 글쇠를 누르는 소리는 열다섯 가지 가운데 고른다. 켜질 때와 꺼질 때는 같은 세 음을 쓰고, 순서만 뒤집었다.</p>"], ["소등", `<p>${offText}</p>`]];
const ws02 = head("워크스테이션", `${WS}, 컴퓨터 안의 작업실`) + sec("", `<div class="lab"><h2>설계 개요</h2></div><div class="rows">${table.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`) +
sec("", `<div class="lab"><h2>왜 워크스테이션인가</h2></div><ul class="rooms">${why.map(([a, b]) => `<li><h3>${a}</h3><div><p>${b}</p></div></li>`).join("")}</ul>`, "why") +
sec("", `<div class="lab"><h2>공간 설명</h2>켜는 순간부터 끄는 순간까지</div><ul class="rooms">${rooms.map(([a, b]) => `<li><h3>${a}</h3><div>${b}</div></li>`).join("")}</ul>`) +
bleed(power, lab("켜짐과 꺼짐", "18칸, 세 음, 587 · 880 · 1175Hz")) +
sec("flip", art(plan) + lab("평면도", "바탕화면, 단위 픽셀", `<p>${floorText}</p>`), "plan") + sec("", lab("재료", "색 8가지", `<p>${matText}</p>`) + art(chips)) +
sec("", `<h2 style="grid-column:4/13">계산서</h2><p style="grid-column:4/10;margin:26px 0 80px">1990년대 워크스테이션의 모습에서 출발해 값을 정했고, 써 보며 고쳤고, 그 값이 사람에게 맞는지 계산했다. 시간은 계산으로 얻은 추정값이며 사용자 실험을 한 것은 아니다.</p><ul class="calc">${calc.map(([n, v, t, c, s]) => `<li><h3>${n}</h3><strong>${v}</strong><div><p>${t}</p>${c ? `<small>계산: ${c}</small>` : ""}${s ? `<small>근거: ${s}</small>` : ""}</div></li>`).join("")}</ul><p class="foot">계산에 쓴 가정: 24인치 1920 × 1080 화면은 1픽셀이 0.277mm, 눈과 화면의 거리는 67.6cm, 마우스 처리량은 초당 4.5비트.</p>`, "calc");

const CUR = { arrow: "가리킴", hand: "누름", ibeam: "글 고름", wait: "기다림", start: "시작하는 중", cross: "정밀", up: "위", all: "옮김", we: "좌우로 늘임", ns: "위아래로 늘임", nwse: "비스듬히 늘임", nesw: "비스듬히 늘임", no: "안 됨", help: "도움말" }; // [새 글]
const materials = head("자재", "워크스테이션에 쓴 아이콘과 커서, 소리를 모았다. 모두 이씨연구실에서 만들었다.") +
sec("", `<div class="lab"><i class="zoom"></i><h2>아이콘 <span class="no">1</span></h2>84개, 32 × 32픽셀<br>2026<p>가로세로 32픽셀의 칸 안에서 그렸다. 크기가 달라지면 늘리지 않고 그 크기에 맞춰 다시 그렸다.</p></div>${art(`<div class="icons" role="group" aria-label="아이콘 84개. 누르면 크게 보인다">${iconGrid("button")}</div>`)}`, "icons") +
sec("flip", art(`<ul class="curs">${Object.entries(CUR).map(([k, t]) => `<li style="cursor:url(/assets/ws02/c_${k}-32.png) ${CURSORS[k].join(" ")},auto"><img src="/assets/ws02/c_${k}-64.png" alt="" loading="lazy">${t}</li>`).join("")}</ul>`) + lab("커서", "14개", '<p>가리키고, 기다리고, 늘이고, 옮기는 손.</p><p class="mouse">칸 위에 마우스를 올리면 그 커서로 바뀐다.</p>'), "cursors") +
hand("") + sec("flip", art(`${wave}<div class="pick" role="group" aria-label="시스템 소리 듣기"></div>`) + lab("시스템 소리", "16가지, 계산으로 만든 소리", "<p>켜지고, 알리고, 옮기고, 꺼지는 순간의 소리.</p>"), "ear") + sec("", lab("재료", "색 8가지", `<p>${matText}</p>`) + art(chips), "colors") +
`<script>(()=>{const b=[...document.querySelectorAll(".icons button")],g=document.querySelector(".zoom"),n=document.querySelector(".no");const p=(i,f)=>{b.forEach((x,j)=>{x.setAttribute("aria-pressed",i===j);x.tabIndex=i===j?0:-1});g.style.backgroundPositionX=-384*i+"px";n.textContent=i+1;if(f)b[i].focus()};b.forEach((x,i)=>{x.onclick=()=>p(i);x.onkeydown=e=>{const c=getComputedStyle(x.parentNode).gridTemplateColumns.split(" ").length,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:c,ArrowUp:-c}[e.key];if(d){e.preventDefault();p(Math.max(0,Math.min(83,i+d)),1)}}});p(${NAMES.indexOf("folder")})})()</script>`;

const studio = head("스튜디오") + sec("text", `<div class="lab"></div><div class="body"><p>이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다. 수원 호매실동의 지하 작업실에서 일한다.</p><p>방을 설계할 때 벽과 조명과 손잡이를 함께 정하듯, 우리는 배경과 아이콘, 창과 소리를 한 번에 정한다. 전원을 켜는 순간부터 끄는 순간까지를 한 공간으로 본다.</p><p>지은 것은 우리가 먼저 쓴다. 며칠을 살아 보고 걸리는 곳을 고친 다음에 내놓는다.</p></div>`) +
sec("", `<div class="lab"><h2>일하는 순서</h2></div><ul class="rooms">${[["조사", "공간의 용도를 정하고, 원형이 될 시대와 물건을 찾는다."], ["설계", "치수와 색을 먼저 정한다. 평면도와 재료표가 이때 나온다."], ["시공", "아이콘과 커서를 그리고, 소리를 만들고, 실제 컴퓨터에 입힌다."], ["입주", "설계한 사람이 먼저 쓰면서 고친다."]].map(([a, b]) => `<li><h3>${a}</h3><div><p>${b}</p></div></li>`).join("")}</ul>`);
const contactPage = head("문의", "설계에 관해 궁금한 점이 있으면 메일이나 전화로 연락 주십시오.") + sec("", `<div class="rows"><div><b>메일</b><span><a href="mailto:${INFO.email}">${INFO.email}</a></span></div><div><b>전화</b><span><a href="tel:${INFO.tel}">${INFO.tel}</a></span></div><div><b>주소</b><span>${INFO.address}</span></div></div>`);
// 구매 [새 글]. 창의 동작은 assets/buy.js, 주문과 결제 확인은 ws02-shop/shop.mjs
const buyRows = [["받는 것", "내려받는 설치 파일 하나. 바탕화면, 창의 모양, 폴더와 아이콘 84개, 커서 14개, 키보드 소리 15가지, 시스템 소리 16가지가 들어 있습니다."], ["필요한 컴퓨터", "Windows 11을 쓰는 PC. 맥과 휴대전화에는 설치할 수 없습니다."], ["바뀌지 않는 것", "쓰던 파일과 프로그램은 제자리에 있습니다. 전원을 누른 직후 컴퓨터 제조사의 그림이 나오는 화면은 바꾸지 않습니다."], ["되돌리기", "시작 메뉴의 ‘WHITE 벗기’를 누르면 원래 모습으로 돌아갑니다."], ["받는 방법", "결제가 확인되면 바로 내려받는 쪽이 열립니다. 같은 주소를 메일로도 보내 드립니다."], ["결제", "페이앱 결제창에서 신용카드와 체크카드로 냅니다. 카드 번호는 페이앱이 받으며 이씨연구실은 볼 수 없습니다."], ["취소", "내려받기 전에는 결제한 날부터 7일 안에 취소하실 수 있습니다. 내려받기를 시작하면 마음이 바뀌어 취소하는 것은 제한됩니다. 설명과 다르거나 작동하지 않으면 내려받은 뒤에도 취소하실 수 있습니다. <a class=\"more\" href=\"/refund/\">환불정책</a>"], ["파는 곳", `${INFO.name}, 대표 ${INFO.ceo}, 1668-4355, ${INFO.email}`]];
const buyPage = head("구매") + sec("buying", `<div class="lab"><h2>워크스테이션 ${WS}</h2>컴퓨터 안의 작업실<br>2026<p>사기 전에 <a class="more" style="margin:0" href="/#desk">작업실</a>에서 먼저 만져 보십시오.</p></div>` + win("구매", `<i class="ico" style="background-position:${ICO}"></i><h2>워크스테이션 ${WS}</h2><p class="price">9,900원<small>한 번 결제</small></p><form id="buy"><label><span>설치 파일을 받을 메일 주소</span><input type="email" name="email" autocomplete="email" maxlength="120" required></label><label><span>휴대전화 번호</span><input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="20" required></label><p class="tip">메일 주소는 설치 파일을 보내는 데, 전화번호는 결제창을 여는 데만 씁니다. <a href="/privacy/">개인정보처리방침</a></p><label class="ok"><input type="checkbox" name="agree" required><span>내려받기를 시작하면 마음이 바뀌어 취소하는 것은 제한된다는 점을 확인했고, <a href="/terms/">이용약관</a>과 <a href="/refund/">환불정책</a>에 동의합니다.</span></label><button class="go" disabled>준비 중</button><p class="tip say" role="status"></p></form><noscript><p class="tip">구매하려면 자바스크립트를 켜 주십시오. 1668-4355로 전화하셔도 됩니다.</p></noscript>`)) + sec("", `<div class="lab"><h2>사기 전에</h2></div><div class="rows">${buyRows.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`);
const donePage = head("구매 확인") + sec("buying", `<div class="lab"><h2>워크스테이션 ${WS}</h2>컴퓨터 안의 작업실</div>` + win("내려받기", `<div id="done"><h2 class="state" role="status">결제를 확인하고 있습니다.</h2><p class="tip why"></p><a class="go" hidden>설치 파일 내려받기</a></div>`));
const lost = head("도면에 없는 방입니다.", '<a class="more" href="/">처음으로 돌아가기</a>');

const page = (path, title, desc, body, { sound, script, hide } = {}) => {
  const nav = [["/projects/", "프로젝트"], ["/materials/", "자재"], ["/studio/", "스튜디오"], ["/buy/", "구매"], ["/contact/", "문의"]].map(([u, t]) => `<a href="${u}"${path.startsWith(u) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const html = `<!doctype html>
<html lang="ko"><head><script>document.documentElement.className="js"</script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="naver-site-verification" content="ed1883bafda49ec1aa89f8574a900bd857cddfed">
<title>${title}</title><meta name="description" content="${desc}">${path === "/404.html" || hide ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${INFO.name}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/assets/og-studio.png"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/studio/icon.png" type="image/png"><noscript><style>.fade{opacity:1}</style></noscript><link rel="stylesheet" href="/assets/fonts/pretendard.css"><link rel="stylesheet" href="/assets/studio.css?${ver}"></head>
<body${path === "/" ? ' class="home"' : ""}><header><a class="name" href="/">${INFO.name}</a><nav aria-label="메뉴">${nav}</nav></header>
<main>${body}</main>
${path === "/" ? "" : `<footer><p class="who">${INFO.name} ${INFO.en}</p><p class="biz">대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener"><u>사업자정보 확인</u></a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email} · 개인정보 보호책임자 ${INFO.privacyOfficer}</p><p class="law"><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a><a href="/refund/">환불정책</a></p></footer>`}
<script>// 작품이 벽에 들어올 때 서서히 나타난다. 스크립트가 없으면 처음부터 보인다
if("IntersectionObserver"in window){const o=new IntersectionObserver(v=>v.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");o.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".fade").forEach(e=>o.observe(e))}else document.querySelectorAll(".fade").forEach(e=>e.classList.add("seen"))</script>
${sound ? `<script type="module" src="/assets/listen.js?${ver}"></script><script type="module" src="/assets/works.js?${ver}"></script>${path === "/" ? `<script type="module" src="/assets/dive.js?${ver}"></script>` : ""}` : ""}${script ? `<script type="module" src="/assets/${script}.js?${ver}"></script>` : ""}</body></html>\n`;
  const out = path.endsWith("/") ? join(ROOT, path, "index.html") : join(ROOT, path); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(path);
};
page("/", TITLE, DESC, home, { sound: true });
page("/projects/", "프로젝트 | 이씨연구실", "이씨연구실이 설계한 컴퓨터 안의 공간. 첫 번째는 워크스테이션 WS-02다.", projects);
page("/projects/ws-02/", "워크스테이션 WS-02 | 이씨연구실", DESC, ws02, { sound: true });
page("/materials/", "자재 | 이씨연구실", "워크스테이션에 쓴 아이콘과 커서, 소리를 모았다. 모두 이씨연구실에서 만들었다.", materials, { sound: true });
page("/studio/", "스튜디오 | 이씨연구실", "이씨연구실은 컴퓨터의 안쪽을 설계하는 디지털 인테리어 스튜디오다.", studio);
page("/buy/", "워크스테이션 WS-02 구매 | 이씨연구실", "컴퓨터 안의 작업실, 워크스테이션 WS-02. 9,900원, 한 번 결제.", buyPage, { script: "buy" });
page("/buy/done/", "구매 확인 | 이씨연구실", "워크스테이션 WS-02 설치 파일을 내려받는 쪽.", donePage, { script: "buy", hide: true });
page("/contact/", "문의 | 이씨연구실", "설계에 관해 궁금한 점이 있으면 메일이나 전화로 연락 주십시오.", contactPage);
// 약관·방침·환불: tools/legal.md 를 쪽으로 바꾼다. 시행일(LAW_DATE)은 올리는 날의 7일 뒤로 적고, 주문 서버의 OPEN_FROM 도 같은 날로 맞춘다. 비어 있으면 초안이라고 보인다
const LAW_DATE = "2026년 12월 28일", line = (s) => s.replace(/(www\.[\w.]+|privacy\.kisa\.or\.kr|ecrm\.police\.go\.kr)/g, '<a href="https://$1" target="_blank" rel="noopener"><u>$1</u></a>').replace(/WS-02/g, WS);
for (const part of readFileSync(join(ROOT, "tools/legal.md"), "utf8").replace(/\r/g, "").split(/^## /m).slice(1)) {
  const [, title, path] = /^(.+?) `(.+?)`/.exec(part), body = part.slice(part.indexOf("\n")).replace("[시행일]", LAW_DATE || "초안. 올리는 날에 적습니다").trim().split(/\n{2,}/).map((b) => {
    const v = b.split("\n"), out = []; if (v[0].startsWith("### ")) out.push(`<h3>${v.shift().slice(4)}</h3>`); if (!v.length) return out.join("");
    if (v[0].startsWith("|")) { const [head, , ...rows] = v.map((r) => r.split("|").slice(1, -1).map((c) => c.trim())); out.push(...rows.map((r) => `<dl class="law-row">${r.map((c, i) => `<dt>${head[i]}</dt><dd>${line(c)}</dd>`).join("")}</dl>`)); }
    else if (v[0].startsWith("- ")) out.push(`<ul class="dots">${v.map((l) => `<li>${line(l.slice(2))}</li>`).join("")}</ul>`); else out.push(`<p>${v.map(line).join("<br>")}</p>`); return out.join("");
  }).join("\n");
  page(path, `${title} | 이씨연구실`, `이씨연구실 홈페이지의 ${title}.`, head(title) + sec("", `<div class="law-text">${body}</div>`));
}
for (const old of ["about", "lab"]) { mkdirSync(join(ROOT, old), { recursive: true }); writeFileSync(join(ROOT, old, "index.html"), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="icon" href="/assets/studio/icon.png"><title>스튜디오 | 이씨연구실</title><link rel="canonical" href="${SITE}/studio/"><meta http-equiv="refresh" content="0; url=/studio/"></head><body><a href="/studio/">스튜디오</a></body></html>\n`); }
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/projects/", "/projects/ws-02/", "/materials/", "/studio/", "/buy/", "/contact/", "/terms/", "/privacy/", "/refund/"].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
page("/404.html", "없는 쪽 | 이씨연구실", "도면에 없는 방입니다.", lost);
