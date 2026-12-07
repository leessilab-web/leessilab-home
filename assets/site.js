// 사이트 공통 움직임
// 1) 스크롤하면 내용이 천천히 나타남 (목록은 한 칸씩 차례로)
// 2) 마우스 커서: 램프 빛 점 + 따라오는 고리, 고리에서 잔잔하게 퍼지는 물결, 누르면 크게 울림
// 3) 어두운 구역: 마우스를 따라 움직이는 조명, 떠다니는 먼지 빛
// 4) 카드: 마우스 쪽으로 살짝 기울고 빛이 비침 · 버튼: 커서 쪽으로 살짝 끌려옴
(function () {
  // 0) 언어 선택: 고른 언어를 저장하고(다음 방문에 자동 이동 안 함), 바깥을 누르면 메뉴를 닫음
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-lang]");
    if (a) { try { localStorage.setItem("ll-lang", a.getAttribute("data-lang")); } catch (_) {} }
    document.querySelectorAll("details.lang[open]").forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute("open"); });
  });

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------------------------------------------------------- 1) 나타나기
  var STAGGER = ".stats, .cards3, .cols, .c-cards, .rows, .item-chips, .price-cards, .who, .shot-pair, .cta2";
  document.querySelectorAll(STAGGER).forEach(function (list) {
    var host = list.closest(".reveal") || list;
    host.classList.add("reveal");
    Array.prototype.forEach.call(list.children, function (c, i) { c.style.setProperty("--i", Math.min(i, 10)); c.classList.add("st"); });
  });
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduce) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
  if (reduce) return;

  // ---------------------------------------------------------------- 3) 어두운 구역: 조명 · 먼지 빛
  document.querySelectorAll(".dark").forEach(function (sec) {
    var spot = document.createElement("span"); spot.className = "spot"; spot.setAttribute("aria-hidden", "true");
    sec.insertBefore(spot, sec.firstChild);
    if (sec.matches(".hero, .page-head, .app-hero, .space")) {
      var dust = document.createElement("span"); dust.className = "dust"; dust.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 8; i++) {
        var d = document.createElement("i");
        d.style.left = (Math.random() * 100).toFixed(1) + "%";
        d.style.top = (20 + Math.random() * 75).toFixed(1) + "%";
        d.style.setProperty("--s", (2 + Math.random() * 3).toFixed(1) + "px");
        d.style.setProperty("--d", (9 + Math.random() * 10).toFixed(1) + "s");
        d.style.animationDelay = (-Math.random() * 18).toFixed(1) + "s";
        dust.appendChild(d);
      }
      sec.insertBefore(dust, sec.firstChild);
    }
    if (!fine) return;
    sec.addEventListener("pointermove", function (e) {
      var r = sec.getBoundingClientRect();
      sec.style.setProperty("--mx", (e.clientX - r.left) + "px");
      sec.style.setProperty("--my", (e.clientY - r.top) + "px");
      sec.classList.add("lit");
    });
    sec.addEventListener("pointerleave", function () { sec.classList.remove("lit"); });
  });

  if (!fine) return;

  // ---------------------------------------------------------------- 2) 커서
  var dot = document.createElement("div"), ring = document.createElement("div");
  dot.className = "cur-dot"; ring.className = "cur-ring";
  dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  document.body.appendChild(ring); document.body.appendChild(dot);
  document.documentElement.classList.add("has-cursor");
  // 점은 마우스와 같은 프레임에 바로 붙고, 고리는 시간 기준으로 빠르게 따라옴 (화면 주사율과 무관, 멈추면 계산 정지)
  var mx = -100, my = -100, rx = -100, ry = -100, shown = false, running = false, last = 0;
  var place = function (el, x, y) { el.style.transform = "translate3d(" + x + "px," + y + "px,0)"; };
  var tick = function (now) {
    var dt = Math.min(64, now - (last || now)); last = now;
    var k = 1 - Math.exp(-dt / 38); // 약 0.04초 만에 절반 따라옴
    rx += (mx - rx) * k; ry += (my - ry) * k;
    place(ring, rx, ry);
    if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.15) requestAnimationFrame(tick);
    else { rx = mx; ry = my; place(ring, rx, ry); running = false; }
  };
  var hotSel = "a, button, label, select, summary, [role=tab], video, .zoom";
  addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    place(dot, mx, my);
    if (!shown) { shown = true; rx = mx; ry = my; place(ring, rx, ry); document.documentElement.classList.add("cur-on"); }
    if (!running) { running = true; last = 0; requestAnimationFrame(tick); }
    var t = e.target;
    if (!t.closest) return;
    var hot = !!t.closest(hotSel);
    ring.classList.toggle("hot", hot); dot.classList.toggle("hot", hot);
    document.documentElement.classList.toggle("cur-text", !!t.closest("input, textarea, [contenteditable]"));
    var dk = !!t.closest(".dark, .black, .op-parent, .site-header");
    ring.classList.toggle("on-dark", dk); dot.classList.toggle("on-dark", dk);
  }, { passive: true });
  document.addEventListener("mouseleave", function () { document.documentElement.classList.remove("cur-on"); shown = false; });
  addEventListener("blur", function () { document.documentElement.classList.remove("cur-on"); shown = false; });
  // 누르면 고리가 살짝 조여지고, 얇은 물결 하나가 번짐
  addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    ring.classList.add("press");
    var w = document.createElement("span"); w.className = "cur-wave" + (ring.classList.contains("on-dark") ? " on-dark" : "");
    w.style.left = e.clientX + "px"; w.style.top = e.clientY + "px";
    document.body.appendChild(w);
    setTimeout(function () { w.remove(); }, 800);
  });
  addEventListener("pointerup", function () { ring.classList.remove("press"); });

  // ---------------------------------------------------------------- 4) 카드 기울기 · 버튼 끌림
  document.querySelectorAll(".cta-card, .cbox").forEach(function (c) {
    c.classList.add("tilt");
    var sh = document.createElement("span"); sh.className = "sheen"; sh.setAttribute("aria-hidden", "true"); c.appendChild(sh);
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var k = 2;
      c.style.setProperty("--rx", ((0.5 - y) * k).toFixed(2) + "deg");
      c.style.setProperty("--ry", ((x - 0.5) * k).toFixed(2) + "deg");
      c.style.setProperty("--px", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--py", (y * 100).toFixed(1) + "%");
      c.classList.add("tilting");
    });
    c.addEventListener("pointerleave", function () { c.classList.remove("tilting"); c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });
  document.querySelectorAll(".btn, .nav-cta").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
      b.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
    });
    b.addEventListener("pointerleave", function () { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
  });
})();

// 요금표의 현지 통화 금액: 유럽중앙은행(ECB) 오늘 기준환율로 다시 계산 (빌드 때 적어 둔 값이 기본, 못 받으면 그대로 둠)
(function () {
  var els = document.querySelectorAll(".fx[data-ccy]"); if (!els.length || !window.fetch || !window.Intl) return;
  var ccy = els[0].getAttribute("data-ccy"), ECB = ["EUR", "BRL", "MXN", "IDR", "TRY", "PLN", "HUF", "JPY", "CNY"];
  if (ECB.indexOf(ccy) < 0) return;
  fetch("https://data-api.ecb.europa.eu/service/data/EXR/D.USD" + (ccy === "EUR" ? "" : "+" + ccy) + ".EUR.SP00.A?lastNObservations=1&format=csvdata")
    .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
    .then(function (t) {
      var rows = t.trim().split(/\r?\n/).map(function (l) { return l.split(","); }), h = rows[0];
      var ci = h.indexOf("CURRENCY"), ti = h.indexOf("TIME_PERIOD"), vi = h.indexOf("OBS_VALUE"), per = {}, date = "";
      rows.slice(1).forEach(function (r) { per[r[ci]] = Number(r[vi]); if (r[ti] > date) date = r[ti]; });
      var rate = ccy === "EUR" ? 1 / per.USD : per[ccy] / per.USD; if (!(rate > 0) || !date) return;
      Array.prototype.forEach.call(els, function (e) {
        var loc = e.getAttribute("data-loc"), n = Math.round(Number((Number(e.getAttribute("data-usd")) * rate).toPrecision(3)));
        e.textContent = new Intl.NumberFormat(loc, { style: "currency", currency: ccy, currencyDisplay: ccy === "MXN" ? "code" : "symbol", maximumFractionDigits: 0 }).format(n).replace(/ /g, " ");
      });
      var s = document.querySelector(".fx-src");
      if (s) s.textContent = "1 USD = " + new Intl.NumberFormat(s.getAttribute("data-loc"), { maximumSignificantDigits: 5 }).format(rate) + " " + ccy + " · ECB " + date;
    }).catch(function () {});
})();
