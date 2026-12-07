import { launch, sleep } from "./lib.mjs";
const [url, out, w = "1280", h = "900", y = "0"] = process.argv.slice(2);
const b = await launch(9490);
await b.send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 500 });
await b.go(url, 1500);
await b.ev(`document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); window.scrollTo(0, ${y}); await sleep(900)`);
await b.shot(out);
b.close(); await sleep(300); process.exit(0);
