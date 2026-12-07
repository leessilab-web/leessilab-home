// 한 화면 찍기: node see.mjs <주소> <저장할 파일> [폭] [높이] [세로 위치(px) 또는 #id]
import { launch, sleep } from "./lib.mjs";
const [url, out, w = "1280", h = "900", y = "0"] = process.argv.slice(2);
const b = await launch(9490);
await b.send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 500 });
await b.go(url, 1500);
const to = /^#/.test(y) ? `document.getElementById(${JSON.stringify(y.slice(1))}).scrollIntoView()` : `window.scrollTo(0, ${+y})`;
await b.ev(`document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); ${to}; await sleep(1500)`);
await b.shot(out);
b.close(); await sleep(300); process.exit(0);
