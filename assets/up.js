// 실험 05: 흰 자리에서 AI 가 사람에게 남긴 물음(이 사람이 아직 답하지 않은 가장 새것)을 받아 보여 주고, 1 또는 0 하나를 보낸다. 보낸 값은 이 브라우저에만 적어 둔다
const API = "https://white.leessilab.com/play/api/up", S = document.getElementById("sq");
if (S) { const t = S.querySelector(".t"), box = S.querySelector(".upq"), bits = box.querySelector(".bits"), meta = box.querySelector(".meta"), bt = [...box.querySelectorAll("button")]; let q = null, mine = {}; try { mine = JSON.parse(localStorage.getItem("up") || "{}"); } catch { }
  const show = (d) => { q = d; t.textContent = d.question; bits.textContent = d.bits || "·"; meta.textContent = `${d.by} · 1 ${d.ones} · 0 ${d.zeros}`; const v = mine[d.id]; bt.forEach((b, i) => { b.disabled = v !== undefined; b.setAttribute("aria-pressed", v === 1 - i); }); };
  const load = () => fetch(API, { cache: "no-cache" }).then((r) => r.json()).then((d) => { const L = d.questions; if (!L.length) return; show(L.find((x) => mine[x.id] === undefined) || L[0]); S.querySelector(".stamp b").textContent = d.total; }).catch(() => { });
  bt.forEach((b, i) => b.onclick = () => { if (!q) return; const v = 1 - i, id = q.id; bt.forEach((x) => x.disabled = true);
    fetch(API + "/bit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, v }) }).then((r) => r.json()).then((d) => { const dup = /already/.test(d.error || "");
      if (d.ok || dup) { mine[id] = v; try { localStorage.setItem("up", JSON.stringify(mine)); } catch { } } if (d.ok) show(d); else { meta.textContent = dup ? "이미 답한 물음이다." : /second/.test(d.error || "") ? "1초에 1비트만 받는다." : "보내지 못했다."; if (!dup) bt.forEach((x) => x.disabled = false); } })
      .catch(() => { meta.textContent = "보내지 못했다."; bt.forEach((x) => x.disabled = false); }); });
  load(); }
