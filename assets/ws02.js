// WS-02 의 바탕화면. white-system/app/src 의 draw·form·bars·desktop·files·settings·popup·power 가 그리는 방식을 그대로 옮겼다
import { ICONS, SIZES, CURSORS, GLYPHS } from "./ws02-data.js";
import { KINDS, EVENTS } from "./sound.js";
const C = { desk: "#3D4E66", title: "#303D52", titleOff: "#7C828C", panel: "#C1BDBA", toolbar: "#C4C2BE", paper: "#DAD9D5", select: "#DA8C52", accent: "#CB722F", light: "#E6E3DF", shade: "#8C8883", dark: "#45433F", ink: "#1B1B1C", navy: "#66779A", edge: "#DEDBD6", field: "#E3E1DD", load: "#243043", text: "#F0EDE8", dim: "#8A94A6", empty: "#55617A" };
const HALF = { 96: 7, 120: 8, 144: 11, 168: 12, 192: 14, 240: 17, 288: 21 }, TM = { 96: [15, 12], 120: [19, 15], 144: [24, 19], 168: [27, 22], 192: [31, 25], 240: [38, 31], 288: [46, 37] }; // Windows 가 13픽셀 글자에 주는 너비와 높이
const { max, min, floor, round } = Math, clamp = (v, a, b) => max(a, min(b, v)), div = (v) => Math.trunc(v);
const wideCh = (c) => /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7a3\uff00-\uffef]/.test(c), R = (l, t, r, b) => ({ l, t, r, b }), inside = (r, x, y) => r && x >= r.l && x < r.r && y >= r.t && y < r.b;
const grow = (r, x, y = x) => R(r.l - x, r.t - y, r.r + x, r.b + y), move = (r, x, y) => R(r.l + x, r.t + y, r.r + x, r.b + y);
const CAP = 27, CAPX = 4, TOP = 28, TASK = 38, LIGHT = [C.light, C.paper, C.text, C.dim];

// ── 그림판(draw.cpp) ──
let sheet; const tops = SIZES.map((z, i) => SIZES.slice(0, i).reduce((a, b) => a + b, 0));
class Canvas {
  constructor(g, dpi, w, h) { Object.assign(this, { g, dpi, w, h, lw: max(1, floor(dpi / 96)), half: HALF[dpi] || round(dpi / 96 * 13 * .533), tm: TM[dpi] || [round(dpi / 96 * 15.4), round(dpi / 96 * 12.4)], px: round(13 * dpi / 96) }); }
  s(v) { return round(v * this.dpi / 96); }
  fill(r, c) { this.g.fillStyle = c; this.g.fillRect(r.l, r.t, r.r - r.l, r.b - r.t); }
  box(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(x, y, w, h); }
  frame(r, a, b) { const l = this.lw; this.fill(R(r.l, r.t, r.r, r.t + l), a); this.fill(R(r.l, r.t, r.l + l, r.b), a); this.fill(R(r.l, r.b - l, r.r, r.b), b); this.fill(R(r.r - l, r.t, r.r, r.b), b); }
  raised(r, down) { const l = this.lw; this.fill(r, down ? C.shade : C.panel); this.frame(r, down ? C.dark : C.light, down ? C.light : C.dark); if (!down) { this.fill(R(r.l + l, r.b - 2 * l, r.r - l, r.b - l), C.shade); this.fill(R(r.r - 2 * l, r.t + l, r.r - l, r.b - l), C.shade); } }
  width(t, bold) { let n = 0; for (const c of t) n += (wideCh(c) ? 2 * this.half : this.half) + (bold ? this.lw && 1 : 0); return n; }
  put(x, y, t, c, bold) { // 글자 하나하나를 Windows 와 같은 칸에 놓는다. y = 글자 윗줄
    const g = this.g; g.font = `${this.px}px "${LIGHT.includes(c) ? "WS02 T" : "WS02 M"}"`; g.fillStyle = c; g.textBaseline = "alphabetic"; g.textAlign = "left"; y += this.tm[1];
    for (const ch of t) { if (ch !== " ") { g.fillText(ch, x, y); if (bold) g.fillText(ch, x + 1, y); } x += (wideCh(ch) ? 2 * this.half : this.half) + (bold ? 1 : 0); }
  }
  cut(t, w, bold) { if (this.width(t, bold) <= w) return t; let o = ""; for (const c of t) { if (this.width(o + c + "...", bold) > w) break; o += c; } return o + "..."; }
  text(r, t, c, how = "", bold) {
    const W = r.r - r.l; if (W <= 0) return; t = this.cut(t, W, bold); const w = this.width(t, bold), g = this.g; g.save(); g.beginPath(); g.rect(r.l, r.t, W, r.b - r.t); g.clip();
    this.put(how === "c" ? r.l + div((W - w) / 2) : how === "r" ? r.r - w : r.l, r.t + div((r.b - r.t - this.tm[0]) / 2), t, c, bold); g.restore();
  }
  wrap(t, w) { // 이름 두 줄까지: 한글은 글자마다, 영어는 낱말마다 줄을 바꿀 수 있다
    const out = [""]; for (const k of t.match(/[\uac00-\ud7a3][.,)]*|[^\s\uac00-\ud7a3]+|\s+/g) || []) { const i = out.length - 1; if (this.width((out[i] + k).trimEnd()) <= w || !out[i]) out[i] += k; else out.push(k.trimStart()); }
    const v = out.map((x) => x.trimEnd()).filter(Boolean); return v.length > 2 ? [v[0], this.cut(v.slice(1).join(""), w)] : v.map((x) => this.cut(x, w));
  }
  glyph(k, r, c) { const a = GLYPHS[k].split("|"), z = max(1, floor((this.dpi + 48) / 96)), x0 = r.l + div((r.r - r.l - a[0].length * z) / 2), y0 = r.t + div((r.b - r.t - a.length * z) / 2); this.g.fillStyle = c; a.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === "#") this.g.fillRect(x0 + x * z, y0 + y * z, z, z); }); }
  icon(id, x, y, z96) { const z = this.s(z96); let i = SIZES.findIndex((v) => v >= z); if (i < 0) i = SIZES.length - 1; if (sheet) { this.g.imageSmoothingEnabled = SIZES[i] !== z; this.g.drawImage(sheet, ICONS[id] * 64, tops[i], SIZES[i], SIZES[i], x, y, z, z); } }
  dotted(r, k) { const l = this.lw; for (let x = r.l; x < r.r; x += 2 * l) { this.box(x, r.t, l, l, k); this.box(x, r.b - l, l, l, k); } for (let y = r.t; y < r.b; y += 2 * l) { this.box(r.l, y, l, l, k); this.box(r.r - l, y, l, l, k); } }
  field(r, c) { this.fill(r, c); this.frame(r, C.dark, C.light); }
  key(r, g, down, on = true) { this.raised(r, down); this.glyph(g, down ? move(r, this.lw, this.lw) : r, on ? C.ink : C.shade); }
}

// ── 창과 부품(form.cpp) ──
const IND = 18, HEAD = 22, BAR = 16;
class Form {
  constructor(d, title, icon, w, h, o = {}) { Object.assign(this, { d, title, icon, size: [w, h], sizable: true, mini: true, v: [], x: 0, y: 0, active: true, down: -1, hot: -1, area: 0, ...o }); this.w = d.s(w); this.h = d.s(h + CAPX); }
  at(id) { return this.v.find((p) => p.id === id); }
  place() { const s = (v) => this.d.s(v); this.layout?.(round(this.w * 96 / this.d.dpi), round(this.h * 96 / this.d.dpi) - CAPX); for (const p of this.v) p.p = R(s(p.r[0]), s(p.r[1] + CAPX), s(p.r[2]), s(p.r[3] + CAPX)); }
  geo(p) {
    const s = (v) => this.d.s(v), l = this.d.lw, i = grow(p.p, -l), g = { box: p.p, head: R(i.l, i.t, i.r, i.t + (p.cols?.length ? s(HEAD) : 0)) }; let b = s(BAR); const bw = i.r - b - i.l; g.ch = s(p.ch || 20); g.cw = p.cw ? s(p.cw) : max(1, bw); g.per = max(1, floor(bw / g.cw));
    const lines = Math.ceil(p.rows.length / g.per); g.body = R(i.l, g.head.b, i.r, i.b); g.rows = max(1, floor((g.body.b - g.body.t) / g.ch)); g.max = max(0, lines - g.rows); if (!g.max && (p.tree || p.multi || p.slim)) { if (!p.cw) g.cw += b; b = 0; }
    g.bar = R(i.r - b, g.body.t, i.r, i.b); g.body.r = g.bar.l; g.up = R(g.bar.l, g.bar.t, g.bar.r, g.bar.t + b); g.dn = R(g.bar.l, g.bar.b - b, g.bar.r, g.bar.b); const H = max(0, g.dn.t - g.up.b);
    if (g.max && H > s(14)) { const t = max(s(14), floor(H * g.rows / lines)), y = g.up.b + floor((H - t) * clamp(p.top || 0, 0, g.max) / g.max); g.thumb = R(g.bar.l, y, g.bar.r, y + t); } return g;
  }
  colX(p, g) { const s = (v) => this.d.s(v), W = g.body.r - g.body.l; let sum = 0, flex = 0; for (const c of p.cols || []) { sum += s(max(0, c.w)); flex += !c.w; } const x = [g.body.l]; for (const c of p.cols || []) x.push(x.at(-1) + (c.w < 0 ? 0 : c.w ? s(c.w) : max(s(60), floor((W - sum) / flex)))); return x; }
  areaOf(p, x, y) {
    const g = this.geo(p); if (inside(g.head, x, y)) { const X = this.colX(p, g), i = (p.cols || []).findIndex((c, i) => x >= X[i] && x < X[i + 1]); return [i < 0 ? "" : "head" + i, -1]; }
    if (inside(g.bar, x, y)) return [!g.max ? "" : inside(g.up, x, y) ? "up" : inside(g.dn, x, y) ? "dn" : inside(g.thumb, x, y) ? "thumb" : y < g.thumb.t ? "pup" : "pdn", -1];
    if (inside(g.body, x, y)) { const k = floor((x - g.body.l) / g.cw), n = floor((y - g.body.t) / g.ch), i = ((p.top || 0) + n) * g.per + k; return ["row", k < g.per && i < p.rows.length && n < g.rows ? i : -1]; } return ["", -1];
  }
  shift(p) { // 보이는 줄의 빈 왼쪽은 잘라 내고, 고른 줄은 이름이 보이게 더 민다
    const s = (v) => this.d.s(v), g = this.geo(p), top = p.top || 0, e = min(p.rows.length, top + g.rows), lo = min(...p.rows.slice(top, e).map((r) => r.depth)), q = p.rows[p.sel]; let r = lo < 99 ? s(max(0, lo - 1) * IND) : 0; if (p.sel >= top && p.sel < e) r = max(r, s(q.depth * IND + 45) + min(this.d.width(q.v[0]), s(110)) + s(26) - (g.body.r - g.body.l)); return r;
  }
  scroll(p, t) { t = clamp(t, 0, this.geo(p).max); const c = t !== (p.top || 0); p.top = t; return c; }
  show(p, i) { const g = this.geo(p), n = floor(i / g.per); if (n < p.top) p.top = n; if (n >= (p.top || 0) + g.rows) p.top = n - g.rows + 1; }
  btn(id) { const s = (v) => this.d.s(v), bw = s(17), bh = s(15), top = 1 + div((s(CAP) - bh) / 2), n = id === "CLOSE" ? 0 : !this.mini ? -1 : !this.sizable ? (id === "MIN" ? 1 : -1) : id === "MAX" ? 1 : 2; if (n < 0) return null; const x = this.w - 1 - s(4) - bw - (bw + s(1)) * n; return R(x, top, x + bw, top + bh); }
  capAt(x, y) { return ["CLOSE", "MAX", "MIN"].find((b) => inside(this.btn(b), x, y)); }
  partAt(x, y) { for (let i = this.v.length; i--;) if (this.v[i].on !== false && "BUTTON CHECK COMBO LIST NAV SLIDER TOOL MENU EDIT".includes(this.v[i].k) && inside(this.v[i].p, x, y)) return i; return -1; }
  paint(c) {
    const s = (v) => c.s(v), W = this.w, l = c.lw; c.fill(R(0, 0, W, this.h), C.panel); c.frame(R(0, 0, W, this.h), C.edge, C.edge); c.box(1, 1, W - 2, s(CAP), this.active ? C.title : C.titleOff);
    let x = s(7); if (this.icon) { c.icon(this.icon, x, 1 + div((s(CAP) - s(16)) / 2), 16); x += s(22); } c.text(R(x, 1, this.btn(this.mini ? "MIN" : "CLOSE").l - s(6), 1 + s(CAP)), this.title, this.active ? C.light : C.paper);
    for (const b of ["CLOSE", "MAX", "MIN"]) { const r = this.btn(b); if (r) c.key(r, b === "MAX" && this.zoom ? "RESTORE" : b, this.cap === b && this.hot === b); }
    this.v.forEach((p, n) => {
      let r = p.p; const on = p.on !== false, d = this.down === n && this.hot === n, ink = on ? C.ink : C.shade;
      switch (p.k) {
        case "LABEL": case "HEAD": c.text(r, p.text, ink, "", p.k === "HEAD"); break;
        case "RULE": if (r.b - r.t > r.r - r.l) { c.fill(R(r.l, r.t, r.l + l, r.b), C.shade); c.fill(R(r.l + l, r.t, r.l + 2 * l, r.b), C.light); } else { c.fill(R(r.l, r.t, r.r, r.t + l), C.shade); c.fill(R(r.l, r.t + l, r.r, r.t + 2 * l), C.light); } break;
        case "GROUP": { const g = R(r.l, r.t + s(8), r.r, r.b); c.frame(R(g.l + l, g.t + l, g.r, g.b), C.light, C.light); c.frame(R(g.l, g.t, g.r - l, g.b - l), C.shade, C.shade); c.fill(R(r.l + s(8), g.t, r.l + s(16) + c.width(p.text, true), g.t + 2 * l), C.panel); c.text(R(r.l + s(12), r.t, r.r, r.t + s(17)), p.text, ink, "", true); break; }
        case "BUTTON": if (p.strong) { c.frame(r, C.navy, C.navy); r = grow(r, -l); c.frame(r, C.navy, C.navy); r = grow(r, -l); } c.raised(r, d); if (d) r = move(r, l, l); c.text(r, p.text, d ? C.light : ink, "c", p.strong); break;
        case "CHECK": { const z = s(13), y = div((r.t + r.b - z) / 2), b = R(r.l, y, r.l + z, y + z); c.fill(b, d ? C.shade : C.field); c.frame(b, C.dark, C.dark); if (p.check) c.glyph("CHECK", b, ink); c.text(R(r.l + z + s(7), r.t, r.r, r.b), p.text, ink); break; }
        case "EDIT": c.field(r, C.field); c.text(R(r.l + s(8), r.t, r.r - s(6), r.b), p.text || "", ink); break;
        case "COMBO": { c.field(r, C.field); const b = R(r.r - l - s(17), r.t + l, r.r - l, r.b - l); c.key(b, "DOWN", d); c.text(R(r.l + s(8), r.t, b.l - s(4), r.b), p.text, ink); break; }
        case "NAV": if (p.check) c.fill(r, C.select); c.icon(p.icon, r.l + s(8), div((r.t + r.b - s(24)) / 2), 24); c.text(R(r.l + s(42), r.t, r.r, r.b), p.text, ink); break;
        case "SLIDER": { const w = s(11), x = r.l + round((r.r - r.l - w) * p.val), m = div((r.t + r.b) / 2), g = R(r.l, m - s(2), r.r, m + s(2)), k = R(x, r.t + s(1), x + w, r.b - s(1)); c.field(g, C.field); c.raised(k); c.fill(R(k.l + div(w / 2), k.t + s(5), k.l + div(w / 2) + l, k.b - s(5)), C.dark); break; }
        case "TOOL": c.raised(r, d || p.check); if (p.check && !d) c.fill(grow(r, -l), C.field); if (d || p.check) r = move(r, l, l); c.glyph(p.icon, r, !on ? C.shade : p.check ? C.navy : C.ink); break;
        case "MENU": if (d || p.open) c.fill(r, C.title); c.text(r, p.text, d || p.open ? C.light : ink, "c"); break;
        case "STATUS": { const v = p.items; let end = r.r; for (let i = v.length; i-- > 1;) { const w = c.width(v[i]) + s(22), b = R(end - w, r.t, end, r.b); c.frame(b, C.shade, C.light); c.text(b, v[i], C.ink, "c"); end -= w + s(2); } const b = R(r.l, r.t, end, r.b); c.frame(b, C.shade, C.light); c.text(R(b.l + s(9), b.t, b.r - s(6), b.b), v[0], C.ink); break; }
        case "LIST": this.list(c, p, d); break;
      }
    });
    this.over?.(c);
  }
  list(c, p, mine) {
    const s = (v) => c.s(v), l = c.lw, g = this.geo(p), X = this.colX(p, g), cols = p.cols || [], N = cols.length, push = p.tree ? this.shift(p) : 0; p.top = clamp(p.top || 0, 0, g.max); c.field(g.box, C.paper);
    if (N) { c.fill(g.head, C.toolbar); cols.forEach((k, i) => { if (k.w < 0) return; const q = R(X[i], g.head.t, i + 1 < N ? X[i + 1] : g.head.r, g.head.b), t = R(X[i] + s(8), q.t, X[i + 1] - s(8), q.b); c.frame(q, mine && this.area === "head" + i ? C.shade : C.light, C.shade); c.text(t, k.name, C.ink, k.how); if (p.sort === i) { const nw = c.width(k.name), a = k.how === "r" ? t.r - nw - s(16) : t.l + nw + s(8); c.glyph(p.desc ? "DOWN" : "TRI", R(a, q.t, a + s(10), q.b), C.accent); } }); c.fill(R(g.head.l, g.head.b - l, g.head.r, g.head.b), C.dark); }
    c.g.save(); c.g.beginPath(); c.g.rect(g.body.l, g.body.t, g.body.r - g.body.l, g.body.b - g.body.t); c.g.clip();
    for (let n = p.top * g.per; n < (p.top + g.rows) * g.per && n < p.rows.length; n++) {
      const w = p.rows[n], y = g.body.t + (floor(n / g.per) - p.top) * g.ch, x0 = g.body.l + n % g.per * g.cw, q = R(x0, y, x0 + g.cw, y + g.ch), on = p.multi ? w.on : n === p.sel;
      if (p.tree) { const x = x0 + s(8) - push; let t = x + s(w.depth * IND + 16); this.branch(c, p, n, x, q); c.icon(w.icon, t, y + div((g.ch - s(16)) / 2), 16); t += s(21); if (on) c.fill(R(t - s(3), y + l, min(q.r, t + c.width(w.v[0]) + s(4)), q.b - l), C.select); c.text(R(t, y, q.r - l, q.b), w.v[0], C.ink); continue; }
      if (p.big) {
        c.icon(w.icon, div((q.l + q.r - s(32)) / 2), y + s(5), 32); const t = R(q.l + s(4), y + s(41), q.r - s(4), q.b - s(2)), v = c.wrap(w.v[0], t.r - t.l), tw = max(...v.map((a) => c.width(a))), m = div((t.l + t.r) / 2);
        if (on) c.fill(R(m - div(tw / 2) - s(3), t.t - l, m + div((tw + 1) / 2) + s(3), min(t.t + v.length * c.tm[0], t.b) + l), C.select); v.forEach((a, i) => c.put(t.l + div((t.r - t.l - c.width(a)) / 2), t.t + i * c.tm[0], a, C.ink)); continue; }
      if (on) c.fill(q, C.select);
      for (let i = 0; i < w.v.length && i < max(1, N); i++) if (!N || cols[i].w >= 0) { const t = R(N ? X[i] : x0, y, N ? X[i + 1] : x0 + g.cw, y + g.ch); t.l += s(8); t.r -= s(8); if (!i && w.icon) { c.icon(w.icon, t.l, y + div((g.ch - s(16)) / 2), 16); t.l += s(22); } c.text(t, w.v[i], C.ink, N ? cols[i].how : ""); }
    }
    c.g.restore(); if (g.bar.l === g.bar.r) return; c.fill(g.bar, C.toolbar); c.fill(R(g.bar.l, g.bar.t, g.bar.l + l, g.bar.b), C.shade); c.key(g.up, "UP", mine && this.area === "up", g.max); c.key(g.dn, "DOWN", mine && this.area === "dn", g.max); if (g.thumb) c.raised(g.thumb);
  }
  branch(c, p, i, x, q) { // 나무의 이음줄과 [+][-]
    const s = (v) => c.s(v), l = c.lw, N = p.rows.length, d = p.rows[i].depth, m = div((q.t + q.b) / 2), z = s(9) | 1;
    for (let k = 1; k <= d; k++) { let on = false; for (let j = i + 1; j < N && p.rows[j].depth >= k; j++) if (p.rows[j].depth === k) { on = true; break; } const a = x + s(k * IND + 6); if (k < d && !on) continue; for (let y = q.t; y < (on ? q.b : m); y += 2 * l) c.box(a, y, l, l, C.shade); }
    const a = x + s(d * IND + 6); if (d) for (let k = 0; k < s(10); k += 2 * l) c.box(a + k, m, l, l, C.shade);
    if (p.rows[i].box) { const b = R(a - div(z / 2), m - div(z / 2), a - div(z / 2) + z, m - div(z / 2) + z); c.fill(b, C.field); c.frame(b, C.dark, C.dark); c.box(b.l + 2 * l, m, z - 4 * l, l, C.ink); if (p.rows[i].box === 1) c.box(a, b.t + 2 * l, l, z - 4 * l, C.ink); }
  }
}
const P = (k, id, r, text, o) => ({ k, id, r, text, ...o });

// ── 설정 창(settings.cpp) ──
const MODES = [["기본(모드 없음)", 104], ["업무 모드", 103, [1, 50, 35, 0, 10, 1, 0, 0]], ["개발 모드", 120, [1, 40, 65, 0, 0, 1, 0, 1]], ["게임 모드", 113, [0, 0, 0, 1, 0, 0, 1, 1]], ["집중 모드", 102, [1, 0, 30, 1, 0, 0, 1, 0]], ["사용자 정의 모드", 112, [1, 70, 60, 0, 5, 1, 0, 0]]];
const EV = { login: "로그인·잠금 풀기", relay: "장치 연결·분리(계전기)", save: "파일 저장(Ctrl+S)" };
const NOW = { keys: 1, up: 1, mouse: 1, on: 1, windows: 1, vol: 70, keyvol: 60, kind: 0, ev: EVENTS.map(() => 1), saver: 1, minutes: 5, lock: 0, status: 1, disks: 1, gpu: 1, net: 1, uptime: 1, temp: 1, note: 1, quiet: 0, alttab: 1, auto: 1, desk: 1, cursors: 1, browser: 1, pics: 1, modes: MODES.map((m) => m[2]?.slice()) };
class Settings extends Form {
  constructor(d) { super(d, "WHITE 설정", 112, 720, 470, { page: 1, mode: 1, key: "set" }); this.was = structuredClone(d.cfg); this.now = structuredClone(d.cfg); this.minw = 720; this.minh = 470; this.build(); }
  build() {
    const n = this.now, v = this.v = [], add = (...a) => (v.push(P(...a)), v.at(-1)), chk = (id, x, y, t, on, w = 476) => add("CHECK", id, [x, y, x + w, y + 22], t, { check: !!on }), mins = (m) => m ? m + "분" : "안 띄움", MIN = [1, 3, 5, 10, 15, 20, 30, 60];
    const slide = (id, x, y, t, val, a, b) => { add("LABEL", 0, [x, y, x + a, y + 22], t); add("SLIDER", id, [x + a, y, x + a + b, y + 22], "", { val: val / 100 }); add("LABEL", id + "_n", [x + a + b + (b > 150 ? 12 : 8), y, x + a + b + (b > 150 ? 68 : 44), y + 22], "" + val); };
    const pages = [["키보드", "키보드와 마우스 소리", 114], ["소리", "시스템 소리", 119], ["화면 보호기", "화면 보호기", 113], ["모드", "모드: 한 번에 바꾸기", 112], ["화면·알림", "상태 창, 알림, 화면", 101]];
    pages.forEach((p, i) => add("NAV", "nav" + i, [10, 36 + i * 37, 158, 68 + i * 37], p[0], { icon: p[2], check: i === this.page })); add("HEAD", 0, [180, 32, 700, 54], pages[this.page][1]); add("RULE", 0, [180, 57, 706, 59]);
    if (this.page === 0) {
      add("GROUP", 0, [180, 66, 706, 296], "소리 종류"); add("LIST", "kinds", [194, 90, 692, 282], "", { cols: [{ name: "이름", w: 150 }, { name: "느낌", w: 0 }], rows: KINDS.map((k) => ({ v: [k.name, k.note] })), sel: n.kind, top: max(0, n.kind - 4) });
      add("GROUP", 0, [180, 302, 706, 414], "언제, 얼마나 크게"); chk("keys", 204, 320, "글쇠를 누를 때", n.keys, 140); chk("up", 352, 320, "손을 뗄 때", n.up, 148); chk("mouse", 528, 320, "마우스를 누를 때", n.mouse, 162); slide("keyvol", 204, 352, "크기:", n.keyvol, 58, 200); add("BUTTON", "hear", [584, 350, 692, 376], "들어 보기"); add("LABEL", 0, [204, 382, 692, 404], "글쇠 소리는 소리만 냅니다. 친 글자를 저장하거나 보내지 않습니다.");
    } else if (this.page === 1) {
      add("GROUP", 0, [180, 66, 706, 158], "WHITE 소리"); chk("on", 204, 84, "소리 켜기(끄면 키보드 소리까지 모두 조용합니다)", n.on); chk("windows", 204, 106, "Windows 기본 소리 대신 WHITE 소리 내기", n.windows); slide("vol", 204, 129, "크기:", n.vol, 58, 200);
      add("GROUP", 0, [180, 164, 706, 414], "때마다 나는 소리"); add("LIST", "events", [194, 188, 692, 366], "", { cols: [{ name: "언제", w: 0 }, { name: "소리", w: 90 }], rows: EVENTS.map((e, i) => ({ v: [EV[e.key] || e.name, n.ev[i] ? "켬" : "끔"] })), sel: 0 }); add("BUTTON", "toggle", [466, 376, 574, 402], "켜기 / 끄기"); add("BUTTON", "hearEv", [584, 376, 692, 402], "들어 보기");
    } else if (this.page === 2) {
      add("GROUP", 0, [180, 66, 706, 190], "쉴 때"); chk("saver", 204, 84, "PC 를 쓰지 않으면 화면 보호기 띄우기", n.saver); add("LABEL", 0, [204, 114, 310, 136], "기다리는 시간:"); add("COMBO", "minutes", [310, 114, 420, 136], mins(n.minutes), { items: MIN.map(mins) }); chk("lock", 204, 146, "돌아올 때 Windows 잠금 화면 보이기", n.lock); add("BUTTON", "preview", [584, 112, 692, 138], "미리 보기"); add("LABEL", 0, [184, 198, 700, 220], "영상을 보거나 게임이 전체 화면일 때는 뜨지 않습니다.");
    } else if (this.page === 3) {
      const m = n.modes[this.mode]; add("LABEL", 0, [184, 66, 256, 88], "고칠 모드:"); add("COMBO", "mode", [258, 66, 420, 88], MODES[this.mode][0], { items: MODES.slice(1).map((x) => x[0]) }); add("BUTTON", "take", [430, 64, 552, 90], "지금 상태 담기"); add("BUTTON", "go", [560, 64, 706, 90], "이 모드로 바꾸기"); add("GROUP", 0, [180, 98, 706, 236], "이 모드에서");
      chk("m0", 204, 116, "글쇠 소리 내기", m[0], 240); chk("m3", 450, 116, "알림은 목록에만(조용히)", m[3], 240); chk("m5", 204, 142, "시스템 상태 창 보이기", m[5], 240); chk("m7", 450, 142, "화면이 꺼지지 않게", m[7], 240); chk("m6", 204, 168, "들어갈 때 열린 창 내려놓기", m[6], 240); add("LABEL", 0, [450, 168, 540, 190], "화면 보호기:"); add("COMBO", "m4", [540, 168, 646, 190], mins(m[4]), { items: [0, ...MIN].map(mins) }); slide("m1", 204, 202, "소리 크기:", m[1], 76, 120); slide("m2", 450, 202, "글쇠 크기:", m[2], 76, 120);
      add("GROUP", 0, [180, 242, 706, 414], "함께 켤 프로그램과 파일(이미 켜져 있으면 그대로 둡니다)"); add("LIST", "apps", [194, 264, 580, 404], "", { cols: [{ name: "이름", w: 150 }, { name: "자리", w: 0 }], rows: [] }); add("BUTTON", "add", [592, 264, 692, 290], "더하기"); add("BUTTON", "del", [592, 298, 692, 324], "빼기");
    } else {
      add("GROUP", 0, [180, 66, 706, 176], "시스템 상태 창"); chk("status", 204, 86, "상태 창 보이기", n.status, 240); chk("disks", 450, 86, "다른 디스크", n.disks, 240); chk("gpu", 204, 112, "그래픽(GPU)", n.gpu, 240); chk("net", 450, 112, "네트워크 속도", n.net, 240); chk("uptime", 204, 138, "PC 를 켜 둔 시간", n.uptime, 240); chk("temp", 450, 138, "온도", n.temp, 240);
      add("GROUP", 0, [180, 184, 706, 268], "알림"); chk("note", 204, 204, "새 알림을 WHITE 창으로 보기", n.note); chk("quiet", 204, 230, "조용히: 띄우지 않고 목록에만 모으기(전화·시계 알람은 보입니다)", n.quiet);
      add("GROUP", 0, [180, 276, 706, 410], "화면(다음에 WHITE 를 켤 때부터)"); chk("alttab", 204, 348, "Alt+Tab 창 목록을 WHITE 로", n.alttab, 240); chk("auto", 450, 348, "PC 를 켜면 저절로 입기", n.auto, 240); chk("desk", 204, 296, "바탕화면을 WHITE 로", n.desk, 240); chk("cursors", 450, 296, "마우스 커서를 WHITE 로", n.cursors, 240); chk("browser", 204, 322, "Chrome·Edge 를 WHITE 로", n.browser, 240); chk("pics", 450, 322, "사진·영상은 원래 색으로", n.pics, 240); add("LABEL", 0, [204, 378, 692, 400], "WHITE 를 벗으면 모두 원래대로입니다. 저절로 입기만 여기서 따로 끕니다.");
    }
    add("RULE", "line", [1, 424, 719, 426]); add("BUTTON", "apply", [516, 434, 606, 460], "적용", { strong: true }); add("BUTTON", "revert", [616, 434, 706, 460], "되돌리기"); this.state(); this.place();
  }
  layout(w, h) { this.at("apply").r = [w - 204, h - 36, w - 114, h - 10]; this.at("revert").r = [w - 104, h - 36, w - 14, h - 10]; this.at("line").r = [1, h - 46, w - 1, h - 44]; }
  state() { const on = JSON.stringify(this.now) !== JSON.stringify(this.was); for (const b of ["apply", "revert"]) this.at(b).on = on; }
  change(id) {
    const p = this.at(id), n = this.now, m = /^m(\d)$/.exec(id), val = p.k === "CHECK" ? +p.check : p.k === "SLIDER" ? round(p.val * 100) : p.k === "LIST" ? p.sel : parseInt(p.text) || 0; if (p.k === "SLIDER") this.at(id + "_n").text = "" + val;
    if (id === "mode") { this.mode = MODES.findIndex((x) => x[0] === p.text); this.build(); return; } if (id === "kinds") { if (n.kind !== val) { n.kind = val; this.hear(); } } else if (m) n.modes[this.mode][m[1]] = val; else if (id !== "events" && id !== "apps") n[id] = val; this.state();
  }
  hear() { this.d.sound.demo(this.now.kind, this.now.keyvol / 100); }
  click(id) {
    if (id.startsWith("nav")) { this.page = +id[3]; this.build(); } if (id === "hear") this.hear(); const l = this.at("events"); if (id === "hearEv") this.d.sound.event(EVENTS[l.sel].key, this.now.vol / 100, true); if (id === "toggle") { this.now.ev[l.sel] ^= 1; l.rows[l.sel].v[1] = this.now.ev[l.sel] ? "켬" : "끔"; this.state(); }
    if (id === "revert") { this.now = structuredClone(this.was); this.build(); } if (id === "apply") { this.was = structuredClone(this.now); this.d.cfg = structuredClone(this.now); this.d.sound.config(this.d.cfg); this.state(); }
    if (id === "take") { const c = this.now; this.now.modes[this.mode] = [c.keys, c.vol, c.keyvol, c.quiet, c.saver ? c.minutes : 0, c.status, this.now.modes[this.mode][6], 0]; this.build(); } if (["preview", "go", "add", "del"].includes(id)) this.d.notHere();
  }
  open(id) { if (id === "events") this.click("toggle"); if (id === "kinds") this.hear(); }
}

// ── 폴더 창(files.cpp) ──
const F = (name, kb, type, to, date = "2026-12-20 10:00") => ({ name, kb, type, to, date }), D = (name, ...sub) => ({ name, sub, date: "2026-12-20 10:00" });
const DISK = D("C:\\", D("WS-02", D("도면", F("WS-02 평면도.dwg", 42, "DWG 파일", "/projects/ws-02/#plan"), F("계산서.xlsx", 35, "엑셀 파일", "/projects/ws-02/#calc")), D("문서", F("설계 개요.txt", 2, "텍스트 문서", "/projects/ws-02/"), F("설계 설명.txt", 6, "텍스트 문서", "/projects/ws-02/#why"), F("문의.txt", 1, "텍스트 문서", "/contact/")), D("소리", F("시스템 소리.csv", 2, "CSV 파일", "/materials/#ear"), F("키보드 소리.csv", 2, "CSV 파일", "/projects/ws-02/inside/#hand")), D("자재", F("색 견본.png", 4, "PNG 파일", "/materials/#colors"), F("아이콘.png", 76, "PNG 파일", "/materials/#icons"), F("커서.png", 9, "PNG 파일", "/materials/#cursors")), F("읽어 보기.txt", 1, "텍스트 문서", "/studio/")));
const EXT = { txt: 168, docx: 169, xlsx: 171, pptx: 172, pdf: 173, csv: 174, dwg: 181, png: 135 }, iconOf = (i) => i.sub ? (i.name === "문서" ? 103 : 105) : EXT[i.name.split(".").pop()] || 175;
const find = (path) => { let d = DISK; for (const n of path.split("\\").slice(1)) if (n) d = d.sub.find((x) => x.name === n); return d; }, parent = (p) => p === "C:\\" ? "" : p.slice(0, p.lastIndexOf("\\")).replace(/^C:$/, "C:\\"), join = (a, b) => a.endsWith("\\") ? a + b : a + "\\" + b;
class Files extends Form {
  constructor(d, path, o = {}) {
    super(d, "", 105, 780, 500, { minw: 560, minh: 300, mode: 2, back: [], fwd: [], key: "files", shut: new Set(), sortBy: 0, desc: false, data: DISK, tw: 176, ...o }); const add = (...a) => this.v.push(P(...a)); let x = 6;
    ["File", "Edit", "View", "Go", "Tools"].forEach((t, i) => { const w = t.length * 7 + 14; add("MENU", "menu" + i, [x, 25, x + w, 45], t); x += w; }); add("RULE", "r1", [0, 0, 0, 0]); add("RULE", "r2", [0, 0, 0, 0]);
    for (const [id, x, g] of [["back", 11, "BACK"], ["fwd", 42, "FWD"], ["up", 77, "PARENT"], ["view0", 120, "DETAILS"], ["view1", 151, "NAMES"], ["view2", 186, "ICONS"], ["prev", 221, "PREVIEW"]]) add("TOOL", id, [x, 53, x + 26, 77], "", { icon: g }); add("RULE", 0, [110, 53, 112, 77]);
    add("EDIT", "addr", [0, 0, 0, 0]); add("TOOL", "more", [0, 0, 0, 0], "", { icon: "DOWN" }); add("EDIT", "find", [0, 0, 0, 0]); add("TOOL", "seek", [0, 0, 0, 0], "", { icon: "FIND" }); add("LIST", "tree", [0, 0, 0, 0], "", { tree: true, rows: [] }); add("LIST", "list", [0, 0, 0, 0], "", { multi: true, rows: [] }); add("STATUS", "status", [0, 0, 0, 0], "", { items: ["", ""] }); this.view(this.mode); this.go(path, true);
  }
  layout(w, h) {
    const b = h - 26, f = clamp(floor(w / 6), 80, 200), x = w - 37 - f - 8, tw = w < 560 ? 110 : this.tw, side = this.side && w - tw - 220 >= 250, set = (id, ...r) => (this.at(id).r = r); set("r1", 1, 46, w - 1, 48); set("r2", 1, 81, w - 1, 83); set("addr", 256, 53, x - 21, 77); set("more", x - 21, 53, x, 77); set("find", x + 8, 53, w - 37, 77); set("seek", w - 37, 53, w - 11, 77);
    set("tree", 4, 86, 4 + tw, b); set("list", 8 + tw, 86, side ? w - 228 : w - 4, b); this.pr = side ? [w - 224, 86, w - 4, b] : null; set("status", 4, h - 24, w - 4, h - 3); this.cols();
  }
  cols() { const p = this.at("list"); if (this.mode) { p.cols = []; return; } const k = [130, 92, 140], room = max(0, p.r[2] - p.r[0] - 2 - 16 - 110), sum = () => k.reduce((a, b) => a + max(0, b), 0); for (const i of [0, 1]) if (sum() > room) k[i] = -1; p.cols = [{ name: "Name", w: 0 }, { name: "Type", w: k[0] }, { name: "Size", w: k[1], how: "r" }, { name: "Modified", w: k[2] }]; }
  view(m) { this.mode = m; const p = this.at("list"); Object.assign(p, { top: 0, big: m === 2, cw: m === 2 ? 100 : m === 1 ? 224 : 0, ch: m === 2 ? 80 : 20, sort: this.sortBy, desc: this.desc }); [0, 1, 2].forEach((i) => (this.at("view" + i).check = i === m)); this.cols(); }
  go(path, quiet) {
    if (path !== this.dir && this.dir && !quiet) { this.back.push(this.dir); this.fwd = []; } this.dir = path; this.title = (path === "trash" ? "휴지통" : path) + " - File Manager"; this.items = path === "trash" ? [] : this.find(path).sub; for (let p = path; p && p !== "trash"; p = parent(p)) if (p !== path) this.shut.delete(p); if (path === "C:\\") this.shut.delete(path);
    this.at("addr").text = path === "trash" ? "휴지통" : path; this.at("back").on = !!this.back.length; this.at("fwd").on = !!this.fwd.length; this.at("up").on = path !== "trash" && !!parent(path); this.rows(); this.tree(); this.place(); const t = this.at("tree"); if (t.sel >= 0) this.show(t, t.sel);
  }
  find(path) { return this.data === DISK ? find(path) : this.data; }
  rows() {
    const c = new Intl.Collator("en", { numeric: true }).compare, k = this.sortBy, val = [(a) => a.name, (a) => a.type || "Folder", (a) => a.kb || 0, (a) => a.date][k];
    this.items = [...this.items].sort((a, b) => !!b.sub - !!a.sub || (k === 2 ? val(a) - val(b) : c(val(a), val(b))) * (this.desc ? -1 : 1) || c(a.name, b.name)); Object.assign(this.at("list"), { rows: this.items.map((i) => ({ v: [i.name, i.type || "Folder", i.sub ? "-" : i.kb.toLocaleString("en") + " KB", i.date], icon: iconOf(i) })), sel: -1, sort: k, desc: this.desc, top: 0 }); this.status();
  }
  tree() {
    const p = this.at("tree"), rows = [], walk = (n, path, depth) => { const kids = n.sub.filter((x) => x.sub), shut = this.shut.has(path); rows.push({ v: [n.name], path, depth, icon: depth ? iconOf(n) : 107, box: !kids.length ? 0 : shut ? 1 : 2 }); if (!shut) kids.sort((a, b) => a.name.localeCompare(b.name, "ko")).forEach((k) => walk(k, join(path, k.name), depth + 1)); };
    if (this.treeRows) p.rows = this.treeRows; else { walk(DISK, "C:\\", 0); p.rows = rows; } p.sel = p.rows.findIndex((r) => r.path === this.dir);
  }
  status() { const r = this.at("list").rows, n = r.filter((x) => x.on).length, d = this.items.filter((i) => i.sub).length, N = r.length, kb = this.items.reduce((a, i, k) => a + (r[k].on && !i.sub ? i.kb : 0), 0); this.at("status").items = [n ? `${n} selected${kb ? ` (${kb.toFixed(1)} KB)` : ""}` : `${N} ${N === 1 ? "item" : "items"} (${N - d} files, ${d} folders)`, this.disk || "Disk C:"]; }
  only(i) { const p = this.at("list"); p.rows.forEach((r, k) => (r.on = k === i)); p.sel = i; this.status(); }
  change(id) { if (id === "tree") { const t = this.at("tree"); if (t.rows[t.sel]?.path) this.go(t.rows[t.sel].path); } }
  open(id, i) { if (id !== "list" || !this.items[i]) return; const t = this.items[i]; if (t.sub) { this.go(join(this.dir, t.name)); this.d.sound.event("folder"); } else this.d.visit(t.to); }
  sortby(k) { this.desc = this.sortBy === k && !this.desc; this.sortBy = k; this.rows(); }
  click(id) {
    if (id === "back") { this.fwd.push(this.dir); this.go(this.back.pop(), true); } else if (id === "fwd") { this.back.push(this.dir); this.go(this.fwd.pop(), true); } else if (id === "up") this.go(parent(this.dir)); else if (id.startsWith("view")) { this.view(+id[4]); this.place(); } else if (id === "prev") { this.side = !this.side; this.at("prev").check = this.side; this.place(); }
    else if (id === "more") this.d.menu(this, "more", ["C:\\", "C:\\WS-02", ...find("C:\\WS-02").sub.filter((x) => x.sub).map((x) => "C:\\WS-02\\" + x.name)].map((p) => ({ text: p, check: p === this.dir, go: () => this.go(p) })));
    else if (id.startsWith("menu")) { const sel = this.at("list").sel, it = (text, go, hint = "", check) => ({ text, hint, check, off: !go, go }), V = [[it("열기", sel >= 0 && (() => this.open("list", sel)), "Enter"), {}, it("닫기", () => this.d.close(this), "Alt+F4")], [it("모두 고르기", () => { this.at("list").rows.forEach((r) => (r.on = true)); this.status(); }, "Ctrl+A"), it("거꾸로 고르기", () => { this.at("list").rows.forEach((r) => (r.on = !r.on)); this.status(); })], ["자세히", "이름만", "아이콘"].map((t, i) => it(t, () => this.click("view" + i), "", this.mode === i)), [it("뒤로", this.at("back").on && (() => this.click("back")), "Alt+Left"), it("앞으로", this.at("fwd").on && (() => this.click("fwd")), "Alt+Right"), it("위로", this.at("up").on && (() => this.click("up")), "Alt+Up")], [it("WHITE 설정", () => this.d.settings())]]; this.d.menu(this, id, V[+id[4]]); }
    else if (id === "seek" || id === "find" || id === "addr") this.d.notHere();
  }
  over(c) { const r = this.at("list").p, s = (v) => c.s(v); if (!this.items.length) c.text(R(r.l, r.t + s(40), r.r, r.t + s(64)), "비어 있는 폴더입니다.", C.shade, "c"); if (this.pr) { const q = R(s(this.pr[0]), s(this.pr[1] + CAPX), s(this.pr[2]), s(this.pr[3] + CAPX)), i = this.items[this.at("list").sel]; c.field(q, C.paper); if (i) { c.icon(iconOf(i), div((q.l + q.r - s(64)) / 2), q.t + s(40), 64); c.text(R(q.l + s(8), q.t + s(120), q.r - s(8), q.t + s(140)), i.name, C.ink, "c"); } } }
}
class Power extends Form { // 시스템 종료 창(power.cpp)
  constructor(d) { super(d, "시스템 종료", 112, 430, 214, { sizable: false, mini: false, key: "power" }); this.v = [P("LABEL", 0, [14, 32, 416, 54], "무엇을 할까요?"), P("LIST", "list", [14, 56, 416, 162], "", { slim: true, cols: [{ name: "할 일", w: 120 }, { name: "설명", w: 0 }], rows: [{ v: ["종료", "PC 를 끕니다"], icon: 104 }, { v: ["다시 시작", "껐다가 바로 다시 켭니다"], icon: 112 }], sel: 0 }), P("BUTTON", "ok", [232, 176, 320, 202], "확인", { strong: true }), P("BUTTON", "no", [328, 176, 416, 202], "취소")]; this.place(); }
  change() {} click(id) { this.d.close(this, true); if (id === "ok") this.d.shut(this.at("list").sel === 1); } open() { this.click("ok"); }
}

// ── 메뉴·안내·프로그램 목록(popup.cpp, launcher.cpp) ──
class Menu {
  constructor(d, v) { this.d = d; this.v = v; this.hot = -1; this.w = max(d.s(150), ...v.map((m) => m.text ? d.width(m.text) + (m.hint ? d.width(m.hint) + d.s(28) : 0) + d.s(50) : 0)); this.h = v.reduce((a, m) => a + this.row(m), d.s(4)) + d.s(4); }
  row(m) { return this.d.s(m.text ? 23 : 7); }
  paint(c) { const s = (v) => c.s(v), w = this.w; let y = s(4); c.raised(R(0, 0, w, this.h)); this.v.forEach((m, i) => { const h = this.row(m); if (!m.text) { c.box(s(6), y + div(h / 2), w - s(12), 1, C.shade); c.box(s(6), y + div(h / 2) + 1, w - s(12), 1, C.light); y += h; return; } const on = this.hot === i && !m.off, t = m.off ? C.shade : on ? C.light : C.ink; if (on) c.box(s(3), y, w - s(6), h, C.title); if (m.check) c.glyph("CHECK", R(s(6), y, s(24), y + h), t); else if (m.icon) c.icon(m.icon, s(7), y + div((h - s(16)) / 2), 16); const hw = m.hint ? c.width(m.hint) + s(14) : 0; c.text(R(s(30), y, w - s(10) - hw, y + h), m.text, t); if (hw) c.text(R(w - hw - s(2), y, w - s(12), y + h), m.hint, on ? C.light : C.dark, "r"); y += h; }); }
  hit(x, y) { let a = this.d.s(4); for (let i = 0; i < this.v.length; i++) { const h = this.row(this.v[i]); if (y >= a && y < a + h) return this.v[i].text && !this.v[i].off ? i : -1; a += h; } return -1; }
  click(i) { if (i < 0) return; this.d.pop(); this.v[i].go?.(); }
}
class Info {
  constructor(d, t, v) { Object.assign(this, { d, t, v, hot: -1, modal: true }); this.w = max(d.width(t) + d.s(60), ...v.map((x) => d.width(x) + d.s(40))); this.h = d.s(24) + d.s(16) + v.length * d.s(21) + d.s(44); }
  ok() { const s = (v) => this.d.s(v), m = div(this.w / 2); return R(m - s(40), this.h - s(38), m + s(40), this.h - s(14)); }
  paint(c) { const s = (v) => c.s(v); c.raised(R(0, 0, this.w, this.h)); c.box(1, 1, this.w - 2, s(23), C.title); c.text(R(s(10), 1, this.w, s(24)), this.t, C.light); this.v.forEach((x, i) => c.text(R(s(18), s(34) + i * s(21), this.w - s(10), s(34) + (i + 1) * s(21)), x, C.ink)); c.raised(this.ok(), this.hot === 0 && this.held); c.text(this.ok(), "확인", C.ink, "c"); }
  hit(x, y) { return inside(this.ok(), x, y) ? 0 : -1; } click(i) { if (!i) this.d.pop(); }
}
class Launcher {
  constructor(d) { this.d = d; this.hot = -1; this.q = ""; this.sel = 0; this.N = d.small ? 12 : 16; this.w = d.s(360); this.h = d.s(62) + this.N * d.s(22) + d.s(46); const go = (t) => () => d.visit(t); this.all = [["File Manager", 105, () => d.files("C:\\WS-02")], ["WHITE 설정", 112, () => d.settings()], ["문의", 146, go("/contact/")], ["스튜디오", 108, go("/studio/")], ["자재", 158, go("/materials/")], ["키보드 소리", 114, go("/projects/ws-02/inside/#hand")], ["시스템 소리", 119, go("/materials/#ear")], ["프로젝트", 126, go("/projects/")]].sort((a, b) => a[0].localeCompare(b[0], "ko")); }
  get v() { return this.all.filter((a) => a[0].toLowerCase().includes(this.q.toLowerCase())); }
  foot(i) { const X = [10, 70, 130, 190, 250, 354], s = (v) => this.d.s(v), y = s(62) + this.N * s(22) + s(8); return R(s(X[i]), y, s(X[i + 1] - 4), y + s(26)); }
  row(i) { const s = (v) => this.d.s(v); return R(s(10), s(60) + i * s(22), s(350), s(60) + i * s(22) + s(22)); }
  paint(c) {
    const s = (v) => c.s(v), f = R(s(56), s(30), s(350), s(54)), l = R(s(9), s(59), s(351), s(61) + this.N * s(22)); c.raised(R(0, 0, this.w, this.h)); c.box(1, 1, this.w - 2, s(23), C.title); c.text(R(s(10), 1, this.w, s(24)), "Program", C.light); c.text(R(s(14), s(30), s(60), s(54)), "찾기", C.ink); c.fill(f, C.field); c.frame(f, C.shade, C.light); c.fill(l, C.paper); c.frame(l, C.shade, C.light);
    this.v.forEach((a, i) => { const r = this.row(i); if (i === this.sel) c.fill(r, C.select); else if (i === this.hot) c.fill(r, C.edge); c.icon(a[1], r.l + s(6), r.t + s(3), 16); c.g.font = `${c.px}px "Pretendard Variable"`; c.g.fillStyle = C.ink; c.g.textBaseline = "alphabetic"; c.g.fillText(a[0], r.l + s(30), r.t + s(15.5)); }); if (!this.v.length) c.text(this.row(0), "  없습니다", C.ink);
    ["탐색기", "설정", "잠금", "전원", "WHITE 벗기"].forEach((t, i) => { const r = this.foot(i); c.raised(r, this.hot === 100 + i && this.held); c.text(r, t, C.ink, "c"); });
  }
  hit(x, y) { for (let i = 0; i < 5; i++) if (inside(this.foot(i), x, y)) return 100 + i; return this.v.findIndex((a, i) => inside(this.row(i), x, y)); }
  click(i) { if (i < 0) return; const a = this.v[i]; this.d.pop(); if (a) return a[2](); [() => this.d.files("C:\\WS-02"), () => this.d.settings(), () => this.d.notHere(), () => this.d.power(), () => this.d.notHere()][i - 100](); }
}

// ── 바탕화면 전체 ──
export class Desk {
  constructor(canvas, sound, { visit, input }) {
    Object.assign(this, { cv: canvas, sound, visit, input, wins: [], cfg: structuredClone(NOW), cells: -1, tube: -1, mode: "on", hotMenu: -1, sel: -1, timers: [] }); this.g = canvas.getContext("2d", { alpha: false });
    this.icons = [["Home", 108, () => this.files("C:\\WS-02")], ["Disk (C:)", 107, () => this.files("C:\\")], ["Files", 105, () => this.files("C:\\WS-02\\문서")], ["Trash", 110, () => this.files("trash")], ["도면", 105, () => this.files("C:\\WS-02\\도면")], ["자재", 105, () => this.files("C:\\WS-02\\자재")]];
    sound.config(this.cfg); this.listen();
  }
  s(v) { return round(v * this.dpi / 96); } width(t) { return this.c.width(t); } get lw() { return max(1, floor(this.dpi / 96)); }
  size() { // 화면이 좁으면(휴대폰) 조금 작게, 아니면 실제 크기 그대로
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (w < 200 || h < 200) return; const was = this.small, dpr = devicePixelRatio || 1; this.small = w < 600; this.k = dpr * (this.small ? .78 : 1); const dpi = round(96 * this.k), W = round(w * dpr), H = round(h * dpr); if (W === this.cv.width && H === this.cv.height && dpi === this.dpi) return; const old = this.dpi, first = !old; this.cv.width = W; this.cv.height = H; this.dpi = dpi; this.W = W; this.H = H; this.c = new Canvas(this.g, dpi, W, H); this.menuX = null;
    if (first || !this.touched || was !== this.small) this.reset(); else { /* 아직 만지지 않았으면 새 크기에 맞춰 처음 모습으로 */ this.popup = null; this.input.hidden = true; for (const f of this.wins) { f.w = round(f.w * dpi / old); f.h = round(f.h * dpi / old); f.x = round(f.x * dpi / old); f.y = round(f.y * dpi / old); if (f.zoom) this.fit(f); if (f.key === "files") { f.w = min(f.w, W - this.s(8)); } f.place(); this.keep(f); } } this.draw();
  }
  reset() { this.wins = []; this.order = []; this.popup = null; const f = this.files("C:\\WS-02", true); if (this.small) { f.h = min(f.h, this.s(366)); f.x = this.s(4); f.y = this.s(TOP + 22); } else { f.w = min(max(this.s(700), div(this.W * .62)), this.W - this.s(128)); f.h = min(max(this.s(444), div(this.H * .68)), this.H - this.s(TOP + TASK + 48)); f.x = max(this.s(108), div((this.W - f.w) / 2) + this.s(30)); f.y = this.s(TOP) + div((this.H - this.s(TOP + TASK) - f.h) * .45); } f.place(); } // 처음에는 폴더 창 하나만 열어 둔다
  // 창
  add(f, quiet) { const n = this.wins.filter((w) => !w.min).length; f.x = clamp(div((this.W - f.w) / 2) + n * this.s(20), 0, max(0, this.W - f.w)); f.y = clamp(div((this.H - f.h) / 2) + n * this.s(14), this.s(TOP), max(this.s(TOP), this.H - this.s(TASK) - f.h)); this.wins.push(f); this.order ||= []; this.order.push(f); this.front(f); if (!quiet) this.sound.event(f.key === "files" ? "folder" : "run"); return f; }
  files(path, quiet) { const o = this.wins.find((w) => w.key === "files"); if (o) { o.min = false; o.go(path); this.front(o); this.sound.event("folder"); return o; } const f = new Files(this, path); f.w = min(f.w, this.W - this.s(this.small ? 8 : 110)); f.h = min(f.h, this.H - this.s(TOP + TASK + 12)); f.place(); return this.add(f, quiet); }
  settings(quiet) { const o = this.wins.find((w) => w.key === "set"); if (o) { o.min = false; this.front(o); return o; } const f = this.add(new Settings(this), quiet); if (f.w > this.W) f.x = this.W - f.w; return f; }
  power() { this.close(this.wins.find((w) => w.key === "power"), true); this.add(new Power(this)); }
  front(f) { this.wins = this.wins.filter((w) => w !== f).concat(f ? [f] : []); const top = [...this.wins].reverse().find((w) => !w.min); for (const w of this.wins) w.active = w === (f && !f.min ? f : top); this.draw(); }
  close(f, quiet) { if (!f) return; this.wins = this.wins.filter((w) => w !== f); this.order = this.order.filter((w) => w !== f); if (!quiet) this.sound.event("quit"); this.front(this.wins.at(-1)); }
  keep(f) { f.x = clamp(f.x, this.s(60) - f.w, this.W - this.s(40)); f.y = clamp(f.y, this.s(TOP), this.H - this.s(TASK + 20)); }
  fit(f) { f.x = 0; f.y = this.s(TOP); f.w = this.W; f.h = this.H - this.s(TOP + TASK); }
  zoom(f) { if (!f.sizable) return; if (f.zoom) Object.assign(f, f.zoom, { zoom: null }); else { f.zoom = { x: f.x, y: f.y, w: f.w, h: f.h }; this.fit(f); } f.place(); this.draw(); }
  // 팝업
  pop(p, r, up) { const was = this.popup; this.popup = null; this.input.hidden = true; for (const f of this.wins) for (const q of f.v) q.open = false; if (p) { p.x = clamp(r.l, 0, max(0, this.W - p.w)); p.y = up ? r.t - p.h : r.b; if (!up && p.y + p.h > this.H) p.y = max(0, r.t - p.h); p.y = max(0, p.y); p.from = r.id; this.popup = p; this.sound.event("menu"); } this.draw(); return was; }
  menu(f, id, v) { const q = f.at(id), a = move(q.p, f.x, f.y); this.pop(new Menu(this, v), a); if (q.k === "MENU") q.open = true; this.draw(); }
  info(t, v) { const p = new Info(this, t, v); this.pop(p, R(div((this.W - p.w) / 2), 0, 0, div((this.H - p.h) / 2))); }
  notHere() { this.info("WHITE WS-02", ["홈페이지에 옮긴 화면에서는 쓰지 않는 기능입니다."]); }
  topMenu(i) {
    const it = (text, icon, go, hint = "") => ({ text, icon, go, hint, off: !go }), open = this.order.filter((w) => w.key !== "power");
    const V = [[it("WHITE 설정", 112, () => this.settings()), it("Windows 설정", 112, 0, "Win+I"), it("작업 관리자", 113, 0, "Ctrl+Shift+Esc"), it("제어판", 101), it("시스템 상태", 101), it("알림 목록", 148), it("화면 보호기", 102), {}, it("관리자 창에도 씌우기(다시 켜기)"), it("바꾼 것 기록", 103), it("WHITE 벗기", 0, 0, "Ctrl+Alt+Shift+W")], [it("내 PC", 107, () => this.files("C:\\")), it("바탕 화면", 113), it("문서", 105, () => this.files("C:\\WS-02\\문서")), it("다운로드", 105), it("사진", 105), {}, it("휴지통", 110, () => this.files("trash"))],
      [it("명령 실행기", 120, 0, "Alt+F2"), {}, it("메모장", 103, () => this.visit("/projects/ws-02/inside/#hand")), it("계산기", 117), it("문자표", 114), it("캡처 도구", 104, 0, "Win+Shift+S"), it("그림판"), {}, it("명령 창", 120), it("장치 관리자", 101)], [it("모두 최소화 / 되돌리기", 0, () => this.showDesk(), "Win+D"), it("열린 창 한눈에 보기", 0, 0, "Win+Tab"), it("화면 나누기 고르기", 0, 0, "Win+Z"), {}, ...(open.length ? open.map((w) => ({ text: w.title, icon: w.icon, check: w.active && !w.min, go: () => { w.min = false; this.front(w); } })) : [it("열린 창 없음")])],
      [...MODES.flatMap((m, k) => k ? [it(m[0], m[1])] : [{ text: m[0], check: true, go: () => {} }, {}]), {}, it("모드 고치기", 0, () => { const f = this.settings(); f.page = 3; f.build(); this.draw(); })], [it("단축키", 114), it("WHITE WS-02 정보", 122, () => this.info("WHITE WS-02", ["Engineering Workstation / WHITE TYPE 02", "켜져 있는 동안만 모양이 바뀌고, 벗으면 원래대로 돌아갑니다.", "이씨연구실"]))]];
    const r = this.menus()[i]; this.pop(new Menu(this, V[i]), { ...r, id: "top" + i });
  }
  showDesk() { const any = this.wins.some((w) => !w.min); for (const w of this.wins) w.min = any; this.front(this.wins.at(-1)); }
  // 막대
  menus() { if (!this.menuX) { let x = this.s(134); this.menuX = ["System", "Workstation", "Tools", "Window", "Mode", "Help"].map((t) => { const w = this.c.width(t), r = { ...R(x, 0, x + w + this.s(20), this.s(TOP)), name: t }; x += w + this.s(22); return r; }); } return this.menuX.filter((r) => r.r <= this.W); }
  clock() { const d = new Date(), p = (v) => String(v).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}   ${p(d.getHours())}:${p(d.getMinutes())}`; }
  side(c = this.clock()) { const s = (v) => this.s(v), v = []; let x = this.W; const put = (id, w) => { v.push({ id, ...R(x - w, s(3), x, s(TASK) - s(2)) }); x -= w; }; x -= s(6); if (this.small) c = c.slice(-5); put("clock", this.c.width(c) + s(20)); x -= s(4); put("note", s(26)); put("sound", s(26)); put("net", s(26)); v.left = x - s(4); v.clock = c; return v; }
  tasks(left = this.side().left) { const s = (v) => this.s(v), x0 = s(128), x1 = left - s(8), n = max(1, this.order.length), w = min(s(200), floor((x1 - x0) / n)); return this.order.map((f, i) => ({ f, ...R(x0 + i * w, s(4), x0 + (i + 1) * w - s(6), s(TASK) - s(3)) })); }
  prog() { const s = (v) => this.s(v); return { ...R(s(6), s(4), s(118), s(TASK) - s(3)), id: "prog" }; }
  paintTop(c) { const s = (v) => c.s(v), w = this.W, h = s(TOP); c.box(0, 0, w, h, C.panel); c.box(0, h - 1, w, 1, C.dark); c.box(0, 0, w, 1, C.light); c.text(R(s(18), 0, s(130), h), "WHITE WS-02", C.ink); c.box(s(122), s(3), max(1, s(2)), h - s(7), C.accent); this.menus().forEach((r, i) => { const on = this.hotMenu === i || this.popup?.from === "top" + i; if (on) c.box(r.l, 1, r.r - r.l, h - 2, C.title); c.text(r, r.name, on ? C.light : C.ink, "c"); }); if (w > s(1200)) c.text(R(0, 0, w - s(16), h), "Engineering Workstation  /  WHITE TYPE 02", C.ink, "r"); }
  paintTask(c, clock) {
    const s = (v) => c.s(v), h = s(TASK), p = this.prog(), side = this.side(clock); c.box(0, 0, this.W, h, C.panel); c.box(0, 0, this.W, 1, C.light); c.raised(p, this.popup?.from === "prog"); c.glyph("PROGRAM", R(p.l + s(8), p.t, p.l + s(26), p.b), C.dark); c.text(R(p.l + s(33), p.t, p.r, p.b), "Program", C.ink); c.glyph("TRI", R(p.r - s(22), p.t, p.r - s(8), p.b), C.accent);
    for (const { f, ...r } of this.tasks(side.left)) { c.raised(r); if (f.active && !f.min) { c.fill(r, C.toolbar); c.frame(r, C.navy, C.navy); c.frame(grow(r, -1), C.navy, C.navy); } let x = r.l + s(8); c.icon(f.icon, x, div((r.t + r.b - s(16)) / 2), 16); x += s(22); c.text(R(x, r.t, r.r - s(6), r.b), f.title, C.ink); }
    c.box(side.left, s(6), 1, h - s(12), C.shade); c.box(side.left + 1, s(6), 1, h - s(12), C.light); for (const r of side) { if (this.hotSide === r.id) c.raised(r); if (r.id === "clock") c.text(r, side.clock, C.ink, "c"); else c.glyph({ note: "BELL", sound: this.cfg.on ? "SPEAKER" : "MUTE", net: "NET" }[r.id], r, C.dark); }
  }
  cell(i) { const s = (v) => this.s(v); return R(s(8), s(14) + i * s(78), s(100), s(14) + (i + 1) * s(78)); }
  paintIcons(c) { const s = (v) => c.s(v); this.icons.forEach(([t, art], i) => { const r = this.cell(i); if (r.b > this.H - s(TOP + TASK)) return; const y = r.t + s(2), z = s(32); c.icon(art, div((r.l + r.r - z) / 2), y, 32); const q = R(r.l + s(3), y + z + s(5), r.r - s(3), 0), v = c.wrap(t, q.r - q.l), w = max(...v.map((a) => c.width(a))), m = div((q.l + q.r - w) / 2), on = this.sel === i; if (on) c.fill(R(m - s(3), q.t - s(1), div((q.l + q.r + w) / 2) + s(3), q.t + v.length * c.tm[0] + s(1)), C.select); v.forEach((a, k) => { const x = q.l + div((q.r - q.l - c.width(a)) / 2), y0 = q.t + k * c.tm[0], ink = on ? C.ink : C.light; c.put(x, y0, a, ink); c.box(x, y0 + c.tm[1] + c.lw, c.width(a), c.lw, ink); }); }); }
  // 켜지고 꺼지는 화면(power.cpp)
  paintPlate(c, what, hint) {
    const W = this.W, H = this.H, g = c.g, k = min(W / 1920, H / 1080) * (this.small ? 2.1 : 1.35), px = (v) => round(v * k), oy = div((H - px(1080)) / 2); c.box(0, 0, W, H, C.load); // 홈페이지 안의 작은 화면이라 글자가 읽히게 조금 키운다
    const say = (x, y, adv, t, q, center) => { const z = adv / .533; g.font = `${z}px "WS02 T"`; g.fillStyle = q; g.textAlign = "left"; g.textBaseline = "alphabetic"; const w = t.length * adv; if (center) x = div((W - w) / 2); [...t].forEach((ch, i) => g.fillText(ch, x + i * adv, y + z * .7)); }, big = max(6, px(16)), small = max(5, px(12)), n = max(2, px(4.6)), iw = 24 * n, ih = 23 * n, w = iw + px(116) + 23 * small, x = div((W - w) / 2), y = oy + px(340);
    for (const [a, b, X, Y, q] of [[2, 0, 22, 16, "F0EDE8"], [3, 1, 21, 15, "8C8883"], [3, 1, 20, 14, "C9C6C1"], [5, 3, 19, 13, "F0EDE8"], [5, 3, 18, 12, "5A5854"], [6, 4, 18, 12, "1C2637"], [0, 17, 24, 23, "F0EDE8"], [1, 18, 23, 22, "8C8883"], [1, 18, 22, 21, "C9C6C1"], [3, 19, 10, 20, "22242A"], [14, 19, 21, 20, "22242A"], [16, 19, 19, 20, "CB722F"]]) c.box(x + a * n, y + b * n, (X - a) * n, (Y - b) * n, "#" + q);
    c.box(x + iw + px(56), y - px(1), max(1, px(4)), ih + px(2), C.accent); const tx = x + iw + px(116); say(tx, y + px(12), big, "WHITE WS-02", C.text); say(tx, y + px(76), small, "Engineering Workstation", C.text); say(0, oy + px(636), small, what, C.text, true); if (hint) say(0, min(oy + px(980), H - px(60)), small, hint, C.dim, true);
    const st = px(37), z = px(28), e = max(1, px(3)), bw = st * 17 + z + e, bx = div((W - bw - e) / 2), by = oy + px(710); c.box(bx - 2 * e, by - 2 * e, bw + 5 * e, z + 6 * e, C.text); c.box(bx - e, by - e, bw + 3 * e, z + 4 * e, C.load); for (let i = 0; i < 18; i++) { const r = R(bx + st * i + e, by + e, bx + st * i + e + z, by + e + z); c.fill(r, i < this.cells ? C.accent : C.empty); if (i >= this.cells) c.fill(grow(r, -max(1, px(2))), C.load); }
  }
  paintTube(c) { const W = this.W, H = this.H, t = this.tube, Y = [.72, .42, .2, .07, .012], X = [.6, .25, .06, .012], lw = max(2, div(H / 360)); let w = W, h = 0, line; if (t < 5) h = max(lw, floor(H * Y[t])); else if (t < 9) { h = lw; w = max(lw, floor(W * X[t - 5])); line = C.text; } else w = h = 0; const x = div((W - w) / 2), y = div((H - h) / 2), g = c.g; if (h && !line) { this.snap ||= Object.assign(document.createElement("canvas"), { width: W, height: H }); if (!t) this.snap.getContext("2d").drawImage(this.cv, 0, 0); } c.box(0, 0, W, H, "#000"); if (h) line ? c.box(x, y, w, h, line) : (g.imageSmoothingEnabled = false, g.drawImage(this.snap, 0, 0, W, H, x, y, w, h)); }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; } after(ms, f) { this.timers.push(setTimeout(f, ms)); }
  shut(again) { // 칸이 0.105초마다 하나씩 줄고, 2.05초에 화면관이 꺼진다. 소리도 같은 시간표다
    this.stop(); this.popup = null; this.input.hidden = true; this.mode = "down"; this.what = again ? "Restarting ..." : "Shutting Down ..."; this.cells = 18; this.tube = -1; this.snap = null; this.draw(); this.down = this.sound.event("down"); for (let i = 1; i <= 18; i++) this.after(i * 105, () => { this.cells = 18 - i; this.draw(); });
    for (let t = 0; t < 10; t++) this.after(2050 + t * 31, () => { this.mode = "tube"; this.tube = t; this.draw(); }); this.after(2950, () => { this.mode = "off"; this.tube = -1; this.draw(); if (again) this.boot(); else this.onoff?.(false); });
  }
  cancel() { if (this.mode !== "down") return; this.stop(); try { this.down?.stop(); } catch {} this.mode = "on"; this.draw(); }
  boot() { this.stop(); this.onoff?.(true); this.mode = "load"; this.what = "Loading System ..."; this.cells = 0; this.snap = null; this.draw(); this.sound.event("start"); for (let i = 1; i <= 18; i++) this.after(250 + i * 120, () => { this.cells = i; this.draw(); }); this.after(2850, () => { this.mode = "on"; this.order = []; this.reset(); this.sound.event("ready"); this.draw(); }); }
  draw() { if (this.due || !this.c) return; this.due = true; requestAnimationFrame(() => { this.due = false; this.paint(); }); }
  paint() {
    const c = this.c, g = c.g, at = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); }; this.cv.dataset.mode = this.mode; if (this.mode === "off") return c.box(0, 0, this.W, this.H, "#000"); if (this.mode === "tube") return this.paintTube(c); if (this.mode !== "on") return this.paintPlate(c, this.what, this.mode === "down" ? "Esc  Cancel" : "");
    c.box(0, 0, this.W, this.H, C.desk); at(0, c.s(TOP), () => this.paintIcons(c)); for (const f of this.wins) if (!f.min) at(f.x, f.y, () => { g.beginPath(); g.rect(0, 0, f.w, f.h); g.clip(); f.paint(c); });
    at(0, this.H - c.s(TASK), () => this.paintTask(c)); this.paintTop(c); const p = this.popup; if (p) { c.g.globalAlpha = .22; c.box(p.x + c.s(3), p.y + c.s(3), p.w, p.h, "#000"); c.g.globalAlpha = 1; at(p.x, p.y, () => p.paint(c)); if (p instanceof Launcher) this.typing(p); }
  }
  typing(p) { const i = this.input, q = devicePixelRatio || 1, s = (v) => this.s(v); if (!i.hidden) return; Object.assign(i.style, { left: (p.x + s(62)) / q + "px", top: (p.y + s(31)) / q + "px", width: s(280) / q + "px", height: s(22) / q + "px", fontSize: s(13) / q + "px" }); const z = s(13) / q / 16; if (z < 1) Object.assign(i.style, { fontSize: "16px", width: s(280) / q / z + "px", height: s(22) / q / z + "px", transform: `scale(${z})`, transformOrigin: "0 0" }); else i.style.transform = ""; i.value = ""; i.hidden = false; i.oninput = () => { p.q = i.value; p.sel = 0; this.draw(); }; i.onkeydown = (e) => { const n = p.v.length; if (e.key === "ArrowDown") p.sel = min(n - 1, p.sel + 1); else if (e.key === "ArrowUp") p.sel = max(0, p.sel - 1); else if (e.key === "Enter" && !e.isComposing) return n && p.click(p.sel); else if (e.key === "Escape") return this.pop(); else return; e.preventDefault(); this.draw(); }; if (!this.small) i.focus({ preventScroll: true }); }

  // ── 손 ──
  listen() {
    const cv = this.cv, at = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [floor((e.clientX - r.left) * k), floor((e.clientY - r.top) * k)]; }; let held = null, tap = { t: 0 };
    const winAt = (x, y) => { for (let i = this.wins.length; i--;) { const f = this.wins[i]; if (!f.min && x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h) return f; } };
    const edge = (f, x, y) => { if (!f.sizable || f.zoom || f.capAt(x, y)) return ""; const e = this.s(5); return (y < e ? "n" : y >= f.h - e ? "s" : "") + (x < e ? "w" : x >= f.w - e ? "e" : ""); };
    const barAt = (x, y) => { if (y < this.s(TOP)) { const i = this.menus().findIndex((r) => inside(r, x, y)); return i < 0 ? { k: "bar" } : { k: "top", i }; } const t = y - (this.H - this.s(TASK)); if (t < 0) return null; if (inside(this.prog(), x, t)) return { k: "prog" }; const a = this.tasks().find((r) => inside(r, x, t)); if (a) return { k: "task", f: a.f }; const s = this.side().find((r) => inside(r, x, t)); return s ? { k: "side", id: s.id } : { k: "bar" }; };
    const cursor = (n) => { if (cv.dataset.cur !== n) { cv.dataset.cur = n; const [x, y] = CURSORS[n]; cv.style.cursor = `url(/assets/ws02/c_${n}-32.png) ${x} ${y}, default`; } };
    const drags = (x, y) => { if (this.mode !== "on" || this.popup) return false; const f = !barAt(x, y) && winAt(x, y); if (!f) return false; const a = x - f.x, b = y - f.y; if (b < this.s(28) || edge(f, a, b)) return true; const p = f.v[f.partAt(a, b)]; return p?.k === "SLIDER" || p?.k === "LIST" && ["thumb"].includes(f.areaOf(p, a, b)[0]); };
    cv.addEventListener("touchstart", (e) => { if (drags(...at(e.touches[0]))) e.preventDefault(); }, { passive: false }); // 창을 잡았을 때만 쪽이 움직이지 않게 한다
    const slide = (f, p, x) => { const w = this.s(11), v = clamp(round((x - p.p.l - div(w / 2)) / max(1, p.p.r - p.p.l - w) * 100) / 100, 0, 1); if (v !== p.val) { p.val = v; f.change(p.id); } };
    cv.addEventListener("pointerdown", (e) => {
      if (e.button || !this.c) return; this.touched = true; const [x, y] = at(e); this.sound.ready(); if (this.mode !== "on") { if (this.mode === "down") this.cancel(); return; } this.sound.mouse(true); try { cv.setPointerCapture(e.pointerId); } catch {}
      const pop = this.popup; if (pop) { const a = x - pop.x, b = y - pop.y; if (a >= 0 && b >= 0 && a < pop.w && b < pop.h) { pop.hot = pop.hit(a, b); pop.held = true; held = { pop }; this.draw(); return; } const from = pop.from; this.pop(); const b2 = barAt(x, y); if (b2 && ("top" + b2.i === from || b2.k === from)) return; }
      const bar = barAt(x, y); if (bar) { if (bar.k === "top") this.topMenu(bar.i); if (bar.k === "prog") this.pop(new Launcher(this), { ...move(this.prog(), 0, this.H - this.s(TASK)), id: "prog" }, true); held = { bar }; this.draw(); return; }
      const f = winAt(x, y), now = performance.now(), twice = now - tap.t < 450 && Math.hypot(x - tap.x, y - tap.y) < this.s(8); tap = { t: now, x, y }; const touch = e.pointerType === "touch";
      if (!f) { const i = this.icons.findIndex((_, i) => inside(grow(this.cell(i), -this.s(8), -this.s(2)), x, y - this.s(TOP))); this.sel = i; held = { icon: i, x, y, touch }; if (i >= 0 && twice && !touch) { tap.t = 0; this.icons[i][2](); held = null; } this.draw(); return; }
      this.front(f); const a = x - f.x, b = y - f.y, cap = f.capAt(a, b); if (cap) { f.cap = f.hot = cap; held = { f, cap }; return this.draw(); } const ed = edge(f, a, b); if (ed) { held = { f, ed, x, y, r: { x: f.x, y: f.y, w: f.w, h: f.h } }; return; }
      if (b < this.s(28)) { if (twice) { tap.t = 0; this.zoom(f); return; } held = { f, move: true, dx: a, dy: b }; return; } const n = f.partAt(a, b); if (n < 0) return; const p = f.v[n]; f.down = f.hot = n; held = { f, n, p, touch, x, y }; if (p.k === "SLIDER") { slide(f, p, a); return this.draw(); }
      if (p.k === "LIST") { const [area, row] = f.areaOf(p, a, b); f.area = area; held.area = area; held.row = row; const g = f.geo(p); if (area === "thumb") held.grab = b - g.thumb.t; const step = { up: -1, dn: 1, pup: -g.rows, pdn: g.rows }[area]; if (step) f.scroll(p, p.top + step);
        if (area === "row" && !touch) { if (p.multi) { f.only(row); if (row >= 0 && twice) { tap.t = 0; held = null; f.down = -1; f.open(p.id, row); } } else if (row >= 0) { const r = p.rows[row], bx = p.tree && f.geo(p).body.l + this.s(8) - f.shift(p) + this.s(r.depth * IND + 6); if (p.tree && r.box && Math.abs(a - bx) < this.s(8)) { r.box === 1 ? f.shut.delete(r.path) : f.shut.add(r.path); f.tree(); held = null; f.down = -1; } else { p.sel = row; f.change(p.id); if (twice && !p.tree) { tap.t = 0; f.down = -1; held = null; f.open(p.id, row); } } } } } this.draw();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!this.c) return; const [x, y] = at(e); if (this.mode !== "on") { cursor(this.mode === "load" ? "wait" : "arrow"); return; } const h = held;
      if (h?.move) { if (h.f.zoom) { const k = h.dx / h.f.w; this.zoom(h.f); h.dx = round(h.f.w * k); } h.f.x = x - h.dx; h.f.y = y - h.dy; this.keep(h.f); cursor("arrow"); return this.draw(); }
      if (h?.ed) { const f = h.f, q = h.r, dx = x - h.x, dy = y - h.y, mw = min(q.w, this.s(f.minw || 240)), mh = min(q.h, this.s((f.minh || 120) + CAPX)); if (h.ed.includes("e")) f.w = max(mw, q.w + dx); if (h.ed.includes("s")) f.h = max(mh, q.h + dy); if (h.ed.includes("w")) { f.w = max(mw, q.w - dx); f.x = q.x + q.w - f.w; } if (h.ed.includes("n")) { f.h = max(mh, q.h - max(dy, this.s(TOP) - q.y)); f.y = q.y + q.h - f.h; } f.place(); return this.draw(); }
      if (h?.cap) { const k = h.f.capAt(x - h.f.x, y - h.f.y) === h.cap ? h.cap : ""; if (k !== h.f.hot) { h.f.hot = k; this.draw(); } return; }
      if (h?.p) { const f = h.f, p = h.p, a = x - f.x, b = y - f.y; if (p.k === "SLIDER") { slide(f, p, a); return this.draw(); } if (h.area === "thumb") { const g = f.geo(p), H = g.dn.t - g.up.b - (g.thumb.b - g.thumb.t); if (H > 0 && f.scroll(p, round((b - h.grab - g.up.b) * g.max / H))) this.draw(); return; } const n = inside(p.p, a, b) ? h.n : -1; if (n !== f.hot) { f.hot = n; this.draw(); } return; }
      const pop = this.popup; if (pop) { const a = x - pop.x, b = y - pop.y, i = a >= 0 && b >= 0 && a < pop.w && b < pop.h ? pop.hit(a, b) : -1; if (i !== pop.hot) { pop.hot = i; this.draw(); } const t = barAt(x, y); if (t?.k === "top" && String(pop.from).startsWith("top") && pop.from !== "top" + t.i) this.topMenu(t.i); cursor("arrow"); return; }
      const b = barAt(x, y), hm = b?.k === "top" ? b.i : -1, hs = b?.k === "side" ? b.id : ""; if (hm !== this.hotMenu || hs !== this.hotSide) { this.hotMenu = hm; this.hotSide = hs; this.draw(); } const f = !b && winAt(x, y), ed = f && edge(f, x - f.x, y - f.y); cursor(ed ? { n: "ns", s: "ns", w: "we", e: "we", nw: "nwse", se: "nwse", ne: "nesw", sw: "nesw" }[ed] : "arrow");
    });
    const up = (e) => {
      if (!held) return; const h = held, [x, y] = at(e), no = e.type === "pointercancel"; held = null; if (!no) this.sound.mouse(false);
      if (h.pop) { h.pop.held = false; const a = x - h.pop.x, b = y - h.pop.y; if (!no) h.pop.click(a >= 0 && b >= 0 && a < h.pop.w && b < h.pop.h ? h.pop.hit(a, b) : -1); return this.draw(); } if (no) { if (h.f) { h.f.down = h.f.hot = -1; h.f.cap = ""; } return this.draw(); }
      if (h.bar) { const b = barAt(x, y); if (h.bar.k === "task" && b?.f === h.bar.f) { const f = b.f; if (f.active && !f.min) { f.min = true; this.front(this.wins.filter((w) => !w.min).at(-1)); } else { f.min = false; this.front(f); } } if (h.bar.k === "side" && b?.id === h.bar.id) { if (b.id === "sound") { this.cfg.on ^= 1; this.sound.config(this.cfg); const s = this.wins.find((w) => w.key === "set"); if (s) { s.now.on = s.was.on = this.cfg.on; s.build(); } } else this.notHere(); } return this.draw(); }
      if ("icon" in h) { if (h.touch && h.icon >= 0 && Math.hypot(x - h.x, y - h.y) < this.s(10)) this.icons[h.icon][2](); return this.draw(); }
      const f = h.f; if (h.cap) { const ok = f.hot === h.cap; f.cap = f.hot = ""; if (ok) h.cap === "CLOSE" ? this.close(f) : h.cap === "MIN" ? ((f.min = true), this.front(this.wins.filter((w) => !w.min).at(-1))) : this.zoom(f); return this.draw(); }
      if (!h.p) return; const ok = f.hot === h.n, p = h.p, near = Math.hypot(x - h.x, y - h.y) < this.s(10); f.down = f.hot = -1; f.area = ""; if (!ok) return this.draw();
      if (p.k === "LIST") { if (h.area?.startsWith("head") && f.sortby) f.sortby(+h.area[4]); if (h.touch && h.area === "row" && h.row >= 0 && near) { if (p.multi) { f.only(h.row); f.open(p.id, h.row); } else { p.sel = h.row; f.change(p.id); } } }
      else if (p.k === "CHECK") { p.check = !p.check; f.change(p.id); } else if (p.k === "COMBO") this.menu(f, p.id, p.items.map((t) => ({ text: t, check: t === p.text, go: () => { p.text = t; f.change(p.id); } }))); else if (p.k !== "SLIDER") f.click(p.id); this.draw();
    };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", () => { if (!held && (this.hotMenu >= 0 || this.hotSide)) { this.hotMenu = -1; this.hotSide = ""; this.draw(); } });
    cv.addEventListener("wheel", (e) => { if (this.mode !== "on") return; const [x, y] = at(e), f = winAt(x, y), p = f?.v[f.partAt(x - f.x, y - f.y)]; if (p?.k === "LIST" && f.scroll(p, (p.top || 0) + Math.sign(e.deltaY) * 3)) { e.preventDefault(); this.draw(); } }, { passive: false });
    addEventListener("keydown", (e) => { if (e.key === "Escape") { if (this.mode === "down") this.cancel(); else if (this.popup) this.pop(); } });
  }
}
export async function load() { sheet = new Image(); sheet.src = "/assets/ws02/icons.webp"; await Promise.all([sheet.decode(), document.fonts.load('13px "WS02 M"', "가A"), document.fonts.load('13px "WS02 T"', "가A")]); }
export const testing = { Canvas, Files, Settings, Menu, Desk };
