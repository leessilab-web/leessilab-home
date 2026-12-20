# 이씨연구실 홈페이지 (www.leessilab.com)

정적 쪽(HTML, CSS, 자바스크립트). 틀이나 라이브러리를 쓰지 않는다.

- 글과 쪽 고치기: `tools/studio.mjs` 를 고치고 `node tools/studio.mjs`. 약관은 `tools/legal.md`
- 모양: `assets/studio.css`
- 만지는 WS-02 바탕화면: `assets/ws02.js`. 아이콘·커서·글꼴은 `python tools/ws02.py` 로 원본에서 꺼낸다
- 소리: `assets/sound.js`(계산), `assets/listen.js`(누르고 듣는 자리)
- `main` 가지에 올리는 순간 실제 홈페이지가 바뀐다. 개편 전 모습은 꼬리표 `before-studio`
- WS-02 글꼴은 Monoplex KR 을 고친 것이다(SIL OFL 1.1, `assets/ws02/LICENSE-font.md`)
- 구매: 쪽은 `/buy/`, `/buy/done/`, 창의 동작은 `assets/buy.js`. 값과 결제 확인은 주문 서버(`C:\이씨연구실\클로드\ws02-shop`)가 한다. 주문 서버가 닫혀 있으면 단추가 저절로 '준비 중'이 된다
- 약관 시행일(`LAW_DATE`)과 주문 서버의 `OPEN_FROM` 은 같은 날로 맞춘다
