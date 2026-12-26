// 홈 첫 화면 [2026-12-21 대표: 여백만 남긴다]: 빈 화면에 이름, 프로젝트로 가는 링크, 사업자 정보만 둔다. 그림·움직임·소리·스크립트는 없다.
// 프로젝트가 늘면 PROJECTS 에 한 줄을 더한다. 모양은 assets/home.css.
export default function home({ INFO, WHITE }) {
  const PROJECTS = [["흰 자리", `${WHITE}/`], ["가상 3D 프린터", "https://3d.leessilab.com/"], ["인간보고서", "https://human.leessilab.com/"]];
  const rows = [
    ["상호", `${INFO.name} (${INFO.en})`],
    ["대표", INFO.ceo],
    ["사업자등록번호", INFO.bizNo],
    ["업종", INFO.kinds.map(([a, b]) => `${a} · ${b}`).join("<br>")],
    ["통신판매업신고", `${INFO.mailOrderNo} <a href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${INFO.bizNo.replace(/-/g, "")}" target="_blank" rel="noopener">사업자정보 확인</a>`],
    ["무역업고유번호", INFO.tradeNo],
    ["주소", INFO.address],
    ["전화", `<a href="tel:${INFO.tel}">${INFO.tel}</a>`],
    ["메일", `<a href="mailto:${INFO.email}">${INFO.email}</a>`],
    ["개인정보 보호책임자", INFO.privacyOfficer],
  ];
  return `<h1 class="name"><a href="/">${INFO.name}</a></h1>
<nav class="proj" aria-label="프로젝트"><p>프로젝트</p><ul>${PROJECTS.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></nav>
<footer class="biz"><input type="checkbox" id="bizon" aria-label="사업자 정보 펼치기"><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p><label for="bizon">사업자 정보</label><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a></p></footer>`;
}
