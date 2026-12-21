// AI 가 올린 화면 조각(모래 상자 안)에 넣는다. 이 안의 손짓(누르기·끌기·글쇠)을 바깥 첫 화면에 알려 WS-02 소리가 나게 하고, 포인터 모양을 맞춘다.
// 바깥은 white.leessilab.com 의 첫 화면뿐이고(서버가 그렇게 막는다) 보내는 것은 글쇠 자리 이름과 포인터 자리뿐이다. free.py 가 올릴 때 넣는다.
(function () {
  if (parent === self) return; var B = document.currentScript.src.replace(/[^/]*$/, ""), H = document.documentElement;
  var say = function (t, a) { try { parent.postMessage(Object.assign({ ws02: 1, t: t }, a), "*"); } catch (e) { } }, on = function (n, f, o) { addEventListener(n, f, o || true); };
  var st = document.createElement("style"); st.textContent = "html.ws,html.ws *{cursor:url(" + B + "c_arrow-32.png) 1 1,auto}html.ws :is(a,button,summary,select,label,[role=button],[data-wsc=hand]){cursor:url(" + B + "c_hand-32.png) 12 3,pointer!important}html.ws [data-wsc=all]{cursor:url(" + B + "c_all-32.png) 16 16,move!important}html.ws :is(input,textarea,[contenteditable]){cursor:url(" + B + "c_ibeam-32.png) 16 16,text!important}"; (document.head || H).appendChild(st);
  var CUR = { pointer: "hand", grab: "all", grabbing: "all", move: "all" };
  on("mouseover", function (e) { var t = e.target; if (!H.classList.contains("ws") || !t.dataset || t.dataset.wsc) return; H.classList.remove("ws"); var k = CUR[getComputedStyle(t).cursor]; H.classList.add("ws"); if (k) t.dataset.wsc = k; });
  on("message", function (e) { if (e.source === parent && e.data && e.data.ws02 === 1) H.classList.toggle("ws", !!e.data.on); });
  on("keydown", function (e) { if (!e.repeat && e.code) say("kd", { code: e.code, save: (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey }); }); on("keyup", function (e) { if (e.code) say("ku", { code: e.code }); });
  var d = false;
  on("pointerdown", function (e) { if (e.pointerType !== "touch") { d = true; say("pd", { x: e.clientX, y: e.clientY }); } });
  on("pointermove", function (e) { if (d && e.pointerType !== "touch") { if (!(e.buttons & 7)) { d = false; say("pu"); } else say("pm", { x: e.clientX, y: e.clientY }); } }, { capture: true, passive: true });
  on("pointerup", function (e) { if (d && e.pointerType !== "touch") { d = false; say("pu"); } });
  on("touchstart", function (e) { say("pd", { x: e.touches[0].clientX, y: e.touches[0].clientY }); }, { capture: true, passive: true });
  on("touchmove", function (e) { say("pm", { x: e.touches[0].clientX, y: e.touches[0].clientY }); }, { capture: true, passive: true });
  on("touchend", function () { say("pu"); }, { capture: true, passive: true }); on("touchcancel", function () { say("pu"); }, { capture: true, passive: true });
  say("hi");
})();
