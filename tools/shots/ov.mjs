import { launch, sleep } from "./lib.mjs";
const b = await launch(9492); let bad = 0;
for (const [w, m] of [[1280, false], [390, true]]) { await b.send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: m });
  for (const u of process.argv.slice(2)) { await b.go(u, 500); const r = await b.ev(`return [document.documentElement.scrollWidth, window.innerWidth, document.documentElement.lang, /\{[a-zA-Z]+\}|undefined|NaN/.test(document.body.innerText)]`); if (r[0] > r[1] + 1 || r[3]) { bad++; console.log(w, u.slice(-50), JSON.stringify(r)); } } }
console.log("bad", bad); b.close(); await sleep(300); process.exit(0);
