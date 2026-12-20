// 상영실: WS-02 가 스스로 켜지고, 쓰이고, 꺼진다. 125BPM, 스물여덟 마디.
// 화면은 ws02.js(프로그램의 그리기를 옮긴 것), 소리는 sound.js(프로그램의 소리 계산)이고, 손 대신 커서가 진짜 창을 누른다.
// 편집은 박자뿐이다: 모든 누름과 글쇠를 16분 음표 칸(0.12초)에 놓아서, WS-02 의 소리가 그대로 음악이 된다. 음악이나 효과음을 따로 넣지 않는다.
// 실제로 있는 것만 쓴다: 부팅·종료 화면, 폴더 창, Program 찾기, 설정 창, 키보드 소리, 시스템 소리, 마우스 누름, 글 끌기의 톱니 소리
import { KINDS, EVENTS, dragWave, dragEndWave } from "./sound.js";
const room = document.querySelector("#film"), ws = window.ws;
if (room && ws) {
  const $ = (s) => room.querySelector(s), scr = $(".screen"), cam = $(".cam"), cv = cam.querySelector("canvas"), ghost = cam.querySelector(".ghost"), input = cam.querySelector("input"), lay = $(".layers"), plane = $(".plane"), kinEl = $(".kin"), sub = $(".sub"), cue = $(".cue"), btn = $(".play"), ib = $(".ib"), line = $(".wave"), barsEl = $(".bars"), dots = [...room.querySelectorAll(".beat i")];
  const VW = 1040, VH = 650, BEAT = 480, BARS = 28, rnd = Math.random, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a) => (a < .5 ? 2 * a * a : 1 - (2 - 2 * a) ** 2 / 2);
  let d, snd, paint0, run = 0, playing = false, held = false, gx = VW / 2, gy = VH / 2, t0 = 0, fitS = 1, snap = true, pulse = 0, L = null, dirty = false, lastBeat = -1;
  // ── 박자 ── T(마디, 박) 은 처음부터 센 박의 수. 모든 일은 그 시각에 맞춰 일어난다
  const T = (bar, beat = 1) => (bar - 1) * 4 + beat - 1, at = (b) => t0 + b * BEAT;
  const wait = (ms) => new Promise((ok, no) => { const id = run; setTimeout(() => (id === run ? ok() : no(new Error("stop"))), Math.max(0, ms)); });
  const till = (b) => wait(at(b) - now()), later = (sec, f) => { const id = run; setTimeout(() => id === run && f(), sec * 1000); }, bg = (p) => p.catch((e) => { if (e.message !== "stop") console.error(e); });
  const mark = (n, b) => (window.hits ||= []).push({ n, t: Math.round(b != null ? b * BEAT : now() - t0) }); /* 시험용: 무엇이 언제 났나 */
  // ── 카메라 ── 가까이·멀리, 기울기, 창을 층층이 띄우기. 자르듯 바뀌거나(cut) 미끄러진다
  const C = { x: VW / 2, y: VH / 2, z: 1, rx: 0, ry: 0, e: 0 }, G = { ...C, k: .09, follow: false, orbit: null };
  const shot = (o, cut = true) => { G.follow = false; G.orbit = null; G.k = .09; Object.assign(G, o); snap = cut; };
  const mk = () => plane.appendChild(document.createElement("canvas"));
  const paintLayers = () => { // 바탕과 창을 한 장씩 따로 그린다. 프로그램이 그리는 그대로다
    dirty = false; const c = d.c, g0 = c.g, q = cv.width / VW, wins = d.wins.filter((f) => !f.min), set = (el, x, y, w, h) => { if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } Object.assign(el.style, { left: x / q + "px", top: y / q + "px", width: w / q + "px", height: h / q + "px" }); const g = el.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = g0.imageSmoothingEnabled; g.textBaseline = g0.textBaseline; g.font = g0.font; return g; };
    L ||= { base: mk(), wins: [], cur: Object.assign(ghost.cloneNode(), { hidden: false }), n: 0 }; while (L.wins.length < wins.length) L.wins.push(mk()); plane.append(L.cur); L.n = wins.length; L.wins.forEach((el, i) => (el.hidden = i >= L.n));
    const pop = d.popup, was = d.wins.map((f) => f.min);
    try { c.g = set(L.base, 0, 0, cv.width, cv.height); d.popup = null; d.wins.forEach((f) => (f.min = true)); paint0(); d.wins.forEach((f, i) => (f.min = was[i])); wins.forEach((f, i) => { const g = (c.g = set(L.wins[i], f.x, f.y, f.w, f.h)); g.clearRect(0, 0, f.w, f.h); g.save(); g.beginPath(); g.rect(0, 0, f.w, f.h); g.clip(); f.paint(c); g.restore(); }); } finally { c.g = g0; d.popup = pop; d.wins.forEach((f, i) => (f.min = was[i])); }
  };
  const frame = () => {
    const w = scr.clientWidth; if (!w) return; fitS = w / VW; const k = snap ? 1 : G.k; snap = false; if (playing) { const b = (now() - t0) / BEAT, n = Math.floor(b); if (G.orbit) { const [b0, b1, r0, r1] = G.orbit; G.ry = r0 + (r1 - r0) * clamp((b - b0) / (b1 - b0), 0, 1); } if (n !== lastBeat && n >= 0) { lastBeat = n; if (n % 4 === 0) pulse = Math.max(pulse, .008); dots.forEach((e, i) => e.classList.toggle("on", i === n % 4)); barsEl.textContent = `${String(Math.min(BARS, Math.floor(n / 4) + 1)).padStart(2, "0")} / ${BARS}`; } }
    C.z += (Math.max(G.z, .6 / fitS) - C.z) * k; C.x += ((G.follow ? gx : G.x) - C.x) * k; C.y += ((G.follow ? gy : G.y) - C.y) * k; C.rx += (G.rx - C.rx) * k; C.ry += (G.ry - C.ry) * k; C.e += (G.e - C.e) * .1; pulse *= .88;
    const vw = VW / C.z, vh = VH / C.z, l = clamp(C.x - vw / 2, 0, Math.max(0, VW - vw)), t = clamp(C.y - vh / 2, 0, Math.max(0, VH - vh)), tilt = `rotateX(${C.rx.toFixed(2)}deg) rotateY(${C.ry.toFixed(2)}deg) scale(${(1 + pulse).toFixed(4)})`;
    cam.style.transform = `scale(${fitS * C.z}) translate(${-l}px,${-t}px)`; scr.style.transform = tilt; const on = !!d && C.e > .004;
    if (on === lay.hidden) { lay.hidden = !on; scr.style.visibility = on ? "hidden" : ""; dirty = on; }
    if (on) { lay.style.transform = `translateY(${(C.e * (fitS < .6 ? 30 : 22)).toFixed(1)}px) ${tilt} scale(${(1 - C.e * (fitS < .6 ? .22 : .1)).toFixed(3)})`; plane.style.transform = `scale(${fitS})`; if (dirty) paintLayers(); L.wins.forEach((el, i) => (el.style.transform = `translateZ(${(C.e * (i + 1) * 130).toFixed(1)}px)`)); L.cur.style.transform = `translate3d(${gx - 1}px,${gy - 1}px,${(C.e * (L.n * 130 + 24)).toFixed(1)}px)`; L.cur.hidden = ghost.hidden; }
  };
  new ResizeObserver(() => { snap = true; frame(); }).observe(scr);
  // 지금 나는 소리의 이름: 작게(늘 보임), 크게(났다가 사라짐)
  const kin = (t, beats = 2) => { const s = document.createElement("span"); s.textContent = t; s.style.animationDuration = beats * BEAT + "ms"; kinEl.replaceChildren(s); };
  const label = (t, big = t) => { cue.textContent = t; cue.classList.remove("hit"); void cue.offsetWidth; cue.classList.add("hit"); (window.cues ||= []).push(t); if (big) kin(big); }, hit = (v = .022) => { pulse = v; };
  // ── 손 ── 커서를 움직이고, 진짜 창에 누름을 보낸다. 누름은 박에 떨어진다
  const fire = (type, x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + x * r.width / VW, clientY: r.top + y * r.width / VW, button: 0, buttons: held ? 1 : 0, pointerId: 7, pointerType: "mouse", bubbles: true })); };
  const put = () => { ghost.style.transform = `translate(${gx - 1}px,${gy - 1}px)`; };
  const glide = async (x, y, b, span) => { const tB = at(b), x0 = gx, y0 = gy, dur = span ? span * BEAT : Math.min(Math.max(60, tB - now()), 150 + Math.hypot(x - x0, y - y0) * .7); await wait(tB - dur - now()); const tA = now(); for (;;) { const a = clamp((now() - tA) / Math.max(1, tB - tA), 0, 1), e = ease(a); gx = x0 + (x - x0) * e; gy = y0 + (y - y0) * e; put(); fire("pointermove", gx, gy); if (a >= 1) return; await wait(14); } };
  const LEAD = .1; /* 누르고 떼는 사이(박). 단추는 뗄 때, 목록·메뉴·두 번 누르기는 누를 때(dn) 일이 일어난다. 그 순간을 박에 맞춘다 */
  const click = async (x, y, b, dn) => { const o = dn ? LEAD : 0; await glide(x, y, b + o - LEAD - .08); await till(b + o - LEAD); fire("pointerdown", gx, gy); await till(b + o); fire("pointerup", gx, gy); };
  const dbl = async (x, y, b) => { await glide(x, y, b - .25 - .08); await till(b - .25); fire("pointerdown", gx, gy); await till(b - .25 + LEAD); fire("pointerup", gx, gy); await till(b); fire("pointerdown", gx, gy); await till(b + LEAD); fire("pointerup", gx, gy); };
  const drag = async (x0, y0, x1, y1, b0, b1) => { await glide(x0, y0, b0 - .1); await till(b0); fire("pointerdown", gx, gy); held = true; await glide(x1, y1, b1 - .1, b1 - b0 - .35); await till(b1); held = false; fire("pointerup", gx, gy); };
  const wheel = (x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new WheelEvent("wheel", { clientX: r.left + x * r.width / VW, clientY: r.top + y * r.width / VW, deltaY: 100, bubbles: true, cancelable: true })); };
  // ── 자리 ── 창이 지금 어디 있든 거기서 찾는다
  const q = () => cv.width / VW, V = (x, y) => [x / q(), y / q()], win = (k) => d.wins.find((w) => w.key === k), mid = (f, z, o) => { const [x, y] = V(f.x + f.w / 2, f.y + f.h / 2); return { x, y, z, rx: 0, ry: 0, ...o }; };
  const icon = (i) => { const r = d.cell(i); return V((r.l + r.r) / 2, d.s(28) + r.t + d.s(18)); };
  const part = (f, id) => { const p = f.at(id).p; return V(f.x + (p.l + p.r) / 2, f.y + (p.t + p.b) / 2); };
  const row = (f, id, i) => { const p = f.at(id), g = f.geo(p); return V(f.x + g.body.l + i % g.per * g.cw + (p.big ? g.cw * .5 : Math.min(g.cw * .3, d.s(70))), f.y + g.body.t + (Math.floor(i / g.per) - (p.top || 0) + (p.big ? .35 : .5)) * g.ch); };
  const prog = () => { const r = d.prog(); return V((r.l + r.r) / 2, d.H - d.s(38) + (r.t + r.b) / 2); };
  const inPop = (r) => V(d.popup.x + (r.l + r.r) / 2, d.popup.y + (r.t + r.b) / 2);
  // ── 글쇠 ── 한글 한 글자는 자모 수만큼 친다. 무늬는 16분 음표 열여섯 칸: X 세게, x 여리게, . 쉼
  const P = { walk: "X.xxX.xxX.xxX.xx", run: "XxxxXxxxXxxxXxxx", roll: "Xxx.xxx.Xxx.xxx.", hat: "X.x.x.x.X.x.x.x." }, jamo = (ch) => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? ((c - 0xAC00) % 28 ? 3 : 2) : 1; };
  const NOTE = []; for (let vk = 90; vk >= 48; vk--) if (vk >= 65 || vk <= 57) NOTE[(Math.imul(vk, 2654435761 | 0) >>> 16) % 10] = vk; /* 8비트 삑은 글쇠마다 음이 다르다: 도 레 미 솔 라, 두 옥타브 */
  const TUNE = [0, 2, 3, 5, 3, 2, 4, 2, 1, 3, 4, 6, 4, 3, 5, 3, 2, 4, 5, 7, 5, 4, 7, 9];
  const keyAt = (b, k, vk, vol = 1) => { const after = Math.max(0, (at(b) - now()) / 1000); ws.key(k, vk, true, { vol, line, after }); ws.key(k, vk, false, { vol: vol * .7, line, after: after + .055 }); mark("글쇠", b); return after; };
  const groove = async (b0, text, k, pat, each, tune) => { let step = 0, n = 0; for (const ch of text) for (let j = jamo(ch); j--;) { while (pat[step % 16] === ".") step++; const b = b0 + step / 4, loud = pat[step++ % 16] === "X"; await till(b - .12); const after = keyAt(b, k, ch === " " ? 32 : tune ? NOTE[tune[n++ % tune.length]] ?? 65 : 65 + Math.floor(rnd() * 26), loud ? 1 : .66); if (!j) later(after, () => each(ch)); } return b0 + step / 4; };
  const cap = (b0, text, k = 0, pat = P.walk, tune) => { sub.innerHTML = "<span></span><i></i>"; const s = sub.firstChild; return groove(b0, text, k, pat, (ch) => { s.textContent += ch; }, tune); }; /* 자막을 그 글쇠 소리로 친다 */
  const enter = async (b, k) => { await till(b - .12); keyAt(b, k, 13, 1); };
  const select = async (b0, steps) => { // 글을 끌어 고르기: 16분 음표마다 톱니가 한 칸 넘어가고, 놓으면 걸쇠가 잠긴다
    const s = sub.firstChild, text = s.textContent, a = document.createElement("mark"), b = document.createTextNode(text); s.textContent = ""; s.append(a, b); sub.lastChild.hidden = true; ib.hidden = false;
    const to = (i) => { a.textContent = text.slice(0, i); b.textContent = text.slice(i); const r = a.getBoundingClientRect(), o = sub.getBoundingClientRect(), x = i ? r.right : s.getBoundingClientRect().left; ib.style.transform = `translate(${x - o.left - 16}px,${o.height / 2 - 16}px)`; }; to(0);
    for (let i = 1; i <= steps; i++) { await till(b0 + (i - 1) / 4 - .12); const after = Math.max(0, (at(b0 + (i - 1) / 4) - now()) / 1000); ws.play(dragWave(.9 + .55 * i / steps, false), { vol: i % 4 === 1 ? 3 : 2.3, line, after }); mark("톱니", b0 + (i - 1) / 4); later(after, () => to(Math.round(i / steps * text.length))); }
    await till(b0 + steps / 4 - .12); ws.play(dragEndWave(steps * 3), { vol: 2.6, line, after: Math.max(0, (at(b0 + steps / 4) - now()) / 1000) }); mark("걸쇠", b0 + steps / 4); await till(b0 + steps / 4); ib.hidden = true;
  };
  // ── 상영 ── 스물여덟 마디
  async function show() {
    // 1–2 전원
    shot({ x: VW / 2, y: VH / 2, z: 1, rx: 6, ry: -15, e: 0 }); bg(cap(T(1), "전원을 누른다."));
    await enter(T(2, 4), 0);
    // 3–4 켜짐: 칸 열여덟 개가 16분 음표로 찬다
    await till(T(3)); d.boot(); label("시스템 시작"); hit(); shot({ x: VW / 2, y: 452, z: 2.3, rx: 4, ry: 11 }); await till(T(3, 2)); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 0, ry: 0, k: .03 }, false);
    await till(T(4, 3)); label("부팅 완료"); hit(.03); ghost.hidden = false; put(); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 0, ry: 0 });
    // 5–8 폴더
    bg(cap(T(5), "폴더를 연다.", 0, P.walk)); await till(T(5)); shot({ follow: true, z: 1.5, rx: 0, ry: 0, k: .07 }, false);
    await dbl(...icon(0), T(6)); label("폴더 열기"); hit(); let f = win("files"); shot(mid(f, 1.3, { ry: -5 }));
    await dbl(...row(f, "list", 0), T(7)); label("폴더 열기"); hit(); { const [x, y] = row(f, "list", 0); shot({ x: x + 90, y: y + 40, z: 2, rx: 0, ry: 5 }); }
    await click(...row(f, "list", 1), T(7, 3), 1); label("마우스 누름", ""); await click(...part(f, "up"), T(8)); label("마우스 누름", ""); hit(); shot({ follow: true, z: 1.25, rx: 0, ry: 0, k: .1 });
    bg(cap(T(8), "창을 옮긴다.", 0, P.run)); { const [x, y] = V(f.x + f.w * .35, f.y + d.s(13)); await drag(x, y, x - 84, y + 40, T(8, 2), T(8, 4.5)); }
    // 9–10 Program 에서 설정을 찾는다
    await click(...prog(), T(9), 1); label("메뉴"); hit(); { const p = d.popup, [x, y] = V(p.x + p.w / 2, p.y + p.h * .3); shot({ x, y, z: 1.9, rx: 0, ry: 4 }); }
    await groove(T(9, 3), "설정", 0, P.run, (ch) => { input.value += ch; input.oninput(); }); await enter(T(10), 0); await till(T(10)); input.onkeydown({ key: "Enter", isComposing: false, preventDefault() {} }); label("프로그램 실행"); hit(.03);
    const s = win("set"); shot(mid(s, 1.35)); bg(cap(T(10, 1.5), "열다섯 가지.", 0, P.run)); await click(...part(s, "nav0"), T(10, 3), 1);
    // 11–12 글쇠 소리 여덟 가지를 한 박에 하나씩
    { const rows = [1, 3, 4, 5, 6, 7, 0, 2]; for (let i = 0; i < 8; i++) { const [x, y] = row(s, "kinds", rows[i]); await click(x, y, T(11) + i, 1); label("키보드 소리 · " + KINDS[rows[i]].name, KINDS[rows[i]].name); hit(.016); shot({ x: x + 150, y, z: 2.2, rx: 0, ry: i % 2 ? 5 : -5 }); } }
    // 13–18 창을 층층이 띄우고, 자막을 세 가지 글쇠 소리로 친다
    await till(T(13)); snd.hush(); label("키보드 소리 · 타자기", "타자기"); hit(.03); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 13, ry: -26, e: 1, k: .06, orbit: [T(13), T(19), -26, 26] }, false);
    await cap(T(13), "줄 끝에서 종이 울린다.", 2, P.run); bg(enter(T(15), 2));
    await click(...row(s, "kinds", 5), T(15), 1); label("키보드 소리 · 마블 또르륵", "마블 또르륵"); hit(.03); await till(T(15, 2)); snd.hush(); bg(cap(T(15, 2), "구슬처럼 구른다.", 5, P.roll));
    { const [x, y] = row(s, "kinds", 5); await glide(x, y + 30, T(16, 3.5) - .1); for (const b of [3.5, 4, 4.5]) { await till(T(16, b)); wheel(x, y + 30); } }
    await click(...row(s, "kinds", 14), T(17), 1); label("키보드 소리 · 8비트 삑", "8비트 삑"); hit(.03); await till(T(17, 2)); snd.hush(); await cap(T(17, 2), "글쇠마다 음이 다르다.", 14, P.run, TUNE); bg(enter(T(19), 14));
    // 19–21 시스템 소리 넷
    await till(T(19)); hit(.03); shot({ ...mid(s, 1.35), e: 0, k: .16 }, false); bg(cap(T(19, 2), "소리는 때마다 다르다.", 7, P.hat)); await click(...part(s, "nav1"), T(19, 2), 1);
    { const [x, y] = row(s, "events", 3); await glide(x, y, T(19, 3) - .1); await till(T(19, 3)); wheel(x, y); await till(T(19, 3.5)); wheel(x, y); }
    { let n = 0; for (const [i, b] of [[8, T(20)], [10, T(20, 3)], [11, T(21)], [12, T(21, 3)]]) { const [x, y] = row(s, "events", i); await click(x, y, b - .5, 1); shot({ x: x + 150, y, z: 2.2, rx: 0, ry: n++ % 2 ? 4 : -4 }); await click(...part(s, "hearEv"), b); label("시스템 소리 · " + EVENTS[i].name, EVENTS[i].name); hit(); shot(mid(s, 1.35, { ry: n % 2 ? -3 : 3 })); } }
    { const r = s.btn("CLOSE"); await click(...V(s.x + (r.l + r.r) / 2, s.y + (r.t + r.b) / 2), T(22)); label("프로그램 종료"); hit(); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 0, ry: 0 }); }
    // 22–24 글을 끌어 고른다
    await cap(T(22, 2), "끌면 톱니가 넘어간다.", 7, P.run); await till(T(24) - .2); label("글 끌어 고르기"); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 5, ry: 0, k: .02 }, false); await select(T(24), 16); hit(.03);
    // 25–28 끈다
    bg(cap(T(25, 1.5), "끈다.", 0, P.run)); shot({ follow: true, z: 1.4, rx: 0, ry: 0, k: .08 }, false); await click(...prog(), T(25, 4), 1); label("메뉴"); hit();
    await click(...inPop(d.popup.foot(3)), T(26, 2)); label("프로그램 실행"); shot(mid(win("power"), 1.7)); await click(...part(win("power"), "ok"), T(27)); ghost.hidden = true; label("종료"); hit(.03); shot({ x: VW / 2, y: VH / 2, z: 1, rx: 6, ry: 15, k: .012 }, false);
    await till(T(28, 4.6));
  }
  const stop = (done) => { run++; playing = false; held = false; lastBeat = -1; snd?.hush(); if (d) { d.stop(); try { d.down?.stop(); } catch {} d.popup = null; input.hidden = true; input.value = ""; d.wins = []; d.order = []; d.mode = "off"; d.draw(); } Object.assign(G, { x: VW / 2, y: VH / 2, z: 1, rx: 0, ry: 0, e: 0, follow: false, orbit: null }); C.e = 0; snap = true; pulse = 0; frame(); ghost.hidden = true; ib.hidden = true; sub.textContent = ""; cue.textContent = ""; cue.classList.remove("hit"); kinEl.replaceChildren(); barsEl.textContent = ""; dots.forEach((e) => e.classList.remove("on")); btn.hidden = false; if (done) btn.textContent = "다시 보기"; };
  btn.onclick = async () => {
    ws.ready(); btn.hidden = true;
    if (!d) { const { Desk, load } = await import("./ws02.js"); await load(); const raw = ws.mkSound(2.4, line); snd = { ...raw, event: (k, ...a) => { const r = raw.event(k, ...a); mark("소리:" + k); return r; }, demo: (...a) => { raw.demo(...a); mark("들어 보기"); }, mouse: (dn) => { mark(dn ? "누름" : "뗌"); return raw.mouse(dn); }, cell: () => { mark("칸"); return raw.cell(); } }; d = new Desk(cv, snd, { visit() {}, input, bare: true }); raw.warm(); d.size(); d.onoff = () => {}; d.mode = "off"; paint0 = d.paint.bind(d); d.paint = () => { paint0(); dirty = true; }; d.draw(); }
    const id = ++run; playing = true; gx = VW / 2; gy = VH / 2; window.hits = []; window.cues = []; t0 = now() + 400; (function loop() { if (id !== run) return; frame(); requestAnimationFrame(loop); })();
    try { await show(); } catch (e) { if (e.message !== "stop") throw e; return; } stop(true);
  };
  // 방을 떠나면 멈춘다
  new MutationObserver(() => { if (playing && document.querySelector(".dive.deep") && !room.classList.contains("now")) stop(); }).observe(room, { attributes: true, attributeFilter: ["class"] });
  window.film = { get playing() { return playing; }, get desk() { return d; }, get bar() { return (now() - t0) / BEAT / 4 + 1; }, stop };
}
