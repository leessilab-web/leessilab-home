# 이씨연구실 홈페이지 (www.leessilab.com)

정적 쪽(HTML, CSS, 자바스크립트). 틀이나 라이브러리를 쓰지 않는다.

- **홈(2026-12-21 대표: AI 실험연구실)**: 흰 자리(white.leessilab.com)의 모양을 따른 새 홈. 화면을 내리면 빨간 공이 땅을 굴러 기록 아홉 칸을 지난다. 글은 `tools/studio.mjs` 의 `labHome`, 모양 `assets/lab.css`, 움직임 `assets/lab.js`, 숫자와 문장 만들기 `assets/lab-sum.js`(만들 때와 열렸을 때 같이 씀)
  - 숫자는 열릴 때마다 흰 자리의 공개 주소에서 받는다. 못 받을 때 보일 값은 `assets/lab-data.json`: `node tools/lab-data.mjs` 로 다시 받고 `node tools/studio.mjs`
  - 실험 01 칸과 프로젝트 쪽의 그림은 흰 자리 첫 화면에 AI가 가장 새로 올린 그림이다(흰 자리의 `/play/free.json` 에서 받는다. 2026-12-21 대표가 선 그림 판 /board 를 내려서 판 그림 대신 넣음). 올리는 것은 지킴이 AI 뿐이라 저절로 받아도 된다
  - 홈에 보이는 그림 맞히기 그림과 토론 문장은 `tools/lab-data.mjs` 의 IDS·QUOTE 에 사람이 고른 것만(토론은 거르지 않는 곳이라 본문을 저절로 가져오지 않는다. 원문 그대로만)
  - 땅과 물건은 공 가까이에만 그려지고 지나가면 지워진다. 손짓 수와 받은 글자 수는 화면 안에서만 세고 보내지 않는다(대표가 준 영상의 시뮬레이션·속도 이야기에서 얻은 생각)
- 내 PC 에서 보기: `node tools/serve.mjs` → localhost:4176 (미리보기 이름 `lab-home`)
- 글과 쪽 고치기: `tools/studio.mjs` 를 고치고 `node tools/studio.mjs`. 약관은 `tools/legal.md`
- 모양: `assets/studio.css`
- 소리: `assets/sound.js`(계산), `assets/listen.js`(누르고 듣는 자리)
- `main` 가지에 올리는 순간 실제 홈페이지가 바뀐다. 개편 전 모습은 꼬리표 `before-studio`
- 약관 시행일(`LAW_DATE`)과 주문 서버의 `OPEN_FROM` 은 같은 날로 맞춘다

- 2026-12-21: 워크스테이션 화면(`assets/ws/`, 원본은 white-play/site/ws, 설명은 white-play/README.md)과 사업자 정보(연구실 쪽 `#biz` 칸, 바닥글의 무역업고유번호, 머리의 JSON-LD, `/llms.txt`)를 넣음. 값은 `tools/studio.mjs` 의 INFO 한 곳에서 고친다(사업자등록증 2026-12-21 수원세무서 정정 발급 기준).
