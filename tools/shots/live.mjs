import { launch, sleep } from "./lib.mjs";
import { join } from "node:path";
const ASSETS = "D:/이씨연구실/클로드/leessilab-home/assets/guide-buyer";
const codes = process.argv.slice(2);
const b = await launch(9499);
await b.go("https://app.leessilab.com/", 6000);
const dump = async (t) => console.log("==", t, await b.ev(`return document.body.innerText.slice(0,900).split(String.fromCharCode(10)).filter(Boolean).filter(x=>x.length>1).slice(-40).join(' | ')`));
await dump("start");
// English: Sign up tab, then buyer card
await b.ev(`click('Sign up'); await sleep(1000); clickStarts('I want to buy'); await sleep(600); document.activeElement&&document.activeElement.blur();`);
await dump("signup");
for (const c of codes) {
  const v = await b.ev(`const s=langSel(); if(!s) return 'nosel'; setv(s,${JSON.stringify(c)}); await sleep(2500); document.activeElement&&document.activeElement.blur(); window.scrollTo(0,0); return s.value`);
  const st = await b.ev(`return document.documentElement.lang+' dir='+document.documentElement.dir+' :: '+[...document.querySelectorAll('input')].map(i=>i.type+'='+JSON.stringify(i.value)).join(',')+' :: '+document.body.innerText.slice(-500).split(String.fromCharCode(10)).filter(Boolean).join(' | ')`);
  console.log(c, v, st);
  await b.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 895 });
  await b.shot(c === "en" ? join(ASSETS, "g03-signup.jpg") : join(ASSETS, c.toLowerCase(), "g03-signup.jpg"));
}
b.close(); process.exit(0);
