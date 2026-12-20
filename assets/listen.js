// 소리 내는 곳 하나와, 그것을 쓰는 자리들: 만지는 바탕화면(#desk), 쳐 보기(#hand), 들어 보기(#ear), 켤 때·끌 때 단추
import { KINDS, EVENTS, VK, SR, keyWave, eventWave, clickWave, cellWave } from "./sound.js";
const $ = (s) => document.querySelector(s), live = new Set(), still = matchMedia("(prefers-reduced-motion: reduce)"), data = new Float32Array(2048); let ac, out, an, kind = 0, demo = [];
function ready() { // 소리 장치는 처음 누를 때 연다. 저절로 나는 소리는 없다
  if (!ac) {
    ac = new AudioContext({ latencyHint: "interactive" }); out = ac.createGain(); an = ac.createAnalyser(); an.fftSize = 2048;
    const soft = ac.createWaveShaper(); soft.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = i / 2048 - 1, a = Math.abs(x); return a > .7 ? Math.sign(x) * (.7 + .29 * Math.tanh((a - .7) / .29)) : x; }); out.connect(soft).connect(an).connect(ac.destination); // 여럿이 겹쳐도 찢어지지 않게
  }
  if (ac.state !== "running") ac.resume();
}
function play(w, { vol = .7, after = 0, line, end } = {}) {
  if (!w?.length || !vol) return; ready(); const b = ac.createBuffer(1, w.length, SR), s = ac.createBufferSource(), g = ac.createGain(); b.copyToChannel(w, 0); s.buffer = b; g.gain.value = vol; s.connect(g).connect(out); s.start(after ? ac.currentTime + after : 0);
  s.onended = () => { live.delete(s); end?.(); }; live.add(s); (window.played ||= []).push(w.length); if (line) wave(line); return s;
}
const halt = (v) => { v.forEach((s) => { try { s?.stop(); } catch {} }); v.length = 0; };
const key = (k, vk, down, o = {}) => { const w = keyWave(k, vk, down); if (down && o.draw) document.dispatchEvent(new CustomEvent("keysound", { detail: { wave: w, vk, kind: k, after: o.after } })); return play(w, { vol: .6 * (.86 + Math.random() * .14), ...o }); };
const six = (k, o) => { halt(demo); for (const [vk, t] of [[65, 0], [83, .12], [68, .23], [70, .35], [32, .53], [13, .8]]) demo.push(key(k, vk, true, { ...o, after: t }), key(k, vk, false, { ...o, after: t + .075 })); }; // 프로그램의 [들어 보기]와 같은 여섯 글쇠

// ── 제목 아래 가는 선: 소리가 나면 그 소리의 모양으로 떨린다 ──
let at, run = false, rest = 0;
function rule(c, d) {
  const r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight, W = Math.round(w * r), H = Math.round(h * r); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext("2d"), y = h / 2 + .5; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.beginPath();
  if (!d) { g.moveTo(0, y); g.lineTo(w, y); } else for (let x = 0; x <= w; x++) g.lineTo(x, y - Math.max(-1, Math.min(1, d[Math.floor(x / w * 1400)] * 2.6)) * Math.sin(Math.PI * x / w) * (h / 2 - 2)); g.strokeStyle = d ? "#cb722f" : "#999"; g.lineWidth = 1; g.stroke();
}
function wave(c) { if (at && c !== at) rule(at); at = c; rest = 0; if (run || still.matches) return; run = true; requestAnimationFrame(function f() { an.getFloatTimeDomainData(data); rest = live.size ? 0 : rest + 1; if (rest > 4) { run = false; return rule(at); } rule(at, data); requestAnimationFrame(f); }); }
const lines = document.querySelectorAll(".wave"), flat = () => lines.forEach((c) => rule(c)); flat(); addEventListener("resize", flat);

document.addEventListener("cell", () => { if (ac?.state === "running") play(cellWave(), { vol: 1 }); }); // 칸이 하나 찰 때. 소리 장치가 이미 열려 있을 때만
// 방에 닿을 때: 화면 안에서는 전원 소리, 작업실에서는 세 음, 폴더 안에서는 폴더 여는 소리. 손으로 한 번이라도 누른 뒤에만 난다
document.addEventListener("room", (e) => { const k = { enter: "start", desk: "ready", store: "folder" }[e.detail]; if (k && ac?.state === "running") play(eventWave(EVENTS.findIndex((x) => x.key === k)), { vol: .55 }); }); document.addEventListener("unlock", ready);
// ── 쳐 보기 ──
const hand = $("#hand");
if (hand) {
  const box = hand.querySelector("textarea"), line = hand.querySelector(".wave"), note = hand.querySelector(".say"), list = hand.querySelector(".pick"); let real = -1e4;
  const vkOf = (e) => ({ Space: 32, Enter: 13, NumpadEnter: 13, Backspace: 8, ShiftLeft: 16, ShiftRight: 16, Tab: 9, CapsLock: 20 })[e.code] || (/^Key|^Digit/.test(e.code) ? e.code.charCodeAt(e.code.length - 1) : e.keyCode || 65), known = (e) => e.code && e.code !== "Unidentified";
  box.addEventListener("pointerdown", ready); box.addEventListener("keydown", (e) => { if (!known(e)) return; real = performance.now(); if (!e.repeat) { halt(demo); key(kind, vkOf(e), true, { line, draw: true }); } }); box.addEventListener("keyup", (e) => { if (known(e)) key(kind, vkOf(e), false, { line }); });
  box.addEventListener("input", (e) => { // 휴대폰 자판은 어느 글쇠인지 알려 주지 않아 글이 바뀐 것을 보고 소리를 낸다
    box.scrollTop = box.scrollHeight; if (performance.now() - real < 1000) return; const t = e.inputType || "", vk = t.startsWith("delete") ? VK.BACK : t === "insertLineBreak" ? VK.ENTER : e.data?.endsWith(" ") ? VK.SPACE : 65 + Math.floor(Math.random() * 26); key(kind, vk, true, { line, draw: true }); key(kind, vk, false, { line, after: .07 }); });
  const all = KINDS.map((k, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = k.name; b.onclick = () => { pick(i); six(i, { line, draw: true }); }; list.append(b); return b; }), pick = (i) => { kind = i; all.forEach((b, j) => b.setAttribute("aria-pressed", i === j)); note.textContent = KINDS[i].note; }; pick(0);
}
// ── 들어 보기 ── 누르면 한 번 나고, 나는 동안 다시 누르면 멈춘다
let now, lit; const hear = (b, key, line) => { const same = lit === b; try { now?.stop(); } catch {} lit?.classList.remove("on"); lit = now = null; if (same) return; b.classList.add("on"); lit = b; const s = now = play(eventWave(EVENTS.findIndex((e) => e.key === key)), { line, end: () => { if (now === s) { b.classList.remove("on"); lit = now = null; } } }); };
const ear = $("#ear"); if (ear) for (const e of EVENTS) { const b = document.createElement("button"); b.type = "button"; b.textContent = e.name; b.onclick = () => hear(b, e.key, ear.querySelector(".wave")); ear.querySelector(".pick").append(b); }
document.querySelectorAll("[data-hear]").forEach((b) => (b.onclick = () => { const stop = lit === b; hear(b, b.dataset.hear); document.dispatchEvent(new CustomEvent("power", { detail: { key: b.dataset.hear, stop } })); }));

// ── 누르는 소리판 ── 키보드 소리 15가지와 효과음 16가지. 고른 다음 진짜 키보드를 쳐도 그 소리가 난다
const toys = $(".toys");
if (toys) {
  const line = toys.querySelector(".wave"), note = toys.querySelector(".what"), key1 = (t) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<span>${t}</span>`; return b; }; let seen = false;
  const keys = KINDS.map((k, i) => { const b = key1(k.name); b.onclick = () => { kind = i; keys.forEach((q, j) => q.setAttribute("aria-pressed", i === j)); note.textContent = k.note + "."; six(i, { line }); }; toys.querySelector(".keys").append(b); return b; });
  for (const e of EVENTS) { const b = key1(e.name); b.onclick = () => hear(b, e.key, line); toys.querySelector(".fx").append(b); }
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: .3 }).observe(toys.querySelector(".keys")); const typed = (down) => (e) => { if (!seen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^(Key|Digit)/.test(e.code) || e.target.closest?.("input,textarea")) return; key(kind, e.code.charCodeAt(e.code.length - 1), down, { line }); }; addEventListener("keydown", typed(true)); addEventListener("keyup", typed(false));
}
// ── 만지는 바탕화면 ── 화면 가까이 왔을 때 불러온다. 첫 화면의 스킨 입히기(.dress)와 이야기 속 작업실(#desk)이 같이 쓴다
const visit = (to) => { const u = new URL(to, location.href); if (window.dive && u.pathname === location.pathname && u.hash) { history.replaceState(null, "", location.pathname); location.hash = u.hash; } else if (u.pathname === location.pathname && u.hash && $(u.hash)?.offsetParent) $(u.hash).scrollIntoView({ behavior: still.matches ? "auto" : "smooth" }); else location.href = u.pathname === "/" && u.hash ? "/materials/" + u.hash : to; };
for (const sec of document.querySelectorAll("#desk, .dress")) {
  let cfg; const stage = sec.querySelector(".stage"), sound = { ready, config: (c) => (cfg = c), event: (k, vol = cfg.vol / 100, force) => { const i = EVENTS.findIndex((e) => e.key === k); if (force || ac && cfg.on && cfg.ev[i]) return play(eventWave(i), { vol }); }, demo: (k, vol) => { if (hand && KINDS[k]) kind = k; halt(demo); six(k, { vol }); }, mouse: (down) => { if (cfg.on && cfg.mouse) play(clickWave(down), { vol: cfg.vol / 100 }); } };
  const start = async () => {
    const { Desk, load } = await import("./ws02.js"); await load(); const cv = stage.querySelector("canvas"), power = stage.querySelector(".power"), bar = sec.querySelector(".acts");
    const d = new Desk(cv, sound, { visit, input: stage.querySelector("input") }); if (sec.id === "desk") window.desk = d; d.size(); new ResizeObserver(() => d.size()).observe(cv); d.paint(); stage.classList.add("up"); bar.hidden = false; setInterval(() => d.mode === "on" && d.draw(), 20000);
    d.onoff = (on) => { power.hidden = on; if (!on) power.focus({ preventScroll: true }); }; power.onclick = () => { ready(); d.boot(); }; const [again, home] = bar.querySelectorAll("button"); again.onclick = () => { ready(); if (d.mode === "off") d.boot(); else if (d.mode === "on") d.shut(true); }; if (home) home.onclick = () => { if (d.mode === "on") { d.order = []; d.reset(); d.draw(); } };
    if (sec.classList.contains("dress")) (await import("./dress.js")).default(sec, d, sound);
  };
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: "600px" }); io.observe(stage);
}
