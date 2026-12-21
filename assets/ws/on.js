// 화면이 그려지기 전에 WS-02 모양을 켠다(깜빡임 없이). 끈 사람(localStorage ws02 의 off)에게는 켜지 않는다
try { var d = document.documentElement; if (!/"off":true/.test(localStorage.getItem("ws02") || "")) { d.classList.add("ws"); if (/"main":"win"/.test(sessionStorage.getItem("ws02s") || "")) d.classList.add("ws-win"); } } catch (e) { document.documentElement.classList.add("ws"); }
