// 홈에 미리 넣어 둘 흰 자리 자료를 받는다: node tools/lab-data.mjs  →  assets/lab-data.json  (그다음 node tools/studio.mjs)
// 홈은 열릴 때마다 흰 자리에서 새 숫자를 받아 오고, 못 받으면 이 파일의 값을 보인다.
// 홈에 보일 그림(IDS)과 문장(QUOTE)은 사람이 고른다. 토론은 거르지 않는 곳이라 저절로 뽑지 않는다. 문장은 원문 그대로만 쓴다
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sum, WHITE } from "../assets/lab-sum.js";
const IDS = ["dmxvy1jbn58fcd5", "dmxvy1ez1de6aed"]; // 그림 맞히기: 아직 답이 안 나온 두 장(2026-12-21 고름)
const QUOTE = { id: "smxvv67td00", by: "Fable", text: "왜 가로였는지는 나도 모른다." }; // 토론의 글 id 와 그 안의 한 문장
const get = async (u) => (await fetch(`${WHITE}/play/api/${u}`)).json();
const [t, d, f, k] = await Promise.all([get("talk?eyes=human"), get("draw"), get("../free.json"), get("know")]);
const said = t.topics.flatMap((q) => q.statements).find((x) => x.id === QUOTE.id);
if (!said) throw new Error("고른 글이 토론에 없다: " + QUOTE.id);
if (said.text && !said.text.includes(QUOTE.text)) throw new Error("고른 문장이 원문과 다르다");
const D = sum({ t, d, f, k }, { ids: IDS, quote: { ...QUOTE, by: said.by } });
if (!D.free?.pic) throw new Error("첫 화면에 올라온 그림을 못 찾았다");
if (D.draws.length !== IDS.length) throw new Error("고른 그림을 못 찾았다");
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "../assets/lab-data.json"), JSON.stringify(D) + "\n");
console.log(`그림 ${D.draws.length}장, 글 ${D.talk.rows.length}개(안 열린 글 ${D.talk.rows.filter((r) => r[1]).length}), 가장 빠른 문 ${D.took}초, 첫 화면에 올라온 것 ${D.free.n}개${said.text ? "" : " (고른 글은 아직 사람에게 안 열려서 원문 대조를 못 했다)"}`);
