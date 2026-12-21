// WHITE WS-02 를 사이트 안에 그린다: 위 막대, 창 제목줄, 작업 표시줄, 바탕 화면, 메뉴, 작은 창, 소리.
// 방문자 PC 는 바꾸지 않는다(브라우저 화면 안에만 그림). 남기는 것은 이 브라우저 안의 설정뿐이고 서버로 보내는 것은 없다.
// 크기·색은 white-system/app/src/white.h, 소리는 sound.cpp 를 옮긴 sound.js. 흰 자리(site/ws)가 원본이고 홈페이지(assets/ws)는 사본이다.
import { KINDS, EVENTS, VK, SR, keyWave, eventWave, clickWave, cellWave, dragWave, dragEndWave } from "./sound.js";
const BASE = new URL(".", import.meta.url).href, D = document, H = D.documentElement, HERE = BASE.includes("/play/") ? "w" : "l";
const read = (st, k) => { try { return JSON.parse(st.getItem(k) || "{}"); } catch { return {}; } };
const C = Object.assign({ off: false, snd: true, keys: true, up: true, mouse: true, vol: 70, keyvol: 60, kind: 0 }, read(localStorage, "ws02")); // 이 브라우저에 남는 설정
const S = Object.assign({ main: "max", wins: {}, note: "", boot: 0 }, read(sessionStorage, "ws02s")); // 이 탭을 닫으면 사라지는 것(열린 창, 메모)
const save = () => { try { localStorage.setItem("ws02", JSON.stringify(C)); sessionStorage.setItem("ws02s", JSON.stringify(S)); } catch { } };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, coarse = matchMedia("(pointer:coarse),(max-width:560px)");
const el = (tag, cls, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// ── 소리 ─────────────────────────────────────────────────────────────
let ac, out, unlocked = false;
function play(w, vol = 1) { // 소리 장치는 처음 누를 때 연다. 저절로 나는 소리는 없다
  if (C.off || !C.snd || !unlocked || !w || !w.length || !(vol > 0)) return;
  if (!ac) { ac = new AudioContext({ latencyHint: "interactive" }); out = ac.createGain(); const soft = ac.createWaveShaper(); soft.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = i / 2048 - 1, a = Math.abs(x); return a > .7 ? Math.sign(x) * (.7 + .29 * Math.tanh((a - .7) / .29)) : x; }); out.connect(soft).connect(ac.destination); }
  if (ac.state !== "running") ac.resume();
  const b = ac.createBuffer(1, w.length, SR), s = ac.createBufferSource(), g = ac.createGain(); b.copyToChannel(w, 0); s.buffer = b; g.gain.value = vol; s.connect(g).connect(out); s.start(); (window.wsPlayed ||= []).push(w.length);
}
const ev = (key, k = 1) => play(eventWave(EVENTS.findIndex((e) => e.key === key)), k * C.vol / 100);
const key = (vk, down) => play(keyWave(C.kind, vk, down), C.keyvol / 100 * (.86 + Math.random() * .14));
const vkOf = (e) => { const c = e.code || ""; return c === "Space" ? VK.SPACE : c.endsWith("Enter") ? VK.ENTER : c === "Backspace" ? VK.BACK : c.startsWith("Shift") ? VK.SHIFT : c === "Tab" ? VK.TAB : c === "CapsLock" ? VK.CAPS : /^Key[A-Z]$/.test(c) ? c.charCodeAt(3) : /^Digit\d$/.test(c) ? c.charCodeAt(5) : 256 + [...c].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) & 255, 7); };
const held = new Set(); let keyAt = 0;
const keyDown = (code, saving) => { unlocked = true; idle(); if (!code) return; keyAt = performance.now(); if (held.has(code)) return; held.add(code); if (C.keys) key(vkOf({ code }), true); if (code === "KeyS" && saving) ev("save"); }; // 누르고 있으면 되풀이해서 온다: 처음 한 번만
const keyUp = (code) => { if (held.delete(code) && C.keys && C.up) key(vkOf({ code }), false); };
addEventListener("keydown", (e) => { keyDown(e.code, (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey); if (e.code === "Escape") closeMenu(); }, true);
addEventListener("keyup", (e) => keyUp(e.code), true);
// AI 가 올린 화면 조각(모래 상자 iframe) 안의 손짓은 여기까지 오지 않는다: 조각에 든 in.js 가 알려 주면 같은 소리를 낸다
const frames = () => [...D.querySelectorAll("iframe")].map((f) => f.contentWindow), tell = (w) => { try { w.postMessage({ ws02: 1, on: !C.off }, "*"); } catch { } };
addEventListener("message", (e) => { const d = e.data; if (!d || d.ws02 !== 1 || !frames().includes(e.source)) return;
  if (d.t === "hi") tell(e.source); else if (d.t === "kd") keyDown(String(d.code).slice(0, 24), !!d.save); else if (d.t === "ku") keyUp(String(d.code).slice(0, 24)); else if (d.t === "pd") down(+d.x || 0, +d.y || 0); else if (d.t === "pm") move(+d.x || 0, +d.y || 0); else if (d.t === "pu") up(); });
addEventListener("input", (e) => { if (performance.now() - keyAt > 120 && C.keys) { const ch = (e.data || "").slice(-1); key(ch === " " ? VK.SPACE : e.inputType === "deleteContentBackward" ? VK.BACK : e.inputType === "insertLineBreak" ? VK.ENTER : (ch.charCodeAt(0) || 65) & 255, true); } }, true); // 휴대폰 자판은 글쇠를 알려 주지 않는다: 글자가 들어올 때 소리 낸다
addEventListener("blur", () => { held.clear(); pd = false; });
// 누르기와 끌기: 14px 마다 톱니 한 칸, 놓으면 걸쇠
let pd = false, px = 0, py = 0, left = 0, steps = 0, last = 0;
const down = (x, y) => { unlocked = true; idle(); pd = true; px = x; py = y; left = 0; steps = 0; if (C.mouse) play(clickWave(true), C.vol / 100); };
const move = (x, y) => { idle(); if (!pd) return; const dx = x - px, dy = y - py, d = Math.hypot(dx, dy); px = x; py = y; if (!d) return; left += d; const now = performance.now(); if (left >= 14 && now - last >= 28) { left %= 14; last = now; steps++; if (C.mouse) play(dragWave(Math.min(1.7, Math.max(.8, .8 + d / 60)), dx < 0 || (!dx && dy < 0)), C.vol / 100); } };
const up = () => { if (!pd) return; pd = false; if (!C.mouse) return; play(clickWave(false), C.vol / 100); if (steps >= 3) play(dragEndWave(steps), C.vol / 100); };
addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") down(e.clientX, e.clientY); }, true);
addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { if (pd && !(e.buttons & 7)) up(); else move(e.clientX, e.clientY); } }, { capture: true, passive: true });
addEventListener("pointerup", (e) => { if (e.pointerType !== "touch") up(); }, true);
addEventListener("touchstart", (e) => down(e.touches[0].clientX, e.touches[0].clientY), { capture: true, passive: true });
addEventListener("touchmove", (e) => move(e.touches[0].clientX, e.touches[0].clientY), { capture: true, passive: true });
addEventListener("touchend", () => { unlocked = true; up(); }, { capture: true, passive: true });
addEventListener("touchcancel", up, { capture: true, passive: true });
// 쪽이 손가락·잡는 손·글 커서로 정해 둔 곳에는 WS-02 포인터를 준다
const CUR = { pointer: "hand", grab: "all", grabbing: "all", move: "all", "all-scroll": "all", text: "ibeam" };
addEventListener("mouseover", (e) => { const t = e.target; if (C.off || !(t instanceof Element) || t === host || t.dataset.wsc) return; const k = CUR[getComputedStyle(t).cursor]; if (k) t.dataset.wsc = k; }, true);

// ── 쪽 이름 ──────────────────────────────────────────────────────────
const SITE = { w: ["https://white.leessilab.com", "white.leessilab.com", "흰 자리"], l: ["https://www.leessilab.com", "www.leessilab.com", "이씨연구실"] };
const PAGES = [["w", "/", "흰 자리", "home"], ["w", "/report", "인간보고서", "book"], ["w", "/talk", "토론", "chat"], ["w", "/magazine", "월간지", "document"], ["w", "/gate", "문", "lock"],
  ["l", "/", "이씨연구실", "globe"], ["l", "/projects/", "프로젝트", "folder"], ["l", "/lab/", "연구실", "cube"], ["l", "/contact/", "문의", "mail"]];
const MORE = { w: { "/read": "읽는 곳", "/ai": "AI가 하는 일", "/ask": "묻고 답하기", "/draw": "그림 맞히기", "/tee": "월간지 주문" }, l: { "/terms/": "이용약관", "/privacy/": "개인정보처리방침" } };
const path = (location.pathname.replace(/^\/play(?=\/)/, "").replace(/(index)?\.html$/, "") || "/");
const hit = (p) => p === "/" ? path === "/" : path === p || path.startsWith(p.replace(/\/$/, "") + "/") || path === p.replace(/\/$/, "");
const cur = PAGES.find(([s, p]) => s === HERE && hit(p)) || Object.entries(MORE[HERE]).filter(([p]) => hit(p)).map(([p, n]) => [HERE, p, n, "document"])[0] || [HERE, path, SITE[HERE][2], "document"];
const day = /\d{4}-\d{2}-\d{2}/.exec(path), NAME = cur[2] + (day ? " " + day[0] : ""), TITLE = NAME + " - " + SITE[HERE][1];
const url = ([s, p]) => (s === HERE ? location.origin + (location.pathname.startsWith("/play/") ? "/play" : "") : SITE[s][0]) + p; // 같은 사이트 안은 지금 주소에서(시험 서버 포함)
const go = (pg) => { ev("folder"); setTimeout(() => { location.href = url(pg); }, 160); };

// ── 그림 ─────────────────────────────────────────────────────────────
const NAMES = "apps bell book box calc calendar camera cart chat clock code copy cube cut desk disk display document download error eye f_ai f_blank f_csv f_dwg f_font f_hwp f_lnk f_pdf f_ppt f_psd f_set f_txt f_web f_word f_xls face filters folder folder_open gear globe heart home image info keyboard label like listview lock mail mic music network pane paste pdf pencil phone pin pointer printer program question rename search send share slide sort speaker star system table terminal trash trash_full up user video warning window zipped".split(" ");
const ic = (n, big) => `<i class="ic${big ? " b" : ""}" style="background-position:${-NAMES.indexOf(n) * 64}px ${big ? -60 : 0}px"></i>`;
const G = { min: '<path d="M1 7h7v2H1z"/>', max: '<path d="M0 0h9v9H0zM1 2v6h7V2z" fill-rule="evenodd"/>', win: '<path d="M2 0h7v6H7V2H2zM0 3h7v6H0zM1 5v3h5V5z" fill-rule="evenodd"/>', x: '<path d="M0 1l1-1 3.5 3.5L8 0l1 1-3.5 3.5L9 8 8 9 4.5 5.5 1 9 0 8l3.5-3.5z"/>', up: '<path d="M4.5 2L8 6H1z"/>', dn: '<path d="M1 3h7L4.5 7z"/>' };
const g = (n) => `<svg viewBox="0 0 9 9" shape-rendering="crispEdges">${G[n]}</svg>`;

const CSS = `
:host{position:fixed;inset:0;z-index:2147483000;display:block;pointer-events:none;font:13px/1 "WS02 M","Noto Sans KR",sans-serif;color:#1B1B1C;text-align:left;letter-spacing:0;word-break:keep-all;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:url(${BASE}c_arrow-32.png) 1 1,default}
*{box-sizing:border-box;margin:0;padding:0;border-radius:0}
button{font:inherit;color:inherit;background:none;border:0;text-align:left;cursor:inherit}
.top,.task,.cap,.sb,.desk,.win,.menu,.boot,.saver,.strip,.back{pointer-events:auto}
.r{background:#C1BDBA;border:1px solid;border-color:#E6E3DF #45433F #45433F #E6E3DF;box-shadow:inset -1px -1px #8C8883}
.r:active,.r.on{border-color:#45433F #E6E3DF #E6E3DF #45433F;box-shadow:inset 1px 1px #8C8883;background:#D0CDC9}
.f{background:#E3E1DD;border:1px solid;border-color:#45433F #E6E3DF #E6E3DF #45433F;box-shadow:inset 1px 1px #8C8883}
.ic{display:inline-block;flex:none;width:16px;height:16px;background:url(${BASE}icons.webp) no-repeat;image-rendering:pixelated}.ic.b{width:32px;height:32px}
svg{display:block;width:9px;height:9px;fill:#1B1B1C}
.strip{position:absolute;background:#3D4E66}
.s1{left:0;right:0;top:var(--ws-top);height:var(--ws-my)}.s2{left:0;right:0;bottom:var(--ws-task);height:var(--ws-my)}
.s3{left:0;top:var(--ws-top);bottom:var(--ws-task);width:var(--ws-mx)}.s4{right:0;top:var(--ws-top);bottom:var(--ws-task);width:var(--ws-mx)}
.edge{position:absolute;left:var(--ws-mx);right:var(--ws-mx);top:calc(var(--ws-top) + var(--ws-my));bottom:calc(var(--ws-task) + var(--ws-my));border:var(--ws-bd) solid #45433F}
.cap{height:27px;flex:none;background:#303D52;color:#E6E3DF;font-family:"WS02 T","Noto Sans KR",sans-serif;display:flex;align-items:center;gap:7px;padding:0 4px 0 7px;white-space:nowrap;overflow:hidden}
.cap.off{background:#7C828C}
.cap.main{position:absolute;left:var(--ws-mx);right:var(--ws-mx);top:calc(var(--ws-top) + var(--ws-my))}
.cap span{flex:1;overflow:hidden;text-overflow:ellipsis;line-height:27px}
.cb{width:21px;height:19px;flex:none;display:grid;place-items:center;margin-left:-5px}
.sb{position:absolute;right:calc(var(--ws-mx) + var(--ws-bd));top:var(--wst);bottom:var(--wsb);width:16px;background:#B5B1AB;box-shadow:inset 1px 0 #8C8883;display:flex;flex-direction:column}
.sa{height:16px;flex:none;display:grid;place-items:center}.trk{flex:1;position:relative;min-height:0}.thumb{position:absolute;left:0;right:0}
.sb.none svg{fill:#8C8883}.sb.none .thumb{display:none}
.desk{position:absolute;left:0;right:0;top:var(--ws-top);bottom:var(--ws-task);background:#3D4E66;display:none;flex-flow:column wrap;align-content:flex-start;gap:6px 10px;padding:16px 12px}
:host(.away) .desk{display:flex}
.di{width:92px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:6px 2px;color:#E6E3DF;font:12px/1.3 "WS02 T","Noto Sans KR",sans-serif;text-align:center}
.di span{padding:1px 4px}.di.on span,.di:focus-visible span{background:#DA8C52;color:#1B1B1C}
.top{position:absolute;left:0;right:0;top:0;height:var(--ws-top);background:#C1BDBA;border-bottom:1px solid #45433F;box-shadow:inset 0 1px #E6E3DF,inset 0 -1px #8C8883;display:flex;align-items:center;padding:0 6px;white-space:nowrap}
.brand{display:flex;align-items:center;gap:8px;height:22px;padding:0 12px 0 4px;margin-right:6px;border-right:1px solid #8C8883;box-shadow:1px 0 #E6E3DF}
.mt{height:22px;padding:0 9px;display:flex;align-items:center}.mt:hover{background:#D0CDC9}.mt.on,.brand.on{background:#303D52;color:#E6E3DF}
.tr{margin-left:auto;padding-right:4px;overflow:hidden;text-overflow:ellipsis}.tr i{font-style:normal}.tr b{font-weight:400;display:none}.tr u{display:none;text-decoration:none}
.task{position:absolute;left:0;right:0;bottom:0;height:var(--ws-task);padding:0 6px env(safe-area-inset-bottom,0px);background:#C1BDBA;border-top:1px solid #45433F;box-shadow:inset 0 1px #E6E3DF;display:flex;align-items:center;gap:6px;white-space:nowrap}
.pg{width:112px;flex:none;height:31px;display:flex;align-items:center;gap:8px;padding:0 10px 0 8px}
.pg b{margin-left:auto;border:5px solid transparent;border-top:0;border-bottom:7px solid #CB722F}
.tbs{display:flex;gap:6px;flex:1;min-width:0;overflow:hidden}
.tb{flex:0 1 176px;min-width:36px;height:31px;display:flex;align-items:center;gap:7px;padding:0 9px;overflow:hidden}.tb span{overflow:hidden;text-overflow:ellipsis}
.tray{flex:none;height:31px;display:flex;align-items:center;gap:10px;padding:0 10px 0 8px}.tray button{display:grid}.tray .mute{opacity:.3}
.menu{position:absolute;min-width:208px;max-width:calc(100vw - 8px);max-height:calc(100vh - var(--ws-top) - var(--ws-task) - 8px);overflow:auto;background:#C1BDBA;border:1px solid #45433F;box-shadow:inset 1px 1px #E6E3DF,inset -1px -1px #8C8883,3px 3px 0 rgba(27,27,28,.28);padding:3px;scrollbar-width:thin}
.mi{display:flex;align-items:center;gap:8px;width:100%;height:25px;padding:0 12px 0 4px;white-space:nowrap}.mi:hover,.mi:focus-visible{background:#DA8C52;outline:0}
.mi .ck{width:14px;height:14px;flex:none;display:grid;place-items:center}.mi .ck.on::before{content:"";width:6px;height:6px;background:#1B1B1C}
.mi kbd{font:inherit;margin-left:auto;padding-left:26px;color:#45433F}
.mh{height:22px;display:flex;align-items:center;padding:0 6px;font-size:11px;color:#45433F}
.menu hr{border:0;border-top:1px solid #8C8883;border-bottom:1px solid #E6E3DF;margin:3px 2px}
.win{position:absolute;display:flex;flex-direction:column;background:#C1BDBA;border:1px solid #45433F;box-shadow:inset 1px 1px #E6E3DF,3px 3px 0 rgba(27,27,28,.28);max-width:calc(100vw - 8px);max-height:calc(100vh - var(--ws-top) - var(--ws-task))}
.win .cap{margin:1px;cursor:url(${BASE}c_all-32.png) 16 16,move}.win .body{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding:8px}
textarea{flex:1;min-height:0;width:100%;resize:none;outline:0;padding:6px 8px;font:13px/1.6 "WS02 M","Noto Sans KR",monospace;color:#1B1B1C;user-select:text;-webkit-user-select:text;cursor:url(${BASE}c_ibeam-32.png) 16 16,text}
.list{flex:1;min-height:0;overflow:auto;scrollbar-width:thin}.li{display:flex;gap:10px;align-items:baseline;width:100%;padding:5px 8px;white-space:nowrap}.li small{font-size:11px;color:#45433F;overflow:hidden;text-overflow:ellipsis}.li.on{background:#DA8C52}
.row{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}.row label{display:flex;gap:6px;align-items:center}
.box{width:13px;height:13px;display:grid;place-items:center}.box.on::before{content:"";width:7px;height:7px;background:#1B1B1C}
input[type=range]{appearance:none;-webkit-appearance:none;width:130px;height:17px;background:linear-gradient(#8C8883,#8C8883) center/100% 2px no-repeat;cursor:inherit}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:9px;height:17px;background:#C1BDBA;border:1px solid;border-color:#E6E3DF #45433F #45433F #E6E3DF}
input[type=range]::-moz-range-thumb{width:9px;height:17px;border-radius:0;background:#C1BDBA;border:1px solid;border-color:#E6E3DF #45433F #45433F #E6E3DF}
.about{align-items:flex-start;line-height:1.7}.about h1{font:20px/1.3 "WS02 T","Noto Sans KR",sans-serif}.about p{color:#45433F;white-space:normal}.about .bar{width:100%;height:2px;background:#CB722F;margin:4px 0}
.boot,.saver{position:absolute;inset:0;background:#1C2637;color:#E6E3DF;font:14px/1.75 "WS02 T","Noto Sans KR",monospace;white-space:pre;overflow:hidden}
.post{position:absolute;left:max(20px,14vw);right:max(20px,12vw);top:max(40px,13vh)}.post h1{font-size:22px;line-height:1.2;font-weight:400}.post .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #E6E3DF;padding-bottom:8px;margin-bottom:26px}
.post .run::before,.blk{content:"";display:inline-block;width:11px;height:11px;background:#CB722F;margin-right:10px}
.post .ln{display:flex;justify-content:space-between;max-width:560px}.post .ok{color:#E6E3DF}.post .dim,.boot .keys{color:#8C96A8}
.caret{display:inline-block;width:9px;height:16px;background:#E6E3DF;vertical-align:-2px;animation:bl .7s steps(1) infinite}@keyframes bl{50%{opacity:0}}
.boot .keys{position:absolute;left:max(20px,14vw);bottom:max(30px,9vh);display:flex;gap:36px;flex-wrap:wrap}
.load{position:absolute;inset:0;background:#243043;display:none;flex-direction:column;align-items:center;justify-content:center;gap:22px}
.load .id{display:flex;align-items:center;gap:26px}.load .id .ic{transform:scale(1.75)}.load .id div{border-left:2px solid #CB722F;padding-left:26px;line-height:1.5}.load .id h1{font-size:21px;font-weight:400}
.pbar{display:flex;gap:3px;padding:3px;border:2px solid #E6E3DF;margin-top:18px}.pbar i{width:11px;height:11px}.pbar i.on{background:#CB722F}
.saver i{position:absolute;left:0;top:0;width:64px;height:64px;background:#66779A;will-change:transform}.saver i::after{content:"";position:absolute;left:0;top:0;width:21px;height:21px;background:#CB722F}
.saver p{position:absolute;right:28px;bottom:24px;color:#8C96A8}
.back{display:none;position:absolute;right:10px;bottom:10px;padding:7px 9px;font-size:11px;color:#767676;background:rgba(255,255,255,.9)}
:host(.off)>*{display:none!important}:host(.off)>.back{display:block!important}
@media(max-width:1020px){.tr i{display:none}.tr b{display:inline}}
@media(max-width:760px){.tr{display:none}.mt{padding:0 6px}}
@media(pointer:coarse),(max-width:560px){.cap.main,.sb,.mt{display:none}.brand{border:0;box-shadow:none}.tr{display:block}.tr i,.tr b{display:none}.tr u{display:inline}.tb{flex-basis:132px}.pg{width:102px}.win{left:4px!important;right:4px;width:auto!important}}
`;

// ── 틀 ───────────────────────────────────────────────────────────────
const host = el("ws-shell"), root = host.attachShadow({ mode: "open" });
root.innerHTML = `<style>${CSS}</style><div class="strip s1"></div><div class="strip s2"></div><div class="strip s3"></div><div class="strip s4"></div><div class="edge"></div>
<div class="cap main">${ic(cur[3])}<span>${TITLE}</span><button class="cb r" data-a="min" aria-label="최소화">${g("min")}</button><button class="cb r" data-a="max" aria-label="최대화"></button><button class="cb r" data-a="close" aria-label="닫기">${g("x")}</button></div>
<div class="sb"><button class="sa r" data-s="-1" aria-label="위로">${g("up")}</button><div class="trk"><div class="thumb r"></div></div><button class="sa r" data-s="1" aria-label="아래로">${g("dn")}</button></div>
<div class="desk"></div><div class="wins"></div>
<div class="top"><button class="brand">${ic("apps")}WHITE WS-02</button>${["System", "Workstation", "Tools", "Window", "Mode", "Help"].map((m) => `<button class="mt" data-m="${m}">${m}</button>`).join("")}<span class="tr"><i>Engineering Workstation / WHITE TYPE 02</i><b>WHITE TYPE 02</b><u></u></span></div>
<div class="task"><button class="pg r">${ic("program")}Program<b></b></button><div class="tbs"></div><div class="tray f"><button aria-label="소리">${ic("speaker")}</button><span class="clock"></span></div></div>
<div class="pop"></div><button class="back">WS-02</button>`;
const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];

// 메뉴
let openM = null;
function closeMenu() { $(".pop").innerHTML = ""; openM?.classList.remove("on"); openM = null; }
function menu(anchor, items, upward) {
  const was = openM === anchor; closeMenu(); if (was) return; openM = anchor; anchor.classList.add("on"); ev("menu");
  const m = el("div", "menu"); m.setAttribute("role", "menu");
  for (const it of items) {
    if (!it) m.append(el("hr")); else if (typeof it === "string") m.append(el("div", "mh", it));
    else { const [label, fn, o = {}] = it, b = el("button", "mi", `<i class="ck${o.on ? " on" : ""}"></i>${o.ic ? ic(o.ic) : ""}<span>${label}</span>${o.k ? `<kbd>${o.k}</kbd>` : ""}`); b.setAttribute("role", "menuitem"); b.onclick = () => { closeMenu(); fn(); }; m.append(b); }
  }
  $(".pop").append(m); const r = anchor.getBoundingClientRect(); m.style.left = Math.max(2, Math.min(r.left, innerWidth - m.offsetWidth - 4)) + "px"; if (upward) m.style.bottom = innerHeight - r.top + 1 + "px"; else m.style.top = r.bottom + "px";
}
addEventListener("pointerdown", (e) => { if (openM && !e.composedPath().some((n) => n === openM || n.classList?.contains("menu"))) closeMenu(); }, true);
const pageItems = (s) => [SITE[s][2] === "흰 자리" ? "흰 자리  white.leessilab.com" : "이씨연구실  www.leessilab.com", ...PAGES.filter((p) => p[0] === s).map((p) => [p[2], () => go(p), { ic: p[3], on: p === cur }])];
const full = () => (D.fullscreenElement ? D.exitFullscreen() : H.requestFullscreen?.())?.catch?.(() => { });
const MENUS = {
  System: () => [["WHITE WS-02 정보", about, { ic: "info" }], null, ["전체 화면", full, { ic: "display", on: !!D.fullscreenElement }], ["화면 보호기", saver, { ic: "eye" }], ["다시 켜기", () => boot(true), { ic: "system" }], null, ["WHITE 벗기", () => power(false), { ic: "up" }]],
  Workstation: () => [...pageItems("w"), null, ...pageItems("l")],
  Tools: () => [["메모장", note, { ic: "pencil" }], ["키보드 소리", sound, { ic: "keyboard" }], null, ["소리", () => { C.snd = !C.snd; save(); tray(); }, { ic: "speaker", on: C.snd }]],
  Window: () => [["최소화", () => main("min")], [S.main === "max" ? "이전 크기로" : "최대화", () => main(S.main === "max" ? "win" : "max")], ["닫기", () => main("off")], null, ["바탕 화면", () => { for (const id in wins) wins[id].min(true); main("min"); }, { ic: "desk" }], null,
    [NAME, () => main(S.main === "win" ? "win" : "max"), { ic: cur[3], on: active === "main" }], ...Object.values(wins).map((w) => [w.title, () => w.show(), { ic: w.icon, on: active === w.id }])],
  Mode: () => [["워크스테이션", () => { }, { on: true }], ["흰 화면", () => power(false)]],
  Help: () => [["WHITE WS-02 정보", about, { ic: "info" }]],
};
for (const b of $$(".mt")) { b.onclick = () => menu(b, MENUS[b.dataset.m]()); b.onpointerenter = () => { if (openM && openM !== b && openM.classList.contains("mt")) menu(b, MENUS[b.dataset.m]()); }; }
const program = () => [...PAGES.slice(0, 5).map((p) => [p[2], () => go(p), { ic: p[3], on: p === cur }]), null, ...PAGES.slice(5).map((p) => [p[2], () => go(p), { ic: p[3], on: p === cur }]), null, ["메모장", note, { ic: "pencil" }], ["키보드 소리", sound, { ic: "keyboard" }], ["화면 보호기", saver, { ic: "eye" }], ["전체 화면", full, { ic: "display", on: !!D.fullscreenElement }], null, ["WHITE WS-02 정보", about, { ic: "info" }], ["WHITE 벗기", () => power(false), { ic: "up" }]];
$(".pg").onclick = () => menu($(".pg"), program(), true);
$(".brand").onclick = () => menu($(".brand"), coarse.matches ? program() : MENUS.System());

// 큰 창(지금 보는 쪽): max 가득, win 작게, min 내림, off 닫음
let active = "main";
function main(to, quiet) {
  if (to && to !== S.main && !quiet) ev(to === "off" ? "quit" : S.main === "off" ? "run" : "folder");
  if (to) S.main = to; save(); const away = S.main === "min" || S.main === "off";
  H.classList.toggle("ws-win", S.main === "win"); host.classList.toggle("away", away); if (!away) focus("main");
  $('[data-a="max"]').innerHTML = g(S.main === "win" ? "max" : "win"); $('[data-a="max"]').setAttribute("aria-label", S.main === "win" ? "최대화" : "이전 크기로"); tasks(); requestAnimationFrame(() => { bar(); if (to) dispatchEvent(new Event("resize")); }); // 창 크기가 바뀌면 쪽도 다시 재게
}
function focus(id) { active = id; $(".cap.main").classList.toggle("off", id !== "main"); for (const k in wins) wins[k].el.querySelector(".cap").classList.toggle("off", k !== id); tasks(); }
$(".cap.main").onclick = (e) => { const a = e.target.closest("[data-a]")?.dataset.a; if (a === "min") main("min"); else if (a === "max") main(S.main === "max" ? "win" : "max"); else if (a === "close") main("off"); else focus("main"); };
$(".cap.main").ondblclick = (e) => { if (!e.target.closest("[data-a]")) main(S.main === "max" ? "win" : "max"); };

// 작은 창: 제목줄을 끌어 옮긴다. 쪽을 옮겨 다녀도 열린 채로 남는다(이 탭 안에서만)
const wins = {}; let zTop = 1;
function win(id, title, icon, w, h, build, quiet) {
  if (wins[id]) return wins[id].show();
  const st = S.wins[id] ||= { x: Math.max(8, Math.round((innerWidth - w) / 2 + Object.keys(wins).length * 26)), y: Math.max(40, Math.round((innerHeight - h) / 2.4 + Object.keys(wins).length * 26)) }, e = el("div", "win", `<div class="cap">${ic(icon)}<span>${title}</span><button class="cb r" data-a="min" aria-label="최소화">${g("min")}</button><button class="cb r" data-a="close" aria-label="닫기">${g("x")}</button></div><div class="body"></div>`);
  const me = wins[id] = { id, title, icon, el: e, show() { st.min = false; e.style.display = ""; e.style.zIndex = ++zTop; focus(id); save(); return me; }, min(q) { st.min = true; e.style.display = "none"; if (active === id) focus("main"); save(); if (!q) ev("folder"); }, close() { ev("quit"); e.remove(); delete wins[id]; delete S.wins[id]; focus("main"); save(); } };
  const place = () => { st.x = Math.max(4 - w + 60, Math.min(st.x, innerWidth - 60)); st.y = Math.max(28, Math.min(st.y, innerHeight - 38 - 27)); e.style.left = st.x + "px"; e.style.top = st.y + "px"; };
  e.style.width = w + "px"; e.style.height = h + "px"; place(); build(e.querySelector(".body"), me); $(".wins").append(e);
  const cap = e.querySelector(".cap"); let grab = null;
  cap.onpointerdown = (p) => { if (p.target.closest("[data-a]")) return; grab = [p.clientX - st.x, p.clientY - st.y]; cap.setPointerCapture(p.pointerId); };
  cap.onpointermove = (p) => { if (grab) { st.x = p.clientX - grab[0]; st.y = p.clientY - grab[1]; place(); } };
  cap.onpointerup = cap.onpointercancel = () => { if (grab) { grab = null; save(); } };
  cap.onclick = (p) => { const a = p.target.closest("[data-a]")?.dataset.a; if (a === "min") me.min(); else if (a === "close") me.close(); };
  e.addEventListener("pointerdown", () => { if (active !== id) { e.style.zIndex = ++zTop; focus(id); } }, true);
  if (st.min) e.style.display = "none"; else e.style.zIndex = ++zTop; if (!quiet) ev("run"); focus(st.min ? active : id); save(); return me;
}
function note(quiet) { win("note", "메모장", "pencil", 420, 300, (b) => { const t = el("textarea", "f"); t.value = S.note; t.spellcheck = false; t.setAttribute("aria-label", "메모장"); t.oninput = () => { S.note = t.value.slice(0, 20000); save(); }; b.append(t); if (quiet !== true) setTimeout(() => t.focus(), 0); }, quiet === true); }
function sound(quiet) {
  win("sound", "키보드 소리", "keyboard", 380, 452, (b) => {
    const list = el("div", "list f"), row = el("div", "row"), vols = el("div", "row");
    const demo = () => [0, 95, 180, 290, 420].forEach((t, i) => setTimeout(() => { const vk = i === 4 ? VK.SPACE : 65 + i * 3; key(vk, true); if (C.up) setTimeout(() => key(vk, false), 55); }, t));
    KINDS.forEach((k, i) => { const li = el("button", "li" + (i === C.kind ? " on" : ""), `<span>${k.name}</span><small>${k.note}</small>`); li.onclick = () => { C.kind = i; save(); list.querySelectorAll(".li").forEach((x, j) => x.classList.toggle("on", j === i)); demo(); }; list.append(li); });
    for (const [k, t] of [["snd", "소리"], ["keys", "글쇠"], ["up", "뗄 때"], ["mouse", "누르기·끌기"]]) { const l = el("label", "", `<i class="box f${C[k] ? " on" : ""}"></i>${t}`); l.onclick = () => { C[k] = !C[k]; l.firstChild.classList.toggle("on", C[k]); save(); tray(); }; row.append(l); }
    for (const [k, t] of [["vol", "전체"], ["keyvol", "글쇠"]]) { const l = el("label", "", `${t} <input type="range" min="0" max="100" value="${C[k]}" aria-label="${t} 크기">`); l.lastChild.oninput = (e) => { C[k] = +e.target.value; save(); }; l.lastChild.onchange = () => k === "vol" ? ev("note") : demo(); vols.append(l); }
    b.append(list, row, vols); setTimeout(() => list.querySelector(".on")?.scrollIntoView({ block: "nearest" }), 0);
  }, quiet === true);
}
function about(quiet) { win("about", "WHITE WS-02 정보", "info", 340, 214, (b) => { b.classList.add("about"); b.innerHTML = `<h1>WHITE WS-02</h1><div>Engineering Workstation / WHITE TYPE 02</div><div class="bar"></div><p>이 화면은 브라우저 안에만 그려집니다. PC 에는 아무것도 남지 않습니다.</p><div>이씨연구실 LEESSI LAB</div>`; }, quiet === true); }
const OPEN = { note, sound, about };

// 작업 표시줄, 바탕 화면
function tasks() {
  const t = $(".tbs"); t.innerHTML = ""; const add = (id, title, icon, on, fn) => { const b = el("button", "tb r" + (on ? " on" : ""), `${ic(icon)}<span>${title}</span>`); b.onclick = fn; t.append(b); };
  if (S.main !== "off") add("main", NAME, cur[3], active === "main" && S.main !== "min", () => S.main === "min" ? main(S.wasWin ? "win" : "max") : active === "main" ? (S.wasWin = S.main === "win", main("min")) : focus("main"));
  for (const w of Object.values(wins)) add(w.id, w.title, w.icon, active === w.id && !S.wins[w.id].min, () => S.wins[w.id].min || active !== w.id ? w.show() : w.min());
}
const tray = () => $(".tray button").classList.toggle("mute", !C.snd);
$(".tray button").onclick = () => { C.snd = !C.snd; save(); tray(); if (C.snd) ev("note"); };
const p2 = (n) => String(n).padStart(2, "0"), clock = () => { const d = new Date(), hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`; $(".clock").textContent = (coarse.matches ? "" : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}   `) + hm; $(".tr u").textContent = hm; };
setInterval(clock, 5000);
{ const dk = $(".desk"), items = [...PAGES.map((p) => [p[2], p[3], () => p === cur ? main("max") : go(p)]), ["메모장", "pencil", () => note()], ["키보드 소리", "keyboard", () => sound()]];
  for (const [t, i, fn] of items) { const b = el("button", "di", `${ic(i, true)}<span>${t}</span>`); b.onclick = () => { if (coarse.matches || b.classList.contains("on")) fn(); else { dk.querySelectorAll(".on").forEach((x) => x.classList.remove("on")); b.classList.add("on"); } }; b.ondblclick = fn; dk.append(b); }
  dk.onclick = (e) => { if (e.target === dk) dk.querySelectorAll(".on").forEach((x) => x.classList.remove("on")); }; }

// 스크롤 막대(창 안에 그린다. 브라우저의 것은 감춘다)
const sb = $(".sb"), trk = $(".trk"), thumb = $(".thumb"); let sbMax = 0, sbRoom = 0;
function bar() { sbMax = H.scrollHeight - innerHeight; const T = trk.clientHeight; if (sbMax < 2 || !T) return sb.classList.add("none"); sb.classList.remove("none"); const h = Math.max(22, Math.round(T * innerHeight / H.scrollHeight)); sbRoom = T - h; thumb.style.height = h + "px"; thumb.style.top = Math.round(sbRoom * Math.min(1, scrollY / sbMax)) + "px"; }
addEventListener("scroll", bar, { passive: true }); addEventListener("resize", () => { bar(); clock(); });
new ResizeObserver(bar).observe(D.body);
{ let g0 = null; thumb.onpointerdown = (e) => { g0 = [e.clientY, scrollY]; thumb.setPointerCapture(e.pointerId); e.stopPropagation(); };
  thumb.onpointermove = (e) => { if (g0 && sbRoom > 0) scrollTo(0, g0[1] + (e.clientY - g0[0]) * sbMax / sbRoom); }; thumb.onpointerup = thumb.onpointercancel = () => { g0 = null; };
  let rep = 0; const hold = (fn) => { fn(); clearInterval(rep); let n = 0; rep = setInterval(() => { if (++n > 4) fn(); }, 60); }; addEventListener("pointerup", () => clearInterval(rep), true);
  trk.onpointerdown = (e) => { if (e.target === trk) { const dir = e.clientY < thumb.getBoundingClientRect().top ? -1 : 1; hold(() => scrollBy(0, dir * (innerHeight - 140))); } };
  for (const a of $$(".sa")) a.onpointerdown = () => hold(() => scrollBy(0, a.dataset.s * 48)); }

// 켜는 화면(이 탭에서 한 번), 화면 보호기
function boot(loud) {
  if ($(".boot")) return; S.boot = 1; save(); if (loud) ev("start");
  const d = new Date(), b = el("div", "boot"), L = [["SCREEN", `${innerWidth} x ${innerHeight}`], ["CLOCK", `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}  ${p2(d.getHours())}:${p2(d.getMinutes())}`], ["SOUND", `${KINDS.length} KEYBOARDS`], ["FONT", "MONOPLEX KR"], ["LINK", SITE[HERE][1]]];
  b.innerHTML = `<div class="post"><div class="hd"><div><h1>WHITE WS-02</h1>Power-On Self Test</div><div class="run">RUN</div></div><div class="lines"></div><div class="wait"></div></div><div class="keys"><span>Esc Skip</span><span>F8 Start without WHITE</span></div>
<div class="load"><div class="id">${ic("display", true)}<div><h1>WHITE WS-02</h1>Engineering Workstation</div></div><div><div>Loading System ...</div><div class="pbar">${"<i></i>".repeat(18)}</div></div></div>`;
  root.append(b); const lines = b.querySelector(".lines"), T = [], at = (ms, fn) => T.push(setTimeout(fn, still ? 0 : ms));
  const end = () => { T.forEach(clearTimeout); b.remove(); removeEventListener("keydown", onKey, true); if (loud) ev("ready"); };
  const onKey = (e) => { if (e.code === "F8") { e.preventDefault(); end(); power(false); } else if (e.code === "Escape") end(); };
  addEventListener("keydown", onKey, true); b.onclick = end;
  L.forEach(([k, v], i) => at(120 + i * 130, () => { lines.append(el("div", "ln", `<span>${k.padEnd(7)}:  ${v}</span><span><span class="dim">....   </span>OK</span>`)); play(cellWave(), C.vol / 100); }));
  at(120 + L.length * 130, () => { b.querySelector(".wait").innerHTML = `\nWAIT <i class="caret"></i>`; });
  at(1150, () => { b.querySelector(".load").style.display = "flex"; b.querySelectorAll(".pbar i").forEach((x, i) => at(40 + i * 42, () => x.classList.add("on"))); at(40 + 18 * 42 + 160, end); });
}
let idleT = 0, sv = null;
function idle() { if (sv) { sv.stop(); } clearTimeout(idleT); if (!C.off && !still) idleT = setTimeout(saver, 180000); }
function saver() {
  if (sv || C.off) return; closeMenu(); const e = el("div", "saver", `<i></i><p></p>`), sq = e.firstChild, born = performance.now(); root.append(e); ev("sleep");
  let x = Math.random() * (innerWidth - 64), y = Math.random() * (innerHeight - 64), vx = 1.4, vy = 1.1, raf = 0;
  const tick = () => { x += vx; y += vy; if (x < 0 || x > innerWidth - 64) vx = -vx; if (y < 0 || y > innerHeight - 64) vy = -vy; sq.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; const d = new Date(); e.lastChild.textContent = `WHITE WS-02   ${p2(d.getHours())}:${p2(d.getMinutes())}`; raf = requestAnimationFrame(tick); }; tick();
  sv = { stop() { if (performance.now() - born < 600) return; cancelAnimationFrame(raf); e.remove(); sv = null; ev("wake"); } };
}

// 켜고 끄기
function power(on) { C.off = !on; save(); closeMenu(); frames().forEach(tell); host.classList.toggle("off", !on); H.classList.toggle("ws", on); if (on) { main(null, true); idle(); ev("ready"); } else { H.classList.remove("ws-win"); clearTimeout(idleT); } }
$(".back").onclick = () => { unlocked = true; power(true); };
D.addEventListener("fullscreenchange", () => closeMenu());

D.body.append(host); host.classList.toggle("off", C.off); clock(); tray();
for (const id in S.wins) OPEN[id]?.(true); // 앞 쪽에서 열어 둔 창을 다시 연다(소리 없이)
main(null, true); bar(); idle();
if (!C.off && !S.boot && !still) boot(false); else { S.boot = 1; save(); }
