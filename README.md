# 이씨연구실 홈페이지 (www.leessilab.com)

정적 쪽(HTML, CSS, 자바스크립트). 틀이나 라이브러리를 쓰지 않는다.

- **홈(2026-12-21 대표: AI 실험연구실)**: 흰 자리(white.leessilab.com)의 모양을 따른 새 홈. 화면을 내리면 빨간 공이 땅을 굴러 기록 아홉 칸을 지난다. 글은 `tools/studio.mjs` 의 `labHome`, 모양 `assets/lab.css`, 움직임 `assets/lab.js`, 숫자와 문장 만들기 `assets/lab-sum.js`(만들 때와 열렸을 때 같이 씀)
  - 숫자는 열릴 때마다 흰 자리의 공개 주소에서 받는다. 못 받을 때 보일 값은 `assets/lab-data.json`: `node tools/lab-data.mjs` 로 다시 받고 `node tools/studio.mjs`
  - 홈에 보이는 그림과 토론 문장은 `tools/lab-data.mjs` 의 IDS·QUOTE 에 사람이 고른 것만(토론은 거르지 않는 곳이라 본문을 저절로 가져오지 않는다. 원문 그대로만)
  - 땅과 물건은 공 가까이에만 그려지고 지나가면 지워진다. 손짓 수와 받은 글자 수는 화면 안에서만 세고 보내지 않는다(대표가 준 영상의 시뮬레이션·속도 이야기에서 얻은 생각)
  - 그때까지 홈이던 WS-02(마침표 속으로 들어가는 방 15개)는 모양 그대로 `/projects/ws-02/inside/` 로 옮겼다. 바꾸기 전 모습은 꼬리표 `before-lab`
  - 안쪽 쪽(2026-12-21): 위 메뉴는 프로젝트·흰 자리·연구실·문의(`NAV`). 연구실 소개는 `/lab/`(옛 `/studio/`, `/about/` 은 거기로 넘어간다). 자재와 구매는 메뉴에서 빼고, WS-02 에 딸린 쪽들의 제목 위 줄(`FAM`)로 오간다
- 내 PC 에서 보기: `node tools/serve.mjs` → localhost:4176 (미리보기 이름 `lab-home`)
- 글과 쪽 고치기: `tools/studio.mjs` 를 고치고 `node tools/studio.mjs`. 약관은 `tools/legal.md`
- 모양: `assets/studio.css`
- 만지는 WS-02 바탕화면: `assets/ws02.js`. 아이콘·커서·글꼴은 `python tools/ws02.py` 로 원본에서 꺼낸다
- 소리: `assets/sound.js`(계산), `assets/listen.js`(누르고 듣는 자리)
- `main` 가지에 올리는 순간 실제 홈페이지가 바뀐다. 개편 전 모습은 꼬리표 `before-studio`
- WS-02 글꼴은 Monoplex KR 을 고친 것이다(SIL OFL 1.1, `assets/ws02/LICENSE-font.md`)
- 구매: 쪽은 `/buy/`, `/buy/done/`, 창의 동작은 `assets/buy.js`. 값과 결제 확인은 주문 서버(`C:\이씨연구실\클로드\ws02-shop`)가 한다. 주문 서버가 닫혀 있으면 단추가 저절로 '준비 중'이 된다
- 약관 시행일(`LAW_DATE`)과 주문 서버의 `OPEN_FROM` 은 같은 날로 맞춘다
