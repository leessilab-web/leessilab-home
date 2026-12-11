// LEESSI LAB 무역 서비스(app) 약관·개인정보처리방침 — content/trade/*.md 를 HTML로 바꿈
// 원본은 leessilab 저장소 docs/legal/ (한국어 초안·en/ 영문본). 바뀌면 content/trade/로 다시 복사하고 빌드
// 지원 문법: ## 제목, 문단, 1. 번호 목록, - 목록, | 표 |, **굵게**
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "trade");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/\b([\w.+-]+@[\w-]+\.[\w.]+)\b/g, '<a href="mailto:$1">$1</a>');
const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function mdToHtml(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim() || l.startsWith("# ")) { i++; continue; }           // 빈 줄, 문서 제목(페이지 제목으로 씀)
    if (l.startsWith("## ")) { out.push(`<h2>${inline(l.slice(3))}</h2>`); i++; continue; }
    if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) { rows.push(lines[i]); i++; }
      const [head, , ...body] = rows;
      out.push(`<div class="table-scroll"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${
        body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    const ol = /^\d+\.\s/, ul = /^-\s/;
    if (ol.test(l) || ul.test(l)) {
      const re = ol.test(l) ? ol : ul, tag = re === ol ? "ol" : "ul";
      const items = [];
      while (i < lines.length && re.test(lines[i])) { items.push(lines[i].replace(re, "")); i++; }
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(##|\||\d+\.\s|-\s)/.test(lines[i])) { para.push(lines[i]); i++; }
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

export const tradeDoc = (name, dir = DIR) => mdToHtml(readFileSync(join(dir, name), "utf8"));
