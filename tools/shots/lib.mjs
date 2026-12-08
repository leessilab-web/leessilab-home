import { spawn, execSync } from "node:child_process";
// 헤드리스 Edge 는 자식 프로세스가 남으므로 끝낼 때 딸린 것까지 같이 끔
const killTree = (p) => { try { execSync(`taskkill /F /T /PID ${p.pid}`, { stdio: "ignore" }); } catch { try { p.kill(); } catch {} } };
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const PROTO = "file:///D:/%EC%9D%B4%EC%94%A8%EC%97%B0%EA%B5%AC%EC%8B%A4/%ED%81%B4%EB%A1%9C%EB%93%9C/leessilab/dist/leessilab-prototype.html";
export async function launch(port) {
  const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
  const prof = join(tmpdir(), "gcap-" + port + "-" + Date.now());
  const proc = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--force-prefers-reduced-motion", "--lang=en-US", "--accept-lang=en-US,en", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  let targets;
  for (let i = 0; i < 80; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find((t) => t.type === "page")) break; } catch {} await sleep(250); }
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1600 / 1440, mobile: false });
  const ev = async (expr) => {
    const r = await send("Runtime.evaluate", { expression: `(async()=>{${HELP}; ${expr}})()`, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result?.result?.value;
  };
  const shot = async (file) => { await sleep(600); const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 90 }); writeFileSync(file, Buffer.from(r.result.data, "base64")); console.log("saved", file); };
  const go = async (url, wait = 3000) => { await send("Page.navigate", { url }); await sleep(wait); for (let i = 0; i < 40; i++) { const r = await send("Runtime.evaluate", { expression: "document.body&&document.body.innerText.length", returnByValue: true }); if ((r.result?.result?.value || 0) > 50) break; await sleep(500); } await sleep(800); };
  const realClick = async (text) => { const r = await ev("const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='" + text + "').pop(); if(!b) return null; b.scrollIntoView({block:'center'}); const q=b.getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2]"); if (!r) throw new Error("no button " + text); for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: r[0], y: r[1], button: "left", clickCount: 1 }); };
  const close = () => { ws.close(); killTree(proc); };
  return { send, ev, shot, go, realClick, close };
}
export const HELP = `
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const all=()=>[...document.querySelectorAll('button,a,[role=button],label')];
const click=t=>{const b=all().find(x=>x.textContent.trim()===t); if(b){b.click();return true} return false};
const clickStarts=t=>{const b=all().find(x=>x.textContent.trim().startsWith(t)); if(b){b.click();return true} return false};
const setv=(el,v)=>{const p=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));};
const clean=()=>{ if(!document.getElementById('gcss')){const s=document.createElement('style');s.id='gcss';s.textContent='.ws-demo{display:none!important} *{transition:none!important;animation:none!important}';document.head.appendChild(s);}
  for(const el of document.querySelectorAll('p,div,span')){ if(el.children.length===0 && /^시연 모드/.test(el.textContent.trim())) (el.closest('[class*=note],[class*=Note]')||el).style.display='none'; }
  window.scrollTo(0,0); const sc=document.querySelector('.ws-main,main'); if(sc) sc.scrollTop=0; };
const top=t=>{const el=[...document.querySelectorAll('h1,h2,h3,div,span,p')].find(x=>x.children.length===0&&x.textContent.trim()===t); if(el){el.scrollIntoView({block:'start'}); window.scrollBy(0,-90);} return !!el};
const REP=[['현태금형','예시정밀'],['HYUNTAE MOLD CO., LTD.','YESI PRECISION CO., LTD.'],['Hyuntae Mold Co., Ltd.','Yesi Precision Co., Ltd.'],['Hyuntae Mold','Yesi Precision'],['Daesung Thermal Tech','Yesi Thermal Co.'],['Shenzhen Huaneng Battery Co.','Shenzhen Sample Battery Co.'],['Kim Minsu','Gildong Hong'],['HT-CI-','YM-CI-']];
const rep=()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){let v=n.nodeValue;for(const [a,b] of REP) if(v.includes(a)) v=v.split(a).join(b); if(v!==n.nodeValue) n.nodeValue=v;} for(const i of document.querySelectorAll('input,textarea')){for(const [a,b] of REP) if(i.value&&i.value.includes(a)) i.value=i.value.split(a).join(b);}};
const langSel=()=>[...document.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.textContent.trim()==='Magyar'));
const setLang=async c=>{const s=langSel(); if(!s) return 'nosel'; setv(s,c); await sleep(900); return s.value;};
`;
