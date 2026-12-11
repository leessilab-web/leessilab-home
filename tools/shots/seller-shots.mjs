// 셀러 시연 화면을 새로 찍어 assets/guide, assets/features, assets/trade 에 덮어씁니다 (헤드리스 Edge 하나, 끝나면 닫음)
import { launch, PROTO, sleep } from "./lib.mjs";
import { writeFileSync } from "node:fs";
const A = "D:/이씨연구실/클로드/leessilab-home/assets/";
const only = process.argv.slice(2);
const want = (k) => !only.length || only.includes(k);
const b = await launch(9482);
const login = async (lang) => {
  await b.go(PROTO, 3000); await b.ev(`localStorage.clear()`); await b.go(PROTO, 3000);
  await b.ev(`const s=langSel(); setv(s,'ko'); await sleep(1500); click('가입'); await sleep(600); clickStarts('팔고'); await sleep(500); click('다음'); await sleep(1500); click('시연 계정 채우기'); await sleep(400)`);
  await b.realClick("로그인"); await sleep(4000);
};
const nav = (n) => b.ev(`const x=[...document.querySelectorAll('nav button, nav a, header button, header a')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(n)})); if(!x) throw new Error('nav ${n}'); x.click(); await sleep(1800); clean(); await sleep(300)`);
const more = async (n) => { await nav("더보기"); await b.ev(`const x=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(n)})&&!x.closest('nav')||x.textContent.trim()===${JSON.stringify(n)}); if(!x) throw new Error('more ${n}'); x.click(); await sleep(2200); clean(); await sleep(300)`); };
const step = async (name, f) => { try { await f(); } catch (e) { console.log("FAIL", name, e.message.slice(0, 160)); } };
// 1) 로그인 첫 화면 (한국어 · 영어)
if (want("app")) {
  await b.go(PROTO, 3000); await b.ev(`localStorage.clear()`); await b.go(PROTO, 3000);
  for (const [lang, file] of [["ko", "trade/app-ko.png"], ["en", "trade/app-en.png"]]) {
    await b.ev(`const s=langSel(); setv(s,${JSON.stringify(lang)}); await sleep(1500); clean(); await sleep(300)`);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
    await sleep(800);
    const r = await b.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(A + file, Buffer.from(r.result.data, "base64")); console.log("saved", file);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1600 / 1440, mobile: false });
  }
}
await login();
const S = [
  ["03", "guide/03-intake", () => nav("AI로 등록")],
  ["09", "guide/09-product", () => nav("내 상품")],
  ["14", "guide/14-messages", () => nav("메시지")],
  ["15", "guide/15-deals", () => nav("거래")],
  ["13", "guide/13-fees", () => more("수수료·청구서")],
  ["16", "guide/16-bank", () => more("입금 계좌")],
  ["17", "guide/17-partner", () => more("협력사")],
  ["05", "guide/05-company", () => more("회사 인증")],
  ["mk", "features/s-market", () => more("시장 정보")],
  ["18", "guide/18-case", async () => { await nav("거래"); await b.ev(`const r=[...document.querySelectorAll('*')].filter(e=>/Westline Motors/.test(e.textContent)&&e.textContent.length<120).pop(); if(!r) throw new Error('row'); (r.closest('button,a,[role=button],li')||r.parentElement).click(); await sleep(2500); clean(); await sleep(300)`); }],
];
for (const [k, file, f] of S) if (want(k)) await step(file, async () => { await f(); await b.shot(A + file + ".jpg"); });
b.close(); await sleep(500); process.exit(0);
