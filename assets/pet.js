// 펫 키우기 맛보기 — 돌봄 · 옷장 · 앨범.
// 진행 상황은 이 브라우저(localStorage)에만 저장하며 서버로 보내지 않습니다.
(function () {
  "use strict";

  // ------------------------------------------------------------ 아이템 (픽셀 그림)
  // 그림의 글자 하나가 픽셀 하나입니다. "." 은 빈칸, 나머지는 pal 의 색.
  var ITEMS = [
    { id: "ribbon", name: "빨간 리본", slot: "head", w: 24, dx: -12, dy: 3, get: { type: "free" },
      pal: { R: "#d9534f", D: "#a8322f", L: "#f08a86" },
      art: ["RR.......RR", "RLR.....RLR", "RRRRDDDRRRR", "RRRDRRRDRRR", "RRRRDDDRRRR", "RRR.....RRR", "RR.......RR"] },
    { id: "bandana", name: "파란 반다나", slot: "neck", w: 50, get: { type: "level", lv: 2 },
      pal: { B: "#3d6fb6", W: "#f6f1e7", D: "#2c5390" },
      art: ["DDDDDDDDDDDDDDDD", "BBWBBBBWBBBBWBBB", ".BBBBBBBBBBBBBB.", "..BBWBBBBBWBBB..", "....BBBBBBBB....", ".....BBWBBB.....", "......BBBB......", ".......BB......."] },
    { id: "straw", name: "밀짚모자", slot: "head", w: 50, get: { type: "paw", cost: 40 },
      pal: { Y: "#e9c46a", B: "#c9a24a", R: "#c0504d" },
      art: ["......YYYYYYYY......", ".....YYYYYYYYYY.....", ".....YYYYYYYYYY.....", ".....RRRRRRRRRR.....", "..YYYYYYYYYYYYYYYY..", "YYYYYYYYYYYYYYYYYYYY", ".BBBBBBBBBBBBBBBBBB."] },
    { id: "glasses", name: "동그란 안경", slot: "face", w: 46, get: { type: "paw", cost: 60 },
      pal: { K: "#2b2622", L: "rgba(170,210,240,.45)", S: "#ffffff" },
      art: [".KKKK....KKKK.", "KSLLLK..KSLLLK", "KLLLLKKKKLLLLK", "KLLLLK..KLLLLK", ".KKKK....KKKK."] },
    { id: "crown", name: "작은 왕관", slot: "head", w: 34, get: { type: "premium" },
      pal: { Y: "#f2c94c", O: "#c99a2e", R: "#d9534f", B: "#4a90d9" },
      art: ["Y.....Y.....Y", "YY...YYY...YY", "YYY.YYRYY.YYY", "YYYYYYYYYYYYY", "YBYYYRYYYBYYY", "OOOOOOOOOOOOO"] },
    { id: "flower", name: "꽃 화관", slot: "head", w: 52, get: { type: "premium" },
      pal: { G: "#6aa84f", P: "#f29fb5", Y: "#f6d365", W: "#fff8e7" },
      art: [".PP...YY...PP...YY..", "PWWP.YWWY.PWWP.YWWY.", "GPPGGGYYGGGPPGGGYYGG", "GGGGGGGGGGGGGGGGGGGG"] },
    { id: "muffler", name: "겨울 목도리", slot: "neck", w: 54, get: { type: "premium", season: true },
      pal: { R: "#c0504d", W: "#f4ede1" },
      art: ["RRWWRRWWRRWWRRWWRR", "RRWWRRWWRRWWRRWWRR", "RRWWRRWWRRWWRRWWRR", "..............RRW.", "..............WWR.", "..............RRW."] },
  ];
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  function art(it) {
    var rows = it.art, h = rows.length, w = rows[0].length, s = "";
    rows.forEach(function (r, y) {
      for (var x = 0; x < w; ) {
        var c = r[x], n = 1;
        if (c === ".") { x++; continue; }
        while (r[x + n] === c) n++;
        s += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + it.pal[c] + '"/>';
        x += n;
      }
    });
    return '<svg viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" aria-hidden="true">' + s + "</svg>";
  }
  var PAW = '<svg class="paw" viewBox="0 0 10 10" aria-hidden="true"><ellipse cx="5" cy="6.6" rx="2.6" ry="2.2"/><circle cx="1.8" cy="3.6" r="1.1"/><circle cx="3.9" cy="1.9" r="1.1"/><circle cx="6.1" cy="1.9" r="1.1"/><circle cx="8.2" cy="3.6" r="1.1"/></svg>';
  var BALL = '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#7bbf5a" d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z"/><path fill="#fff" d="M1 3h1v1H1zm1-1h1v1H2zm4 3h1v1H6zm-1 1h1v1H5z"/></svg>';
  var BONE = '<svg viewBox="0 0 14 6" shape-rendering="crispEdges"><path fill="#e7c48d" d="M1 0h2v1h1v1h6V1h1V0h2v1h1v1h-1v2h1v1h-1v1h-2V5h-1V4H4v1H3v1H1V5H0V4h1V2H0V1h1z"/><path fill="#b98b52" d="M4 4h6v1H4zM1 5h2v1H1zm10 0h2v1h-2z"/></svg>';

  // ------------------------------------------------------------ 저장
  var KEY = "leessi_pet_v2";
  function fresh() {
    return { name: "보리", first: Date.now(), last: Date.now(), full: 70, mood: 60, xp: 0, paw: 0,
      owned: ["ribbon"], wear: { head: "ribbon" }, album: [], tried: {} };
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
  function batchim(name) {
    var c = name.charCodeAt(name.length - 1);
    return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var clamp = function (v) { return Math.max(0, Math.min(100, v)); };

  // 강아지 + 착용 아이템. 크기는 부모 너비를 따라갑니다.
  function dressUp(dog, wear) {
    dog.querySelectorAll(".pet-item").forEach(function (e) { e.remove(); });
    ["neck", "face", "head"].forEach(function (slot) {
      var it = BY_ID[wear[slot]];
      if (!it) return;
      var e = h("span", "pet-item slot-" + slot, art(it));
      e.style.width = it.w + "%";
      if (it.dx) e.style.marginLeft = it.dx + "%";
      if (it.dy) e.style.marginTop = it.dy + "%";
      dog.appendChild(e);
    });
  }

  // ------------------------------------------------------------ 화면
  function initPet(root) {
    var S = load();
    // 자리를 비운 동안 조금씩 배가 고프고 심심해집니다 (최대 40까지만).
    var away = (Date.now() - S.last) / 60000;
    S.full = clamp(S.full - Math.min(40, away * 1));
    S.mood = clamp(S.mood - Math.min(40, away * 0.8));

    var app = root.querySelector(".pet-app");
    app.innerHTML =
      '<div class="pet-top"><div><b class="pet-name"></b><span class="pet-days"></span></div>' +
      '<div class="pet-wallet"><span class="pet-lv"></span><span class="pet-paw">' + PAW + '<b></b></span></div></div>' +
      '<div class="pet-bars">' +
      '<label>배부름<i><b data-bar="full"></b></i></label><label>기분<i><b data-bar="mood"></b></i></label><label>친밀도<i><b data-bar="xp"></b></i></label></div>' +
      '<div class="pet-stage"><span class="pet-try" hidden>체험 중</span><span class="pet-bubble" hidden></span><span class="pet-fx" aria-hidden="true"></span>' +
      '<button type="button" class="pet-dog pose-call" aria-label="쓰다듬기"></button>' +
      '<span class="pet-bone" aria-hidden="true">' + BONE + '</span><span class="pet-ball" aria-hidden="true">' + BALL + "</span></div>" +
      '<p class="pet-status" aria-live="polite"></p>' +
      '<div class="pet-panel" data-panel="care"><div class="pet-actions">' +
      '<button type="button" data-act="treat">간식 주기</button><button type="button" data-act="ball">공놀이</button><button type="button" data-act="call"></button></div></div>' +
      '<div class="pet-panel" data-panel="closet" hidden><ul class="pet-closet"></ul></div>' +
      '<div class="pet-panel" data-panel="album" hidden><div class="pet-album"></div><button type="button" class="pet-shot" data-act="photo">사진 찍기</button></div>' +
      '<nav class="pet-tabs"><button type="button" data-tab="care" aria-pressed="true">돌봄</button><button type="button" data-tab="closet" aria-pressed="false">옷장</button><button type="button" data-tab="album" aria-pressed="false">앨범</button></nav>';

    var $ = function (s) { return app.querySelector(s); };
    var dog = $(".pet-dog"), stage = $(".pet-stage"), status = $(".pet-status"), bubble = $(".pet-bubble"), fx = $(".pet-fx");
    var bone = $(".pet-bone"), ball = $(".pet-ball"), tryTag = $(".pet-try");
    var input = root.querySelector(".pet-rename input"), resetBtn = root.querySelector(".pet-reset");
    var busy = false, timer, trial = null, tab = "care";

    var I = function () { return S.name + (batchim(S.name) ? "이" : "가"); };
    var wearing = function () { var w = {}; for (var k in S.wear) w[k] = S.wear[k]; if (trial) w[BY_ID[trial].slot] = trial; return w; };

    var lastSay = 0;
    function say(t) { status.textContent = t; lastSay = Date.now(); }
    var eul = function (w) { return w + (batchim(w) ? "을" : "를"); };
    function idle() {
      if (S.full < 25) return I() + " 배가 고픈지 밥그릇 쪽을 바라봐요.";
      if (S.mood < 25) return "심심한지 공을 물고 와 당신 앞에 내려놓아요.";
      if (S.full > 85 && S.mood > 85) return "배도 부르고 기분도 좋아요. 꼬리가 쉬지 않아요.";
      return "꼬리를 살랑이며 당신을 보고 있어요.";
    }
    function pose(p) { dog.classList.remove("pose-call", "pose-care"); dog.classList.add("pose-" + p); }
    function anim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    function float(text, cls) {
      var e = h("span", cls || "", text);
      e.style.left = 32 + Math.random() * 36 + "%";
      fx.appendChild(e);
      setTimeout(function () { e.remove(); }, 1700);
    }
    function hearts(n) { for (var i = 0; i < n; i++) setTimeout(function () { float("♥", "heart"); }, i * 160); }

    function render() {
      var L = level(S.xp);
      $(".pet-name").textContent = S.name;
      $(".pet-days").textContent = "함께한 지 " + (Math.floor((Date.now() - S.first) / 864e5) + 1) + "일";
      $(".pet-lv").textContent = "친밀도 " + L.lv;
      $(".pet-paw b").textContent = S.paw;
      $('[data-bar="full"]').style.width = S.full + "%";
      $('[data-bar="mood"]').style.width = S.mood + "%";
      $('[data-bar="xp"]').style.width = (L.cur / L.need) * 100 + "%";
      $('[data-act="call"]').textContent = S.name + (batchim(S.name) ? "아" : "야");
      dressUp(dog, wearing());
      tryTag.hidden = !trial;
      if (input && document.activeElement !== input) input.value = S.name;
      if (tab === "closet") renderCloset();
      if (tab === "album") renderAlbum();
    }

    function gain(paw, xp) {
      var before = level(S.xp).lv;
      S.paw += paw; S.xp += xp;
      if (paw) float("+" + paw, "plus");
      var after = level(S.xp).lv;
      if (after > before) {
        setTimeout(function () {
          var unlocked = ITEMS.filter(function (it) { return it.get.type === "level" && it.get.lv === after; });
          unlocked.forEach(function (it) { if (S.owned.indexOf(it.id) < 0) S.owned.push(it.id); });
          say("친밀도 " + after + "! " + (unlocked.length ? eul(unlocked[0].name) + " 선물로 받았어요. 옷장에서 입혀 보세요." : I() + " 당신을 더 잘 알아봐요."));
          anim($(".pet-lv"), "flash");
          render(); save(S);
        }, 900);
      }
    }
    function settle(ms) {
      clearTimeout(timer);
      timer = setTimeout(function () { pose("call"); bubble.hidden = true; busy = false; render(); save(S); }, ms);
    }

    // ---- 돌봄
    var act = {
      treat: function () {
        if (S.full >= 92) { anim(dog, "shake"); say("배가 불러서 고개를 돌려요. 조금 있다가 주세요."); return; }
        busy = true;
        bone.classList.remove("drop", "eat"); void bone.offsetWidth; bone.classList.add("drop");
        setTimeout(function () {
          pose("care"); anim(dog, "hop"); hearts(2); bone.classList.add("eat");
          S.full = clamp(S.full + 25); S.mood = clamp(S.mood + 4); gain(2, 4);
          say(I() + " 꼬리로 답해요. 맛있다!");
          settle(1500);
        }, 650);
      },
      ball: function () {
        if (S.full < 15) { say("배가 고파서 힘이 없어요. 간식을 먼저 주세요."); anim(dog, "shake"); return; }
        busy = true;
        anim(ball, "throw");
        setTimeout(function () { anim(dog, "fetch"); }, 350);
        setTimeout(function () {
          pose("care"); hearts(3);
          S.mood = clamp(S.mood + 20); S.full = clamp(S.full - 8); gain(3, 6);
          say(S.mood >= 95 ? "신이 나서 한 바퀴 빙글 돌아요!" : I() + " 공을 물고 돌아왔어요. 한 번 더!");
          settle(1300);
        }, 2000);
      },
      call: function () {
        busy = true;
        dog.classList.add("turn");
        setTimeout(function () {
          dog.classList.remove("turn"); anim(dog, "hop");
          bubble.textContent = S.mood < 30 ? "낑…" : "멍!";
          bubble.hidden = false;
          S.mood = clamp(S.mood + 3); gain(1, 2);
          say(I() + " 고개를 돌려 당신을 바라봐요.");
          settle(1400);
        }, 260);
      },
      pet: function () {
        busy = true;
        pose("care"); hearts(2);
        S.mood = clamp(S.mood + 6); gain(1, 2);
        say("쓰다듬어 주자 " + I() + " 눈을 가늘게 떠요.");
        settle(1200);
      },
      photo: function () {
        busy = true;
        anim(stage, "snap");
        var w = wearing();
        S.album.unshift({ w: w, t: Date.now(), trial: !!trial });
        S.album = S.album.slice(0, 6);
        if (S.album.length === 1) gain(5, 3);
        say("찰칵. 오늘의 " + eul(S.name) + " 앨범에 담았어요.");
        settle(700);
      },
    };
    app.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || !app.contains(b)) return;
      if (b.dataset.tab) return switchTab(b.dataset.tab);
      if (b.dataset.item) return closetPick(b.dataset.item);
      var a = b === dog ? "pet" : b.dataset.act;
      if (a && act[a] && !busy) act[a]();
    });

    // ---- 탭
    function switchTab(t) {
      tab = t;
      app.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tab === t)); });
      app.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.dataset.panel !== t; });
      if (t === "care" && trial) { trial = null; } // 체험 중인 옷은 앨범 사진까지는 유지
      say(t === "closet" ? "입혀 볼 옷을 골라 보세요. 프리미엄은 미리 입어 볼 수 있어요." : t === "album" ? "함께한 순간을 사진으로 남겨 보세요." : idle());
      render();
    }

    // ---- 옷장
    function tag(it) {
      var g = it.get;
      if (S.owned.indexOf(it.id) >= 0) return S.wear[it.slot] === it.id ? "입는 중" : "보유";
      if (g.type === "level") return "친밀도 " + g.lv;
      if (g.type === "paw") return PAW + g.cost;
      return g.season ? "★ 시즌 한정" : "★ 프리미엄";
    }
    function renderCloset() {
      var ul = $(".pet-closet");
      ul.innerHTML = "";
      ITEMS.forEach(function (it) {
        var owned = S.owned.indexOf(it.id) >= 0, prem = it.get.type === "premium";
        var li = h("li");
        var b = h("button", "pet-item-btn" + (owned ? " owned" : "") + (prem ? " premium" : "") + (S.wear[it.slot] === it.id || trial === it.id ? " on" : ""),
          '<span class="pic">' + art(it) + '</span><span class="nm">' + it.name + '</span><span class="tg">' + tag(it) + "</span>");
        b.type = "button";
        b.dataset.item = it.id;
        li.appendChild(b);
        ul.appendChild(li);
      });
    }
    function closetPick(id) {
      var it = BY_ID[id], g = it.get, owned = S.owned.indexOf(id) >= 0;
      if (owned) {
        trial = null;
        if (S.wear[it.slot] === id) { delete S.wear[it.slot]; say(eul(it.name) + " 벗었어요."); }
        else { S.wear[it.slot] = id; say(I() + " " + eul(it.name) + " 했어요. 잘 어울려요!"); anim(dog, "hop"); }
      } else if (g.type === "paw") {
        if (S.paw >= g.cost) {
          S.paw -= g.cost; S.owned.push(id); S.wear[it.slot] = id; trial = null;
          say("발자국 " + g.cost + "개로 " + eul(it.name) + " 샀어요. 바로 입혀 줬어요.");
          anim(dog, "hop"); hearts(3);
        } else {
          trial = trial === id ? null : id;
          say("발자국이 " + (g.cost - S.paw) + "개 더 필요해요. 돌봄과 공놀이로 모을 수 있어요." + (trial ? " (미리 입어 보는 중)" : ""));
        }
      } else if (g.type === "level") {
        trial = trial === id ? null : id;
        say("친밀도 " + g.lv + "이 되면 선물로 받아요." + (trial ? " (미리 입어 보는 중)" : ""));
      } else {
        trial = trial === id ? null : id;
        S.tried[id] = 1;
        say(trial ? it.name + ", 미리 입어 보는 중이에요. 프리미엄 아이템은 앱 출시 후 구매할 수 있어요." : "체험을 마쳤어요.");
        if (trial) anim(dog, "hop");
      }
      render(); save(S);
    }

    // ---- 앨범
    function renderAlbum() {
      var box = $(".pet-album");
      box.innerHTML = "";
      if (!S.album.length) { box.appendChild(h("p", "pet-empty", "아직 사진이 없어요.")); return; }
      S.album.forEach(function (p) {
        var f = h("figure", "pet-photo");
        var d = h("span", "pet-dog pose-care");
        dressUp(d, p.w);
        var dt = new Date(p.t);
        f.appendChild(d);
        f.appendChild(h("figcaption", "", (dt.getMonth() + 1) + "." + String(dt.getDate()).padStart(2, "0") + (p.trial ? " · 체험" : "")));
        box.appendChild(f);
      });
    }

    // ---- 이름 · 처음부터
    if (input) {
      input.addEventListener("change", function () {
        var v = input.value.replace(/[<>&"']/g, "").trim().slice(0, 6);
        if (!v) { input.value = S.name; return; }
        S.name = v; render(); save(S);
        say("이제 이 아이의 이름은 " + v + (batchim(v) ? "이에요." : "예요."));
      });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
    }
    if (resetBtn) resetBtn.addEventListener("click", function () {
      if (!confirm("처음부터 다시 시작할까요? 발자국, 친밀도, 옷장, 앨범이 모두 지워집니다.")) return;
      S = fresh(); trial = null; save(S); switchTab("care");
    });

    // ---- 시간이 흐르면 (화면을 보고 있을 때만)
    setInterval(function () {
      if (document.hidden || busy) return;
      S.full = clamp(S.full - 0.6); S.mood = clamp(S.mood - 0.5);
      $('[data-bar="full"]').style.width = S.full + "%";
      $('[data-bar="mood"]').style.width = S.mood + "%";
      if (tab === "care" && Date.now() - lastSay > 9000) say(idle());
      save(S);
    }, 4000);

    render();
    say(away > 60 * 6 ? "오랜만이에요! " + I() + " 꼬리를 세차게 흔들어요." : idle());
    save(S);
  }

  document.querySelectorAll('[data-taste="pet"]').forEach(initPet);
})();
