// 상영실: WS-02 가 스스로 켜지고, 쓰이고, 꺼진다.
// 화면은 ws02.js(프로그램의 그리기를 옮긴 것), 소리는 sound.js(프로그램의 소리 계산)이고, 손 대신 커서가 진짜 창을 누른다. 그래서 소리가 동작과 같은 순간에 난다.
// 실제로 있는 것만 쓴다: 부팅·종료 화면, 폴더 창, Program 찾기, 설정 창, 키보드 소리, 시스템 소리, 마우스 누름, 글 끌기의 톱니 소리
import { KINDS, EVENTS, dragWave, dragEndWave } from "./sound.js";
const room = document.querySelector("#film"), ws = window.ws;
if (room && ws) {
  const scr = room.querySelector(".screen"), cam = room.querySelector(".cam"), cv = cam.querySelector("canvas"), ghost = cam.querySelector(".ghost"), input = cam.querySelector("input"), sub = room.querySelector(".sub"), cue = room.querySelector(".cue"), btn = room.querySelector(".play"), ib = room.querySelector(".ib"), line = room.querySelector(".wave");
  const VW = 1040, VH = 650, rnd = Math.random; let d, run = 0, playing = false, held = false, gx = VW * .6, gy = VH * .55, zoom = 1, camX = 0, camY = 0, kind = 0;
  // 좁은 화면에서는 카메라가 커서를 따라다닌다
  const aim = (snap) => { const w = scr.clientWidth, h = scr.clientHeight, vw = w / zoom, vh = h / zoom, tx = Math.max(0, Math.min(VW - vw, gx - vw / 2)), ty = Math.max(0, Math.min(VH - vh, gy - vh / 2)); camX = snap ? tx : camX + (tx - camX) * .06; camY = snap ? ty : camY + (ty - camY) * .06; cam.style.transform = `scale(${zoom}) translate(${-camX}px,${-camY}px)`; };
  const fit = () => { const w = scr.clientWidth; if (!w) return; zoom = Math.max(w / VW, w < 600 ? .6 : 0); scr.style.height = Math.round(w * VH / VW) + "px"; aim(true); }; new ResizeObserver(fit).observe(scr); fit();
  const wait = (ms) => new Promise((ok, no) => { const id = run; setTimeout(() => (id === run ? ok() : no(new Error("stop"))), ms); });
  const say2 = (t) => { cue.textContent = t; cue.classList.remove("hit"); void cue.offsetWidth; if (t) cue.classList.add("hit"); (window.cues ||= []).push(t); }; // 지금 나는 소리의 이름
  // ── 손 ── 커서를 움직이고, 진짜 창에 누름을 보낸다
  const fire = (type, x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + x * r.width / VW, clientY: r.top + y * r.height / VH, button: 0, buttons: held ? 1 : 0, pointerId: 7, pointerType: "mouse", bubbles: true })); };
  const put = () => { ghost.style.transform = `translate(${gx - 1}px,${gy - 1}px)`; };
  const move = async (x, y, ms) => { const x0 = gx, y0 = gy, n = Math.max(3, Math.round((ms ?? 240 + Math.hypot(x - x0, y - y0) * 1.05) / 16)); for (let i = 1; i <= n; i++) { const a = i / n, e = a < .5 ? 2 * a * a : 1 - (2 - 2 * a) ** 2 / 2; gx = x0 + (x - x0) * e; gy = y0 + (y - y0) * e; put(); fire("pointermove", gx, gy); await wait(16); } };
  const click = async (x, y) => { await move(x, y); await wait(110); fire("pointerdown", gx, gy); await wait(75); fire("pointerup", gx, gy); await wait(70); };
  const dbl = async (x, y) => { await move(x, y); await wait(110); for (let i = 0; i < 2; i++) { fire("pointerdown", gx, gy); await wait(55); fire("pointerup", gx, gy); await wait(120); } };
  const drag = async (x0, y0, x1, y1) => { await move(x0, y0); await wait(140); fire("pointerdown", gx, gy); held = true; await wait(160); await move(x1, y1, 950); await wait(140); held = false; fire("pointerup", gx, gy); };
  const wheel = (x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new WheelEvent("wheel", { clientX: r.left + x * r.width / VW, clientY: r.top + y * r.height / VH, deltaY: 100, bubbles: true, cancelable: true })); };
  // ── 자리 ── 창이 지금 어디 있든 거기서 찾는다
  const q = () => cv.width / VW, V = (x, y) => [x / q(), y / q()], win = (k) => d.wins.find((w) => w.key === k);
  const icon = (i) => { const r = d.cell(i); return V((r.l + r.r) / 2, d.s(28) + r.t + d.s(18)); };
  const part = (f, id) => { const p = f.at(id).p; return V(f.x + (p.l + p.r) / 2, f.y + (p.t + p.b) / 2); };
  const row = (f, id, i) => { const p = f.at(id), g = f.geo(p); return V(f.x + g.body.l + i % g.per * g.cw + (p.big ? g.cw * .5 : Math.min(g.cw * .3, d.s(70))), f.y + g.body.t + (Math.floor(i / g.per) - (p.top || 0) + (p.big ? .35 : .5)) * g.ch); };
  const prog = () => { const r = d.prog(); return V((r.l + r.r) / 2, d.H - d.s(38) + (r.t + r.b) / 2); };
  const inPop = (r) => V(d.popup.x + (r.l + r.r) / 2, d.popup.y + (r.t + r.b) / 2);
  // ── 글쇠 ── 한글 한 글자는 자모 수만큼 친다
  const tap = (vk) => { ws.key(kind, vk, true, { vol: .9, line }); const id = run; setTimeout(() => id === run && ws.key(kind, vk, false, { vol: .9, line }), 55 + rnd() * 35); };
  const type = async (text, each) => { for (const ch of text) { const c = ch.charCodeAt(0), n = c >= 0xAC00 && c <= 0xD7A3 ? ((c - 0xAC00) % 28 ? 3 : 2) : 1; for (let i = 0; i < n; i++) { tap(ch === " " ? 32 : 65 + Math.floor(rnd() * 26)); await wait(58 + rnd() * 52); } each(ch); await wait(18 + rnd() * 40); } };
  const say = async (text, k = 0, enter) => { kind = k; if (k) say2("키보드 소리 · " + KINDS[k].name); sub.innerHTML = "<span></span><i></i>"; const s = sub.firstChild; await wait(120); await type(text, (ch) => { s.textContent += ch; }); if (enter) { await wait(160); tap(13); } await wait(420); }; // 자막을 그 글쇠 소리로 친다
  const select = async () => { // 글을 끌어 고르기: 14픽셀마다 톱니가 한 칸 넘어가고, 놓으면 걸쇠가 잠긴다
    const s = sub.firstChild, text = s.textContent, a = document.createElement("mark"), b = document.createTextNode(text); s.textContent = ""; s.append(a, b); sub.lastChild.hidden = true; ib.hidden = false; let last = -99, steps = 0;
    for (let i = 0; i <= text.length; i++) { a.textContent = text.slice(0, i); b.textContent = text.slice(i); const r = a.getBoundingClientRect(), o = sub.getBoundingClientRect(), x = i ? r.right : s.getBoundingClientRect().left; ib.style.transform = `translate(${x - o.left - 16}px,${(i ? r.bottom - r.height / 2 : o.height / 2 + r.top * 0) - (i ? o.top : 0) - 16}px)`; if (x - last >= 14) { last = x; steps++; ws.play(dragWave(.95 + rnd() * .45, false), { vol: 2.8, line }); } await wait(34 + rnd() * 14); }
    await wait(140); ws.play(dragEndWave(steps), { vol: 2.4, line }); await wait(650); ib.hidden = true;
  };
  // ── 상영 ──
  async function show() {
    await say("전원을 누른다.");
    d.boot(); say2("시스템 시작"); await wait(2950); say2("부팅 완료"); ghost.hidden = false; put(); await wait(1300);
    await say("폴더를 두 번 눌러 연다."); await dbl(...icon(0)); say2("폴더 열기"); await wait(950);
    let f = win("files"); await dbl(...row(f, "list", 0)); say2("폴더 열기"); await wait(800); await click(...row(f, "list", 1)); say2("마우스 누름"); await wait(450); await click(...part(f, "up")); say2("폴더 열기"); await wait(600);
    await say("창을 잡아 옮긴다."); { const [x, y] = V(f.x + f.w * .35, f.y + d.s(13)); await drag(x, y, x - 84, y + 40); } await wait(450);
    await say("Program에서 설정을 찾는다."); await click(...prog()); say2("메뉴"); await wait(550); await type("설정", (ch) => { input.value += ch; input.oninput(); }); await wait(380); tap(13); input.onkeydown({ key: "Enter", isComposing: false, preventDefault() {} }); say2("프로그램 실행"); await wait(1000);
    const s = win("set"); await say("글쇠 소리는 열다섯 가지다."); await click(...part(s, "nav0")); await wait(450);
    for (const i of [2, 5, 4]) { await click(...row(s, "kinds", i)); say2("키보드 소리 · " + KINDS[i].name); await wait(1250); }
    await say("타자기는 줄을 바꾸면 종이 울린다.", 2, true); await wait(1250);
    await say("마블은 구슬처럼 또르륵 구른다.", 5); await say("8비트는 글쇠마다 음이 다르다.", 14); await wait(250);
    await say("때마다 나는 소리도 고른다."); await click(...part(s, "nav1")); await wait(450); { const [x, y] = row(s, "events", 3); await move(x, y); wheel(x, y); await wait(260); wheel(x, y); await wait(380); }
    for (const [i, ms] of [[8, 950], [10, 1150], [11, 900], [12, 1000]]) { await click(...row(s, "events", i)); await wait(140); await click(...part(s, "hearEv")); say2("시스템 소리 · " + EVENTS[i].name); await wait(ms); }
    { const r = s.btn("CLOSE"); await click(...V(s.x + (r.l + r.r) / 2, s.y + (r.t + r.b) / 2)); say2("프로그램 종료"); } await wait(700);
    await say("글을 끌어 고르면 톱니가 넘어간다.", 7); say2("글 끌어 고르기"); await select();
    await say("끈다."); await click(...prog()); say2("메뉴"); await wait(500); await click(...inPop(d.popup.foot(3))); say2("프로그램 실행"); await wait(800); await click(...part(win("power"), "ok")); ghost.hidden = true; say2("종료"); await wait(3500);
  }
  const stop = (done) => { run++; playing = false; held = false; ws.halt?.([]); if (d) { d.stop(); try { d.down?.stop(); } catch {} d.popup = null; input.hidden = true; input.value = ""; d.wins = []; d.order = []; d.mode = "off"; d.draw(); } ghost.hidden = true; ib.hidden = true; sub.textContent = ""; cue.textContent = ""; cue.classList.remove("hit"); btn.hidden = false; if (done) btn.textContent = "다시 보기"; };
  btn.onclick = async () => {
    ws.ready(); btn.hidden = true; if (!d) { const { Desk, load } = await import("./ws02.js"); await load(); d = new Desk(cv, ws.mkSound(2.4, line), { visit() {}, input, bare: true }); d.size(); d.onoff = () => {}; d.mode = "off"; d.draw(); }
    const id = ++run; playing = true; gx = VW * .5; gy = VH * .5; aim(true); (function loop() { if (id !== run) return; aim(); requestAnimationFrame(loop); })();
    try { await show(); } catch (e) { if (e.message !== "stop") throw e; return; } stop(true);
  };
  // 방을 떠나면 멈춘다
  new MutationObserver(() => { if (playing && document.querySelector(".dive.deep") && !room.classList.contains("now")) stop(); }).observe(room, { attributes: true, attributeFilter: ["class"] });
  window.film = { get playing() { return playing; }, get desk() { return d; }, stop };
}
