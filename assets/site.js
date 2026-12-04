// 사이트 공통 움직임
// 1) 스크롤하면 내용이 천천히 나타남 (목록은 한 칸씩 차례로)
// 2) 마우스 커서: 램프 빛 점 + 따라오는 고리, 고리에서 잔잔하게 퍼지는 물결, 누르면 크게 울림
// 3) 어두운 구역: 마우스를 따라 움직이는 조명, 떠다니는 먼지 빛
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------------------------------------------------------- 1) 나타나기
  var STAGGER = ".h-steps, .info-cards, .c-cards, .hl-grid, .shots, .screens, .rows, .pn-points, .shop-grid, .steps, .kv.info, .items, .roadmap, .plans";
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
    if (sec.matches(".hero3, .presale-hero, .app-hero")) {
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
  var mx = -100, my = -100, rx = -100, ry = -100, shown = false;
  addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; rx = mx; ry = my; document.documentElement.classList.add("cur-on"); }
    var t = e.target;
    var hot = t.closest && t.closest("a, button, label, select, summary, [role=tab], video, .zoom");
    ring.classList.toggle("hot", !!hot);
    var txt = t.closest && t.closest("input, textarea, [contenteditable]");
    document.documentElement.classList.toggle("cur-text", !!txt);
    var dk = t.closest && t.closest(".dark, .dark-card, .dark-pn, .dark-tile, .site-footer");
    ring.classList.toggle("on-dark", !!dk); dot.classList.toggle("on-dark", !!dk);
  }, { passive: true });
  document.addEventListener("mouseleave", function () { document.documentElement.classList.remove("cur-on"); shown = false; });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
    requestAnimationFrame(loop);
  })();
  // 누르면 울림: 고리 두 개가 크게 퍼짐
  addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    ring.classList.add("press");
    for (var k = 0; k < 2; k++) {
      var w = document.createElement("span"); w.className = "cur-wave" + (ring.classList.contains("on-dark") ? " on-dark" : "");
      w.style.left = e.clientX + "px"; w.style.top = e.clientY + "px"; w.style.animationDelay = (k * 0.14) + "s";
      document.body.appendChild(w);
      setTimeout(function (n) { return function () { n.remove(); }; }(w), 1300);
    }
  });
  addEventListener("pointerup", function () { ring.classList.remove("press"); });

})();
