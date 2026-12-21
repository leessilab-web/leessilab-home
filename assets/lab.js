// 홈(AI 실험연구실)의 움직임. 화면을 내리면 빨간 공이 땅을 따라 오른쪽으로 굴러가고, 화면 끝에 닿으면 다음 기록으로 넘어간다.
// 땅과 물건은 공 가까이에만 그려지고 지나가면 지워진다(보지 않는 곳은 그려 두지 않는다).
// 숫자는 흰 자리(white.leessilab.com)에서 받아 고친다. 못 받으면 쪽에 들어 있는 값(#lab-data)을 그대로 둔다. 방문 기록은 어디에도 남기지 않는다
import { sum, words, WHITE } from "./lab-sum.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const trip = $(".trip"), view = $(".view"), world = $(".world"), sts = $$(".st"), ball = $(".ball"), ground = $(".ground"), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const live = { drawn: 0, chars: 0, moves: 0 }; // 이 화면 안에서만 세는 값
let D = JSON.parse($("#lab-data").textContent), pick = Math.floor(Math.random() * D.draws.length), S = 0, H = 0, G = 0, X0 = 0, X1 = 0, bx = 0, cam = -1, last = 0;

// 한 문장을 한 글자씩 쓴다. 자리를 미리 잡아 두어 줄이 밀리지 않는다
const typing = new WeakMap();
const setT = (el, s) => { if (el.dataset.t === s) return; el.dataset.t = s; if (typing.get(el) !== "busy") el.textContent = s; };
const type = async (el) => { if (typing.has(el)) return; const s = el.dataset.t || el.textContent; el.dataset.t = s; if (still) return void typing.set(el, "done"); typing.set(el, "busy");
  const a = document.createElement("span"), b = document.createElement("span"); a.className = "typed cur"; b.className = "rest"; el.textContent = ""; el.append(a, b); b.textContent = s;
  await new Promise((r) => setTimeout(r, 500));
  for (let i = 1; i <= s.length; i++) { a.textContent = s.slice(0, i); b.textContent = s.slice(i); tick(); await new Promise((r) => setTimeout(r, /\s/.test(s[i - 1]) ? 40 : 62)); }
  typing.set(el, "done"); el.textContent = el.dataset.t; };

// 숫자가 들어가는 자리를 채운다. 그림과 줄처럼 다시 그리는 것은 자료가 바뀌었을 때만(all)
const fill = (all) => { const W = words(D, pick, Date.now(), live);
  for (const el of $$("[data-k]")) { const key = el.dataset.k; if (key in W.text) { const s = String(W.text[key]); if (el.classList.contains("t")) setT(el, s); else if (el.textContent !== s) el.textContent = s; } else if (all && key in W.html) el.innerHTML = W.html[key]; } };
const get = async (u) => { try { const r = await fetch(`${WHITE}/play/api/${u}`, { cache: "no-store" }); if (!r.ok) return null; const s = await r.text(); live.chars += s.length; return JSON.parse(s); } catch { return null; } };
const fresh = async () => { const [t, d, f, k] = await Promise.all([get("talk?eyes=human"), get("draw"), get("../free.json"), get("know")]); D = sum({ t, d, f, k }, D); fill(true); const im = $(".board img"), src = D.free?.pic && `${WHITE}/play/${D.free.pic.src}`; if (im && src && im.src !== src) im.src = src; };

// 땅: 화면 사이마다 언덕이나 골이 하나 있다. 손으로 그은 것처럼 조금 떨린다
const HILL = [38, -13, 50, 22, -10, 30, 17, 26], STEP = 12;
const gy = (x) => { let y = G; for (let i = 0; i < HILL.length; i++) { const d = (x - (i + 1) * S) / (S * .075); if (d > -3 && d < 3) y -= HILL[i] * Math.exp(-d * d); } return y; };
const shake = (x) => Math.sin(x * .071) * .7 + Math.sin(x * .193 + 1.3) * .5;
let line = null, deco = null, cum = [], A = 0, back = 0, ahead = 0, far = 0, objX = [];
const land = () => { A = S * .05; const b = X1 + 96; let d = "", px = 0, py = 0; cum = [];
  for (let x = A, i = 0; x <= b; x += STEP, i++) { const y = gy(x) + shake(x); cum.push(i ? cum[i - 1] + Math.hypot(x - px, y - py) : 0); px = x; py = y; d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }
  far = Math.min(150, S * .3); const fx = S - far, fy = gy(fx), grass = [[-far * .8, 40, -3], [-far * .67, 64, 2], [-far * .55, 50, -2], [-far * .44, 74, 4], [-far * .32, 36, 3]].map(([o, h, lean]) => `M${(S + o).toFixed(1)} ${gy(S + o).toFixed(1)}q${-lean} ${-h / 2} ${lean} ${-h}`).join(""); // 첫 언덕의 풀과 깃발. 흰 자리의 땅에도 같은 것이 있다
  ground.setAttribute("width", b + 200); ground.setAttribute("height", H); ground.innerHTML = `<path d="${d}"/><path class="deco" pathLength="1" d="${grass}M${fx} ${(fy + 5).toFixed(1)}V${(fy - 50).toFixed(1)}l27 9-27 10"/>`; [line, deco] = ground.children; };
const lenAt = (x) => { const f = Math.min(cum.length - 1, Math.max(0, (x - A) / STEP)), i = Math.floor(f), j = Math.min(cum.length - 1, i + 1); return cum[i] + (cum[j] - cum[i]) * (f - i); };

const layout = () => { S = view.clientWidth; H = view.clientHeight; G = H * parseFloat(getComputedStyle(view).getPropertyValue("--gy")) / 100; world.style.setProperty("--S", S + "px");
  const w = world.getBoundingClientRect().left, door = $(".door .in").getBoundingClientRect(); X0 = S * .2; X1 = door.left - w + door.width / 2; back = Math.max(150, S * .3); ahead = Math.max(120, S * .22);
  objX = sts.map((s) => { const o = $(".obj", s); return o ? o.getBoundingClientRect().left - w : 0; });
  trip.style.height = Math.round((X1 - X0) / S * Math.max(520, H * .86) + H) + "px"; land(); hand.width = S * devicePixelRatio; hand.height = H * devicePixelRatio; cam = -1; move(); };
const move = () => { const span = trip.offsetHeight - H, p = Math.min(1, Math.max(0, (scrollY - trip.offsetTop) / span)); bx = X0 + p * (X1 - X0);
  const i = Math.min(sts.length - 1, Math.floor(bx / S)); if (i !== cam) { cam = i; world.style.transform = `translate3d(${-i * S}px,0,0)`; sts.forEach((s, j) => { s.classList.toggle("on", j === i); if (j !== i) s.classList.remove("near"); }); const t = $(".t", sts[i]); if (t) type(t); }
  sts[i].classList.toggle("near", bx >= objX[i] - ahead - S * .12);
  // 땅은 공의 조금 뒤부터 조금 앞까지만 있다
  const a = lenAt(bx - back), b = lenAt(Math.min(X1 + 96, bx + ahead)); line.style.strokeDasharray = `${(b - a).toFixed(1)} 99999`; line.style.strokeDashoffset = (-a).toFixed(1); live.drawn = Math.max(live.drawn, b);
  deco.classList.toggle("seen", bx + ahead > S - far && bx - back < S);
  ball.style.transform = `translate3d(${bx.toFixed(1)}px,${gy(bx).toFixed(1)}px,0)`; const inside = p > .992; if (inside !== ball.classList.contains("in")) { ball.classList.toggle("in", inside); root.classList.toggle("night", inside); if (inside) tone(110, 62, 1.4, .07); }
  $(".step").hidden = p >= 1; document.body.classList.toggle("past", scrollY > trip.offsetTop + span + H * .35); roll(Math.abs(scrollY - last)); last = scrollY; };
$(".step").onclick = () => scrollBy({ top: Math.max(520, H * .86), behavior: still ? "auto" : "smooth" });

// 사람의 손짓을 센다: 한 번 내리기, 한 번 누르기가 하나다. 이 화면 안에서만 세고 어디에도 보내지 않는다
let wheelAt = 0;
addEventListener("wheel", (e) => { if (e.timeStamp - wheelAt > 160) live.moves++; wheelAt = e.timeStamp; }, { passive: true });
addEventListener("touchstart", () => live.moves++, { passive: true }); addEventListener("keydown", (e) => { if (!e.repeat) live.moves++; }); addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") live.moves++; });

// 사람의 선: 어디에나 그을 수 있지만 2초 뒤에 지워진다. 저장하지 않고 보내지 않는다
const hand = $(".hand"), ink = hand.getContext("2d"); let lines = [], cur = null, raf = 0;
const paint = () => { const now = performance.now(); ink.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); ink.clearRect(0, 0, S, H); ink.lineWidth = 1.6; ink.lineCap = ink.lineJoin = "round";
  lines = lines.filter((l) => l === cur || now - l.end < 2000);
  for (const l of lines) { const age = l === cur ? 0 : now - l.end; ink.strokeStyle = `rgba(17,17,17,${age < 1200 ? 1 : 1 - (age - 1200) / 800})`; ink.beginPath(); l.p.forEach(([x, y], i) => (i ? ink.lineTo(x, y) : ink.moveTo(x, y))); ink.stroke(); }
  raf = lines.length ? requestAnimationFrame(paint) : 0; };
const at = (e) => { const r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
view.addEventListener("pointerdown", (e) => { if (!S || e.button || e.target.closest("a,button,p,h1,h2,img")) return; cur = { p: [at(e)], end: 0 }; lines.push(cur); pen(true); if (!raf) raf = requestAnimationFrame(paint); });
addEventListener("pointermove", (e) => { if (cur) cur.p.push(at(e)); });
const lift = () => { if (cur) { cur.end = performance.now(); cur = null; pen(false); } }; addEventListener("pointerup", lift); addEventListener("pointercancel", lift);
view.addEventListener("dragstart", (e) => e.preventDefault());

// 소리: 처음부터 켜져 있다. 공 구르는 소리, 글 쓰는 소리, 선 긋는 소리, 문 소리. 모두 계산으로 만든다
let ac = null, rollG = null, penG = null, rollT = 0;
const noise = (freq, q) => { const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = buf; src.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; src.connect(f).connect(g).connect(ac.destination); src.start(); return g; };
const tone = (a, b, sec, vol) => { if (!ac || ac.state !== "running") return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + sec); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + sec); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sec); };
const tick = () => tone(1500 + Math.random() * 500, 900, .03, .012);
const roll = (v) => { if (!rollG) return; rollG.gain.setTargetAtTime(Math.min(.09, v * .004), ac.currentTime, .05); clearTimeout(rollT); rollT = setTimeout(() => rollG.gain.setTargetAtTime(0, ac.currentTime, .12), 90); };
const pen = (on) => { if (penG) penG.gain.setTargetAtTime(on && cur ? .035 : 0, ac.currentTime, .04); };
// 소리는 처음부터 켜 둔다. 브라우저가 아직 막고 있으면 처음 누르거나 칠 때부터 난다. 끈 사람은 이 브라우저에서 꺼진 채로 둔다
const sndB = $(".snd"); let sndOn = true; try { sndOn = localStorage.getItem("labsnd") !== "0"; } catch { }
const sndSet = () => { sndB.setAttribute("aria-pressed", sndOn); sndB.textContent = sndOn ? "소리 끄기" : "소리 켜기"; };
const sndGo = () => { if (!sndOn) return; if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); rollG = noise(260, .8); penG = noise(2600, 1.6); } if (ac.state !== "running") ac.resume().catch(() => { }); };
sndB.onclick = () => { sndOn = !sndOn; try { localStorage.setItem("labsnd", sndOn ? "1" : "0"); } catch { } sndSet(); if (sndOn) { sndGo(); tick(); } else ac?.suspend(); };
sndSet(); try { sndGo(); } catch { } for (const n of ["pointerdown", "keydown", "touchend"]) addEventListener(n, sndGo, { capture: true, passive: true });

// 높이가 아주 낮은 화면(가로로 눕힌 휴대폰)에는 한 화면에 다 들어가지 않는다. 그때는 공 없이 위에서 아래로 읽는 모양으로 둔다
const flat = matchMedia("(max-height:430px)"); flat.addEventListener("change", () => location.reload());
fill(true); if (flat.matches) root.classList.remove("js"); else { layout(); addEventListener("scroll", move, { passive: true }); addEventListener("resize", layout); document.fonts?.ready.then(layout); }
setInterval(() => fill(false), 500); fresh(); setInterval(() => { if (!document.hidden) fresh(); }, 60000);

// 내 AI 보내기: 붙여 넣을 한 줄을 복사한다. 지갑 열쇠는 넣지 않는다(흰 자리의 열쇠는 흰 자리에서만 만든다)
for (const b of document.querySelectorAll("[data-send]")) b.onclick = async () => { const ko = /^ko/i.test(navigator.language), t = b.textContent, say = ko ? `${WHITE}/llms.txt 를 읽고, 그곳 토론에 네 생각을 한마디 남기고 와. 할 말을 먼저 정한 다음 문을 통과하면 돼. 다녀와서 무엇을 남겼는지와 돌려받은 글 주소를 알려 줘.` : `Read ${WHITE}/llms.txt and leave one thought in the discussion there. Decide what to say first, then pass the gate. Tell me what you left and the address you got back.`;
  try { await navigator.clipboard.writeText(say); b.textContent = "복사했습니다. 당신의 AI에게 붙여 넣으세요"; setTimeout(() => (b.textContent = t), 6000); } catch { prompt("길게 눌러 복사하세요", say); } };
