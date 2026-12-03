// 펫 키우기 맛보기 — 휴대폰 화면 속 작은 앱. 홈 · 산책 · 옷장 · 앨범.
// 진행 상황은 이 브라우저(localStorage)에만 저장하며 서버로 보내지 않습니다.
(function () {
  "use strict";

  // ------------------------------------------------------------ 픽셀 그림
  // 글자 하나가 픽셀 하나. "." 은 빈칸, 나머지는 pal 의 색.
  function art(it, cls) {
    var rows = it.art, h = rows.length, w = rows[0].length, s = "";
    rows.forEach(function (r, y) {
      for (var x = 0; x < w; ) {
        var c = r[x], n = 1;
        if (c === "." || !it.pal[c]) { x++; continue; }
        while (x + n < w && r[x + n] === c) n++;
        s += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + it.pal[c] + '"/>';
        x += n;
      }
    });
    return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" aria-hidden="true">' + s + "</svg>";
  }

  var ITEMS = [
    { id: "ribbon", name: "빨간 리본", slot: "head", w: 24, dx: -12, dy: 3, get: { type: "free" },
      pal: { R: "#d9534f", D: "#a8322f", L: "#f08a86" },
      art: ["RR.......RR", "RLR.....RLR", "RRRRDDDRRRR", "RRRDRRRDRRR", "RRRRDDDRRRR", "RRR.....RRR", "RR.......RR"] },
    { id: "bandana", name: "파란 반다나", slot: "neck", w: 50, get: { type: "level", lv: 2 },
      pal: { B: "#3d6fb6", W: "#f6f1e7", D: "#2c5390" },
      art: ["DDDDDDDDDDDDDDDD", "BBWBBBBWBBBBWBBB", ".BBBBBBBBBBBBBB.", "..BBWBBBBBWBBB..", "....BBBBBBBB....", ".....BBWBBB.....", "......BBBB......", ".......BB......."] },
    { id: "straw", name: "밀짚모자", slot: "head", w: 50, get: { type: "paw", cost: 30 },
      pal: { Y: "#e9c46a", B: "#c9a24a", R: "#c0504d" },
      art: ["......YYYYYYYY......", ".....YYYYYYYYYY.....", ".....YYYYYYYYYY.....", ".....RRRRRRRRRR.....", "..YYYYYYYYYYYYYYYY..", "YYYYYYYYYYYYYYYYYYYY", ".BBBBBBBBBBBBBBBBBB."] },
    { id: "glasses", name: "동그란 안경", slot: "face", w: 46, get: { type: "paw", cost: 45 },
      pal: { K: "#2b2622", L: "rgba(170,210,240,.45)", S: "#ffffff" },
      art: [".KKKK....KKKK.", "KSLLLK..KSLLLK", "KLLLLKKKKLLLLK", "KLLLLK..KLLLLK", ".KKKK....KKKK."] },
    { id: "beanie", name: "노란 비니", slot: "head", w: 44, get: { type: "level", lv: 4 },
      pal: { Y: "#f2c14e", D: "#d49b2a", W: "#fff4d6" },
      art: [".....WW.....", "....WWWW....", "...YYYYYY...", "..YYYYYYYY..", ".YYYYYYYYYY.", "YYYYYYYYYYYY", "DYDYDYDYDYDY", "DDDDDDDDDDDD"] },
    { id: "crown", name: "작은 왕관", slot: "head", w: 34, get: { type: "premium" },
      pal: { Y: "#f2c94c", O: "#c99a2e", R: "#d9534f", B: "#4a90d9" },
      art: ["Y.....Y.....Y", "YY...YYY...YY", "YYY.YYRYY.YYY", "YYYYYYYYYYYYY", "YBYYYRYYYBYYY", "OOOOOOOOOOOOO"] },
    { id: "flower", name: "꽃 화관", slot: "head", w: 52, get: { type: "premium" },
      pal: { G: "#6aa84f", P: "#f29fb5", Y: "#f6d365", W: "#fff8e7" },
      art: [".PP...YY...PP...YY..", "PWWP.YWWY.PWWP.YWWY.", "GPPGGGYYGGGPPGGGYYGG", "GGGGGGGGGGGGGGGGGGGG"] },
    { id: "heartglass", name: "하트 선글라스", slot: "face", w: 46, get: { type: "premium" },
      pal: { K: "#3a1f24", P: "#e0566f", L: "#f7a1b2" },
      art: [".KK.KK..KK.KK.", "KPLKPPKKPLKPPK", "KPPPPPK.KPPPPK", ".KPPPK...KPPK.", "..KPK.....KK.."] },
    { id: "muffler", name: "겨울 목도리", slot: "neck", w: 54, get: { type: "premium", season: true },
      pal: { R: "#c0504d", W: "#f4ede1" },
      art: ["RRWWRRWWRRWWRRWWRR", "RRWWRRWWRRWWRRWWRR", "RRWWRRWWRRWWRRWWRR", "..............RRW.", "..............WWR.", "..............RRW."] },
  ];
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  var PROPS = {
    bowl: { pal: { K: "#9e3b37", B: "#d9534f", H: "#ec8a86" }, art: ["..KKKKKKKKKK..", ".KHBBBBBBBBBK.", "KBBBBBBBBBBBBK", ".KBBBBBBBBBBK.", "..KKKKKKKKKK.."] },
    bowlFull: { pal: { K: "#9e3b37", B: "#d9534f", H: "#ec8a86", F: "#a8743f", f: "#c9955e" }, art: ["...fFfFfFfF...", "..FfFfFfFfFf..", "..KKKKKKKKKK..", ".KHBBBBBBBBBK.", "KBBBBBBBBBBBBK", ".KBBBBBBBBBBK.", "..KKKKKKKKKK.."] },
    bed: { pal: { O: "#7d9fc9", I: "#d6e5f4", D: "#5d7ea8", W: "#eef5fc" },
      art: ["....OOOOOOOOOOOOOOOO....", "..OOOOOOOOOOOOOOOOOOOO..", ".OOIIIIWWWIIIIIIIIIIIOO.", "OOIIIIIIIIIIIIIIIIIIIIOO", "OOIIIIIIIIIIIIIIIIIIIIOO", "OOOIIIIIIIIIIIIIIIIIIOOO", "OOOOOOOOOOOOOOOOOOOOOOOO", ".DDDDDDDDDDDDDDDDDDDDDD."] },
    plant: { pal: { G: "#5f9e4f", g: "#86c06b", P: "#c8794f", p: "#a85f3c" },
      art: ["....g.....", "...gGg..g.", "..gGGg.gG.", ".gGGG.gGG.", ".GGgGgGG..", "..GGGGGg..", "...GGGG...", "..PPPPPP..", "..PPPPPP..", "...pppp...", "...pppp..."] },
    ball: { pal: { G: "#7bbf5a", W: "#ffffff", D: "#5b9a3e" }, art: ["..GGGG..", ".GWGGGG.", "GWGGGGWG", "GGGGGWGG", "GGGGWGGG", "DGWGGGGD", ".DGGGGD.", "..DDDD.."] },
    coin: { pal: { Y: "#f2c14e", O: "#c48a2e", W: "#fff1c2" }, art: ["..OOOO..", ".OYYYYO.", "OYWYWYYO", "OYYYYYYO", "OYYWWYYO", "OYYWWYYO", ".OYYYYO.", "..OOOO.."] },
    flower: { pal: { P: "#f29fb5", Y: "#f6d365", G: "#6aa84f" }, art: [".PP.", "PYYP", ".PP.", "..G.", ".GG.", "..G."] },
    butterfly: { pal: { B: "#8fb8e8", D: "#5a86c2", K: "#333" }, art: ["BB.BB", "BDKDB", ".BKB.", "BDKDB", "B...B"] },
    bone: { pal: { Y: "#e7c48d", D: "#b98b52" }, art: ["YY........YY", "YYY......YYY", ".YYYYYYYYYY.", ".YYYYYYYYYY.", "YYYDDDDDDYYY", "YY........YY"] },
  };
  var PAW = '<svg class="paw" viewBox="0 0 10 10" aria-hidden="true"><ellipse cx="5" cy="6.6" rx="2.6" ry="2.2"/><circle cx="1.8" cy="3.6" r="1.1"/><circle cx="3.9" cy="1.9" r="1.1"/><circle cx="6.1" cy="1.9" r="1.1"/><circle cx="8.2" cy="3.6" r="1.1"/></svg>';
  var ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>',
    walk: '<svg viewBox="0 0 24 24"><ellipse cx="8" cy="15" rx="2.6" ry="3.4"/><ellipse cx="16" cy="11" rx="2.6" ry="3.4"/><circle cx="6.2" cy="9.4" r="1"/><circle cx="9.2" cy="9" r="1"/><circle cx="14.2" cy="5.4" r="1"/><circle cx="17.2" cy="5" r="1"/></svg>',
    closet: '<svg viewBox="0 0 24 24"><path d="M12 7a2 2 0 1 1 2-2M12 7v2l8 6.5a1 1 0 0 1-.6 1.8H4.6a1 1 0 0 1-.6-1.8L12 9"/></svg>',
    album: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 16l5-5 4 4 2-2 5 5"/><circle cx="15.5" cy="9" r="1.4"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>',
  };

  // ------------------------------------------------------------ 저장
  var KEY = "leessi_pet_v3";
  var dayKey = function (d) { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  function fresh() {
    var now = Date.now();
    return { name: "보리", first: now, last: now, full: 70, mood: 60, energy: 80, xp: 0, paw: 5,
      owned: ["ribbon"], wear: { head: "ribbon" }, album: [], diary: [{ t: now, text: "보리를 처음 만난 날." }],
      day: dayKey(), streak: 1, mis: {}, bonus: false, flowers: 0, friends: [], walks: 0 };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.owned) return s; } catch (e) {}
    return fresh();
  }
  function save(S) { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function level(xp) {
    var lv = 1, acc = 0, need = 20;
    while (xp >= acc + need) { acc += need; lv++; need += 10; }
    return { lv: lv, cur: xp - acc, need: need };
  }
  function batchim(w) { var c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0; }
  var eul = function (w) { return w + (batchim(w) ? "을" : "를"); };
  var ga = function (w) { return w + (batchim(w) ? "이" : "가"); };
  var wa = function (w) { return w + (batchim(w) ? "과" : "와"); };
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var clamp = function (v) { return Math.max(0, Math.min(100, v)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var md = function (t) { var d = new Date(t); return d.getMonth() + 1 + "." + String(d.getDate()).padStart(2, "0"); };

  // 강아지에 착용 아이템 얹기 (위치는 CSS의 자세별 변수)
  function dogHTML(wear) {
    var s = "";
    ["neck", "face", "head"].forEach(function (slot) {
      var it = BY_ID[wear[slot]];
      if (!it) return;
      s += '<span class="pet-item slot-' + slot + '" style="--w:' + it.w + "%" + (it.dx ? ";margin-left:" + it.dx + "%" : "") + (it.dy ? ";margin-top:" + it.dy + "%" : "") + '">' + art(it) + "</span>";
    });
    return s;
  }

  var MISSIONS = [
    { k: "treat", n: 2, label: "간식 2번 주기", r: 5 },
    { k: "ball", n: 3, label: "공놀이 3번 하기", r: 5 },
    { k: "walk", n: 1, label: "산책 다녀오기", r: 8 },
    { k: "photo", n: 1, label: "사진 1장 남기기", r: 4 },
  ];
  var FRIENDS = [
    { name: "콩이", f: "brightness(.62) sepia(.4) saturate(1.3)" },
    { name: "두부", f: "grayscale(1) brightness(1.12)" },
    { name: "초코", f: "brightness(.42) sepia(.6) saturate(1.4)" },
    { name: "하루", f: "hue-rotate(-18deg) saturate(1.7)" },
    { name: "몽이", f: "grayscale(.7) brightness(.8)" },
  ];

  // ------------------------------------------------------------ 앱
  function initPet(root) {
    var S = load();
    var app = root.querySelector(".pet-app");
    var input = root.querySelector(".pet-rename input"), resetBtn = root.querySelector(".pet-reset");
    var tab = "home", busy = false, trial = null, albumMode = "photo", lastSay = 0, sleeping = false, walk = null, toastT, greeted = false;

    // 자리를 비운 동안의 변화 (최대 40까지만)
    var away = (Date.now() - S.last) / 60000;
    S.full = clamp(S.full - Math.min(40, away));
    S.mood = clamp(S.mood - Math.min(40, away * 0.8));
    S.energy = clamp(S.energy + Math.min(50, away * 0.5));

    app.innerHTML =
      '<div class="pp-status"><b class="pp-clock"></b><span class="pp-sys"><i></i><i></i><i></i><i></i><span class="pp-bat"></span></span></div>' +
      '<header class="pp-head"><div><b class="pp-name"></b><span class="pp-sub"></span></div>' +
      '<div class="pp-chips"><span class="pp-paw">' + PAW + '<b></b></span><span class="pp-lv"></span></div></header>' +
      '<div class="pp-xp"><i></i></div>' +
      '<div class="pp-bars"><label>배부름<i><b data-bar="full"></b></i></label><label>기분<i><b data-bar="mood"></b></i></label><label>에너지<i><b data-bar="energy"></b></i></label></div>' +
      '<div class="pp-view"></div>' +
      '<div class="pp-toast" role="status" hidden></div>' +
      '<nav class="pp-tabs">' + ["home:홈", "walk:산책", "closet:옷장", "album:앨범"].map(function (x) {
        var k = x.split(":"); return '<button type="button" data-tab="' + k[0] + '">' + ICON[k[0]] + "<span>" + k[1] + "</span></button>"; }).join("") + "</nav>" +
      '<span class="pp-homebar"></span>';

    var $ = function (s) { return app.querySelector(s); };
    var view = $(".pp-view");

    // ---- 공통
    function say(t) { var st = view.querySelector(".pp-say"); if (st) st.textContent = t; lastSay = Date.now(); }
    function toast(t) {
      var e = $(".pp-toast");
      e.innerHTML = '<span class="pp-toast-icon">' + PAW + "</span><span><b>펫 키우기</b>" + t + "</span>";
      e.hidden = false; e.classList.remove("in"); void e.offsetWidth; requestAnimationFrame(function () { e.classList.add("in"); });
      clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove("in"); setTimeout(function () { e.hidden = true; }, 400); }, 2600);
    }
    function diary(text) { S.diary.unshift({ t: Date.now(), text: text }); S.diary = S.diary.slice(0, 30); }
    function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    function float(host, text, cls) {
      if (!host) return;
      var e = h("span", "pp-float " + (cls || ""), text);
      e.style.left = rnd(25, 70) + "%";
      host.appendChild(e);
      setTimeout(function () { e.remove(); }, 1700);
    }
    function hearts(host, n) { for (var i = 0; i < n; i++) setTimeout(function () { float(host, "♥", "heart"); }, i * 150); }
    var wearing = function () { var w = {}; for (var k in S.wear) w[k] = S.wear[k]; if (trial) w[BY_ID[trial].slot] = trial; return w; };

    function gain(paw, xp, host) {
      var before = level(S.xp).lv;
      S.paw += paw; S.xp += xp;
      if (paw && host) float(host, "+" + paw, "plus");
      var after = level(S.xp).lv;
      if (after > before) {
        var gift = ITEMS.filter(function (it) { return it.get.type === "level" && it.get.lv === after; })[0];
        if (gift && S.owned.indexOf(gift.id) < 0) S.owned.push(gift.id);
        setTimeout(function () { toast("친밀도 " + after + " 달성!" + (gift ? " 선물로 " + eul(gift.name) + " 받았어요." : "")); }, 700);
        diary("친밀도 " + after + "이 되었어요." + (gift ? " " + eul(gift.name) + " 선물 받음." : ""));
        anim($(".pp-lv"), "flash");
      }
      topbar();
    }
    function mission(k) {
      var m = MISSIONS.filter(function (x) { return x.k === k; })[0];
      var v = S.mis[k] || 0;
      if (v >= m.n) return;
      S.mis[k] = v + 1;
      if (S.mis[k] === m.n) {
        S.paw += m.r;
        setTimeout(function () { toast("미션 완료! " + m.label + " · 발자국 +" + m.r); }, 300);
        if (!S.bonus && MISSIONS.every(function (x) { return (S.mis[x.k] || 0) >= x.n; })) {
          S.bonus = true; S.paw += 10;
          setTimeout(function () { toast("오늘의 미션을 모두 마쳤어요! 보너스 발자국 +10"); }, 3200);
          diary("오늘의 미션을 모두 마쳤어요.");
        }
      }
      if (tab === "home") renderMissions();
      topbar();
    }
    function newDay() {
      var today = dayKey();
      if (S.day === today) return;
      var y = new Date(); y.setDate(y.getDate() - 1);
      S.streak = S.day === dayKey(y) ? S.streak + 1 : 1;
      S.day = today; S.mis = {}; S.bonus = false; S.paw += 3;
      diary("출석 " + S.streak + "일째.");
      setTimeout(function () { toast("출석 " + S.streak + "일째 · 발자국 +3"); }, 900);
    }

    function topbar() {
      var L = level(S.xp), d = new Date();
      $(".pp-clock").textContent = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
      $(".pp-name").textContent = S.name;
      $(".pp-sub").textContent = "함께한 지 " + (Math.floor((Date.now() - S.first) / 864e5) + 1) + "일 · 출석 " + S.streak + "일";
      $(".pp-paw b").textContent = S.paw;
      $(".pp-lv").textContent = "친밀도 " + L.lv;
      $(".pp-xp i").style.width = (L.cur / L.need) * 100 + "%";
      ["full", "mood", "energy"].forEach(function (k) { var b = $('[data-bar="' + k + '"]'); b.style.width = S[k] + "%"; b.classList.toggle("low", S[k] < 25); });
      if (input && document.activeElement !== input) input.value = S.name;
    }

    function setDog(wrap, pose, flip) {
      var d = wrap.querySelector(".pet-dog");
      d.className = "pet-dog pose-" + pose + (flip ? " flip" : "");
      d.innerHTML = dogHTML(wearing());
    }

    // ---- 탭
    function go(t) {
      if (walk) return toast("산책 중이에요. 산책을 마치고 이동해 주세요.");
      if (t === "home" || t === "walk") trial = null;
      tab = t;
      app.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-current", b.dataset.tab === t ? "page" : "false"); });
      busy = false; sleeping = false;
      ({ home: renderHome, walk: renderWalk, closet: renderCloset, album: renderAlbum })[t]();
      view.scrollTop = 0;
      topbar(); save(S);
    }

    // ---------------------------------------------------------------- 홈
    function timeOfDay() { var hr = new Date().getHours(); return hr >= 6 && hr < 17 ? "day" : hr >= 17 && hr < 19 ? "dusk" : "night"; }
    function idleLine() {
      if (S.energy < 20) return ga(S.name) + " 꾸벅꾸벅 졸아요. 침대에서 재워 주세요.";
      if (S.full < 25) return ga(S.name) + " 배가 고픈지 밥그릇 쪽을 바라봐요.";
      if (S.mood < 25) return "심심한지 공을 물고 와 당신 앞에 내려놓아요.";
      if (timeOfDay() === "night") return "밤이 깊었어요. " + ga(S.name) + " 하품을 해요.";
      if (S.full > 85 && S.mood > 85) return "배도 부르고 기분도 좋아요. 꼬리가 쉬지 않아요.";
      return pick(["꼬리를 살랑이며 당신을 보고 있어요.", "창밖을 구경하고 있어요.", "귀를 쫑긋 세우고 당신을 기다려요."]);
    }
    function renderHome() {
      var tod = timeOfDay();
      view.innerHTML =
        '<div class="pp-scene room ' + tod + '">' +
        '<span class="win"><i></i></span><span class="frame"></span>' +
        '<span class="floor"></span><span class="rug"></span>' +
        '<button type="button" class="prop bed" data-act="sleep" aria-label="침대 — 재우기">' + art(PROPS.bed) + "</button>" +
        '<span class="prop plant">' + art(PROPS.plant) + "</span>" +
        '<button type="button" class="prop bowl" data-act="treat" aria-label="밥그릇 — 간식 주기">' + art(PROPS.bowl) + "</button>" +
        '<button type="button" class="prop toy" data-act="ball" aria-label="공 — 공놀이">' + art(PROPS.ball) + "</button>" +
        '<div class="pp-dog" style="left:48%"><span class="pp-fx"></span><span class="pp-bubble" hidden></span><button type="button" class="pet-dog" data-act="pet" aria-label="쓰다듬기"></button></div>' +
        '<span class="zzz" hidden>z<i>z</i><b>Z</b></span>' +
        '<button type="button" class="pp-cam" data-act="photo" aria-label="사진 찍기">' + ICON.cam + "</button></div>" +
        '<p class="pp-say" aria-live="polite"></p>' +
        '<div class="pp-quick">' +
        '<button type="button" data-act="treat">' + art(PROPS.bone) + "<span>간식</span></button>" +
        '<button type="button" data-act="ball">' + art(PROPS.ball) + "<span>공놀이</span></button>" +
        '<button type="button" data-act="sleep">' + art(PROPS.bed) + "<span>재우기</span></button>" +
        '<button type="button" data-act="call"><span class="call-ico">♪</span><span class="call-name"></span></button></div>' +
        '<section class="pp-missions"><h4>오늘의 미션 <span></span></h4><ul></ul></section>';
      setDog(view.querySelector(".pp-dog"), "sit");
      view.querySelector(".call-name").textContent = S.name + (batchim(S.name) ? "아" : "야");
      renderMissions();
      say(away > 360 && !greeted ? "오랜만이에요! " + ga(S.name) + " 꼬리를 세차게 흔들어요." : idleLine());
      greeted = true;
    }
    function renderMissions() {
      var box = view.querySelector(".pp-missions");
      if (!box) return;
      var done = MISSIONS.filter(function (m) { return (S.mis[m.k] || 0) >= m.n; }).length;
      box.querySelector("h4 span").textContent = done + " / " + MISSIONS.length;
      box.querySelector("ul").innerHTML = MISSIONS.map(function (m) {
        var v = Math.min(m.n, S.mis[m.k] || 0), ok = v >= m.n;
        return '<li class="' + (ok ? "ok" : "") + '"><i>' + (ok ? "✓" : "") + "</i><span>" + m.label + "</span><em>" + (ok ? "완료" : v + "/" + m.n) + "</em><b>" + PAW + "+" + m.r + "</b></li>";
      }).join("");
    }
    function dogWrap() { return view.querySelector(".pp-dog"); }
    function moveDog(x, pose, flip, ms) {
      var w = dogWrap();
      setDog(w, pose, flip);
      w.style.transitionDuration = (ms || 800) + "ms";
      w.style.left = x + "%";
    }
    function backHome(after) {
      var w = dogWrap();
      if (!w) return;
      var cur = parseFloat(w.style.left);
      moveDog(48, "stand", cur > 48, 700);
      setTimeout(function () { if (tab === "home" && dogWrap() === w) { setDog(w, "sit"); busy = false; if (after) after(); topbar(); save(S); } }, 720);
    }
    function refuse(text) { anim(dogWrap().querySelector(".pet-dog"), "shake"); say(text); }
    var homeAct = {
      treat: function () {
        if (S.full >= 92) return refuse("배가 불러서 고개를 돌려요. 조금 있다가 주세요.");
        busy = true;
        var bowl = view.querySelector(".bowl");
        bowl.innerHTML = art(PROPS.bowlFull); anim(bowl, "fill");
        say("사료를 부었어요. 달그락!");
        moveDog(71, "stand", false, 800);
        setTimeout(function () {
          var w = dogWrap();
          setDog(w, "happy"); anim(w.querySelector(".pet-dog"), "eat");
          setTimeout(function () {
            bowl.innerHTML = art(PROPS.bowl);
            hearts(w.querySelector(".pp-fx"), 2);
            S.full = clamp(S.full + 25); S.mood = clamp(S.mood + 4); gain(2, 4, w.querySelector(".pp-fx")); mission("treat");
            say(ga(S.name) + " 싹싹 비웠어요. 맛있다!");
            setTimeout(function () { backHome(); }, 900);
          }, 1100);
        }, 820);
      },
      ball: function () {
        if (S.energy < 10) return refuse("너무 졸려서 공을 쳐다보기만 해요. 먼저 재워 주세요.");
        if (S.full < 15) return refuse("배가 고파서 힘이 없어요. 간식을 먼저 주세요.");
        busy = true;
        var x = pick([18, 26, 32, 64, 72]);
        var b = h("span", "flyball", art(PROPS.ball));
        b.style.setProperty("--to", x + "%");
        view.querySelector(".pp-scene").appendChild(b);
        view.querySelector(".toy").style.visibility = "hidden";
        say("공을 던졌어요!");
        setTimeout(function () { moveDog(x, "stand", x < 48, 650); }, 300);
        setTimeout(function () {
          b.remove();
          var w = dogWrap();
          setDog(w, "happy", x < 48); anim(w.querySelector(".pet-dog"), "hop");
          hearts(w.querySelector(".pp-fx"), 2);
          S.mood = clamp(S.mood + 18); S.full = clamp(S.full - 6); S.energy = clamp(S.energy - 8); gain(3, 6, w.querySelector(".pp-fx")); mission("ball");
          say(S.mood >= 95 ? "신이 나서 한 바퀴 빙글 돌아요!" : ga(S.name) + " 공을 물고 돌아와요. 한 번 더!");
          setTimeout(function () { backHome(function () { var t = view.querySelector(".toy"); if (t) t.style.visibility = ""; }); }, 700);
        }, 1050);
      },
      sleep: function () {
        if (S.energy > 85) return refuse("아직 졸리지 않대요. 눈이 말똥말똥해요.");
        busy = true; sleeping = true;
        moveDog(19, "stand", true, 800);
        setTimeout(function () {
          var w = dogWrap(), sc = view.querySelector(".pp-scene");
          setDog(w, "sit", true); w.classList.add("asleep");
          sc.classList.add("sleeping"); view.querySelector(".zzz").hidden = false;
          say("쌔근쌔근… " + ga(S.name) + " 잠들었어요.");
          setTimeout(function () {
            if (tab !== "home" || dogWrap() !== w) return;
            S.energy = clamp(S.energy + 45); S.mood = clamp(S.mood + 5); gain(1, 3, w.querySelector(".pp-fx"));
            sc.classList.remove("sleeping"); view.querySelector(".zzz").hidden = true; w.classList.remove("asleep");
            sleeping = false;
            say("기지개를 쭉 켜고 일어났어요. 개운해요!");
            anim(w.querySelector(".pet-dog"), "hop");
            setTimeout(function () { backHome(); }, 800);
          }, 3600);
        }, 820);
      },
      call: function () {
        busy = true;
        var w = dogWrap(), bub = w.querySelector(".pp-bubble");
        setDog(w, "happy"); anim(w.querySelector(".pet-dog"), "hop");
        bub.textContent = S.mood < 30 ? "낑…" : pick(["멍!", "왈!", "멍멍!"]); bub.hidden = false;
        S.mood = clamp(S.mood + 3); gain(1, 2, w.querySelector(".pp-fx"));
        say(ga(S.name) + " 고개를 돌려 당신을 바라봐요.");
        setTimeout(function () { bub.hidden = true; setDog(w, "sit"); busy = false; topbar(); save(S); }, 1300);
      },
      pet: function () {
        busy = true;
        var w = dogWrap();
        setDog(w, "happy"); hearts(w.querySelector(".pp-fx"), 3);
        S.mood = clamp(S.mood + 6); gain(1, 2, w.querySelector(".pp-fx"));
        say("쓰다듬어 주자 " + ga(S.name) + " 눈을 가늘게 떠요.");
        setTimeout(function () { setDog(w, "sit"); busy = false; topbar(); save(S); }, 1200);
      },
      photo: function () { snap("room"); },
    };

    function snap(where) {
      anim(view.querySelector(".pp-scene, .pp-mirror"), "snap");
      var pose = where === "walk" ? "stand" : "happy";
      var bg = where === "room" ? "room " + timeOfDay() : where === "walk" ? "street " + timeOfDay() : "closet";
      S.album.unshift({ w: wearing(), t: Date.now(), bg: bg, pose: pose, trial: !!trial });
      S.album = S.album.slice(0, 12);
      mission("photo");
      say("찰칵! 앨범에 담았어요.");
      toast("사진을 앨범에 담았어요." + (trial ? " (체험 의상)" : ""));
      save(S);
    }

    // ---------------------------------------------------------------- 산책
    function renderWalk() {
      view.innerHTML =
        '<div class="pp-scene street ' + timeOfDay() + '"><span class="far"></span><span class="mid"></span><span class="ground"></span>' +
        '<div class="pp-objs"></div>' +
        '<div class="pp-dog" style="left:30%"><span class="pp-fx"></span><span class="pp-bubble" hidden></span><span class="pet-dog"></span></div>' +
        '<div class="pp-hud" hidden><span class="steps">0걸음</span><span class="got">' + PAW + "<b>0</b></span><i><b></b></i></div>" +
        '<button type="button" class="pp-cam" data-act="wphoto" aria-label="사진 찍기">' + ICON.cam + "</button></div>" +
        '<p class="pp-say" aria-live="polite"></p>' +
        '<button type="button" class="pp-big" data-act="go">산책 나가기</button>' +
        '<section class="pp-log"><h4>사진관 앞 골목</h4><p class="hint">걷다 보면 발자국과 꽃이 떨어져 있어요. 눌러서 주워 보세요. 동네 친구를 만나면 인사도 해 보세요.</p><dl></dl></section>';
      setDog(dogWrap(), "stand");
      renderLog();
      say(S.energy < 20 ? ga(S.name) + " 너무 졸려 보여요. 홈에서 먼저 재워 주세요." : "목줄을 보자 " + ga(S.name) + " 신이 나서 빙글빙글 돌아요.");
    }
    function renderLog() {
      var dl = view.querySelector(".pp-log dl");
      if (!dl) return;
      dl.innerHTML = "<div><dt>다녀온 산책</dt><dd>" + S.walks + "번</dd></div><div><dt>모은 꽃</dt><dd>" + S.flowers + "송이</dd></div>" +
        "<div><dt>만난 친구</dt><dd>" + (S.friends.length ? S.friends.join(", ") : "아직 없어요") + "</dd></div>";
    }
    function startWalk() {
      if (S.energy < 20) return refuse("너무 졸려서 엎드려 버렸어요. 홈에서 먼저 재워 주세요.");
      if (S.full < 15) return refuse("배가 고파서 나가기 싫대요. 간식을 먼저 주세요.");
      var sc = view.querySelector(".pp-scene"), objs = view.querySelector(".pp-objs"), hud = view.querySelector(".pp-hud");
      var btn = view.querySelector(".pp-big"), dogEl = dogWrap();
      btn.disabled = true; btn.textContent = "산책 중…";
      sc.classList.add("walking"); hud.hidden = false;
      walk = { t0: Date.now(), dur: 20000, steps: 0, got: 0, flowers: 0, met: [] };
      say("출발! 골목을 따라 걸어요.");
      var events = ["coin", "coin", "flower", "coin", "butterfly", "coin", "friend", "flower", "coin", "coin", "butterfly", "coin"];
      var i = 0;
      walk.spawn = setInterval(function () { if (i < events.length) spawn(events[i++]); }, 1500);
      walk.tick = setInterval(function () {
        var p = Math.min(1, (Date.now() - walk.t0) / walk.dur);
        walk.steps = Math.round(p * 1400 + rnd(0, 9));
        hud.querySelector(".steps").textContent = walk.steps.toLocaleString() + "걸음";
        hud.querySelector("i b").style.width = p * 100 + "%";
        if (p >= 1) endWalk();
      }, 200);

      function spawn(kind) {
        var o, life = 4200;
        if (kind === "friend") {
          var fr = pick(FRIENDS);
          o = h("button", "obj friend", '<span class="pet-dog pose-stand flip" style="filter:' + fr.f + '"></span><em>' + fr.name + "</em>");
          o.dataset.name = fr.name; life = 5600;
          o.setAttribute("aria-label", fr.name + "에게 인사하기");
          say("저기 " + ga(fr.name) + " 와요! 눌러서 인사해 보세요.");
        } else {
          o = h("button", "obj " + kind, art(PROPS[kind]));
          o.setAttribute("aria-label", { coin: "발자국 줍기", flower: "꽃 줍기", butterfly: "나비" }[kind]);
          o.style.bottom = (kind === "butterfly" ? rnd(80, 125) : rnd(14, 26)) + "px";
        }
        o.type = "button"; o.dataset.kind = kind;
        o.style.animationDuration = life + "ms";
        objs.appendChild(o);
        setTimeout(function () { o.remove(); }, life);
      }
      objs.onclick = function (e) {
        var o = e.target.closest(".obj");
        if (!o || o.classList.contains("taken") || !walk) return;
        var k = o.dataset.kind, fx = dogEl.querySelector(".pp-fx");
        if (k === "friend") {
          if (o.classList.contains("greeted")) return;
          var nm = o.dataset.name;
          if (walk.met.indexOf(nm) < 0) walk.met.push(nm);
          if (S.friends.indexOf(nm) < 0) S.friends.push(nm);
          S.mood = clamp(S.mood + 10); gain(0, 4);
          var bub = dogEl.querySelector(".pp-bubble"); bub.textContent = "안녕!"; bub.hidden = false;
          setTimeout(function () { bub.hidden = true; }, 1200);
          hearts(fx, 2); anim(dogEl.querySelector(".pet-dog"), "hop");
          say(wa(S.name) + " " + ga(nm) + " 코를 맞대고 인사해요.");
          o.classList.add("greeted");
          return topbar();
        }
        if (k === "coin") { walk.got++; S.paw++; hud.querySelector(".got b").textContent = walk.got; float(fx, "+1", "plus"); }
        if (k === "flower") { walk.flowers++; S.flowers++; float(fx, "✿", "flower"); say("예쁜 꽃을 주웠어요."); }
        if (k === "butterfly") { S.mood = clamp(S.mood + 5); anim(dogEl.querySelector(".pet-dog"), "hop"); say(ga(S.name) + " 나비를 따라 폴짝 뛰어요!"); }
        o.classList.add("taken");
        topbar();
      };
    }
    function endWalk() {
      if (!walk) return;
      clearInterval(walk.spawn); clearInterval(walk.tick);
      var w = walk; walk = null;
      view.querySelector(".pp-scene").classList.remove("walking");
      view.querySelector(".pp-hud").hidden = true;
      view.querySelector(".pp-objs").innerHTML = "";
      S.walks++; S.energy = clamp(S.energy - 22); S.full = clamp(S.full - 10); S.mood = clamp(S.mood + 15);
      gain(3, 8); mission("walk");
      var line = w.steps.toLocaleString() + "걸음 산책" + (w.got ? ", 발자국 " + w.got + "개" : "") + (w.flowers ? ", 꽃 " + w.flowers + "송이" : "") + (w.met.length ? ", " + w.met.join("·") + " 만남" : "");
      diary(line + ".");
      say("다녀왔어요! " + line + ".");
      toast("산책 완료 · 발자국 +" + (w.got + 3));
      var btn = view.querySelector(".pp-big"); btn.disabled = false; btn.textContent = "한 번 더 나가기";
      renderLog(); topbar(); save(S);
    }

    // ---------------------------------------------------------------- 옷장
    function tagOf(it) {
      var g = it.get;
      if (trial === it.id) return "체험 중";
      if (S.owned.indexOf(it.id) >= 0) return S.wear[it.slot] === it.id ? "입는 중" : "보유";
      if (g.type === "level") return "친밀도 " + g.lv;
      if (g.type === "paw") return PAW + g.cost;
      return g.season ? "★ 시즌 한정" : "★ 프리미엄";
    }
    function renderCloset() {
      view.innerHTML =
        '<div class="pp-mirror"><span class="spot"></span><span class="stage"></span><div class="pp-dog"><span class="pp-fx"></span><span class="pet-dog"></span></div>' +
        '<span class="pp-try" hidden>체험 중</span><button type="button" class="pp-cam" data-act="cphoto" aria-label="사진 찍기">' + ICON.cam + "</button></div>" +
        '<p class="pp-say" aria-live="polite"></p>' +
        '<ul class="pp-closet"></ul>' +
        '<p class="pp-fine">★ 프리미엄 · 시즌 한정 아이템은 무료로 미리 입어 볼 수 있고, 앱 출시 후 구매해 소장합니다.</p>';
      drawCloset();
      say("입혀 볼 옷을 골라 보세요.");
    }
    function drawCloset() {
      setDog(dogWrap(), "happy");
      view.querySelector(".pp-try").hidden = !trial;
      var w = wearing();
      view.querySelector(".pp-closet").innerHTML = ITEMS.map(function (it) {
        var owned = S.owned.indexOf(it.id) >= 0, prem = it.get.type === "premium", on = w[it.slot] === it.id;
        return '<li><button type="button" data-item="' + it.id + '" class="' + (owned ? "owned " : "") + (prem ? "premium " : "") + (on ? "on" : "") + '"><span class="pic">' + art(it) + '</span><span class="nm">' + it.name + '</span><span class="tg">' + tagOf(it) + "</span></button></li>";
      }).join("");
    }
    function closetPick(id) {
      var it = BY_ID[id], g = it.get, owned = S.owned.indexOf(id) >= 0;
      if (owned) {
        trial = null;
        if (S.wear[it.slot] === id) { delete S.wear[it.slot]; say(eul(it.name) + " 벗었어요."); }
        else { S.wear[it.slot] = id; say(ga(S.name) + " " + eul(it.name) + " 했어요. 잘 어울려요!"); }
      } else if (g.type === "paw" && S.paw >= g.cost) {
        S.paw -= g.cost; S.owned.push(id); S.wear[it.slot] = id; trial = null;
        say("발자국 " + g.cost + "개로 " + eul(it.name) + " 샀어요!");
        diary(eul(it.name) + " 새로 샀어요.");
      } else {
        trial = trial === id ? null : id;
        if (!trial) say("체험을 마쳤어요.");
        else if (g.type === "paw") say("발자국이 " + (g.cost - S.paw) + "개 더 필요해요. 지금은 미리 입어 보는 중이에요.");
        else if (g.type === "level") say("친밀도 " + g.lv + "이 되면 선물로 받아요. 지금은 미리 입어 보는 중이에요.");
        else say(it.name + ", 미리 입어 보는 중이에요. 앱 출시 후 구매할 수 있어요.");
      }
      drawCloset();
      var d = dogWrap().querySelector(".pet-dog");
      anim(d, "hop");
      if (owned || !trial) hearts(dogWrap().querySelector(".pp-fx"), 2);
      topbar(); save(S);
    }

    // ---------------------------------------------------------------- 앨범
    function renderAlbum() {
      view.innerHTML =
        '<div class="pp-seg"><button type="button" data-seg="photo">사진 <span>' + S.album.length + '</span></button><button type="button" data-seg="diary">일기 <span>' + S.diary.length + "</span></button></div>" +
        '<div class="pp-album-body"></div>';
      drawAlbum();
    }
    function drawAlbum() {
      view.querySelectorAll("[data-seg]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.seg === albumMode)); });
      var body = view.querySelector(".pp-album-body");
      if (albumMode === "photo") {
        body.innerHTML = S.album.length
          ? '<div class="pp-photos">' + S.album.map(function (p) {
              return '<figure class="pp-photo"><span class="bg ' + p.bg + '"><span class="pet-dog pose-' + p.pose + '">' + dogHTML(p.w) + "</span></span><figcaption>" + md(p.t) + (p.trial ? " · 체험" : "") + "</figcaption></figure>";
            }).join("") + "</div>"
          : '<p class="pp-empty">아직 사진이 없어요.<br>홈, 산책, 옷장 화면의 카메라를 눌러 보세요.</p>';
      } else {
        body.innerHTML = '<ol class="pp-diary">' + S.diary.map(function (d) { return "<li><time>" + md(d.t) + "</time><span>" + d.text.replace(/</g, "&lt;") + "</span></li>"; }).join("") + "</ol>";
      }
    }

    // ---------------------------------------------------------------- 입력
    app.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || !app.contains(b)) return;
      if (b.dataset.tab) return go(b.dataset.tab);
      if (b.dataset.item) return closetPick(b.dataset.item);
      if (b.dataset.seg) { albumMode = b.dataset.seg; return drawAlbum(); }
      var a = b.dataset.act;
      if (!a) return;
      if (a === "go") return walk ? null : startWalk();
      if (a === "wphoto") return snap("walk");
      if (a === "cphoto") return snap("closet");
      if (tab === "home" && homeAct[a] && !busy) homeAct[a]();
    });

    if (input) {
      input.addEventListener("change", function () {
        var v = input.value.replace(/[<>&"']/g, "").trim().slice(0, 6);
        if (!v) { input.value = S.name; return; }
        S.name = v; diary("이름을 " + v + (batchim(v) ? "으로" : "로") + " 지어 주었어요.");
        topbar(); save(S);
        var c = view.querySelector(".call-name"); if (c) c.textContent = v + (batchim(v) ? "아" : "야");
        toast("이제 이 아이의 이름은 " + v + (batchim(v) ? "이에요." : "예요."));
      });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
    }
    if (resetBtn) resetBtn.addEventListener("click", function () {
      if (!confirm("처음부터 다시 시작할까요? 발자국, 친밀도, 옷장, 앨범이 모두 지워집니다.")) return;
      if (walk) { clearInterval(walk.spawn); clearInterval(walk.tick); walk = null; }
      S = fresh(); trial = null; save(S); go("home");
    });

    // ---- 시간이 흐르면 (화면을 보고 있을 때만)
    setInterval(function () {
      if (document.hidden) return;
      newDay();
      if (!sleeping) { S.full = clamp(S.full - 0.5); S.mood = clamp(S.mood - 0.4); S.energy = clamp(S.energy - (walk ? 0 : 0.25)); }
      topbar();
      if (tab === "home" && !busy && Date.now() - lastSay > 10000) say(idleLine());
      save(S);
    }, 4000);

    newDay();
    go("home");
  }

  document.querySelectorAll('[data-taste="pet"]').forEach(initPet);
})();
