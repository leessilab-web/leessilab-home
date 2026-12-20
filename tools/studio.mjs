// 새 홈페이지 만들기: 머리·바닥글과 쪽 내용을 합친다. node tools/studio.mjs
// 글은 이 파일이 기준이다. 2026-12-21 대표 지시로 모두 쉬운 말로 다시 썼다: 비유와 구호를 빼고, 무엇을 왜 했는지 그대로 적는다
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://www.leessilab.com";
const { NAMES, CURSORS } = await import("../assets/ws02-data.js");
const INFO = { // tools/build.mjs 의 INFO 를 그대로 옮김 (무역업고유번호는 뺌)
  name: "이씨연구실", en: "LEESSI LAB", tel: "1668-4355", address: "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)",
  ceo: "이준연", privacyOfficer: "이준연", mailOrderNo: "제2026-수원권선-1289호", email: "leessilab@gmail.com", bizNo: "776-49-01255",
};
const TITLE = "내 PC에 입히는 스킨 WS-02 | 이씨연구실", DESC = "Windows 11 PC의 바탕화면, 창, 아이콘, 커서, 소리를 1990년대 공학용 컴퓨터처럼 바꾸는 스킨 WS-02. 9,900원, 한 번 결제.";
const WS = '<span class="nw">WS-02</span>', ver = Date.now().toString(36);
// 이름표: 이름, 재료와 크기, 연도 [새 글]. 작품은 art, 이름표를 오른쪽에 두려면 flip
const lab = (name, what, rest = "", tag = "h2") => `<div class="lab"><div><${tag}>${name}</${tag}>${what}<br>2026</div><div>${rest}</div></div>`, art = (body) => `<div class="art fade">${body}</div>`;
const sec = (cls, body, id) => `<section class="g ${cls}"${id ? ` id="${id}"` : ""}>${body}</section>\n`;
const img = (n, w, h, alt, lazy = true) => `<img src="/assets/studio/${n}.webp" width="${w}" height="${h}" alt="${alt}"${lazy ? ' loading="lazy"' : ""}>`;

const floorText = "가운데는 비워 두었다. 메뉴는 맨 위에 28픽셀, 작업 막대는 맨 아래에 38픽셀이고 나머지는 전부 일하는 자리다.";
const storeText = "폴더와 파일 아이콘은 모두 새로 그렸다. 전부 32픽셀 칸에 맞춰 그려서 섞어 놓아도 크기가 들쭉날쭉하지 않다.";
const matText = "바탕화면은 회청색, 창과 막대는 따뜻한 회색, 글이 나오는 곳은 종이색이다. 주황은 지금 고른 것과 진행 중인 것에만 썼다.";
const offText = "끌 때는 켤 때와 반대로 간다. 세 음이 내려오고, 칸이 하나씩 줄어들다가 화면이 가운데 한 줄로 모이면서 꺼진다.";
const chips = `<ul class="chips">${[["바탕", "3D4E66"], ["제목", "303D52"], ["판", "C1BDBA"], ["도구 줄", "C4C2BE"], ["종이", "DAD9D5"], ["선택", "DA8C52"], ["포인트", "CB722F"], ["밤", "243043"]].map(([n, c]) => `<li><i style="background:#${c}"></i>${n}<span>${c}</span></li>`).join("")}</ul>`;
const plan = `<svg class="plan" viewBox="-110 -110 2160 1210" role="img" aria-label="WS-02 바탕화면 평면도. 화면 1920 × 1080, 위 메뉴 28, 작업 막대 38, 창 제목 27, 아이콘 32 픽셀">
<g fill="none" stroke="#8b8881" stroke-width="1.8"><rect pathLength="1" width="1920" height="1080"/><path pathLength="1" d="M0 28H1920M0 1042H1920"/><rect pathLength="1" x="620" y="210" width="860" height="560"/><path pathLength="1" d="M620 237H1480M820 237V770"/><g stroke-width="1.4"><path pathLength="1" d="M38 44h32v32h-32zM38 122h32v32h-32zM38 200h32v32h-32zM38 278h32v32h-32z"/><rect pathLength="1" x="1600" y="48" width="304" height="180"/><path pathLength="1" d="M1600 75H1904"/></g></g>
<g fill="none" stroke="#cb722f" stroke-width="1.8"><path pathLength="1" d="M0 -50H1920M0 -62V-38M1920 -62V-38M-60 0V1080M-72 0H-48M-72 1080H-48M1950 0V28M1940 0H1990M1940 28H1990M1950 1042V1080M1940 1042H1990M1940 1080H1990M1500 210V237M1490 210H1540M1490 237H1540M38 345H70M38 338V420M70 338V420"/></g>
<g><text x="925" y="-68">1920</text><text x="-84" y="560" transform="rotate(-90 -84 560)">1080</text><text x="2002" y="24">28</text><text x="2002" y="1068">38</text><text x="1552" y="231">27</text><text x="80" y="418">32</text></g></svg>`;
const wave = '<canvas class="wave" aria-hidden="true"></canvas>';
const hand = (flip) => sec(`live ${flip}`, art(`<textarea aria-label="쳐 보기" placeholder="여기를 누르고 아무 글이나 쳐 보십시오." spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><canvas class="score" aria-hidden="true"></canvas><div class="pick" role="group" aria-label="키보드 소리 고르기"></div>`) +
  lab("키보드 소리", "15가지, 계산으로 만든 소리", `<p>글쇠를 누르면 그 소리의 모양이 순서대로 그려진다.</p><p class="say" aria-live="polite"></p><p>칠 때마다 높이가 조금씩 달라서 빨리 쳐도 똑같은 소리만 나지 않는다.</p><p>친 글은 저장하지도 보내지도 않습니다.</p>`), "hand"); // [새 글]
const iconGrid = (tag) => NAMES.map((n, i) => `<${tag}${tag === "button" ? ` aria-label="아이콘 ${i + 1}"${i ? ' tabindex="-1"' : ""}` : ""}><i style="background-position-x:${-64 * i}px"></i></${tag}>`).join("");
// 색이 실제로 차지하는 넓이: 1920 × 1080 바탕화면에 폴더 창 하나를 열고 점을 모두 센 값(%)
const AREA = [["바탕", "3D4E66", 51.564], ["선택", "DA8C52", .026], ["종이", "DAD9D5", 34.571], ["포인트", "CB722F", .005], ["판", "C1BDBA", 9.034], ["제목", "303D52", 1.466], ["도구 줄", "C4C2BE", .208], ["밤", "243043", 0]];
const tones = `<button class="tones" aria-label="여덟 색. 누르면 같은 폭과 실제 넓이가 서로 바뀐다">${AREA.map(([, c, a]) => `<i style="background:#${c};--a:${a};${a ? "" : "min-width:0"}"></i>`).join("")}</button><ul class="names">${AREA.map(([n, c, a]) => `<li>${n}<span>${c}<br>${a}%</span></li>`).join("")}</ul>`;
const power = `<div class="cells" aria-hidden="true">${"<i></i>".repeat(18)}</div><div class="duo"><button data-hear="ready">켜짐</button><button data-hear="down">꺼짐</button></div>`;
const bleed = (body, label, id) => sec("bleed", `<div class="wide">${body}</div>${label}`, id); // 벽 끝에서 끝까지 거는 작품
// 홈: 마침표 속으로 들어가 방 아홉 개를 지난다. 방의 이름은 들어온 문의 이름이다 [새 글]
const TAG = `<div class="tag"><b>${INFO.name} ${INFO.en}</b>대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email}<br>개인정보 보호책임자 ${INFO.privacyOfficer}<span><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a><a href="/refund/">환불정책</a></span></div>`; // 홈에서는 바닥글 대신 마지막 방(이름표 안)에 건다
// 실제로 고친 기록(white-system 의 커밋과 계산서). 처음 것에 줄을 긋고 고친 것을 적는다
const vows = [["작업 막대 30픽셀", "38픽셀. 써 보니 누르기에 작았다."], ["창 제목 줄 23픽셀", "27픽셀. 창을 잡아 끌기에 얇았다."], ["사진과 영상에도 WS-02 색", "사진과 영상은 원래 색. 색이 달라 보여서 뺐다."], ["본체 단추로 끄면 Windows 종료 화면", "본체 단추로 꺼도 WS-02 종료 화면."]];
// WS-02 의 창. 구매 방과 구매 쪽이 같이 쓴다
const win = (title, body, foot = "Windows 11") => `<div class="win"><div class="win-t"><span>${title}</span><i></i><i></i><i></i></div><div class="win-in">${body}</div><div class="win-s"><span>${foot}</span><span class="led"></span></div></div>`, ICO = `${-64 * 2 * NAMES.indexOf("desk")}px -120px;background-size:${64 * 2 * NAMES.length}px auto`;
const room = (id, name, bg, dark, body) => `<section class="room${dark ? " dim" : ""}" id="${id}" data-name="${name}" style="background-color:${bg}">${body}</section>`;
// 홈 앞쪽: 스킨을 입혀 보고, 소리를 눌러 보고, 아이콘을 구경하고, 산다. 그 아래에 만든 이야기(확대)가 이어진다
const CURS = Object.entries(CURSORS), front = `<section class="f dress"><h1>내 PC에 스킨을 입힌다.</h1><div class="stage"><canvas role="img" aria-label="WS-02 스킨을 입은 바탕화면. 만져 볼 수 있다"></canvas><canvas class="plain" aria-hidden="true"></canvas><input hidden aria-label="프로그램 찾기" spellcheck="false" autocomplete="off"><button class="power" hidden>전원 켜기</button></div>
<div class="dress-b"><button class="wear key">입히기</button><div class="dress-t"><ul class="steps"><li>바탕화면</li><li>아이콘</li><li>창</li><li>막대</li><li>커서와 소리</li></ul><p class="wear-hint">눌러서 벗겼다가 다시 입히면 소리도 납니다.</p></div><p class="acts" hidden><button>껐다 켜 보기</button></p><a class="buy-a" href="/buy/"><b>9,900원</b> 사러 가기</a></div></section>
<section class="f toys"><div class="f-h"><h2>타자 소리를<br>고른다.</h2><p>열다섯 가지 중에 하나를 고르면 글자를 칠 때마다 그 소리가 난다. 뽁뽁이나 물방울 소리로 일해도 된다.<span class="mouse"> 눌러서 고른 다음 키보드를 쳐 보십시오.</span></p></div><div class="keys"></div><canvas class="wave" aria-hidden="true"></canvas><p class="what" aria-live="polite">아무거나 눌러 보십시오. 소리가 납니다.</p><h3>이런 때도 소리가 난다.</h3><div class="fx"></div></section>
<section class="f many"><div class="f-h"><h2>아이콘 84개,<br>커서 14개.</h2><p>전부 32픽셀 칸 안에 새로 그렸다.<span class="mouse"> 그림 위에서 마우스를 움직이면 커서도 바뀐다.</span></p></div><ul class="wallp" aria-hidden="true">${NAMES.map((n, i) => { const [k, v] = CURS[i % CURS.length]; return `<li style="cursor:url(/assets/ws02/c_${k}-32.png) ${v.join(" ")},auto"><i style="--i:${i}"></i></li>`; }).join("")}</ul></section>
<section class="f sale"><div class="f-h"><h2>다 합쳐서<br>9,900원.</h2><p>한 번만 낸다. 싫증 나면 벗기면 되고, 쓰던 파일은 그대로 있다.</p><p>Windows 11 PC에 설치한다. 휴대폰으로 사도 메일로 받은 주소를 PC에서 열면 된다.</p><a class="more phone" href="/projects/ws-02/">어떻게 만들었는지 읽기</a></div>${win("WS-02", `${img("desk", 2028, 1210, "WS-02 스킨을 입은 바탕화면")}<p class="price">9,900원<small>한 번 결제</small></p><a class="go" href="/buy/">사러 가기</a>`)}</section>
<a class="stick" href="/buy/"><span>WS-02 스킨 <b>9,900원</b></span><span>사러 가기</span></a>`;
const home = `${front}<div class="dive"><div class="box"><canvas class="air" aria-hidden="true"></canvas>
${room("wall", "흰 벽", "#fff", 0, `<p class="lead">이씨연구실은 컴퓨터 화면을 꾸미는 디지털 인테리어 스튜디오다. 여기부터는 첫 스킨 ${WS}를 만든 이야기다.<br><br>아래로 내리거나 마침표를 누르면 안으로 들어간다.</p><canvas class="field" data-toward=".dot" aria-hidden="true"></canvas><h2 class="wall">컴퓨터 안에<br>작업실을 지었다<span class="dot"><span>.</span></span></h2>`)}
${room("dot", "마침표 안", "#1d1d1d", 1, `<h2 class="say-big">마침표 안에<br>컴퓨터가 있다.</h2><p class="say-sub">1990년대 연구소와 설계실에서는 워크스테이션이라는 컴퓨터를 썼다. 건물이나 기계 도면을 그리던 컴퓨터다.</p><p class="say-sub two">24인치 화면이면 이 마침표는 지름이 <span class="dotmm">3</span>밀리미터쯤 된다. 지금 얼마나 커졌는지는 오른쪽 아래에 나온다.</p>`)}
${room("enter", "화면 안", "#1c2637", 1, `<h2 class="say-big">켜는 중</h2><p class="say-sub">PC를 켜면 주황 칸 열여덟 개가 차례로 찬다. 다 차면 세 음이 울리고 바탕화면이 나온다.</p>`)}
${room("hand", "주황 칸 안", "#cb722f", 0, `<h2 class="sr">키보드 소리</h2><textarea aria-label="쳐 보기" placeholder="아무 글이나 쳐 보십시오." spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><canvas class="score" data-ink="29,29,29" data-faint="158,86,32" data-hot="255,255,255" aria-hidden="true"></canvas><div class="pick" role="group" aria-label="키보드 소리 고르기"></div><p class="note">글쇠를 누르면 그 소리의 모양이 그려진다. <span class="say" aria-live="polite"></span><br>친 글은 저장하지도 보내지도 않습니다.</p>`)}
${room("desk", "작업실", "#3d4e66", 1, `<h2 class="sr">워크스테이션 ${WS}</h2><div class="stage"><canvas role="img" aria-label="만져 볼 수 있는 WS-02 바탕화면"></canvas><input hidden aria-label="프로그램 찾기" spellcheck="false" autocomplete="off"><button class="power" hidden>전원 켜기</button></div><div class="tell"><p class="mouse">직접 써 볼 수 있다. 창은 끌면 움직이고, 폴더는 두 번 누르면 열린다.</p><p class="acts" hidden><button>껐다 켜기</button><button>제자리로</button></p></div>`)}
${room("store", "폴더 안", "#e2ba5f", 0, `<div class="slip"><h2>아이콘 84개</h2><p>${storeText}</p><a class="more" href="/materials/">아이콘과 커서, 소리 모두 보기</a></div>`)}
${room("why", "종이 안", "#f3f0e9", 0, `<div class="read"><h2>왜 워크스테이션인가</h2><p>책상과 의자는 오래 고르는데, 하루 종일 보는 컴퓨터 화면은 대개 산 날 그대로 쓴다. 우리는 그 화면을 꾸미기로 했다. 일할 때 쓰는 컴퓨터부터 바꾸기로 했고, 오래 앉아 일하던 사람들의 컴퓨터인 워크스테이션을 본으로 삼았다.</p><a class="more" href="/projects/ws-02/">어떻게 만들었는지 읽기</a><p class="deeper"><span class="sq"></span>그 컴퓨터는 왜 그렇게 생겼나</p></div>`)}
${room("c256", "글머리표 안", "#c1bdba", 0, `<div class="tale"><h2>색이 256개뿐이었다.</h2><p>그 시절에는 한 번에 256색만 내는 화면이 있었다. 켜 놓은 프로그램이 모두 그 256색을 나눠 썼으니, 창과 막대에 색을 많이 쓰면 도면과 그림에 쓸 색이 모자랐다.</p><p>그래서 당시 데스크톱은 화면 부품에 쓰는 색을 보통 22가지, 많아야 42가지로 묶어 두었다. 설명서에는 12가지나 2가지까지 줄이는 방법도 나온다.</p><p class="hint"><span class="mouse">마우스를 오른쪽으로 옮기면 화면 부품이 색을 더 가져간다. </span>그림은 남은 색만으로 그린다.</p><p class="src">근거: <a href="https://docs.oracle.com/cd/E19455-01/806-1361/6jaldfjma/index.html" target="_blank" rel="noopener">그 시절 데스크톱의 관리자 설명서</a></p></div>`)}
${room("outline", "색 한 칸 안", "#3d4e66", 1, `<div class="tale"><h2>창은 테두리만<br>움직였다.</h2><p>그 시절 많이 쓰던 창 관리 프로그램은 따로 설정하지 않으면 창을 끌 때 네모난 테두리만 따라왔다. 마우스를 놓아야 창이 그 자리로 옮겨졌다.</p><p class="hint">창을 끌어 보십시오.</p><p class="src">근거: <a href="https://manpages.debian.org/testing/mwm/mwm.1.en.html" target="_blank" rel="noopener">창 관리 프로그램의 설명서</a></p></div><div class="grab" role="img" aria-label="끌 수 있는 창"></div>`)}
${room("years", "창 안", "#dad9d5", 0, `<p class="year" aria-hidden="true">1990</p><div class="tale"><h2>2000년대에는<br>PC와 같아졌다.</h2><p>1990년대 초중반에 비싼 워크스테이션은 한 대에 1만 5천 달러에서 10만 달러였다. 기술이나 과학 일을 하는 사람이 혼자 쓰는 컴퓨터 값이 그랬다.</p><p>그러다 PC가 그만큼 빨라졌고, 2000년대 초에는 워크스테이션도 PC와 같은 부품으로 만들었다. 회색 화면도 그 무렵 보기 어려워졌다. ${WS}는 그 화면을 지금 PC에 맞춰 다시 그린 것이다.</p><p class="src">근거: <a href="https://en.wikipedia.org/wiki/Workstation" target="_blank" rel="noopener">위키백과, 워크스테이션</a></p></div><div class="hang" aria-hidden="true"></div>`)}
${room("tones", "그림 안", "#3d4e66", 1, `<div class="card"><h2>여덟 색의 넓이</h2><p>1920 × 1080픽셀, 2026</p><p>바탕화면의 점을 모두 세어서 색마다 차지한 넓이대로 나눈 그림이다. 주황은 두 가지를 더해도 0.03%밖에 안 된다.</p><p>가운데쯤 있는 가는 주황 선으로 들어간다.</p></div>`)}
${room("hours", "주황 선 안", "#243043", 1, `<div class="tale"><h2>하루 <span class="hrs">8</span>시간이면<br>한 해에 <span class="days">122</span>일.</h2><input class="hours" type="range" min="1" max="16" value="8" aria-label="하루에 화면 앞에서 보내는 시간"><p class="hint">막대를 밀어서 하루에 화면 보는 시간을 맞춰 보십시오.</p><p>한 칸이 하루다. 한 해 동안 화면 보는 시간을 모으면 칠한 칸만큼 된다.</p><p>이 정도면 화면도 방처럼 꾸밀 만하다고 생각했다. 그래서 이씨연구실을 디지털 인테리어 스튜디오라고 부른다.</p><p class="src">계산: 하루 시간 × 365 ÷ 24</p></div>`)}
${room("vows", "하루 안", "#da8c52", 0, `<div class="vows"><h2>만든 사람이 먼저 쓰면서 고친 것</h2><ul>${vows.map(([a, b]) => `<li><s>${a}</s><b>${b}</b></li>`).join("")}</ul><p class="deeper"><span class="sq"></span>이렇게 고친 것을 판다</p></div>`)}
${room("buy", "남색 칸 안", "#3d4e66", 1, `<h2 class="say-big">이 스킨을<br>판다.</h2><p class="say-sub">설치하면 쓰던 PC가 지금까지 본 화면으로 바뀐다. 한 번만 사면 되고 다달이 내는 돈은 없다.</p>${win("구매", `<i class="ico" style="background-position:${ICO}"></i><h3 class="what">워크스테이션 ${WS}</h3><p class="price">9,900원</p><p>바탕화면과 창, 폴더와 아이콘 84개, 커서 14개, 소리 31가지.</p><p>Windows 11 PC</p><a class="go" href="/buy/">구매 창 열기</a>`)}`)}
${room("end", "전원 등 안", "#fff", 0, `<p class="wall">다음 공간을<br>설계하고 있다<span class="dot"><span>.</span></span></p>${TAG}<div class="last"><div class="cells" aria-hidden="true">${"<i></i>".repeat(18)}</div><div class="duo"><button data-hear="ready">켜짐</button><button data-hear="down">꺼짐</button></div></div>`)}
<div class="depth"><b aria-hidden="true">흰 벽</b><button class="next">안으로</button><span aria-hidden="true">×1</span><em class="size" aria-hidden="true"></em></div></div></div>`;

const head = (t, p = "") => sec("head", `<h1>${t}</h1>${p ? `<p>${p}</p>` : ""}`);
const projects = head("프로젝트") + sec("", `<a class="lab" href="/projects/ws-02/"><b>워크스테이션</b>${WS}, 컴퓨터 안의 작업실<br>2026</a><a class="art" href="/projects/ws-02/">${img("desk", 1040, 620, "WS-02 바탕화면", false)}</a>`);

const table = [["프로젝트", `워크스테이션 ${WS}`], ["용도", "작업실"], ["대지", "Windows 11 PC 한 대"], ["규모", "1920 × 1080 픽셀 기준"], ["범위", "부팅, 잠금 화면, 바탕화면, 창, 폴더, 아이콘, 커서, 소리, 종료"], ["재료", "색 8가지, 아이콘 84개, 커서 14개, 소리 31가지"], ["설계와 시공", "이씨연구실"], ["연도", "2026"], ["상태", "만든 사람이 먼저 쓰고 있다."], ["값", `9,900원, 한 번 결제 <a class="more" style="margin-left:14px" href="/buy/">구매 창 열기</a>`]];
const why = [["화면", "책상과 의자, 조명은 오래 고르면서 컴퓨터 화면은 산 날 그대로 쓰는 사람이 많다. 하루에 몇 시간씩 보는 곳인데도 그렇다. 이씨연구실은 이 화면을 꾸미는 일을 한다."], ["용도", "처음 바꾼 것은 우리가 쓰는 컴퓨터다. 일하는 컴퓨터라서 작업실로 정했다. 만든 사람이 매일 쓰니까 불편한 곳이 나오면 바로 고칠 수 있다."], ["원형", "1990년대 워크스테이션을 본으로 삼았다. 연구소와 공학 설계실에서 도면을 그리고 계산을 돌리던 전문가용 컴퓨터다. 화면이 회색이라 차분하고, 메뉴가 얇고, 상태 표시가 늘 같은 자리에 있다. 오래 앉아 일할 때 쓰기 좋은 화면이라고 보았다."], ["설계", "옛 화면을 그대로 옮긴 것은 아니다. 얇은 막대와 각진 창, 작은 아이콘, 상태를 보여 주는 방식만 가져오고 그림은 지금 PC에 맞춰 새로 그렸다. 쓰던 파일과 프로그램은 건드리지 않는다."], ["번호", "WS는 워크스테이션의 머리글자다. 컴퓨터를 시대별로 나눠 번호를 붙였는데 02가 1990년대다. 01보다 02가 먼저 나온 것은 작업실로 쓰기에 02가 가장 맞았기 때문이다."]];
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, FITTS = src("피츠의 법칙, 마우스 처리량", "https://www.yorku.ca/mack/hfes2009.html"), WCAG = (t, p) => src(t, `https://www.w3.org/WAI/WCAG22/Understanding/${p}.html`);
const calc = [ // [이름, 값, 사람, 계산, 근거]
  ["기준 화면", "1920 × 1080", "한국에서 데스크톱으로 가장 많이 쓰는 해상도라서 여기에 맞췄다.", "2026년 11월 41.14%", src("StatCounter, 한국 데스크톱 화면 해상도", "https://gs.statcounter.com/screen-resolution-stats/desktop/south-korea")],
  ["작업 면적", "93.9%", "메뉴와 작업 막대를 뺀 나머지 넓이다.", "(1080 − 28 − 38) ÷ 1080 = 93.9%"],
  ["작업 막대", "38픽셀", "하루에도 수없이 누르는 곳이다. 처음에는 30픽셀로 그렸다가 써 보고 38픽셀로 키웠다. 500픽셀 떨어진 곳에서 누르러 간다고 치면 한 번에 0.07초쯤 빨라진다.", "log₂(500 ÷ 30 + 1) − log₂(500 ÷ 38 + 1) = 0.32비트, 초당 4.5비트로 나누면 0.07초", FITTS],
  ["창 제목 줄", "27픽셀", "창을 잡고 끄는 곳이다. 23픽셀로 그렸다가 27픽셀로 키웠다. 같은 거리로 계산하면 0.05초쯤 빨라진다.", "log₂(500 ÷ 23 + 1) − log₂(500 ÷ 27 + 1) = 0.22비트, 초당 4.5비트로 나누면 0.05초", FITTS],
  ["위 메뉴", "화면 맨 위 끝", "커서는 화면 끝에서 멈춘다. 메뉴가 맨 위에 붙어 있으니 마우스를 위로 쭉 밀기만 하면 닿는다.", "메뉴가 눌리는 자리는 화면의 0번째 줄부터 시작한다"],
  ["누르는 자리의 높이", "28, 38, 27", "자주 누르는 세 곳을 웹 접근성 기준의 최소 크기인 24픽셀보다 크게 잡았다.", "28, 38, 27 > 24", WCAG("누르는 자리의 최소 크기, WCAG 2.2", "target-size-minimum")],
  ["바탕화면 아이콘", "32픽셀", "한 칸은 가로 92, 세로 78픽셀이다. 그림보다 칸이 넓어서 조금 빗나가도 옆 아이콘이 눌리지 않고, 이름도 두 줄까지 들어간다.", "24인치 화면을 67.6cm에서 보면 32픽셀은 시야각 0.75도", src("컴퓨터로 일하는 109명의 눈과 화면 거리, 2020. 누진 안경을 쓰는 사람들을 잰 값이다", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7038098/")],
  ["아이콘 크기", "일곱 가지", "화면 배율을 바꾸면 그 크기로 따로 그려 둔 그림이 나온다. 1픽셀 선을 1.25배로 늘리면 1.25픽셀이 되어 번지기 때문이다.", "16, 20, 24, 32, 40, 48, 64픽셀. 16 × 1.25 = 20, 32 × 1.25 = 40"],
  ["글 읽는 바탕", "12.2 대 1", "종이색 바탕에 먹색 글자다. 밝은 바탕에 어두운 글자가 읽기 좋다는 연구를 따랐다. 넓은 면이 너무 밝지 않게 흰색 대신 종이색을 썼다.", "기준 4.5 대 1의 2.7배. 바탕의 휘도는 흰색의 69%", WCAG("글자 대비, WCAG 2.2", "contrast-minimum") + " / " + src("밝은 바탕의 어두운 글, 2009", "https://madoc.bib.uni-mannheim.de/26118/")],
  ["막대와 창의 판", "C1BDBA", "하루 종일 보는 넓은 면이라 색을 거의 넣지 않았다.", "먹색 글자와 대비 9.2 대 1. 채도 2, 주황은 59"],
  ["바탕화면", "3D4E66", "창보다 어두워서 창이 앞에 있는 것처럼 보인다.", "휘도 7.4%, 판은 51.3%. 아이콘 이름과 대비 6.6 대 1"],
  ["주황", "CB722F", "회색과 남색뿐인 화면에서 가장 눈에 띄라고 고른 색이다. 그래서 지금 고른 것과 진행 중인 것에만 썼다.", "바탕, 제목, 판, 종이색과의 색 차이(ΔE) 60 이상. 고른 줄(DA8C52)의 글자 대비 6.4 대 1"],
  ["자리", "늘 같은 곳", "메뉴는 늘 위에, 막대는 늘 아래에 있다. 자리를 외워서 쓰게 한 화면이 익숙한 사람에게 더 빨랐다는 연구가 있다. 처음 쓰는 사람에게는 차이가 없었다.", "", src("CommandMaps, 2012", "https://hci.cs.umanitoba.ca/publications/details/improving-command-selection-with-commandmaps")],
  ["켜지고 꺼지는 세 음", "2 : 3 : 4", "켤 때 올라간 세 음이 끌 때는 그대로 내려온다. 화면을 안 봐도 켜지는지 꺼지는지 알 수 있다.", "587, 880, 1175Hz. 오차 0.2% 안"],
  ["알림과 오류", "위로, 아래로", "알림은 높은 음이 올라가고 오류는 낮은 음이 내려간다. 헷갈리지 말라고 그렇게 했다.", "알림 1047 → 1397Hz, 3 : 4. 오류 196 → 165Hz, 0.84배"],
  ["자주 나는 소리", "8dB 작게", "메뉴 소리는 하도 자주 나서 작게 했고, 오류는 놓치면 안 되니까 크게 했다.", "메뉴 −27dB, 오류 −19dB. 소리의 진폭으로 약 2.5배"],
  ["종료 화면의 칸", "18칸", "칸이 하나씩 줄어드는 것이 보이니 멈춘 줄 알고 전원을 뽑을 일이 없다.", "18 × 0.105초 = 약 1.9초"],
];
const rooms = [["켜질 때", `<p>부품 점검 화면이 먼저 나오고, 이어서 주황 칸이 차오르는 화면이 나온다. 다 차면 세 음이 울린다. 부품 점검 화면은 우리 컴퓨터에만 넣었고 파는 것에는 들어 있지 않다.</p>${img("loading", 880, 495, "남색 바탕에 주황 칸이 차오르는, 컴퓨터가 켜지는 화면")}`], ["잠금 화면", "<p>잠금 화면과 사용자 그림도 바탕화면과 같은 색으로 맞췄다. 시계와 암호 칸은 Windows 것 그대로다.</p>"], ["바탕화면", `<p>${floorText}</p><a class="more" href="/">바탕화면 써 보기</a>`], ["폴더", `<p>${storeText}</p>`], ["상태 창", "<p>프로세서와 메모리, 디스크를 얼마나 쓰고 있는지 작은 창에 보여 준다.</p>"], ["소리", "<p>키보드 소리는 열다섯 가지 중에서 고른다. 켤 때와 끌 때는 같은 세 음을 쓰고, 끌 때는 순서가 반대다.</p>"], ["꺼질 때", `<p>${offText}</p>`]];
const ws02 = head("워크스테이션", `${WS}, 컴퓨터 안의 작업실`) + sec("", `<div class="lab"><h2>설계 개요</h2></div><div class="rows">${table.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`) +
sec("", `<div class="lab"><h2>왜 워크스테이션인가</h2></div><ul class="rooms">${why.map(([a, b]) => `<li><h3>${a}</h3><div><p>${b}</p></div></li>`).join("")}</ul>`, "why") +
sec("", `<div class="lab"><h2>화면 설명</h2>켤 때부터 끌 때까지</div><ul class="rooms">${rooms.map(([a, b]) => `<li><h3>${a}</h3><div>${b}</div></li>`).join("")}</ul>`) +
bleed(power, lab("켜짐과 꺼짐", "18칸, 세 음, 587 · 880 · 1175Hz")) +
sec("flip", art(plan) + lab("평면도", "바탕화면, 단위 픽셀", `<p>${floorText}</p>`), "plan") + sec("", lab("재료", "색 8가지", `<p>${matText}</p>`) + art(chips)) +
sec("", `<h2 style="grid-column:4/13">계산서</h2><p style="grid-column:4/10;margin:26px 0 80px">1990년대 워크스테이션 화면을 보고 처음 값을 정한 다음 써 보면서 고쳤다. 아래는 그 값이 사람 손과 눈에 맞는지 따져 본 계산이다. 시간은 계산으로 얻은 추정값이고, 사람을 불러 재 본 것은 아니다.</p><ul class="calc">${calc.map(([n, v, t, c, s]) => `<li><h3>${n}</h3><strong>${v}</strong><div><p>${t}</p>${c ? `<small>계산: ${c}</small>` : ""}${s ? `<small>근거: ${s}</small>` : ""}</div></li>`).join("")}</ul><p class="foot">계산에 쓴 가정: 24인치 1920 × 1080 화면은 1픽셀이 0.277mm, 눈과 화면의 거리는 67.6cm, 마우스 처리량은 초당 4.5비트.</p>`, "calc");

const CUR = { arrow: "가리킴", hand: "누름", ibeam: "글 고름", wait: "기다림", start: "시작하는 중", cross: "정밀", up: "위", all: "옮김", we: "좌우로 늘임", ns: "위아래로 늘임", nwse: "비스듬히 늘임", nesw: "비스듬히 늘임", no: "안 됨", help: "도움말" }; // [새 글]
const materials = head("자재", "워크스테이션에 들어간 아이콘과 커서, 소리다. 전부 이씨연구실에서 만들었다.") +
sec("", `<div class="lab"><i class="zoom"></i><h2>아이콘 <span class="no">1</span></h2>84개, 32 × 32픽셀<br>2026<p>가로세로 32픽셀 칸 안에 그렸다. 더 크게 쓸 것은 늘리지 않고 그 크기로 다시 그렸다.</p></div>${art(`<div class="icons" role="group" aria-label="아이콘 84개. 누르면 크게 보인다">${iconGrid("button")}</div>`)}`, "icons") +
sec("flip", art(`<ul class="curs">${Object.entries(CUR).map(([k, t]) => `<li style="cursor:url(/assets/ws02/c_${k}-32.png) ${CURSORS[k].join(" ")},auto"><img src="/assets/ws02/c_${k}-64.png" alt="" loading="lazy">${t}</li>`).join("")}</ul>`) + lab("커서", "14개", '<p>가리킬 때, 기다릴 때, 창을 늘이거나 옮길 때 나오는 커서다.</p><p class="mouse">칸 위에 마우스를 올리면 그 커서로 바뀐다.</p>'), "cursors") +
hand("") + sec("flip", art(`${wave}<div class="pick" role="group" aria-label="시스템 소리 듣기"></div>`) + lab("시스템 소리", "16가지, 계산으로 만든 소리", "<p>켜질 때, 꺼질 때, 알림이 올 때 나는 소리다.</p>"), "ear") + sec("", lab("재료", "색 8가지", `<p>${matText}</p>`) + art(chips), "colors") +
`<script>(()=>{const b=[...document.querySelectorAll(".icons button")],g=document.querySelector(".zoom"),n=document.querySelector(".no");const p=(i,f)=>{b.forEach((x,j)=>{x.setAttribute("aria-pressed",i===j);x.tabIndex=i===j?0:-1});g.style.backgroundPositionX=-384*i+"px";n.textContent=i+1;if(f)b[i].focus()};b.forEach((x,i)=>{x.onclick=()=>p(i);x.onkeydown=e=>{const c=getComputedStyle(x.parentNode).gridTemplateColumns.split(" ").length,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:c,ArrowUp:-c}[e.key];if(d){e.preventDefault();p(Math.max(0,Math.min(83,i+d)),1)}}});p(${NAMES.indexOf("folder")})})()</script>`;

const studio = head("스튜디오") + sec("text", `<div class="lab"></div><div class="body"><p>이씨연구실은 컴퓨터 화면을 꾸미는 디지털 인테리어 스튜디오다. 수원 호매실동 지하에 작업실이 있다.</p><p>방을 꾸밀 때 벽지와 조명, 손잡이를 같이 고르는 것처럼 배경화면과 아이콘, 창, 소리를 한꺼번에 정한다. 전원을 켤 때부터 끌 때까지 보이고 들리는 것을 다 만든다.</p><p>만든 것은 우리가 먼저 쓴다. 며칠 써 보고 불편한 곳을 고친 다음에 내놓는다.</p></div>`) +
sec("", `<div class="lab"><h2>일하는 순서</h2></div><ul class="rooms">${[["조사", "어디에 쓸 화면인지 정하고, 본으로 삼을 시대와 물건을 찾는다."], ["설계", "치수와 색부터 정한다. 평면도와 색 표도 이때 만든다."], ["시공", "아이콘과 커서를 그리고 소리를 만들어서 실제 컴퓨터에 입힌다."], ["입주", "만든 사람이 먼저 쓰면서 고친다."]].map(([a, b]) => `<li><h3>${a}</h3><div><p>${b}</p></div></li>`).join("")}</ul>`);
const contactPage = head("문의", "궁금한 점이 있으면 메일이나 전화로 물어봐 주십시오.") + sec("", `<div class="rows"><div><b>메일</b><span><a href="mailto:${INFO.email}">${INFO.email}</a></span></div><div><b>전화</b><span><a href="tel:${INFO.tel}">${INFO.tel}</a></span></div><div><b>주소</b><span>${INFO.address}</span></div></div>`);
// 구매 [새 글]. 창의 동작은 assets/buy.js, 주문과 결제 확인은 ws02-shop/shop.mjs
const buyRows = [["받는 것", "내려받는 설치 파일 하나. 바탕화면, 창의 모양, 폴더와 아이콘 84개, 커서 14개, 키보드 소리 15가지, 시스템 소리 16가지가 들어 있습니다."], ["필요한 컴퓨터", "Windows 11을 쓰는 PC. 맥과 휴대전화에는 설치할 수 없습니다."], ["바뀌지 않는 것", "쓰던 파일과 프로그램은 제자리에 있습니다. 전원을 누른 직후 컴퓨터 제조사의 그림이 나오는 화면은 바꾸지 않습니다."], ["되돌리기", "시작 메뉴의 ‘WHITE 벗기’를 누르면 원래 모습으로 돌아갑니다."], ["받는 방법", "결제가 확인되면 바로 내려받는 쪽이 열립니다. 같은 주소를 메일로도 보내 드립니다."], ["결제", "페이앱 결제창에서 신용카드와 체크카드로 냅니다. 카드 번호는 페이앱이 받으며 이씨연구실은 볼 수 없습니다."], ["취소", "내려받기 전에는 결제한 날부터 7일 안에 취소하실 수 있습니다. 내려받기를 시작하면 마음이 바뀌어 취소하는 것은 제한됩니다. 설명과 다르거나 작동하지 않으면 내려받은 뒤에도 취소하실 수 있습니다. <a class=\"more\" href=\"/refund/\">환불정책</a>"], ["파는 곳", `${INFO.name}, 대표 ${INFO.ceo}, 1668-4355, ${INFO.email}`]];
const buyPage = head("WS-02 스킨") + sec("buying", `<div class="lab"><h2>워크스테이션 ${WS}</h2>컴퓨터 안의 작업실<br>2026<p><a class="more" style="margin:0" href="/">홈</a>에서 먼저 입혀 볼 수 있습니다.</p></div>` + win("구매", `${img("desk", 2028, 1210, "WS-02 스킨을 입은 바탕화면", false)}<h2>워크스테이션 ${WS}</h2><p class="price">9,900원<small>한 번 결제</small></p><form id="buy"><label><span>설치 파일을 받을 메일 주소</span><input type="email" name="email" autocomplete="email" maxlength="120" required></label><label><span>휴대전화 번호</span><input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="20" required></label><p class="tip">메일 주소는 설치 파일을 보내는 데, 전화번호는 결제창을 여는 데만 씁니다. <a href="/privacy/">개인정보처리방침</a></p><label class="ok"><input type="checkbox" name="agree" required><span>내려받기를 시작하면 마음이 바뀌어 취소하는 것은 제한된다는 점을 확인했고, <a href="/terms/">이용약관</a>과 <a href="/refund/">환불정책</a>에 동의합니다.</span></label><button class="go" disabled>준비 중</button><p class="tip say" role="status"></p></form><noscript><p class="tip">구매하려면 자바스크립트를 켜 주십시오. 1668-4355로 전화하셔도 됩니다.</p></noscript>`)) + sec("", `<div class="lab"><h2>사기 전에</h2></div><div class="rows">${buyRows.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`);
const donePage = head("구매 확인") + sec("buying", `<div class="lab"><h2>워크스테이션 ${WS}</h2>컴퓨터 안의 작업실</div>` + win("내려받기", `<div id="done"><h2 class="state" role="status">결제를 확인하고 있습니다.</h2><p class="tip why"></p><a class="go" hidden>설치 파일 내려받기</a></div>`));
const lost = head("찾으시는 쪽이 없습니다.", '<a class="more" href="/">처음으로 돌아가기</a>');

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
${`<footer><p class="who">${INFO.name} ${INFO.en}</p><p class="biz">대표 ${INFO.ceo} · 사업자등록번호 ${INFO.bizNo}<br>통신판매업신고 ${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener"><u>사업자정보 확인</u></a><br>${INFO.address}<br>${INFO.tel} · ${INFO.email} · 개인정보 보호책임자 ${INFO.privacyOfficer}</p><p class="law"><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a><a href="/refund/">환불정책</a></p></footer>`}
<script>// 작품이 벽에 들어올 때 서서히 나타난다. 스크립트가 없으면 처음부터 보인다
if("IntersectionObserver"in window){const o=new IntersectionObserver(v=>v.forEach(e=>{if(e.isIntersecting){e.target.classList.add("seen");o.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".fade").forEach(e=>o.observe(e))}else document.querySelectorAll(".fade").forEach(e=>e.classList.add("seen"))</script>
${sound ? `<script type="module" src="/assets/listen.js?${ver}"></script><script type="module" src="/assets/works.js?${ver}"></script>${path === "/" ? `<script type="module" src="/assets/dive.js?${ver}"></script>` : ""}` : ""}${script ? `<script type="module" src="/assets/${script}.js?${ver}"></script>` : ""}</body></html>\n`;
  const out = path.endsWith("/") ? join(ROOT, path, "index.html") : join(ROOT, path); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(path);
};
page("/", TITLE, DESC, home, { sound: true });
page("/projects/", "프로젝트 | 이씨연구실", "이씨연구실이 만든 컴퓨터 화면. 첫 번째는 워크스테이션 WS-02다.", projects);
page("/projects/ws-02/", "워크스테이션 WS-02 | 이씨연구실", DESC, ws02, { sound: true });
page("/materials/", "자재 | 이씨연구실", "워크스테이션 WS-02에 들어간 아이콘 84개와 커서 14개, 소리 31가지를 보고 들을 수 있다.", materials, { sound: true });
page("/studio/", "스튜디오 | 이씨연구실", "컴퓨터 화면을 꾸미는 디지털 인테리어 스튜디오, 이씨연구실 소개.", studio);
page("/buy/", "워크스테이션 WS-02 구매 | 이씨연구실", "Windows 11 PC를 1990년대 공학용 컴퓨터처럼 바꾸는 워크스테이션 WS-02. 9,900원, 한 번 결제.", buyPage, { script: "buy" });
page("/buy/done/", "구매 확인 | 이씨연구실", "워크스테이션 WS-02 설치 파일을 내려받는 쪽.", donePage, { script: "buy", hide: true });
page("/contact/", "문의 | 이씨연구실", "이씨연구실 메일과 전화번호, 주소.", contactPage);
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
page("/404.html", "없는 쪽 | 이씨연구실", "찾으시는 쪽이 없습니다.", lost);
