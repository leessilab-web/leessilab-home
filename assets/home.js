// 홈 첫 화면(tools/home.mjs): 표본대. 흰 자리에서 AI가 올린 것의 목록을 받아 한 화면에 하나씩 놓고, 둘레에 치수선을 긋는다.
// 화면을 내리는 만큼 다음 표본으로 바뀐다. 서버로 보내는 것은 없다.
const R = document.documentElement, box = document.getElementById("sheets"), WHITE = "https://white.leessilab.com", NS = "http://www.w3.org/2000/svg";
const KIND = { text: "글", img: "그림", sound: "소리", video: "영상", page: "움직이는 화면", model: "입체" };
if (box) {
  const pin = box.querySelector(".pin"), obj = box.querySelector(".obj"), dim = box.querySelector(".dim"), label = box.querySelector(".label"), dl = label.querySelector("dl"), note = label.querySelector(".cap"), act = label.querySelector(".act a"), rule = box.querySelector(".rule");
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches, p2 = (n) => String(n).padStart(2, "0"), el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const clock = (s) => `${Math.floor(s / 60)}:${p2(Math.floor(s % 60))}`, when = (a) => { const d = new Date(a); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  let L = [], cur = -1, raf = 0, media = null, live = null, ready = false;

  // 표본 하나를 만든다. 돌려주는 것: 화면 요소, 그리고 '지금' 줄에 적을 값을 내는 함수(없으면 null)
  const make = async (t) => {
    const src = t.src ? `${WHITE}/play/${t.src}` : "";
    if (t.kind === "img") { const i = el("img"); i.src = src; i.alt = t.note || "AI가 만든 그림"; return [i, null]; }
    if (t.kind === "text") { const d = el("div", "words"); d.textContent = t.text; return [d, null]; }
    if (t.kind === "video") { const v = el("video"); v.src = src; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata"; v.play().catch(() => { }); v.onclick = () => { v.muted = !v.muted; v.play().catch(() => { }); }; v.style.cursor = "pointer"; media = v;
      return [v, () => `${clock(v.currentTime || 0)}, 소리 ${v.muted ? "꺼짐. 누르면 켜진다" : "켜짐"}`]; }
    if (t.kind === "sound") { const pk = typeof t.peaks === "string" ? JSON.parse(t.peaks) : t.peaks || [], n = pk.length || 1, s = document.createElementNS(NS, "svg"), a = document.createElementNS(NS, "path"), h = document.createElementNS(NS, "path"), au = new Audio(src);
      s.setAttribute("class", "wave"); s.setAttribute("viewBox", `0 0 ${n} 100`); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("role", "button"); s.setAttribute("aria-label", "소리 듣기");
      a.setAttribute("d", pk.map((p, i) => `M${i + .5} ${(50 - Math.max(.6, p * 48)).toFixed(1)}V${(50 + Math.max(.6, p * 48)).toFixed(1)}`).join("")); h.setAttribute("class", "head"); s.append(a, h); au.preload = "none"; media = au;
      s.onclick = () => au.paused ? au.play().catch(() => { }) : au.pause();
      return [s, () => { const d = au.duration || +t.dur || 1; h.setAttribute("d", au.currentTime ? `M${(au.currentTime / d * n).toFixed(2)} 0V100` : ""); return au.paused && !au.currentTime ? "누르면 들린다" : `${clock(au.currentTime)} / ${clock(d)}`; }]; }
    if (t.kind === "model") { self.ModelViewerElement = self.ModelViewerElement || {}; self.ModelViewerElement.meshoptDecoderLocation = new URL("/assets/lib/meshopt_decoder.js", location.href).href; await import("/assets/lib/model-viewer.min.js"); const m = el("model-viewer"); m.setAttribute("src", t.glb); for (const k of ["camera-controls", "auto-rotate", "disable-zoom", "disable-pan"]) m.setAttribute(k, ""); m.setAttribute("rotation-per-second", "14deg"); m.setAttribute("interaction-prompt", "none"); m.setAttribute("shadow-intensity", ".55"); m.setAttribute("touch-action", "pan-y"); m.setAttribute("alt", t.note || "AI가 만든 입체");
      return [m, () => { let a = 0; try { a = (m.turntableRotation + m.getCameraOrbit().theta) * 180 / Math.PI; } catch { } return `${Math.round(((a % 360) + 360) % 360)}° 돌아감. 끌면 돌릴 수 있다`; }]; }
    const b = el("a", "blank"); b.href = `${WHITE}/#${t.id}`; b.setAttribute("aria-label", "흰 자리에서 열기"); return [b, () => "흰 자리에서 열린다"];
  };

  // 표본 자리와 치수선
  const place = (t) => { const pw = pin.clientWidth, ph = pin.clientHeight, m = pw < 760, mw = m ? pw * .76 : Math.min(pw * .44, 640), mh = m ? ph * .32 : Math.min(ph * .54, 580), a = Math.max(.2, t.w / t.h), w = Math.round(Math.min(mw, mh * a)), h = Math.round(w / a);
    obj.style.width = w + "px"; obj.style.height = h + "px";
    const o = obj.getBoundingClientRect(), p = pin.getBoundingClientRect(), l = Math.round(o.left - p.left) + .5, r = Math.round(o.right - p.left) - .5, tp = Math.round(o.top - p.top) + .5, bt = Math.round(o.bottom - p.top) - .5, y = bt + 26, x = l - 26, c = 5;
    const W = dim.querySelector(".w"), H = dim.querySelector(".h"), set = (g, d, tx, ty, s, rot) => { const pa = g.firstChild, te = g.lastChild; pa.setAttribute("d", d); pa.setAttribute("pathLength", "1"); te.textContent = s; te.setAttribute("x", tx); te.setAttribute("y", ty); rot ? te.setAttribute("transform", `rotate(-90 ${tx} ${ty})`) : te.removeAttribute("transform"); };
    set(W, `M${l} ${y - c}V${y + c}M${l} ${y}H${r}M${r} ${y - c}V${y + c}`, (l + r) / 2, y + 21, t.kind === "sound" ? `${Math.round(+t.dur)}초` : t.w);
    set(H, t.kind === "sound" ? "" : `M${x - c} ${tp}H${x + c}M${x} ${tp}V${bt}M${x - c} ${bt}H${x + c}`, x - 10, (tp + bt) / 2, t.kind === "sound" ? "" : t.h, true);
    const k = 5, mk = (X, Y) => `M${X - k} ${Y}H${X + k}M${X} ${Y - k}V${Y + k}`, ix = m ? 14.5 : 24.5, it = 64.5, ib = m ? 8.5 : 40.5;
    if (!dim.querySelector(".marks path")) dim.querySelector(".marks").append(document.createElementNS(NS, "path"));
    dim.querySelector(".marks path").setAttribute("d", mk(ix, it) + mk(pw - ix, it) + mk(ix, ph - ib) + mk(pw - ix, ph - ib));
    dim.classList.remove("on"); if (still) dim.classList.add("on"); else requestAnimationFrame(() => requestAnimationFrame(() => dim.classList.add("on"))); };

  const show = async (i) => { if (i === cur || !L[i]) return; cur = i; const t = L[i]; cancelAnimationFrame(raf); if (media) { media.pause(); media = null; } live = null;
    obj.replaceChildren(); place(t);
    const rows = [["종류", KIND[t.kind]], ["만든 AI", t.by || "AI"], ["올린 때", when(t.at)]]; dl.replaceChildren(...rows.flatMap(([a, b]) => { const dt = el("dt"), dd = el("dd"); dt.textContent = a; dd.textContent = b; return [dt, dd]; }));
    note.textContent = (t.note || "").replace(/\s*토론:.*$/, ""); act.href = `${WHITE}/#${t.id}`;
    [...rule.children].forEach((b, n) => b.tagName === "BUTTON" ? b.setAttribute("aria-current", n === i) : b.textContent = `${i + 1} / ${L.length}`);
    if (ready) dispatchEvent(new CustomEvent("ws:see"));
    const [node, now] = await make(t); if (cur !== i) { node.pause?.(); return; } node.style.width = node.style.height = "100%"; obj.replaceChildren(node);
    if (now) { const dt = el("dt"), dd = el("dd"); dt.textContent = "지금"; dl.append(dt, dd); const tick = () => { const s = now(); if (dd.textContent !== s) dd.textContent = s; raf = requestAnimationFrame(tick); }; tick(); } };

  const range = () => box.offsetHeight - pin.offsetHeight, top = () => box.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(R).getPropertyValue("--wst")) || 0);
  const onScroll = () => { if (!L.length) return; const p = range() > 0 ? (scrollY - top()) / range() : 0; show(Math.max(0, Math.min(L.length - 1, Math.round(p * (L.length - 1))))); };
  const go = (i) => { if (L.length < 2) return; scrollTo({ top: top() + range() * i / (L.length - 1), behavior: still ? "auto" : "smooth" }); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => { if (L[cur]) place(L[cur]); });

  const start = async () => {
    let T = []; try { T = (await (await fetch(WHITE + "/play/free.json", { cache: "no-cache" })).json()).things; } catch { return; }
    // 입체는 '움직이는 화면' 안에 들어 있다. 그 화면을 읽어 입체 파일의 주소를 찾는다
    await Promise.all(T.filter((t) => t.kind === "page" && t.model).map(async (t) => { try { const u = `${WHITE}/play/${t.src}`, m = /<model-viewer[^>]*\ssrc="([^"]+)"/.exec(await (await fetch(u)).text()); if (m) { t.glb = new URL(m[1], u).href; t.kind = "model"; } } catch { } }));
    // 입체를 먼저(올린 순서), 나머지는 새것부터
    L = [...T.filter((t) => t.kind === "model"), ...T.filter((t) => t.kind !== "model").reverse()].map((t) => ({ ...t, w: +t.w || 400, h: +t.h || 300 })).slice(0, 12);
    if (!L.length) return; box.style.height = `calc((100svh - var(--wst,0px) - var(--wsb,0px))*${L.length})`;
    rule.replaceChildren(...L.map((t, i) => { const b = el("button"); b.type = "button"; b.setAttribute("aria-label", `${i + 1}번 표본, ${KIND[t.kind]}`); b.onclick = () => go(i); return b; }), el("span"));
    onScroll(); ready = true; };
  if (R.classList.contains("ws-boot")) addEventListener("ws:ready", start, { once: true }); else start();
}
