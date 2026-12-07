import { launch, sleep } from "./lib.mjs";
const b = await launch(9491);
for (const f of process.argv.slice(2)) {
  await b.go("http://localhost:4173/_print/" + f, 2500);
  console.log(f, JSON.stringify(await b.ev(`await sleep(1500); return [...document.querySelectorAll('.pg')].map((p,i)=>{const ft=p.querySelector('.ft'); const kids=[...p.querySelectorAll('figure,ul,dl,ol')]; const bottom=Math.max(0,...kids.map(k=>k.getBoundingClientRect().bottom)); const lim=ft?ft.getBoundingClientRect().top:p.getBoundingClientRect().bottom; return bottom>lim+1?[i+1,Math.round(bottom-lim)]:null}).filter(Boolean)`)));
}
b.close(); await sleep(300); process.exit(0);
