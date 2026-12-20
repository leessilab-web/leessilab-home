// 벽에 거는 작품들. 모두 WS-02 의 진짜 재료(커서, 글쇠 소리, 아이콘, 색, 종료 화면의 시간표)로만 만든다
import { NAMES } from "./ws02-data.js";
import { KINDS, keyWave } from "./sound.js";
const $$ = (s) => document.querySelectorAll(s), still = matchMedia("(prefers-reduced-motion: reduce)"), { min, max, round, floor, hypot, atan2, PI, sin, cos, exp } = Math;
const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

// 화면에 보일 때만 움직이는 그림판. 손이 닿기 전에는 가리키는 점이 스스로 천천히 떠다닌다
function board(cv, draw, { drift = true } = {}) {
  const g = cv.getContext("2d"), s = { x: 0, y: 0, tx: 0, ty: 0, hand: false, w: 0, h: 0, r: 1 }; let on = false, run = false, last = 0;
  const size = () => { const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w || w === s.w && h === s.h && r === s.r) return; Object.assign(s, { w, h, r }); cv.width = round(w * r); cv.height = round(h * r); if (!s.hand) { s.x = s.tx = w * .62; s.y = s.ty = h * .4; } kick(); };
  const frame = (t) => { const to = !s.hand && cv.dataset.toward && document.querySelector(cv.dataset.toward); if (to) { const a = to.getBoundingClientRect(), b = cv.getBoundingClientRect(), k = b.width > 1 ? s.w / b.width : 0; if (k) s.tx = (a.x + a.width / 2 - b.x) * k; if (k) s.ty = (a.y + a.height / 2 - b.y) * k; } else if (!s.hand && drift && !still.matches) { s.tx = s.w * (.5 + .42 * sin(t / 5200)); s.ty = s.h * (.5 + .4 * sin(t / 3700 + 1)); } s.x += (s.tx - s.x) * .14; s.y += (s.ty - s.y) * .14; g.setTransform(s.r, 0, 0, s.r, 0, 0); g.clearRect(0, 0, s.w, s.h); const more = draw(g, s, t); const moving = hypot(s.tx - s.x, s.ty - s.y) > .3 || drift && !s.hand && !still.matches; if (on && (moving || more || t - last < 400)) requestAnimationFrame(frame); else run = false; };
  const kick = () => { last = performance.now(); if (on && !run) { run = true; requestAnimationFrame(frame); } };
  const zone = cv.closest("[data-zone]") || cv; zone.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); s.tx = e.clientX - r.left; s.ty = e.clientY - r.top; s.hand = true; kick(); }); zone.addEventListener("pointerleave", () => { s.hand = false; kick(); });
  new IntersectionObserver((v) => { on = v[0].isIntersecting; kick(); }, { rootMargin: "200px" }).observe(cv); new ResizeObserver(() => { size(); if (!run) requestAnimationFrame(frame); }).observe(cv); size(); return { kick, s }; // 화면 밖에 있어도 한 번은 그려 둔다
}

// 1. 네 방향: 늘이는 커서 네 개가 벽을 채우고, 손이 있는 쪽을 가리킨다
for (const cv of $$(".field")) Promise.all(["we", "nwse", "ns", "nesw"].map((n) => load(`/assets/ws02/c_${n}-64.png`))).then((im) => {
  board(cv, (g, s) => { const step = s.w < 600 ? 46 : 58, nx = max(1, floor(s.w / step)), ny = max(1, floor(s.h / step)), gx = (s.w - 32) / max(1, nx - 1), gy = (s.h - 32) / max(1, ny - 1); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * gx, y = j * gy, a = atan2(s.y - y - 16, s.x - x - 16), k = ((round(a / (PI / 4)) % 4) + 4) % 4; g.drawImage(im[k], round(x), round(y), 32, 32); } }); cv.classList.add("seen");
});

// 2. 아이콘 84: 다가가면 점이 보일 만큼 커지고, 둘레의 것은 비켜선다. 늘 정수 배로만 키운다
for (const cv of $$(".lens")) load("/assets/ws02/icons.webp").then((im) => {
  const v = NAMES.map((_, i) => ({ i, z: 1, x: 0, y: 0, set: false }));
  board(cv, (g, s) => {
    const phone = s.w < 600, nx = phone ? 7 : s.w < 1100 ? 12 : 14, cx = s.w / nx, cy = s.h / (NAMES.length / nx), big = phone ? 5 : s.w < 1100 ? 7 : 9, push = 16 * big - cx * .25, R = cx * 2.1; let near = 0, best = 1e9, more = false; g.imageSmoothingEnabled = false;
    const home = v.map((a) => { const x = (a.i % nx + .5) * cx, y = (floor(a.i / nx) + .5) * cy, d = hypot(x - s.x, y - s.y); if (d < best) { best = d; near = a.i; } return [x, y]; }), [fx, fy] = home[near];
    for (const a of v) {
      const [x, y] = home[a.i], dx = x - fx, dy = y - fy, d = hypot(dx, dy), k = d ? push * exp(-((d / R) ** 2)) : 0, me = a.i === near, edge = 16 * big, tx = me ? min(max(x, edge), s.w - edge) : x + (d && dx / d * k), ty = me ? min(max(y, edge), s.h - edge) : y + (d && dy / d * k), tz = me ? big : 1;
      if (!a.set || still.matches) Object.assign(a, { x: tx, y: ty, z: tz, set: true }); a.x += (tx - a.x) * .16; a.y += (ty - a.y) * .16; a.z += (tz - a.z) * .16; more ||= Math.abs(tx - a.x) + Math.abs(ty - a.y) + Math.abs(tz - a.z) > .2;
    }
    for (const a of [...v].sort((a, b) => a.z - b.z)) { const w = 32 * max(1, round(a.z)); g.drawImage(im, a.i * 64, 60, 32, 32, round((a.x - w / 2) * s.r) / s.r, round((a.y - w / 2) * s.r) / s.r, w, w); } return more;
  }); cv.classList.add("seen");
});

// 3. 글쇠의 악보: 글쇠 하나의 소리가 그림 하나가 된다. 친 차례대로 쌓이고, 지우면 지워진다
const shape = (w) => { const n = max(12, min(150, round(w.length / 75))), v = []; let top = 0; for (let i = 0; i < n; i++) { let lo = 0, hi = 0; for (let k = floor(i / n * w.length); k < floor((i + 1) / n * w.length); k++) { if (w[k] < lo) lo = w[k]; if (w[k] > hi) hi = w[k]; } v.push([lo, hi]); top = max(top, hi, -lo); } return v.map(([a, b]) => [a / (top || 1), b / (top || 1)]); };
for (const cv of $$(".score")) {
  const tint = (k, d) => (cv.dataset[k] || d).split(",").map(Number), INK = tint("ink", "29,29,29"), FAINT = tint("faint", "178,178,178"), HOT = tint("hot", "203,114,47");
  let marks = [], fresh = false; // 치기 전에는 열다섯 가지 소리의 모양을 둘씩 걸어 둔다
  const fill = () => { marks = KINDS.flatMap((_, k) => [65, 32].map((vk) => ({ vk: 0, v: shape(keyWave(k, vk, true)), t: -1e5, faint: true }))); fresh = true; }; fill();
  const b = board(cv, (g, s, t) => {
    const H = s.w < 600 ? 62 : 108, pad = 18, rows = floor((s.h + pad) / (H + pad)), place = () => { let x = 0, y = 0; return marks.map((m) => { const w = m.vk === 32 ? m.v.length * .5 + 26 : m.v.length; if (m.vk === 13 || x + w > s.w) { x = 0; y++; } const p = { m, x, y }; x += w + 13; return p; }); };
    let v = place(); while (v.length && v.at(-1).y >= rows) { const cut = v.findIndex((p) => p.y > 0); marks.splice(0, max(1, cut)); v = place(); }
    let hot = false; for (const { m, x, y } of v) { const age = (t - m.t) / 900; if (age < 1) hot = true; const c = age < 1 ? HOT.map((a, i) => round(a + (INK[i] - a) * max(0, age))) : m.faint ? FAINT : INK, grow = age < 1 ? min(1, max(0, age) * 6) : 1; g.fillStyle = `rgb(${c})`; m.v.forEach(([lo, hi], i) => { if (i / m.v.length > grow) return; const top = y * (H + pad) + H / 2 - hi * H / 2; g.fillRect(x + i, top, 1, max(1, (hi - lo) * H / 2)); }); } return hot;
  }, { drift: false });
  document.addEventListener("keysound", (e) => { const { wave, vk } = e.detail; if (fresh) { marks = []; fresh = false; } if (vk === 8) marks.pop(); else marks.push({ vk, v: shape(wave), t: performance.now() + (e.detail.after || 0) * 1000 }); if (!marks.length) fill(); b.kick(); }); cv.classList.add("seen");
}

// 4. 여덟 색의 넓이: 보이면 같은 폭에서 실제 넓이로 옮겨 간다. 누르면 서로 바뀐다
for (const el of $$(".tones")) { const real = (on) => { el.classList.toggle("real", on); el.setAttribute("aria-pressed", on); }; el.onclick = () => real(!el.classList.contains("real")); const o = new IntersectionObserver((v) => { if (v[0].isIntersecting) { o.disconnect(); setTimeout(() => real(true), still.matches ? 0 : 900); } }, { threshold: .55 }); o.observe(el); }

// 5. 꺼짐: WS-02 의 종료 화면과 같은 시간표로 칸이 줄고, 홈페이지가 한 줄로 모였다가 꺼진다
const cells = [...$$(".cells i")]; if (cells.length) {
  const tube = document.createElement("button"); tube.className = "tube"; tube.hidden = true; tube.innerHTML = "<i></i><i></i><i></i><i></i><b></b><span>누르면 켜진다</span>"; document.body.append(tube); const [T, B, L, R, line] = tube.children; let timers = [], dark = false;
  const at = (ms, f) => timers.push(setTimeout(f, ms)), stop = () => { timers.forEach(clearTimeout); timers = []; }, show = (n) => cells.forEach((c, i) => c.classList.toggle("off", i >= n)), hole = (w, h, ray) => { T.style.height = B.style.height = (100 - h) / 2 + "%"; L.style.width = R.style.width = (100 - w) / 2 + "%"; line.style.opacity = ray ? 1 : 0; line.style.width = w + "%"; };
  const Y = [72, 42, 20, 7, 1.2], X = [60, 25, 6, 1.2], step = still.matches ? 0 : 31;
  const off = () => { stop(); show(18); for (let i = 1; i <= 18; i++) at(i * 105, () => show(18 - i)); at(2050, () => { dark = true; tube.hidden = false; tube.classList.remove("out"); hole(100, 100); tube.focus({ preventScroll: true }); document.documentElement.classList.add("dark"); }); Y.forEach((h, k) => at(2050 + k * step, () => hole(100, h))); X.forEach((w, k) => at(2050 + (5 + k) * step, () => hole(w, .4, true))); at(2050 + 9 * step, () => { hole(0, 0); tube.classList.add("out"); }); };
  const on = () => { stop(); show(0); const open = () => { for (let i = 1; i <= 18; i++) at(i * 48, () => show(i)); }; if (!dark) return open(); document.dispatchEvent(new Event("woke")); tube.classList.remove("out"); [...X].reverse().forEach((w, k) => at(k * step, () => hole(w, .4, true))); [...Y].reverse().forEach((h, k) => at((4 + k) * step, () => hole(100, h))); at(9 * step, () => { dark = false; tube.hidden = true; document.documentElement.classList.remove("dark"); open(); }); };
  document.addEventListener("power", (e) => { if (e.detail.stop) { stop(); show(18); } else e.detail.key === "down" ? off() : on(); });
  const wake = () => dark && document.querySelector("[data-hear=ready]").click(); tube.onclick = wake; addEventListener("keydown", (e) => { if (dark && e.key !== "Tab" && !/^(Control|Alt|Shift|Meta|F\d+)$/.test(e.key)) { e.preventDefault(); wake(); } });
}
