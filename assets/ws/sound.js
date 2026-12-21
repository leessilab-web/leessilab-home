// WS-02 의 소리. white-system/app/src/sound.cpp 의 계산을 그대로 옮겼다(음원 파일 없음, 칠 때마다 조금씩 다르다)
export const SR = 48000; const PI2 = Math.PI * 2, { sin, cos, exp, min, max, abs, pow, sqrt, tanh, random } = Math;
export const loud = (x) => { const w = Math.floor(SR * .025); let s = 0, best = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i] - (i >= w ? x[i - w] * x[i - w] : 0); if (s > best) best = s; } return sqrt(best / w); };
class Pad {
  constructor(sec) { this.x = new Float32Array(Math.floor(sec * SR)); }
  n(v) { return 1 + (random() * 2 - 1) * v; }
  each(at, d, f) { const a = Math.round(at * SR), len = a < this.x.length ? min(this.x.length - a, Math.ceil(d * SR)) : 0; for (let i = 0; i < len; i++) this.x[a + i] += f(i / SR) * min(1, i / (SR * .0002)); return this; }
  hit(at, f, q, d, g, type = 'b') {
    const w = PI2 * min(f * this.n(.05), SR * .45) / SR, cs = cos(w), al = sin(w) / (2 * q), a0 = 1 + al, a1 = -2 * cs / a0, a2 = (1 - al) / a0, up = type === 'b' ? sqrt(q * 4) : 1;
    let b0, b1, b2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    if (type === 'b') { b0 = al; b1 = 0; b2 = -al; } else if (type === 'l') { b0 = b2 = (1 - cs) / 2; b1 = 1 - cs; } else { b0 = b2 = (1 + cs) / 2; b1 = -(1 + cs); }
    b0 /= a0; b1 /= a0; b2 /= a0;
    return this.each(at, d, (t) => { const s = random() * 2 - 1, y = b0 * s + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = s; y2 = y1; y1 = y; return y * up * g * exp(-6.9 * t / d); });
  }
  ring(at, f, d, g, f2 = f, glide = .01) { let ph = 0; return this.each(at, d, (t) => { ph += PI2 * (f2 + (f - f2) * exp(-t / glide)) / SR; return sin(ph) * g * exp(-6.9 * t / d); }); }
  sq(at, f, d, g, f2 = 0, w = .5) { f2 ||= f; let ph = 0; return this.each(at, d, (t) => { ph += (f + (f2 - f) * (t / d)) / SR; return (ph % 1 < w ? 1 : -1) * g * min(1, (d - t) / (d * .3)); }); }
  tone(at, f, d, g) { return this.each(at, d, (t) => { const p = PI2 * f * t; return (sin(p) + sin(3 * p) / 4 + sin(5 * p) / 12) * g * min(1, t / .002, (d - t) / .008); }); }
  motor(at, d, f, f2, g) { let ph = 0, lp = 0; return this.each(at, d, (t) => { const u = t / d; ph += PI2 * (f + (f2 - f) * u) / SR; lp += ((random() * 2 - 1) - lp) * .03; return (sin(ph) + sin(2 * ph) * .5 + sin(3 * ph) * .25 + lp * 3) * g * sin(u * Math.PI); }); }
  relay(at, g, k = 1) { return this.hit(at, 2600 * k, 1.2, .006, g).ring(at, 1850 * k, .02, .35 * g).hit(at + .004, 900 * k, 1, .022, .6 * g).ring(at + .004, 210 * k, .045, .45 * g).hit(at + .012, 3200 * k, 2, .004, .35 * g).hit(at + .017, 3000 * k, 2, .003, .18 * g); }
  seek(at, g, k = 1) { return this.hit(at, 1200 * k, 2, .008, .5 * g).ring(at, 420 * k, .014, .4 * g).hit(at + .003, 2600 * k, 1.5, .004, .2 * g); }
  done(db, drive) {
    const x = this.x; let pk = 0; for (const v of x) pk = max(pk, abs(v)); if (!pk) return x.subarray(0, 0);
    if (drive) { const z = tanh(drive); for (let i = 0; i < x.length; i++) x[i] = tanh(drive * x[i] / pk) / z; }
    const g = pow(10, db / 20) / (loud(x) || 1), c = pow(10, -3 / 20), kn = .45; let end = 0;
    for (let i = 0; i < x.length; i++) { const y = x[i] * g, a = abs(y); x[i] = a > kn ? Math.sign(y) * (kn + (c - kn) * tanh((a - kn) / (c - kn))) : y; if (abs(x[i]) > 1e-4) end = i + 1; }
    return x.subarray(0, end);
  }
}
export const VK = { SPACE: 32, ENTER: 13, BACK: 8, SHIFT: 16, TAB: 9, CAPS: 20 };
const noteOf = (vk) => { const i = (Math.imul(vk, 2654435761 | 0) >>> 16) % 10; return 523.25 * pow(2, ([0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)) / 12); };

// make(누름) up(뗌. 없으면 누름을 높고 작게) stab(큰 글쇠에 더함) mute(뗄 때 조용)
export const KINDS = [
  { key: 'spring', name: '버클링 스프링', note: '1980년대 사무실 키보드. 스프링이 꺾이며 쨍', drive: 1.6, db: 0,
    make(p, { k }) { const s = p.n(.04); p.hit(0, 5000, .8, .002, 1, 'h').hit(.003, 2600 * k, 1.6, .014, .9).ring(.003, 2480 * s, .11, .18).ring(.003, 3920 * s, .08, .12).ring(.003, 5230 * s, .06, .08).ring(.006, 820 * k, .035, .6, 600 * k, .005).hit(.009, 420 * k, 1, .04, .6, 'l'); },
    up(p) { p.hit(0, 4200, .8, .0015, .6, 'h').ring(0, 2480, .08, .2).ring(0, 3920, .06, .12).hit(.002, 2200, 1.6, .01, .6); },
    stab(p) { for (let i = 0; i < 3; i++) p.hit(.02 + i * .012 * p.n(.2), 3000, 2.5, .006, .35 * pow(.7, i)); } },
  { key: 'blue', name: '청축 딸깍', note: '걸쇠가 딸, 바닥이 깍', drive: 2, db: 0,
    make(p, { k, b }) { p.hit(0, 6800, .9, .0016, 1.1, 'h').ring(0, 4300 * k, .014, .7 * b).ring(0, 6100 * k, .008, .35 * b).hit(.011 * p.n(.15), 1500 * k, 1.3, .02, .8).ring(.011, 980 * k, .025, .4, 820 * k, .004); },
    up(p, { k }) { p.hit(0, 6400, .9, .0014, 1, 'h').ring(0, 4600 * k, .012, .6); },
    stab(p, { k }) { p.hit(.024, 2600, 3, .01, .45).ring(.003, 220 * k, .05, .4); } },
  { key: 'typewriter', name: '타자기', note: '활자가 종이를 때리는 탁, 엔터에 종소리', drive: 2.2, db: 0, mute: true,
    make(p, { k, vk }) { p.hit(0, 3800, .9, .003, 1, 'h').hit(.001, 1700 * k, 1, .025, .8).ring(.001, 1930 * k, .07, .22).ring(.001, 3390 * k, .05, .16).ring(.001, 5230, .035, .1).ring(.004, 150 * k, .06, .7, 120 * k).hit(.06 * p.n(.1), 1300, 1.3, .025, .3);
      if (vk === VK.ENTER) { p.ring(.03, 2093, 1, .5).ring(.03, 2093 * 2.76, .4, .12).ring(.03, 2093 * 5.4, .2, .05); for (let i = 0; i < 8; i++) p.hit(.14 + i * .03 * p.n(.1), 2500 + random() * 600, 2, .012, .3); p.hit(.4, 400, .9, .08, .7).ring(.4, 130, .1, .6); } },
    stab(p) { p.hit(.012, 700, .9, .05, .5); } },
  { key: 'laptop', name: '노트북 톡', note: '얇은 글쇠의 작고 가벼운 톡', drive: 0, db: -6, make(p, { k }) { p.hit(0, 3600 * k, 1.2, .005, .8).ring(0, 2100 * k, .008, .5).ring(0, 820 * k, .012, .35).hit(.003, 1200, 1, .01, .4, 'l'); } },
  { key: 'red', name: '도각도각', note: '낮고 묵직한 도각', drive: 1.8, db: 0,
    make(p, { k, b }) { p.hit(0, 3000 * k, .9, .004, .9 * b).ring(0, 430 * k, .07, 1, 185 * k, .007).ring(0, 1150 * k, .025, .3 * b).hit(.012 * p.n(.15), 1400 * k, 1.4, .02, .55).ring(.012, 760 * k, .035, .4, 640 * k); },
    stab(p, { k }) { p.ring(.002, 170 * k, .11, .7, 120 * k, .015).hit(.024, 900 * k, 1.2, .03, .25); } },
  { key: 'marble', name: '마블 또르륵', note: '대리석 구슬이 굴러가듯 맑은 또르륵', drive: 1.2, db: 0,
    make(p, { k, b }) { const tok = (a, g, m) => p.ring(a, 2300 * k * m, .035, g, 2100 * k * m, .004).ring(a, 3650 * k * m, .022, g * .55 * b).ring(a, 5400 * k * m, .012, g * .3 * b).hit(a, 6000, 1.2, .0025, g * .7, 'h');
      tok(0, 1, 1); tok(.017 * p.n(.25), .45, 1.06); tok(.033 * p.n(.25), .2, 1.11); p.ring(0, 520 * k, .04, .5, 380 * k, .006); },
    stab(p, { k }) { p.ring(0, 280 * k, .07, 1, 210 * k, .01).ring(.03, 480 * k, .07, .6, 640 * k, .03).hit(.03, 2500, 1.5, .006, .3); } },
  { key: 'cream', name: '크리미', note: '부드럽고 둥근 톡', drive: 0, db: 0, make(p, { k }) { p.hit(0, 1800 * k, .7, .007, .7, 'l').ring(0, 900 * k, .05, 1, 620 * k, .006).ring(0, 310 * k, .055, .5, 260 * k).hit(.006, 700 * k, 1, .03, .35, 'l'); }, stab(p, { k }) { p.ring(.003, 190 * k, .09, .6, 160 * k); } },
  { key: 'brown', name: '토독토독', note: '단단한 플라스틱 판의 경쾌한 팝', drive: 1.4, db: 0,
    make(p, { k, b }) { p.hit(0, 5200, 1.5, .002, .9 * b, 'h').ring(0, 1650 * k, .03, 1, 1250 * k, .004).ring(0, 2900 * k, .012, .4 * b).hit(.004, 900 * k, 1.2, .02, .5).ring(.004, 480 * k, .03, .35); },
    up(p, { k }) { p.hit(0, 4800, 1.5, .002, .6, 'h').ring(0, 1900 * k, .02, 1, 1500 * k, .003); }, stab(p, { k }) { p.ring(.003, 300 * k, .05, .6).hit(.016, 2400, 2, .008, .25); } },
  { key: 'alps', name: '탁탁 클래키', note: '높고 딱딱하게 탁탁', drive: 3, db: 0,
    make(p, { k, b }) { p.hit(0, 7000, .8, .0018, 1.2, 'h').hit(0, 3400 * k, 2.2, .012, .9).ring(0, 3200 * k, .02, .6 * b).ring(0, 4700 * k, .014, .45 * b).ring(0, 1150 * k, .03, .4, 950 * k, .004); },
    stab(p) { p.hit(.011, 2600, 3, .008, .6).ring(.011, 2400, .015, .35).hit(.022, 3100, 3, .006, .5); } },
  { key: 'topre', name: '무접점 도각', note: '고무 돔이 받는 둥근 도각, 뗄 때 뽁', drive: 1.2, db: 0,
    make(p, { k }) { p.hit(0, 1300 * k, .8, .008, .7, 'l').ring(0, 560 * k, .04, 1, 380 * k, .006).ring(0, 170 * k, .06, .6, 150 * k).hit(.008, 2200 * k, 1.6, .006, .25); },
    up(p, { k }) { p.ring(0, 620 * k, .03, 1, 820 * k, .01).hit(0, 1100, .8, .008, .5, 'l'); }, stab(p, { k }) { p.ring(.004, 140 * k, .08, .5); } },
  { key: 'silent', name: '저소음', note: '밤에도 쓰는 낮고 작은 툭', drive: 0, db: -7, make(p, { k }) { p.hit(0, 650 * k, .7, .04, 1, 'l').ring(0, 240 * k, .04, .45, 200 * k); }, up(p) { p.hit(0, 900, .7, .02, .6, 'l'); } },
  { key: 'wrap', name: '뽁뽁이', note: '에어캡을 하나씩 터뜨리는 뽁', drive: 3.5, db: 0, mute: true,
    make(p, { k, size }) { const pop = (a, g) => p.hit(a, 2500, .5, .0012, 2 * g, 'h').hit(a + .0006, 1100 * k * p.n(.2), .9, .012, .9 * g).ring(a, 180 * k, .025, .8 * g, 120 * k, .004).hit(a + .006, 4200, 1, .02, .15 * random() * g); pop(0, p.n(.3)); if (size) pop(.028 * p.n(.3), .6); } },
  { key: 'drop', name: '물방울', note: '칠 때마다 높이가 다른 퐁', drive: 0, db: 0, mute: true,
    make(p, { k, vk }) { const f = 720 * k * p.n(.18), plip = (a, m, g) => p.hit(a, 3000, 1, .0015, .5 * g, 'h').ring(a + .001, f * m, .09 / sqrt(m), g, f * m * 2.2, .02); plip(0, 1, 1); if (vk === VK.ENTER) plip(.09, 1.5, .7); } },
  { key: 'brick', name: '장난감 블록', note: '블록을 끼우는 딸깍', drive: 1.5, db: 0,
    make(p, { k, b }) { const s = (a, g) => p.hit(a, 5200, 1, .0015, g, 'h').ring(a, 2350 * k, .018, g * .6 * b).ring(a, 3100 * k, .012, g * .45 * b).ring(a, 1450 * k, .025, g * .5); s(0, 1); s(.007 * p.n(.2), .8); p.ring(.007, 600 * k, .03, .4); },
    up(p, { k }) { p.hit(0, 5600, 1, .0015, .8, 'h').ring(0, 2700 * k, .015, .5); } },
  { key: 'chip', name: '8비트 삑', note: '옛 게임기 삑. 글쇠마다 다른 음', drive: 0, db: -2, mute: true,
    make(p, { vk, size }) { const f = noteOf(vk); if (vk === VK.SPACE) p.sq(0, 190, .11, 1, 760); else if (vk === VK.ENTER) p.sq(0, 988, .06, 1).sq(.06, 1319, .17, 1); else if (vk === VK.BACK) p.sq(0, 660, .09, 1, 220, .25); else if (size) p.sq(0, f / 2, .07, 1, 0, .25); else p.sq(0, f * 2, .012, .8, 0, .25).sq(.012, f, .05, 1); } },
];
export function keyWave(kind, vk, down) {
  const q = KINDS[kind]; if (!down && q.mute) return null;
  const size = vk === VK.SPACE ? 2 : [VK.ENTER, VK.BACK, VK.SHIFT, VK.TAB, VK.CAPS].includes(vk) ? 1 : 0;
  const p = new Pad(vk === VK.ENTER && q.key === 'typewriter' ? 1.3 : .4), v = { size, vk, k: [1, .8, .66][size] * p.n(.035) * (!down && !q.up ? 1.25 : 1), b: p.n(.2) };
  if (!down) (q.up || q.make)(p, v); else { q.make(p, v); if (size && q.stab) q.stab(p, v); }
  return p.done(-14 + q.db + (down ? (size ? 1 : 0) : -9), q.drive);
}

export const EVENTS = [
  { key: 'start', name: '시스템 시작', sec: 2.7, db: -14, drive: 1.1, make(p) {
    p.relay(.03, 1, .6).ring(.03, 72, .3, 1, 44).hit(.05, 2400, .7, .05, .25);
    p.each(.07, 1, (t) => { const e = exp(-4.6 * t) * min(1, t / .015), w = 1 + .35 * sin(PI2 * 12 * t); return (.6 * sin(PI2 * 60 * t) + .8 * sin(PI2 * 120 * t) + .5 * sin(PI2 * 240 * t) + .35 * sin(PI2 * 360 * t) + .18 * sin(PI2 * 600 * t)) * e * w * .8; });
    p.tone(.95, 1000, .13, .42).motor(.35, 2.3, 34, 120, .1).motor(.45, 2.2, 150, 480, .13); for (const t of [1.3, 1.35, 1.4, 1.62, 1.66, 1.9, 1.95, 2]) p.seek(t * p.n(.01), 1); } },
  { key: 'ready', name: '부팅 완료', sec: 1.2, db: -15, drive: 0, make(p) { p.relay(0, .5); let a = .07; for (const f of [587.3, 880, 1174.7]) { p.tone(a, f, f > 1000 ? .26 : .085, .42).ring(a, f, f > 1000 ? 1 : .3, .3).ring(a, f * 2, .35, .08); a += .1; } } },
  { key: 'login', name: '잠금 풀기', sec: .4, db: -20, drive: 0, make(p) { p.relay(0, .5, 1.1).tone(.05, 659.3, .07, .45).tone(.13, 987.8, .13, .45); } },
  { key: 'relay', name: '장치 연결', sec: .15, db: -18, drive: 1.2, make(p) { p.relay(0, 1).ring(0, 130, .06, .4, 100); } },
  { key: 'menu', name: '메뉴', sec: .05, db: -27, drive: 0, make(p) { p.hit(0, 3200, 1.5, .004, .7).ring(0, 1500, .012, .5, 1200, .004); } },
  { key: 'folder', name: '폴더 열기', sec: .15, db: -21, drive: 0, make(p) { p.hit(0, 1100, .8, .03, .5).ring(0, 240, .045, .5, 200).hit(.04, 1900, 1.5, .012, .8).ring(.04, 620, .028, .5, 540); } },
  { key: 'run', name: '프로그램 실행', sec: .4, db: -20, drive: 1.1, make(p) { p.relay(0, .8); for (let i = 0; i < 5; i++) p.seek(.06 + i * .034 * p.n(.06), .75, 1 + i * .05); } },
  { key: 'quit', name: '프로그램 종료', sec: .2, db: -22, drive: 0, make(p) { p.seek(0, .5, .9).relay(.045, .8, .8).ring(.045, 300, .08, .5, 140, .02); } },
  { key: 'copy', name: '파일 복사', sec: .5, db: -21, drive: 0, make(p) { for (let i = 0; i < 6; i++) p.seek(i * .042 * p.n(.08) + (i > 2 ? .03 : 0), .8, i % 2 ? 1.12 : 1); p.tone(.31, 1318.5, .045, .25); } },
  { key: 'save', name: '파일 저장', sec: .35, db: -21, drive: 0, make(p) { p.seek(0, .9, .75).seek(.06, .9, .8).hit(.13, 700, .8, .05, .4, 'l').relay(.14, .5, 1.2).tone(.19, 987.8, .05, .22); } },
  { key: 'trash', name: '휴지통 비우기', sec: .7, db: -21, drive: 0, make(p) { for (let i = 0; i < 14; i++) p.hit(i * .028 * p.n(.2), 3600 - i * 150, .9, .03, .35 + .25 * random()); p.hit(.45, 500, .8, .09, .9, 'l').ring(.45, 150, .11, .8, 95, .02); } },
  { key: 'note', name: '알림', sec: .45, db: -20, drive: 0, make(p) { p.tone(0, 1046.5, .075, .45).tone(.115, 1396.9, .16, .45).hit(0, 2600, 1.2, .005, .25); } },
  { key: 'error', name: '오류', sec: .5, db: -19, drive: 1.5, make(p) { p.relay(0, .7, .8).tone(.03, 196, .14, .6).tone(.2, 164.8, .22, .6); } },
  { key: 'sleep', name: '절전', sec: .9, db: -19, drive: 0, make(p) { p.motor(0, .8, 112, 34, .3).relay(.74, .9, .75).ring(.74, 110, .1, .5, 60); } },
  { key: 'wake', name: '절전에서 복귀', sec: .9, db: -19, drive: 0, make(p) { p.relay(0, .9, .8).motor(.02, .7, 40, 112, .18).seek(.4, .6).seek(.45, .6).tone(.58, 880, .08, .35); } },
  { key: 'down', name: '종료', sec: 2.9, db: -14, drive: 1.1, make(p) { // 앱의 [들어 보기]와 같은, 종료 화면에 맞춘 소리
    let a = 0; for (const f of [1174.7, 880, 587.3]) { p.tone(a, f, f < 600 ? .24 : .085, .42).ring(a, f, f < 600 ? .8 : .3, .28); a += .1; }
    p.motor(.3, 1.8, 120, 26, .12).motor(.3, 1.7, 480, 90, .13); for (let i = 3; i < 18; i++) p.seek(i * .105 * p.n(.01), 1 - i * .03, 1.1 - i * .02);
    const T = 2.05; p.hit(T, 3200, .8, .03, .5).ring(T, 3400, .34, .55, 130, .07).ring(T, 1700, .25, .25, 65, .07).ring(T + .02, 64, .35, 1, 38, .08);
    for (let i = 0; i < 7; i++) p.hit(T + .16 + i * .035 * p.n(.3), 5200, 1.5, .003, .2 * pow(.8, i), 'h'); p.relay(T + .42, 1, .6).ring(T + .42, 80, .2, .8, 46); } },
];
export function eventWave(i) { const e = EVENTS[i], p = new Pad(e.sec); e.make(p); return p.done(e.db, e.drive); }
export function clickWave(down) { const p = new Pad(.04), k = p.n(.05) * (down ? 1 : 1.2); p.hit(0, 4200 * k, 1.5, .0025, .8).ring(0, 2600 * k, .006, .5).hit(.001, 1500 * k, 1, .006, .4); return p.done(down ? -27 : -33, 0); }
export function cellWave() { const p = new Pad(.04); p.seek(0, .7, p.n(.12)); return p.done(-25, 0); }
// 끌 때: 톱니가 한 칸씩 넘어가는 소리(k = 빠르기, back = 거꾸로). 놓으면 걸쇠가 잠기는 소리. white-system/app/src/sound.cpp 의 drag_wave·drag_end_wave 그대로
export function dragWave(k, back) { const p = new Pad(.03), f = (back ? 1500 : 2100) * k * p.n(.03); p.hit(0, f * 1.6, 1.5, .002, .6).ring(0, f, .009, .5, f * .8, .002); return p.done(-33, 0); }
export function dragEndWave(steps) { const p = new Pad(.12), f = steps > 40 ? 1568 : steps > 12 ? 1318.5 : 1174.7; p.hit(0, 2600, 1.2, .004, .5).tone(.012, f, .05, .3); return p.done(-31, 0); }
