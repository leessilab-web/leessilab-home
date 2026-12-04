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
    intro: "PC 바탕화면 위를, 휴대폰에선 홈 화면 위를 걸어 다니는 작은 강아지 보리. 보리와 수다를 떨다 \"갖고 싶은 거 있어?\" 물어보면, 보리가 말한 그 아이템을 직접 만들어 선물할 수 있어요. 깜짝 이벤트와 미니게임 6가지, 옷 58가지까지 — 하루가 끝나면 함께한 일이 일기처럼 남습니다.",
    cover: "/assets/store/bori/cover.webp",
    card: "/assets/store/bori/pc/pc-gift.webp", // 스토어 목록 카드: PC 화면을 대표로
    from: "무료",
    presale: true,
    // 상품 페이지 맨 위 플레이 영상: 릴스를 보고 들어온 사람용 상세 영상 (장면마다 설명 자막이 영상에 들어 있어 cues 는 비움)
    // 만드는 곳: leessilab-desktop-pet/android/test/promo/detail.src.html (?v=m 휴대폰, ?v=pc PC). 예전 영상: reel-office.mp4, demo.mp4, demo-pc.mp4
    // first: "pc" → PC 탭이 먼저 (데스크톱이 주력, 휴대폰으로 들어와도 PC 영상부터)
    demo: { first: "pc", video: "/assets/store/bori/detail-m.mp4", poster: "/assets/store/bori/detail-m-poster.webp", note: "실제 안드로이드 앱 화면 녹화 · 배경 화면은 연출 · 음악은 자체 제작", sound: true, cues: [],
      pc: { video: "/assets/store/bori/detail-pc.mp4", poster: "/assets/store/bori/detail-pc-poster.webp", note: "실제 PC 버전 화면 녹화 · 바탕화면과 업무 창은 연출 · 음악은 자체 제작", cues: [] } },
    // 기능 소개 카드 (사진은 홍보 영상에서 뽑은 장면)
    // wide: PC 화면을 4:3 으로 크게 자른 사진 (휴대폰에서도 잘 보이게), main: 한 줄 전체 카드
    highlights: [
      { tag: "PC 첫 실행", main: true, wide: true, title: "PC를 켜면, 선물 상자에서 보리가 짠", text: "바탕화면의 보리 아이콘을 두 번 누르면 다이어리가 펼쳐져요. 한 줄씩 써지는 손편지를 읽고 선물 상자를 열면 보리가 튀어나오고, 부르는 호칭까지 정하면 오늘부터 1일이에요.", imgs: ["/assets/store/bori/pc/pc-diary.webp", "/assets/store/bori/pc/pc-gift.webp", "/assets/store/bori/pc/pc-name.webp"] },
      { tag: "핵심 기능", main: true, wide: true, title: "보리랑 대화하면, 갖고 싶은 걸 만들어 줘요", text: "\"보리야, 요즘 갖고 싶은 거 있어?\" 물어보면 보리가 자기 말로 대답해요. \"그거 만들어 줘\" 한마디면 세상에 하나뿐인 모자 · 안경 · 목도리 · 소품이 그려지고, 선물하면 보리가 바로 써요. (만들기는 하루 5번까지)", imgs: ["/assets/store/bori/pc/pc-chat.webp", "/assets/store/bori/pc/pc-made.webp", "/assets/store/bori/pc/pc-wear.webp"] },
      { tag: "일하는 동안", wide: true, title: "내가 뭘 하는지 눈치채요", text: "엑셀을 켜면 커피를 타 오고, 메일함엔 편지를 배달하고, 집중 타이머를 켜면 조용히 응원해요. 프로그램 '종류'만 알아채고 화면 내용은 보지 않아요.", imgs: ["/assets/store/bori/pc/pc-coffee.webp"] },
      { tag: "집중 타이머", wide: true, title: "일할 땐 옆에서 조용히", text: "25분 · 50분 집중 타이머를 켜면 방해하지 않고 곁을 지켜요. 다 끝내면 같이 기뻐해요.", imgs: ["/assets/store/bori/pc/pc-focus.webp"] },
      { tag: "보리 옷장", wide: true, title: "모자 · 옷 · 안경, 마음대로 꾸미기", text: "옷장에서 골라 입히면 바탕화면의 보리도 바로 입어요. AI로 만든 아이템도 여기에 남아요.", imgs: ["/assets/store/bori/pc/pc-closet.webp"] },
      { tag: "친구 · 파티", wide: true, title: "가만히 둬도 일이 생겨요", text: "동네 친구들이 놀러 오고, 생일엔 케이크를 들고 모여 파티를 열어요.", imgs: ["/assets/store/bori/pc/pc-party.webp"] },
      { tag: "도감 · 미션", wide: true, title: "모을수록 채워지는 다이어리", text: "도감, 매일 미션, 업적, 놀이 기록까지. 함께한 시간이 다이어리에 차곡차곡 쌓여요.", imgs: ["/assets/store/bori/pc/pc-book.webp"] },
      { tag: "휴대폰에서도", title: "안드로이드 홈 화면에서도 같이 살아요", text: "휴대폰에선 홈 화면 위를 걸어 다녀요. 깜짝 이벤트와 발도장 콩콩 · 간식 받아먹기 · 퇴근길 달리기 같은 미니게임 6가지도 있어요.", imgs: ["/assets/store/bori/hl-event.webp", "/assets/store/bori/hl-game.webp"] },
    ],
    notify: {
      title: "무료로 사전예약하기",
      lead: "설치와 기본 이용은 무료예요. 이름만 올려 두시면 보리가 이사 갈 준비를 마치는 날, 사전예약하신 순서대로 가장 먼저 알려 드릴게요.",
      submit: "사전예약하기", sticky: ["설치 무료 · 지금 사전예약", "사전예약"], word: "사전예약",
      platforms: ["Windows PC", "안드로이드 휴대폰", "둘 다", "아이폰 (아직 준비 중)"],
      priceQ: "앱 안에서 산다면 뭐가 제일 끌리세요?",
      prices: ["무료 기능만 쓸래요", "예쁜 옷 · 꾸미기 아이템", "AI로 만들기 횟수 더", "새 친구 · 놀이 추가"],
    },
    items: [
      { id: "bori", title: "보리와 하루", price: "무료", unit: "앱 안 구매는 선택", text: "PC(Windows)와 안드로이드 휴대폰에서 모두 무료로 설치해 쓸 수 있습니다. 더 꾸미고 싶을 때만 앱 안에서 원하는 아이템을 골라 살 수 있어요 (선택)." },
    ],
    // m: 휴대폰 화면에서는 이 사진(보리 쪽을 확대한 것)을 대신 보여 준다
    shotsNote: "실제 PC 버전 화면입니다. 휴대폰으로 보시면 보리 쪽을 크게 보여 드려요.",
    shots: [
      { file: "/assets/store/bori/pc/full-gift.webp", m: "/assets/store/bori/pc/pc-gift.webp", title: "처음 만나는 날", caption: "다이어리를 펼치면 선물 상자 하나. 톡 열면 보리가 튀어나옵니다." },
      { file: "/assets/store/bori/pc/full-coffee.webp", m: "/assets/store/bori/pc/pc-coffee.webp", title: "눈치 빠른 강아지", caption: "엑셀을 켜면 커피를, 메일함을 열면 편지를. 하는 일에 따라 다른 일이 생깁니다." },
      { file: "/assets/store/bori/pc/full-chat.webp", m: "/assets/store/bori/pc/pc-made.webp", title: "대화로 만드는 아이템", caption: "보리가 갖고 싶다고 한 걸 \"만들어 줘\" 한마디로. 세상에 하나뿐인 아이템이 됩니다." },
      { file: "/assets/store/bori/pc/full-closet.webp", m: "/assets/store/bori/pc/pc-closet.webp", title: "보리 옷장", caption: "모자, 안경, 목도리까지. 입히면 바탕화면의 보리도 바로 입습니다." },
      { file: "/assets/store/bori/pc/full-party.webp", m: "/assets/store/bori/pc/pc-party.webp", title: "친구들과 파티", caption: "생일엔 친구들이 케이크를 들고 찾아옵니다." },
      { file: "/assets/store/bori/pc/full-book.webp", m: "/assets/store/bori/pc/pc-book.webp", title: "보리 다이어리", caption: "도감, 미션, 업적, 놀이 기록. 함께한 시간이 쌓입니다." },
    ],
    features: [
      { title: "하루와 같이 흐르는", text: "출근 인사, 점심 메뉴, 오후 세 시의 간식, 퇴근 축하. 보리의 하루는 나의 하루를 따라 흐릅니다." },
      { title: "종류만 알아채는 눈치", text: "어떤 프로그램을 쓰는지 '종류'만 알아챕니다. 화면 내용과 글자는 보지 않고, 어디로도 보내지 않습니다." },
      { title: "기록은 내 기기에", text: "기록은 내 컴퓨터와 휴대폰에만 저장됩니다. 수다 기능을 빼면 인터넷 없이도 동작합니다." },
      { title: "설치는 무료", text: "설치와 기본 이용은 무료예요. 보리와 놀고, 대화하고, 옷을 입히는 것까지. 더 꾸미고 싶을 때만 앱 안에서 골라 사면 됩니다." },
    ],
    info: [
      ["상품명", "보리와 하루 (A Day with Bori) 소프트웨어"],
      ["가격", "무료 (앱 안에서 선택해 살 수 있는 유료 아이템이 있습니다)"],
      ["제공 방법", "출시 후 이 페이지에서 무료로 내려받습니다. Windows 설치 파일(exe), 설치 없이 쓰는 압축 파일(zip), 안드로이드 설치 파일(apk) 세 가지"],
      ["이용 기간", "기간 제한 없이 무료로 이용. 업데이트도 무료로 받으실 수 있습니다"],
      ["이용 환경", "Windows 10 · 11 (64비트), Android 8.0 이상"],
      ["유료 아이템", "앱 안 유료 아이템의 가격과 청약철회 · 환불 기준은 구매 화면에서 결제 전에 안내합니다. 구매한 아이템이 지급되지 않는 등 하자가 있으면 전액 환불합니다"],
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
