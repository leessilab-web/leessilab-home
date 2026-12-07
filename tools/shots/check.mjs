// 번역 페이지 점검: PC 1280 · 휴대폰 390 에서 가로 넘침, 깨진 그림, 비어 있는 글 찾기. 먼저 node tools/serve.mjs
import { launch, sleep } from "./lib.mjs";
const codes = process.argv.slice(2);
const subs = ["", "projects/trade/", "guide/", "story/", "lab/", "about/"];
const b = await launch(9488);
let bad = 0;
for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
  await b.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: m });
  for (const c of codes) for (const s of subs) {
    await b.go(`http://localhost:4173/${c}/${s}`, 700);
    const r = await b.ev(`document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager'); await sleep(900);
      const over=[...document.querySelectorAll('main *, header *, footer *')].filter(e=>{const q=e.getBoundingClientRect(); return q.width>0 && (q.right>window.innerWidth+1||q.left<-1) && !e.closest('.subnav,.hero-scene,svg,.lang ul,.skip,.h-art,.scene')}).slice(0,3).map(e=>e.tagName+'.'+e.className+':'+Math.round(e.getBoundingClientRect().right));
      return {sw:document.documentElement.scrollWidth, iw:window.innerWidth, broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')), over, h1:(document.querySelector('h1')||{}).innerText, len:document.body.innerText.length}`);
    if (r.sw > r.iw + 1 || r.broken.length || r.over.length || !r.h1 || r.len < 400) { bad++; console.log(w, c, s || "(home)", JSON.stringify(r)); }
  }
}
console.log("checked", codes.length * subs.length * 2, "bad", bad);
b.close(); await sleep(300); process.exit(0);
