// 구매 창과 구매 확인. 값과 결제 확인은 모두 주문 서버가 한다. 여기서는 묻고 보여 주기만 한다
const API = ["localhost", "127.0.0.1"].includes(location.hostname) ? "http://127.0.0.1:3391/ws02" : "https://white.leessilab.com/ws02";
const ask = async (path, body) => { const r = await fetch(API + path, body ? { method: "POST", body: JSON.stringify(body) } : {}), v = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(v.error || ""), { status: r.status }); return v; };
const form = document.querySelector("#buy"), done = document.querySelector("#done");
if (form) {
  const go = form.querySelector(".go"), say = form.querySelector(".say"), tell = (t, bad) => { say.textContent = t; say.classList.toggle("bad", !!bad); }, ready = () => { go.disabled = false; go.textContent = "9,900원 결제하기"; };
  ask("/status").then((v) => { if (v.open) ready(); else tell("아직 설치 파일을 만들고 있어 판매 전입니다. 다 되면 여기서 바로 살 수 있습니다."); }).catch(() => tell("지금은 결제를 받을 수 없습니다. 잠시 뒤에 다시 들러 주십시오."));
  form.onsubmit = async (e) => {
    e.preventDefault(); if (go.disabled) return; go.disabled = true; go.textContent = "결제창을 여는 중"; tell("");
    try { const v = await ask("/order", { email: form.email.value, phone: form.phone.value, agree: form.agree.checked }); location.href = v.url; }
    catch (x) { ready(); tell(x.message && x.status ? x.message : "연결이 되지 않았습니다. 잠시 뒤에 다시 시도해 주십시오.", true); }
  };
  addEventListener("pageshow", (e) => { if (e.persisted) ready(); }); // 결제창에서 뒤로 돌아왔을 때
}
if (done) {
  const id = location.hash.slice(1), state = done.querySelector(".state"), why = done.querySelector(".why"), go = done.querySelector(".go"), show = (a, b = "", ok) => { state.textContent = a; why.textContent = b; go.hidden = !ok; }, call = "1668-4355로 전화하시면 바로 확인해 드립니다."; let n = 0;
  const look = async () => {
    let v; try { v = await ask("/order?o=" + id); } catch (e) { if (e.status === 404) return show("주문을 찾지 못했습니다.", "메일로 받은 주소를 그대로 열어 주십시오. " + call); v = { state: "wait" }; }
    if (v.state === "paid") { if (!v.ready) return show("결제가 확인되었습니다.", "설치 파일을 준비하고 있습니다. " + call); go.href = `${API}/get?o=${id}`; const pc = /Windows/.test(navigator.userAgent) ? "" : "이 파일은 Windows 11 PC에서 쓰는 것입니다. 메일로 받은 주소를 PC에서 열어 주십시오. "; return show("결제가 확인되었습니다.", pc + (v.got ? "이미 내려받으셨습니다. 다시 받으실 수 있습니다." : "내려받기를 시작하면 마음이 바뀌어 취소하는 것은 제한됩니다. 이 주소는 메일로도 보내 드립니다."), true); }
    if (v.state === "canceled") return show("취소된 주문입니다.", "돈은 결제하신 카드로 돌아갑니다."); if (v.state === "void") return show("결제가 이루어지지 않았습니다.", "구매 쪽에서 다시 시도해 주십시오.");
    if (++n < 40) return setTimeout(look, n < 10 ? 1500 : 5000); show("아직 결제를 확인하지 못했습니다.", "결제를 마치셨다면 잠시 뒤에 이 쪽을 다시 열어 주십시오. " + call);
  };
  if (/^[0-9a-f]{32}$/.test(id)) look(); else show("주문을 찾지 못했습니다.", "메일로 받은 주소를 그대로 열어 주십시오. " + call);
}
