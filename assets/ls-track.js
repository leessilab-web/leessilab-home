// 유입 기록 (정적 페이지용, 2026-12-06): 검색용 페이지(tools/seo-pages.mjs)와 회사 홈페이지(leessilab-home)에 그대로 넣음.
// 앱 쪽 같은 일: frontend_react/src/workspace/market/track.js. 사람을 알아보는 값은 보내지 않음 (기록 서버가 날마다 바뀌는 해시만 씀)
// data-site="seo"|"home". 홈페이지에서는 앱으로 가는 링크에 첫 유입(ls_ft)을 붙여 넘김
(function () {
  var S = "https://leessilab-signal.bori-ai-server.workers.dev/t", K = "leessi.ft", el = document.currentScript, site = (el && el.getAttribute("data-site")) || "seo";
  // leessi.notrack: 운영자 기기 (앱에 운영자로 로그인하면 켜짐, 같은 주소 app.leessilab.com 의 검색용 페이지도 제외). 홈페이지는 주소에 ?lsnotrack=1 을 한 번 붙여 열면 그 기기 제외
  try { if (/[?&]lsnotrack=1/.test(location.search)) localStorage.setItem("leessi.notrack", "1"); if (localStorage.getItem("leessi.notrack") === "1") return; } catch (e) { /* 저장 불가 */ }
  try { if (navigator.doNotTrack === "1") return; if (/[?&]lsdebug=1/.test(location.search)) sessionStorage.setItem("lsdebug", "1"); } catch (e) { return; }
  // 2026-12-06: 방문 기록은 바로 보냄(익명 집계). 브라우저에 첫 유입 저장·탭 표시는 처리방침 개정 시행일(2026-12-13 한국 0시)부터
  var full = Date.now() >= Date.parse("2026-12-10T15:00:00Z");
  var u = new URLSearchParams(location.search), t = { s: u.get("utm_source") || "", m: u.get("utm_medium") || "", c: u.get("utm_campaign") || "", ct: u.get("utm_content") || "", tm: u.get("utm_term") || "" };
  var C = [["gclid", "g"], ["gbraid", "g"], ["wbraid", "g"], ["msclkid", "ms"], ["fbclid", "f"], ["ttclid", "tt"], ["li_fat_id", "li"]];
  for (var i = 0; i < C.length; i++) if (u.has(C[i][0])) { t.clk = C[i][1]; break; }
  try { var r = document.referrer ? new URL(document.referrer) : null; if (r && r.hostname !== location.hostname && !(site === "home" && /(^|\.)leessilab\.com$/.test(r.hostname))) t.ref = r.origin + r.pathname; } catch (e) {}
  var cur = t.s || t.m || t.c || t.clk || t.ref ? t : null, ft = null;
  if (full) try { ft = JSON.parse(localStorage.getItem(K) || "null"); if (ft && Date.now() - ft.at > 90 * 864e5) ft = null; } catch (e) {}
  if (full && !ft && cur) { ft = { s: t.s, m: t.m, c: t.c, ct: t.ct, clk: t.clk, ref: t.ref, site: site, at: Date.now() }; try { localStorage.setItem(K, JSON.stringify(ft)); } catch (e) {} }
  var L = String(navigator.language || "").slice(0, 2), F = ft ? { s: ft.s, m: ft.m, c: ft.c, ct: ft.ct, clk: ft.clk, ref: ft.ref, site: ft.site } : cur;
  var post = function (k) { var body = JSON.stringify({ k: k, site: site, path: location.pathname, l: L, t: k === "land" ? cur : null, ft: F }); try { navigator.sendBeacon ? navigator.sendBeacon(S, new Blob([body], { type: "text/plain" })) : fetch(S, { method: "POST", body: body, keepalive: true }); } catch (e) {} };
  try { if (!full || !sessionStorage.getItem("leessi.landed")) { if (full) sessionStorage.setItem("leessi.landed", "1"); post("land"); } } catch (e) {}
  // 제대로 본 사람 (2026-12-07): 화면이 보이는 채로 10초가 지나거나 스크롤·누르기를 하면 한 번만 (서버가 하루 한 번으로 셈)
  (function () {
    var done = false, seen = 0, t0 = Date.now(), last = document.visibilityState === "visible" ? t0 : 0, ev = ["scroll", "pointerdown", "keydown"], tm;
    var act = function () { if (Date.now() - t0 > 1500) fire(); };
    function fire() { if (done) return; done = true; clearInterval(tm); for (var i = 0; i < ev.length; i++) window.removeEventListener(ev[i], act, true); post("stay"); }
    tm = setInterval(function () { var v = document.visibilityState === "visible"; if (v && last) seen += Date.now() - last; last = v ? Date.now() : 0; if (seen >= 10000) fire(); }, 1000);
    for (var i = 0; i < ev.length; i++) window.addEventListener(ev[i], act, true);
  })();
  ft = ft || cur;   // 시행일 전에는 이번 방문 경로를 앱으로 넘김
  if (site !== "home" || !ft) return;
  // 홈페이지 → 앱: 첫 유입을 주소로 넘김 (도메인이 달라 브라우저 저장 공간을 같이 못 씀)
  var pass = btoa(unescape(encodeURIComponent(JSON.stringify({ s: ft.s, m: ft.m, c: ft.c, ct: ft.ct, clk: ft.clk, ref: ft.ref, site: ft.site })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    try { var h = new URL(a.href); if (h.hostname !== "app.leessilab.com" || h.searchParams.has("ls_ft")) return; h.searchParams.set("ls_ft", pass); a.href = h.toString(); } catch (x) {}
  }, true);
})();
