import { launch, PROTO, sleep } from "./lib.mjs";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
const ASSETS = "D:/이씨연구실/클로드/leessilab-home/assets/guide-buyer";
const DICT = "D:/이씨연구실/클로드/leessilab/frontend_react/src/workspace/i18n/dict/";
const codes = process.argv.slice(2);
const LBL = new URL("./labels.json", import.meta.url);
const labels = existsSync(LBL) ? JSON.parse(readFileSync(LBL, "utf8")) : {};
const EN = JSON.parse(readFileSync(DICT + "en.json", "utf8"));
// English label -> regex on the English dict value; Korean source keys found from en.json
const SPEC = {
  next: "^Next$", iwantbuy: "^I want to buy$", importCountry: "^Import country$", home: "^Home$", search: "^Search$", deals: "^Deals$", messages: "^Messages$", more: "^More$",
  manyAtOnce: "^Many at once$", cantFind: "^Can.t find the part you need\\??$", atAGlance: "^At a glance$", viewLanded: "^View landed cost details$", estimate: "^estimate$",
  requestQuote: "^Request a quote$", send: "^Send$", awaitingReply: "^Awaiting reply$", ordersInProgress: "^Orders in progress", production: "^Production$", exportPrep: "^Export prep$",
  transport: "^Transport$", customsClearance: "^Customs clearance$", receive: "^Receive$", nextStep: "^Next step$", yourTasks: "^Your tasks", documents: "^Documents$",
  brokerSummary: "^Summary for your customs broker$", approvalReport: "^Approval report$", marketData: "^Market data$", seeWhy: "^See why$", amountsByItem: "^Amounts by item and sources$",
};
const KO = {}; for (const [k, re] of Object.entries(SPEC)) { const r = new RegExp(re); KO[k] = Object.keys(EN).filter((ko) => r.test(EN[ko])); }
// en.json lacks some base words (English comes from elsewhere); add their Korean source keys explicitly
const ENX = { "보내기": "Send", "다음": "Next", "홈": "Home", "거래": "Deals", "메시지": "Messages", "생산": "Production", "운송": "Transport", "지금 할 일": "Next step", "서류": "Documents" };
Object.assign(KO, {}); KO.send.push("보내기"); KO.next.push("다음"); KO.home.push("홈"); KO.deals.push("거래"); KO.messages.push("메시지"); KO.production.unshift("생산"); KO.transport.push("운송"); KO.nextStep.push("지금 할 일"); KO.documents.unshift("서류");
const COUNT = ["ordersInProgress", "yourTasks", "awaitingReply"];
// where each label should be read
const WHERE = { g01: ["next", "iwantbuy"], g05: ["importCountry", "home", "search", "deals", "messages", "more", "manyAtOnce", "cantFind"], g06: ["cantFind"], g07: ["atAGlance", "seeWhy", "requestQuote", "viewLanded"], g07b: ["atAGlance", "cantFind"], g08: ["amountsByItem", "estimate"], g09: ["send"],
  g11: ["awaitingReply", "ordersInProgress"], g12: ["production", "exportPrep", "transport", "customsClearance", "receive", "nextStep", "yourTasks", "documents", "brokerSummary"], more: ["approvalReport", "marketData"], g13: ["brokerSummary"], g14: ["brokerSummary"] };
const FIND = `const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').replace(/\\s+/g,' ').trim();
const esc=s=>s.replace(/[.*+?^$()|[\\]\\\\]/g,'\\\\$&');
const findL=(cands,count)=>{ const els=[...document.body.querySelectorAll('*')]; for(const c of cands){ let src=esc(c).replace(/\\\\?\\{[a-z]+\\\\?\\}/gi,'[^]*?'); if(count) src='^'+src+'(\\\\s*[0-9]+(\\\\s*/\\\\s*[0-9]+)?)?$'; else src='^[·•]?\\\\s*'+src+'$'; const r=new RegExp(src); const el=els.find(e=>{const t=own(e); return t&&r.test(t)}); if(el) return own(el);} return null; };`;
for (const code of codes) {
  const out = code === "en" ? ASSETS : join(ASSETS, code.toLowerCase());
  mkdirSync(out, { recursive: true });
  const D = code === "en" ? EN : JSON.parse(readFileSync(DICT + code + ".json", "utf8"));
  const tr = (ko, en) => (code === "en" ? en : D[ko] || en);
  const CAND = {}; for (const k in KO) CAND[k] = [...new Set(KO[k].map((ko) => (code === "en" ? EN[ko] || ENX[ko] || null : D[ko])).filter(Boolean))];
  const L = {}; for (const k in SPEC) L[k] = null;
  const b = await launch(9470 + codes.indexOf(code));
  const E = (x) => b.ev(FIND + x);
  const sw = async (lang) => E(`const s=langSel(); if(s){ setv(s,${JSON.stringify(lang)}); } await sleep(1300); return s?s.value:'nosel'`);
  const read = async (where) => { for (const k of WHERE[where] || []) if (L[k] == null) { const t = await E(`return findL(${JSON.stringify(CAND[k])}, ${COUNT.includes(k)})`); if (t) L[k] = COUNT.includes(k) ? t.replace(/\s*[0-9]+(\s*\/\s*[0-9]+)?$/, "").trim() : t.replace(/^[·•]\s*/, ""); } };
  const ONLY = process.env.ONLY || "";
  const snap = async (name, { after = "clean();" } = {}) => {
    if (ONLY && !name.startsWith(ONLY)) return;
    const v = await sw(code); if (v !== code) console.log("LANG SWITCH FAIL", code, name, v);
    await E(`rep(); ${after} await sleep(300); rep();`);
    await read(name.split("-")[0]);
    await b.shot(join(out, name + ".jpg"));
    await sw("en");
  };
  const step = async (n, f) => { try { await f(); } catch (e) { console.log("FAIL", code, n, e.message.slice(0, 300)); await sw("en").catch(() => {}); } };
  await b.go(PROTO, 3000); await b.ev(`localStorage.clear()`); await b.go(PROTO, 3000);
  await b.ev(`clickStarts('I want to buy'); await sleep(400);`);
  await snap("g01-start", { after: "" });
  await b.ev(`click('Next'); await sleep(1200); const el=[...document.querySelectorAll('button,div,label')].filter(x=>x.textContent.trim().endsWith('United States') && x.textContent.trim().length<20).pop(); el&&el.click(); await sleep(400);`);
  await snap("g02-country", { after: "window.scrollTo(0,0);" });
  await b.ev(`click('Next'); await sleep(1500);`);
  await snap("g03-signup", { after: "" });
  await b.ev(`click('Fill demo account'); await sleep(400);`);
  try { await b.realClick("Sign in"); } catch { console.log("no sign in btn"); } await sleep(3500); await b.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1300, y: 140 });
  const nav = (label) => b.ev(`const x=[...document.querySelectorAll('nav button, nav a, header button, header a')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(label)})); if(!x) throw new Error('nav '+${JSON.stringify(label)}); x.click(); await sleep(1500);`);
  await step("search", async () => { await nav("Search"); await b.ev(`clean(); await sleep(300)`); await snap("g05-search"); });
  await step("bulk", async () => { const leaf = (t) => b.ev(`const e=[...document.querySelectorAll('main *, [role=tab], button')].filter(x=>x.children.length===0&&x.textContent.trim()===${JSON.stringify(t)}).pop(); if(!e) return false; (e.closest('button,a,[role=tab],[role=button],label')||e).click(); await sleep(1200); return true`); const SEEDL = JSON.parse(readFileSync(new URL("../guide-labels.json", import.meta.url), "utf8"))[code.toLowerCase()] || {}; await sw(code); if (!(await leaf(L.manyAtOnce || SEEDL.manyAtOnce || "Many at once"))) console.log("NO BULK TAB", code); await E(`rep(); clean(); await sleep(300); rep();`); await read("g06"); await b.shot(join(out, "g06-bulk.jpg")); await sw("en"); await leaf('One at a time'); });
  if (ONLY === "g06") { b.close(); await sleep(500); continue; }
  await step("product", async () => { await b.ev(`const t=[...document.querySelectorAll('*')].find(x=>x.children.length===0&&x.textContent.trim()==='Aluminium Mounting Bracket'); (t.closest('button,a,[role=button],li,article')||t).click(); await sleep(2200);`); await snap("g07-product"); });
  await step("more", async () => { await snap("g07b-product-more", { after: "clean(); window.scrollBy(0,900); const sc=document.querySelector('.ws-main,main'); if(sc) sc.scrollTop+=900;" }); });
  // dialogs close when the language changes, so open them after switching, using the app's own dictionary text
  await step("dialogs", async () => {
    await E(`clean();`);
    const v = await sw(code); if (v !== code) console.log("LANG SWITCH FAIL", code, "dialogs", v);
    const WHY = tr("이유 보기", "See why"), AM = tr("항목별 금액과 근거", "Amounts by item and sources"), RQ = L.requestQuote || tr("견적 요청", "Request a quote"), SEND = (JSON.parse(readFileSync(new URL("../guide-labels.json", import.meta.url), "utf8"))[code.toLowerCase()] || {}).send || tr("보내기", "Send");
    const r1 = await E(`const x=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.textContent.includes(${JSON.stringify(WHY)})).pop(); if(!x) return 'no seeWhy'; x.click(); await sleep(1500);
      const a=[...document.querySelectorAll('[role=dialog] *')].find(e=>own(e)===${JSON.stringify(AM)}); if(!a) return 'no amounts'; (a.closest('button,summary,[role=button]')||a).click(); await sleep(1200); return 'ok';`);
    if (r1 !== "ok") throw new Error(r1);
    await read("g08");
    await E(`const g=[...document.querySelectorAll('[role=dialog] *')].find(e=>/18[.,\\u00a0\\u202f ]?500/.test(own(e))); if(g){ g.scrollIntoView({block:'start'}); let p=g.parentElement; while(p&&!(p.scrollHeight>p.clientHeight+5&&getComputedStyle(p).overflowY!=='visible')) p=p.parentElement; if(p) p.scrollTop-=24; } rep();`);
    await b.shot(join(out, "g08-landed.jpg"));
    for (const type of ["keyDown", "keyUp"]) await b.send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(900);
    const r2 = await E(`if(document.querySelector('[role=dialog]')) return 'dialog still open'; const x=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(RQ)}); if(!x) return 'no requestQuote'; window.scrollTo(0,0); x.click(); await sleep(1800); document.activeElement&&document.activeElement.blur(); rep(); return 'ok';`);
    if (r2 !== "ok") throw new Error(r2);
    await read("g09");
    await b.shot(join(out, "g09-quote.jpg"));
    const r3 = await E(`const ta=document.querySelector('[role=dialog] textarea'); if(ta) setv(ta,'We need 1,000 pcs for our Ohio plant. Please quote FOB Busan with sea freight.'); await sleep(300); const s=[...document.querySelectorAll('[role=dialog] button')].find(e=>e.textContent.trim()===${JSON.stringify(SEND)}); if(!s) return 'no send'; s.click(); await sleep(2500); return 'ok';`);
    if (r3 !== "ok") console.log("SEND", code, r3);
    await sw("en");
  });
  await step("deals", async () => { await nav("Deals"); await snap("g11-deals"); await b.ev(`const t=[...document.querySelectorAll('main *')].filter(x=>x.children.length===0&&x.textContent.trim()==='EV Battery Cooling Plate').pop(); (t.closest('button,a,li,[role=button]')||t).click(); await sleep(2000);`); await snap("g12-order"); });
  await step("report", async () => { await nav("More"); await sleep(800); await sw(code); if (code !== "en") await nav(tr("더보기", "More")).catch(() => nav(tr("더 보기", "More"))).catch(() => console.log("no translated More")); await sleep(800); await read("more"); await sw("en"); await nav("More").catch(() => {}); await b.ev(`if([...document.querySelectorAll('button,a')].some(x=>x.textContent.trim()==='Sign out'&&x.offsetParent)){ document.body.click(); } await sleep(500);`);
    await nav("Search"); await b.ev(`const t=[...document.querySelectorAll('*')].find(x=>x.children.length===0&&x.textContent.trim()==='Aluminium Mounting Bracket'); (t.closest('button,a,[role=button],li,article')||t).click(); await sleep(2200); if(!click('Create approval report')) throw new Error('no report button'); await sleep(2500);`); await snap("g13-report"); });
  await step("market", async () => { await nav("More"); await sleep(800); await b.ev(`click('Market data'); await sleep(2200);`); await snap("g14-market"); });
  labels[code.toLowerCase()] = L; writeFileSync(LBL, JSON.stringify(labels, null, 1));
  console.log(code, "missing:", Object.entries(L).filter(([, v]) => v == null).map(([k]) => k).join(","));
  b.close(); await sleep(500);
}
process.exit(0);
