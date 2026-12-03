// 맛보기: 인연록 일주 읽기, 펫 키우기 보리와 인사하기.
// 입력값은 이 페이지 안에서만 계산하며 서버로 보내지 않습니다.
(function () {
  "use strict";

  // ---------------------------------------------------------------- 인연록
  var STEMS = [
    { h: "甲", k: "갑", el: 0, img: "큰 나무", words: ["곧음", "시작", "보살핌"],
      text: "곧게 위로 자라려는 기운입니다. 한 번 정한 방향을 오래 지키고, 곁의 사람에게 그늘이 되어 주곤 합니다. 꺾이기 싫은 마음이 고집으로 보일 때가 있으니, 가끔은 바람에 가지를 맡겨 보아도 좋습니다." },
    { h: "乙", k: "을", el: 0, img: "풀과 덩굴", words: ["유연함", "관계", "끈기"],
      text: "어디서든 틈을 찾아 뻗어 가는 유연한 기운입니다. 부드러워 보이지만 쉽게 끊어지지 않고, 사람과 사람을 잇는 데 능합니다. 기댈 곳을 알아보는 눈이 곧 당신의 힘입니다." },
    { h: "丙", k: "병", el: 1, img: "한낮의 해", words: ["밝음", "표현", "열정"],
      text: "숨김없이 밝게 비추는 기운입니다. 머무는 자리를 환하게 만들고, 생각한 것을 곧장 드러냅니다. 모두를 비추려다 지칠 수 있으니, 해가 지는 시간도 스스로에게 허락해 주세요." },
    { h: "丁", k: "정", el: 1, img: "등불", words: ["섬세함", "집중", "따뜻함"],
      text: "어둠 속에서 한곳을 오래 밝히는 기운입니다. 세심하게 살피고, 한 사람을 깊이 아끼는 마음이 있습니다. 작은 불빛이 멀리서도 보이듯, 조용한 정성은 결국 알려집니다." },
    { h: "戊", k: "무", el: 2, img: "큰 산", words: ["듬직함", "신뢰", "중심"],
      text: "넓고 묵직하게 자리를 지키는 기운입니다. 쉽게 흔들리지 않아 사람들이 기대어 쉬어 갑니다. 움직여야 할 때를 놓치지 않도록, 가끔은 산 너머를 바라보는 일도 필요합니다." },
    { h: "己", k: "기", el: 2, img: "기름진 밭", words: ["돌봄", "실속", "포용"],
      text: "무엇이든 받아 길러 내는 기운입니다. 실속을 챙기고, 사람과 일을 차근차근 가꿉니다. 남을 키우느라 자신의 밭을 비워 두지 않도록 마음을 써 주세요." },
    { h: "庚", k: "경", el: 3, img: "바위와 쇠", words: ["결단", "의리", "추진"],
      text: "단단하고 결단이 빠른 기운입니다. 옳다고 믿는 일에 망설이지 않고, 맺고 끊음이 분명합니다. 그 단단함이 날이 되지 않도록, 말에 조금의 온기를 더하면 좋습니다." },
    { h: "辛", k: "신", el: 3, img: "다듬은 보석", words: ["안목", "기준", "품위"],
      text: "작은 것도 빛나게 다듬는 기운입니다. 아름다움과 정확함에 예민하고, 자기만의 기준이 뚜렷합니다. 스스로를 너무 엄하게 깎지 않아도 이미 충분히 빛납니다." },
    { h: "壬", k: "임", el: 4, img: "큰 강", words: ["지혜", "포용", "자유"],
      text: "넓게 흐르며 많은 것을 품는 기운입니다. 생각의 폭이 크고, 낯선 곳으로 나아가는 데 두려움이 적습니다. 흐름이 너무 빨라질 때는 잠시 고여 깊어지는 시간을 가져 보세요." },
    { h: "癸", k: "계", el: 4, img: "이슬과 빗물", words: ["직관", "배려", "깊이"],
      text: "조용히 스며 만물을 적시는 기운입니다. 직관이 밝고, 드러나지 않게 사람을 돕습니다. 마음속 생각을 조금 더 말로 꺼내면, 당신의 깊이가 더 잘 전해집니다." },
  ];
  var BRANCHES = [
    ["子", "자", "깊은 밤"], ["丑", "축", "언 땅의 새벽"], ["寅", "인", "이른 봄"], ["卯", "묘", "봄날 아침"],
    ["辰", "진", "봄비 그친 들녘"], ["巳", "사", "초여름 오전"], ["午", "오", "한여름 한낮"], ["未", "미", "여름 오후"],
    ["申", "신", "초가을"], ["酉", "유", "가을 저녁"], ["戌", "술", "늦가을"], ["亥", "해", "초겨울 밤"],
  ];
  var ELEMENTS = ["목", "화", "토", "금", "수"];
  // 오늘 일간의 오행이 나의 오행과 어떤 관계인지 (오늘 − 나) mod 5
  var TODAY = [
    "나와 닮은 기운의 날입니다. 곁의 사람과 함께할 때 힘이 납니다.",
    "내가 만들어 내는 날입니다. 생각을 말과 손으로 꺼내 보기 좋습니다.",
    "거두는 날입니다. 미뤄 둔 일을 정리하고 실속을 챙기기 좋습니다.",
    "다잡는 날입니다. 약속과 규칙을 지키는 일이 평소보다 빛납니다.",
    "받는 날입니다. 배우고 쉬며 채우는 시간이 잘 맞습니다.",
  ];

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function pillar(y, m, d) {
    var n = jdn(y, m, d);
    return { s: (n + 9) % 10, b: (n + 1) % 12 };
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function initSaju(root) {
    var form = root.querySelector("form");
    var ys = form.elements.y, ms = form.elements.m, ds = form.elements.d;
    var out = root.querySelector(".saju-out");
    var thisYear = new Date().getFullYear();
    for (var y = thisYear; y >= 1930; y--) ys.add(new Option(y + "년", y, false, y === 1995));
    for (var m = 1; m <= 12; m++) ms.add(new Option(m + "월", m));
    function fillDays() {
      var keep = +ds.value || 1, max = new Date(+ys.value, +ms.value, 0).getDate();
      ds.length = 0;
      for (var d = 1; d <= max; d++) ds.add(new Option(d + "일", d, false, d === Math.min(keep, max)));
    }
    ys.addEventListener("change", fillDays);
    ms.addEventListener("change", fillDays);
    fillDays();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var p = pillar(+ys.value, +ms.value, +ds.value);
      var st = STEMS[p.s], br = BRANCHES[p.b];
      var now = new Date(), t = pillar(now.getFullYear(), now.getMonth() + 1, now.getDate());
      var ts = STEMS[t.s];

      out.textContent = "";
      var head = el("div", "saju-head");
      var hj = el("p", "saju-hanja");
      hj.appendChild(el("span", "", st.h));
      hj.appendChild(el("span", "", br[0]));
      var meta = el("div", "saju-meta");
      meta.appendChild(el("p", "saju-name", st.k + br[1] + " 일주"));
      meta.appendChild(el("p", "saju-img", br[2] + "의 " + st.img));
      var ul = el("ul", "saju-words");
      st.words.forEach(function (w) { ul.appendChild(el("li", "", w)); });
      meta.appendChild(ul);
      head.appendChild(hj);
      head.appendChild(meta);
      out.appendChild(head);
      out.appendChild(el("p", "saju-text", st.text));
      var today = el("p", "saju-today");
      today.appendChild(el("b", "", "오늘 · " + ts.h + BRANCHES[t.b][0] + "일"));
      today.appendChild(document.createTextNode(TODAY[(ts.el - st.el + 5) % 5]));
      out.appendChild(today);
      out.hidden = false;
      root.classList.add("done");
      form.querySelector("button").textContent = "다시 읽기";
    });
  }

  // ---------------------------------------------------------------- 펫
  function hasBatchim(name) {
    var c = name.charCodeAt(name.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return false;
    return (c - 0xac00) % 28 !== 0;
  }
  var todayKey = function () { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  var store = {
    get: function (k, f) { try { var v = localStorage.getItem("taste_pet_" + k); return v == null ? f : v; } catch (e) { return f; } },
    set: function (k, v) { try { localStorage.setItem("taste_pet_" + k, v); } catch (e) {} },
  };

  function initPet(root) {
    var dog = root.querySelector(".pet-dog");
    var bone = root.querySelector(".pet-bone");
    var bubble = root.querySelector(".pet-bubble");
    var hearts = root.querySelector(".pet-hearts");
    var status = root.querySelector(".pet-status");
    var nameEl = root.querySelector(".pet-name");
    var daysEl = root.querySelector(".pet-days");
    var dots = root.querySelectorAll(".pet-dots i");
    var treatBtn = root.querySelector('[data-act="treat"]');
    var callBtn = root.querySelector('[data-act="call"]');
    var input = root.querySelector(".pet-rename input");
    var MAX = 3, busy = false, timer;

    var first = +store.get("first", 0);
    if (!first) { first = Date.now(); store.set("first", first); }
    daysEl.textContent = "함께한 지 " + (Math.floor((Date.now() - first) / 864e5) + 1) + "일";

    var name = store.get("name", "보리");
    var fed = store.get("day", "") === todayKey() ? +store.get("fed", 0) : 0;
    var I = function () { return name + (hasBatchim(name) ? "이" : "가"); };

    function render() {
      nameEl.textContent = name;
      input.value = name;
      callBtn.textContent = name + (hasBatchim(name) ? "아" : "야");
      dots.forEach(function (d, i) { d.classList.toggle("on", i < fed); });
      if (fed >= MAX) { treatBtn.textContent = "내일 또 만나요"; treatBtn.disabled = true; }
    }
    function say(text) { status.textContent = text; }
    function pose(p) { dog.classList.remove("pose-call", "pose-care"); dog.classList.add("pose-" + p); }
    function hop() { dog.classList.remove("hop"); void dog.offsetWidth; dog.classList.add("hop"); }
    function love(n) {
      for (var i = 0; i < n; i++) {
        var h = el("span", "", "♥");
        h.style.left = 30 + Math.random() * 40 + "%";
        h.style.animationDelay = i * 0.18 + "s";
        hearts.appendChild(h);
        setTimeout(function (x) { x.remove(); }.bind(null, h), 1800 + i * 180);
      }
    }
    function settle(ms, text) {
      clearTimeout(timer);
      timer = setTimeout(function () { pose("call"); bubble.hidden = true; busy = false; if (text) say(text); }, ms);
    }

    treatBtn.addEventListener("click", function () {
      if (busy || fed >= MAX) return;
      busy = true;
      bone.classList.remove("drop", "eat");
      void bone.offsetWidth;
      bone.classList.add("drop");
      setTimeout(function () {
        pose("care"); hop(); love(3);
        bone.classList.add("eat");
        fed++; store.set("fed", fed); store.set("day", todayKey());
        say(fed >= MAX ? "배가 불렀어요. " + I() + " 기분 좋게 꼬리를 흔들어요." : I() + " 꼬리로 답해요. 고마워!");
        render();
        settle(1600);
      }, 650);
    });

    callBtn.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      dog.classList.add("turn");
      setTimeout(function () {
        dog.classList.remove("turn");
        hop();
        bubble.textContent = "멍!";
        bubble.hidden = false;
        say(I() + " 고개를 돌려 당신을 바라봐요.");
        settle(1500);
      }, 260);
    });

    dog.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      pose("care"); love(2);
      say("쓰다듬어 주자 " + I() + " 눈을 가늘게 떠요.");
      settle(1300);
    });

    input.addEventListener("change", function () {
      var v = input.value.replace(/[<>&"']/g, "").trim().slice(0, 6);
      if (!v) { input.value = name; return; }
      name = v; store.set("name", name); render();
      say("이제 이 아이의 이름은 " + name + (hasBatchim(name) ? "이에요." : "예요."));
    });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });

    render();
  }

  document.querySelectorAll('[data-taste="saju"]').forEach(initSaju);
  document.querySelectorAll('[data-taste="pet"]').forEach(initPet);
})();
