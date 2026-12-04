// 스토어 — 판매 상품과 상세 · 주문 페이지
// 상품이나 가격이 바뀌면 이 파일의 PRODUCTS만 고치고 node tools/build.mjs 를 다시 실행하세요.
// 결제(PG) 연동 전에는 주문 페이지의 '결제하기'가 메일 주문으로 이어집니다. 연동 후 PAY_READY를 true로.

export const PAY_READY = false;

// 출시 전 반응 보기: presale 인 상품은 '구매하기' 대신 '출시 알림 받기' · '기다릴게요'를 보여 주고,
// 방문 · 버튼 · 알림 신청을 아래 서버에 기록한다 (사람을 알아볼 수 없는 값만, 이메일은 알림 신청 때만).
// 반응 보기: SIGNAL/stats?key=(leessilab-signal/.secrets.txt 의 ADMIN_KEY)
export const SIGNAL = "https://leessilab-signal.bori-ai-server.workers.dev";

export const PRODUCTS = [
  {
    slug: "bori",
    name: "보리와 하루",
    en: "A Day with Bori",
    kind: "데스크톱 · 안드로이드 앱",
    tagline: "내 화면 위에 사는 작은 강아지.",
    intro: "휴대폰 홈 화면 위를, PC에선 바탕화면 위를 걸어 다니는 작은 강아지 보리. 보리와 수다를 떨다 \"갖고 싶은 거 있어?\" 물어보면, 보리가 말한 그 아이템을 직접 만들어 선물할 수 있어요. 깜짝 이벤트와 미니게임 6가지, 옷 58가지까지 — 하루가 끝나면 함께한 일이 일기처럼 남습니다.",
    cover: "/assets/store/bori/cover.webp",
    from: "2,900원",
    presale: true,
    // 상품 페이지 맨 위 플레이 영상 = 인스타 릴스와 같은 '직장인의 하루' 영상 (자막이 영상에 들어 있어 cues 는 비움)
    // 예전 휴대폰 기능 영상: /assets/store/bori/demo.mp4 (+ demo-poster.webp)
    demo: { video: "/assets/store/bori/reel-office.mp4?v=3", poster: "/assets/store/bori/reel-office-poster.webp?v=3", note: "실제 PC 버전 화면 녹화 · 바탕화면과 업무 창은 연출 · 음악은 자체 제작", sound: true, cues: [],
      pc: { video: "/assets/store/bori/demo-pc.mp4", poster: "/assets/store/bori/demo-pc-poster.webp", note: "실제 PC 버전 화면 녹화 · 바탕화면 꾸밈은 연출", cues: [[0, "꾸민 바탕화면 위에 사는 보리"], [5.6, "영상을 틀면 팝콘 냠냠"], [12.7, "쇼핑하면 택배 상자가 쿵"], [20.4, "SNS를 보면 하트 뿅뿅"], [26.9, "음악을 틀면 같이 들썩"], [34, "집중할 땐 옆에서 응원"]] } },
    // 기능 소개 카드 (사진은 홍보 영상에서 뽑은 장면)
    highlights: [
      { tag: "핵심 기능", title: "보리랑 대화하면, 갖고 싶은 걸 만들어 줘요", text: "\"보리야, 요즘 갖고 싶은 거 있어?\" 물어보면 보리가 자기 말로 대답해요. \"그거 만들어 줘\" 한마디면 세상에 하나뿐인 모자 · 안경 · 목도리 · 소품이 그려지고, 선물하면 보리가 바로 써요. (만들기는 하루 5번까지)", imgs: ["/assets/store/bori/hl-chat.webp", "/assets/store/bori/hl-hat.webp"] },
      { tag: "깜짝 이벤트", title: "가만히 둬도 일이 생겨요", text: "생일 파티, 동네 친구 방문, 비눗방울, 나비 잡기, 보물 찾기, 택배 상자. 잊고 지내다 보면 보리 쪽에서 먼저 일이 벌어집니다.", imgs: ["/assets/store/bori/hl-event.webp"] },
      { tag: "미니게임 6가지", title: "손가락으로 같이 놀아요", text: "발도장 콩콩, 간식 받아먹기, 퇴근길 달리기, 보리 노래방, 숨바꼭질, 공 통통. 짧게 한 판씩, 최고 기록과 보상이 남아요.", imgs: ["/assets/store/bori/hl-game.webp"] },
      { tag: "PC 바탕화면", title: "내가 뭘 하는지 눈치채요", text: "영상을 틀면 팝콘을 먹고, 쇼핑하면 택배가 오고, 음악엔 들썩여요. 프로그램 '종류'만 알아채고 화면 내용은 보지 않아요.", imgs: ["/assets/store/bori/hl-pc.webp"] },
    ],
    notify: {
      title: "무료로 사전예약하기",
      lead: "결제 없이 이름만 올려 두세요. 보리가 이사 갈 준비를 마치면, 사전예약하신 순서대로 가장 먼저 알려 드릴게요.",
      submit: "사전예약하기", sticky: ["무료 사전예약 · 결제 없음", "사전예약"], word: "사전예약",
      platforms: ["Windows PC", "안드로이드 휴대폰", "둘 다", "아이폰 (아직 준비 중)"],
      prices: ["무료라면 써 볼래요", "1,900원", "2,900원도 괜찮아요", "4,900원 이상이어도 좋아요"],
    },
    items: [
      { id: "bori", title: "보리와 하루", price: "2,900원", amount: 2900, unit: "한 번 구매, 계속 소장", text: "PC(Windows)와 안드로이드 휴대폰에서 모두 쓸 수 있습니다. 옷 58가지, 놀이 6가지, 업적 53개까지 모두 포함, 추가 결제는 없습니다." },
    ],
    shots: [
      { file: "/assets/store/bori/intro.webp", title: "처음 만나는 날", caption: "다이어리를 펼치면 선물 상자 하나. 톡 열면 보리가 튀어나옵니다." },
      { file: "/assets/store/bori/play.webp", title: "눈치 빠른 강아지", caption: "쇼핑하면 택배가, 영상을 보면 팝콘이. 하는 일에 따라 다른 일이 생깁니다." },
      { file: "/assets/store/bori/focus.webp", title: "곁을 지키는 집중", caption: "25분 · 50분 집중 타이머. 오래 일하면 쉬어 가자고 말합니다." },
      { file: "/assets/store/bori/closet.webp", title: "보리 옷장", caption: "모자, 안경, 목도리까지 58가지. 입히면 바탕화면의 보리도 바로 입습니다." },
      { file: "/assets/store/bori/record.webp", title: "보리 다이어리", caption: "함께한 시간과 집중, 오늘의 일기. 기록은 5초마다 자동으로 저장됩니다." },
    ],
    features: [
      { title: "하루와 같이 흐르는", text: "출근 인사, 점심 메뉴, 오후 세 시의 간식, 퇴근 축하. 보리의 하루는 나의 하루를 따라 흐릅니다." },
      { title: "종류만 알아채는 눈치", text: "어떤 프로그램을 쓰는지 '종류'만 알아챕니다. 화면 내용과 글자는 보지 않고, 어디로도 보내지 않습니다." },
      { title: "기록은 내 기기에", text: "기록은 내 컴퓨터와 휴대폰에만 저장됩니다. 수다 기능을 빼면 인터넷 없이도 동작합니다." },
      { title: "한 번의 구매", text: "광고도, 앱 안 결제도 없습니다. 한 번 구매로 모든 옷과 놀이, 이후의 업데이트까지." },
    ],
    info: [
      ["상품명", "보리와 하루 (A Day with Bori) 소프트웨어"],
      ["가격", "2,900원 (부가세 포함)"],
      ["제공 방법", "결제 완료 즉시 화면과 이메일로 다운로드 링크를 드립니다. Windows 설치 파일(exe), 설치 없이 쓰는 압축 파일(zip), 안드로이드 설치 파일(apk) 세 가지"],
      ["이용 기간", "기간 제한 없이 소장. 같은 이메일로 이후 업데이트 파일도 받으실 수 있습니다"],
      ["이용 환경", "Windows 10 · 11 (64비트), Android 8.0 이상"],
      ["청약철회", "다운로드 전에는 결제일로부터 7일 이내 전액 환불. 다운로드 후에는 「전자상거래법」 제17조 제2항 제5호에 따라 청약철회가 제한됩니다. 단, 실행되지 않는 등 하자가 있는 경우 전액 환불합니다"],
    ],
  },
  {
    slug: "saju",
    name: "인연록 人緣錄",
    en: "Inyeonrok",
    kind: "사주 웹 서비스",
    tagline: "사주로 찾는 나의 색.",
    intro: "생년월일과 태어난 시각으로 사주를 세우고, 그 기운을 나만의 컬러칩 한 장으로 보여 줍니다. 나의 색, 가까이하면 좋은 색, 멀리하면 좋은 색까지. 기본 풀이는 무료이고, 더 깊이 보고 싶은 주제만 골라 엽니다.",
    cover: "/assets/projects/saju/c-color.webp",
    phone: true,
    from: "무료 · 990원부터",
    presale: true,
    // 상품 페이지 맨 위 미리 보기 (실제 앱 화면을 순서대로 보여 주는 재생기)
    demo: { note: "실제 앱 화면 · 입력 장면은 예시로 재현", scenes: [
      { img: "/assets/projects/saju/c-home.webp", cap: "생년월일만 넣으면", tap: [50, 88.5], ms: 2600 },
      { form: true, cap: "태어난 시간까지 담아서", ms: 3400 },
      { loading: true, cap: "명리의 원칙대로 네 기둥을 세우고", ms: 2400 },
      { img: "/assets/projects/saju/c-color.webp", cap: "나만의 사주 컬러칩 한 장", ms: 3400 },
      { img: "/assets/projects/saju/c-elements.webp", cap: "오행의 균형과 곁에 두면 좋은 색", ms: 3000 },
      { img: "/assets/projects/saju/c-tengods.webp", cap: "타고난 성향까지 쉽게", ms: 3000 },
      { img: "/assets/projects/saju/c-dict.webp", cap: "낯선 한자는 명리사전으로", ms: 2800 },
    ] },
    notify: {
      title: "오픈 알림 받기",
      lead: "인연록이 문을 여는 날, 이메일로 가장 먼저 알려 드릴게요.",
      platforms: [],
      prices: ["무료 풀이만 볼래요", "990원 1회권", "3 · 5회권", "월 구독도 좋아요"],
    },
    items: [
      { id: "saju-free", title: "기본 사주 풀이", price: "무료", amount: 0, unit: "회원가입 없이", text: "나의 컬러칩, 명식(8글자), 일간 성향, 오행 균형, 십성, 대운, 재물 · 연애 · 일 · 관계, 신년운세 12개월까지 카드로 전부." },
      { id: "saju-1", title: "주제별 사주 1회권", price: "990원", amount: 990, unit: "1장", text: "주제 하나를 엽니다. 연애 타이밍, 이직 · 커리어, 재물, 체질과 컨디션, 결혼, 재회, 인간관계, 적성, 학업, 창업, 이사, 자녀운, 평생 대운, 개운법 중에서." },
      { id: "saju-3", title: "주제별 사주 3회권", price: "2,670원", amount: 2670, unit: "10% 할인 · 장당 890원", text: "남은 장은 다른 주제, 다른 사람의 사주에도 쓸 수 있습니다." },
      { id: "saju-5", title: "주제별 사주 5회권", price: "4,200원", amount: 4200, unit: "15% 할인 · 장당 840원", text: "남은 장은 다른 주제, 다른 사람의 사주에도 쓸 수 있습니다." },
      { id: "saju-q5", title: "질문권 5회", price: "990원", amount: 990, unit: "질문 5번", text: "내 사주를 근거로 답하는 질문 다섯 번." },
      { id: "saju-sub", title: "월 구독 · 오늘의 나의 사주풀이", price: "9,900원", amount: 9900, unit: "매월 자동결제", sub: true, text: "고른 두 요일 아침, 그날의 일진과 내 명식을 맞대어 읽은 풀이를 근거와 함께 한 장씩 보내 드립니다. 언제든 해지할 수 있습니다." },
    ],
    shots: [
      { file: "/assets/projects/saju/c-home.webp", title: "처음", caption: "사주로 찾는 나의 색." },
      { file: "/assets/projects/saju/c-color.webp", title: "나의 컬러칩", caption: "일간의 기운이 나의 색이 됩니다." },
      { file: "/assets/projects/saju/c-elements.webp", title: "오행의 균형", caption: "강한 기운, 부족한 기운, 곁에 두면 좋은 색." },
      { file: "/assets/projects/saju/c-tengods.webp", title: "타고난 성향", caption: "열 가지 역할을 다섯 갈래로 묶어 읽습니다." },
    ],
    shotsNote: "실제 서비스 화면입니다. 결과 화면은 가상의 정보로 만든 예시입니다.",
    features: [
      { title: "컬러칩 한 장", text: "타고난 기운을 색 이름과 번호, 사주의 온도로. 저장하고 나누기 좋은 한 장." },
      { title: "명리의 원칙대로", text: "양력 · 음력, 태어난 시각과 지역의 태양시, 절기까지 반영해 명식을 세웁니다." },
      { title: "필요한 만큼만", text: "기본 풀이는 모두 무료. 궁금한 주제만 한 장씩 열고, 남은 장은 다른 사주에도." },
      { title: "단정하지 않는 말", text: "해석은 명리 규칙에 따른 참고용이며, 미래를 단정하지 않습니다." },
    ],
    info: [
      ["상품명", "인연록 주제별 사주 회권 · 질문권 · 월 구독"],
      ["가격", "위 상품 구성 참고 (모두 부가세 포함)"],
      ["제공 방법", "결제 완료 즉시 인연록 웹의 '내 기록'에 회권이 들어오며, 원하는 주제를 골라 바로 열람합니다"],
      ["이용 기간", "회권 · 질문권은 구매일로부터 1년. 월 구독은 해지할 때까지 매월 같은 날 자동결제되며, 해지 후에도 이미 결제한 기간은 이용할 수 있습니다"],
      ["이용 환경", "휴대폰 · PC의 최신 웹 브라우저"],
      ["청약철회", "사용하지 않은 회권 · 질문권은 결제일로부터 7일 이내 전액 환불. 주제를 열람하거나 질문한 장은 「전자상거래법」 제17조 제2항 제5호에 따라 청약철회가 제한됩니다. 월 구독은 첫 풀이를 받기 전이면 전액 환불합니다"],
    ],
  },
];

export const findItem = (id) => {
  for (const p of PRODUCTS) for (const it of p.items) if (it.id === id) return { p, it };
  return null;
};
