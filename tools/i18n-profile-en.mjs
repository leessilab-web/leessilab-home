// 회사 소개서 영문판 문구 (2026-12-07 대표 요청). 한국어 소개서(_print/profile.html)의 글자를 이 표로 바꿔 _print/profile-en.html 을 만듭니다.
// 한국어 소개서 문구를 고치면 build.mjs 가 "영문 없음" 경고를 내니, 여기에 같은 문장을 추가하세요.
export const PROFILE_EN = {
  // 공통
  "이씨연구실": "이씨연구실", // 로고 글자는 그대로 (영문 사이트 머리글과 같음)
  "이씨연구실 LEESSI LAB · 회사 소개서": "LEESSI LAB · Company profile",
  "이씨연구실 회사 소개서": "LEESSI LAB Company Profile",
  "기획": "Planning", "만드는 중": "Building", "시험 중": "Testing", "사업화": "Launched",
  // 1 표지
  "Company profile · 2026년 12월": "Company profile · December 2026",
  "쓰고 싶은 것을": "We build what",
  "직접 만듭니다.": "we want to use.",
  "이씨연구실은 앱과 웹 서비스를 직접 기획하고 만드는 작은 스튜디오입니다. 첫 프로젝트로 한국 제조사와 해외 바이어를 잇는 무역 서비스를 만들었고, 다음 프로젝트를 준비하고 있습니다.":
    "LEESSI LAB is a small studio in Suwon, Korea that plans and builds apps and web services itself. Our first project is a trade service connecting Korean manufacturers with overseas buyers, and we are preparing the next one.",
  // 2 연구실
  "앱과 웹 서비스를 직접 기획하고 만드는 작은 스튜디오입니다.": "A small studio that plans and builds apps and web services itself.",
  "아이디어가 생기면 먼저 써 볼 수 있는 버전을 만들고, 실제 사용자 반응을 보고 계속할지 정합니다. 기획, 개발, 운영, 고객 응대까지 이씨연구실이 직접 맡습니다.":
    "When we have an idea, we first build a version people can use, then decide whether to continue based on how real users respond. LEESSI LAB handles planning, development, operations and customer support itself.",
  "우리가 만드는 서비스에는 공통된 질문이 있습니다. 사람과 시간이 부족한 작은 회사도 큰 회사처럼 일할 수 있게 하려면 무엇을 대신해 줘야 할까.":
    "Every service we build starts from the same question: what work must be taken over so that a small company, short on people and time, can operate like a large one?",
  "빨리 만든다": "Build fast", "써 볼 수 있는 버전을 먼저 내놓습니다.": "We put out a usable version first.",
  "진행을 공개한다": "Show progress", "프로젝트 단계를 사이트에 그대로 적습니다.": "We publish each project’s stage on our site as it is.",
  "숫자로 판단한다": "Decide by numbers", "사용자 반응과 수치로 다음 단계를 정합니다.": "User response and figures decide the next step.",
  "상호": "Company", "이씨연구실 (LEESSI LAB)": "LEESSI LAB (이씨연구실)", "대표": "CEO", "이준연": "Lee Junyeon",
  "사업자등록번호": "Business reg. no.", "무역업고유번호": "KITA trade no.", "통신판매업신고": "Mail-order sales reg.", "제2026-수원권선-1289호": "No. 2026-Suwon Gwonseon-1289", "주소": "Address",
  "경기도 수원시 권선구 칠보로129번길 7, 지하1층 (호매실동)": "B1, 7 Chilbo-ro 129beon-gil, Gwonseon-gu, Suwon-si, Gyeonggi-do, Republic of Korea",
  "대표번호": "Phone", "메일": "Email", "홈페이지": "Website", "프로젝트": "Projects", "서비스": "Service",
  "01 무역해봄 (시험 중)": "01 LEESSI LAB Trade Service (testing)",
  "02 제조사 지원사업 도우미 (기획 중)": "02 Support-program helper for manufacturers (planning)",
  // 3 만드는 것
  "이씨연구실이 만드는 것": "What LEESSI LAB is building",
  "두 프로젝트 모두 담당자가 따로 없는 작은 제조사가 혼자서도 할 수 있게 만드는 것이 목표입니다.":
    "Both projects aim to let small manufacturers without dedicated staff do the work on their own.",
  "Project 01 · 테스트 마무리 단계": "Project 01 · In testing",
  "무역해봄": "LEESSI LAB Trade Service",
  "한국 제조사와 해외 바이어를 잇고, 도착 원가부터 서류와 통관까지 한 화면에서.":
    "Connecting Korean makers and overseas buyers, from landed cost to documents and customs on one screen.",
  "Project 02 · 기획 중 (가칭)": "Project 02 · In planning (working title)",
  "제조사 지원사업 도우미": "Support-program helper for manufacturers",
  "정부와 지자체 지원사업 가운데 우리 회사가 받을 수 있는 것만 골라 알려 주고, 신청 준비까지 돕는 서비스입니다.":
    "A service that picks out the Korean government and local support programs a company actually qualifies for, and helps prepare the application.",
  "무역 서비스와 같은 고객, 같은 회사 정보로 이어집니다.": "It serves the same customers with the same company data as the trade service.",
  // 4 이유
  "무역 서비스를 만드는 이유": "Why we built the trade service",
  "한국 제조사": "Korean manufacturers", "해외 거래를 시작하기가 어렵습니다": "Starting overseas trade is hard",
  "작은 제조사는 담당자 한두 명이 메일, 엑셀, 전화로 바이어와 관세사, 포워더 사이의 일을 처리합니다. 서류와 관세, 물류가 얽혀 있어 수출 담당자 없이 해외 거래를 시작하기가 어렵습니다.":
    "At a small manufacturer, one or two people handle everything between buyers, customs brokers and forwarders by email, spreadsheet and phone. Documents, duties and logistics are tangled together, so it is hard to start exporting without a dedicated export person.",
  "해외 바이어": "Overseas buyers", "믿을 수 있는지, 도착하면 얼마인지 모릅니다": "Can I trust them, and what will it cost on arrival?",
  "해외 바이어는 한국 공급사를 믿을 수 있는지, 자기 나라에 도착하면 관세와 운임을 더해 얼마가 되는지 알기 어렵습니다.":
    "Overseas buyers find it hard to know whether a Korean supplier can be trusted, and what the price becomes in their own country once duties and freight are added.",
  "대표 이준연": "Lee Junyeon, CEO",
  "커피머신 제조 회사에서 일할 때, 회사 제품을 알리바바로 해외에 팔아 보려 했습니다. 직접 교육을 들으러 가고, 연회비를 이해하고, 회사를 설득하는 것부터가 일이었습니다. 규모가 작거나 맡을 사람이 없는 회사는 그 문턱을 넘기 어렵다는 걸 그때 알았습니다. 수출 담당자가 없는 회사도 해외에 팔 수 있게, 그 사이의 일을 서비스가 맡도록 만들었습니다.":
    "When I worked at a coffee machine maker, I tried to sell our products overseas through Alibaba. Attending the training, understanding the annual fee and persuading the company was already a job in itself. I learned then how hard that threshold is for a company that is small or has no one to take it on. So we built a service that takes over the work in between, so that a company without export staff can still sell abroad.",
  // 5 무역 서비스
  "42개국": "42 countries", "관세 · 부가세 · 운임 포함 도착 원가": "Landed cost with duty, VAT and freight",
  "30개 언어": "30 languages", "바이어 화면 번역": "Buyer screens translated",
  "첫 3건": "First 3 deals", "성사 수수료 없음": "No success fee",
  "국세청 확인": "Tax-office check", "사업자 검증 후 공급사 공개": "Suppliers listed after business verification",
  "app.leessilab.com · 이씨연구실이 만들고 운영합니다": "app.leessilab.com · built and operated by LEESSI LAB",
  "실제 화면 · 한국 제조사는 한국어로, 해외 바이어는 브라우저 언어로 같은 앱을 씁니다.":
    "Actual screen · Korean manufacturers use the app in Korean, overseas buyers in their browser language.",
  // 6 핵심 기능
  "핵심 기능": "Key features",
  "견적 요청부터 서류, 운임, 통관, 대금까지 수출에 필요한 일을 한 화면에서 처리합니다.":
    "From quote requests to documents, freight, customs and payment, export work is handled on one screen.",
  "검증된 공급사": "Verified suppliers",
  "국세청 사업자 상태를 자동으로 확인하고, 서류와 상품을 운영자가 검토한 뒤 공개합니다.":
    "Business status is checked automatically against the Korean tax office, and documents and products are reviewed by our operator before listing.",
  "도착 원가": "Landed cost",
  "42개국 관세, 부가세, 운임, 환율을 공식 출처에서 받아 바이어 나라 도착 가격으로 보여 줍니다. 세율이 바뀌면 알려 줍니다.":
    "Duties, VAT, freight and exchange rates for 42 countries come from official sources and are shown as the price landed in the buyer’s country. We notify when a rate changes.",
  "AI 상품 등록 · 구매 요청": "AI listing · Buying requests",
  "사진이나 설명을 넣으면 AI가 등록 칸을 채우고, 바이어가 올린 구매 요청에는 공급사가 값과 납기를 제안합니다.": "Add photos or a description and AI fills in the listing. Suppliers answer buyers’ requests with price and lead time.",
  "제조사 화면은 한국어, 바이어 화면은 브라우저 언어로 열립니다. 상품과 회사 소개도 번역해 보여 줍니다.":
    "Manufacturers work in Korean; buyers see their browser language. Product and company descriptions are translated too.",
  "수출 서류 · 요건": "Export documents · Requirements",
  "한 번 입력한 정보로 상업송장과 포장명세서를 만들고, 올린 서류는 AI가 읽어 칸을 채웁니다. 나라별 수출 요건도 확인합니다.": "Invoices and packing lists are created from data entered once, AI reads uploaded documents into the fields, and country requirements are shown.",
  "운임 견적 · 작업 링크": "Freight quotes · Work links",
  "여러 포워더의 견적을 같은 통화로 비교해 도착 원가에 반영하고, 포워더 · 관세사는 작업 링크로 결과를 바로 적습니다.":
    "Quotes from several forwarders are compared in one currency and fed into the landed cost. Forwarders and customs brokers enter results through a work link.",
  "운송 추적 · 통관 조회": "Shipment tracking · Customs",
  "출항 뒤 해상 · 항공 화물 추적과 관세청 UNI-PASS 통관 진행을 확인합니다. 선사 직접 추적은 연동 예정입니다.": "Sea and air cargo tracking after departure, plus Korea Customs UNI-PASS clearance progress. Direct tracking from shipping lines is planned.",
  "결재 보고서 · 시장 정보": "Approval report · Market data",
  "시장, 관세, 원가를 담은 수출 검토 보고서를 만들고, 관세청 월별 수출 통계와 해상 운임, 환율을 보여 줍니다.":
    "A review report with market, duty and cost data is generated, alongside monthly customs export statistics, ocean freight and exchange rates.",
  "검증된 입금 계좌": "Verified bank account",
  "대금은 바이어가 공급사 계좌로 직접 보냅니다. 회사 명의인지 확인한 계좌만 견적서에 들어가고, 바뀌면 바이어에게 알립니다.":
    "Buyers pay the supplier’s account directly. Only an account confirmed to be in the company’s name appears on quotations, and buyers are warned if it changes.",
  "기능별 실제 화면, 신뢰 · 보안 장치, 데이터 출처, 시작하는 방법은": "Real screens for each feature, trust and security, data sources and how to start are described in the",
  "무역해봄 소개서": "LEESSI LAB trade service brochure",
  "에 자세히 적었습니다. www.leessilab.com/about/ 에서 받을 수 있습니다.": " (in Korean), available at www.leessilab.com/en/about/.",
  // 7 비교
  "buyKOREA, 알리바바와 무엇이 다른가요": "How we differ from buyKOREA and Alibaba",
  "다른 곳은 상품을 올려 두는 곳이고, 우리는 거래가 되기까지의 일을 대신합니다.":
    "Others are places to list products. We take over the work until the deal is done.",
  "알리바바": "Alibaba", "비용": "Cost", "무료": "Free", "유료 회원 연회비": "Annual fee for paid membership",
  "가입 · 등록 무료, 처음 3건 무료, 이곳에서 만난 바이어만 1%(재거래 0.5%)": "Free to join and list, first 3 deals free, then 1% (repeat 0.5%) only for buyers met here",
  "공급사 검증": "Supplier verification",
  "등록 상품 별도 검증 없음 (2018 국정감사)": "No separate check of listed products (2018 National Assembly audit)",
  "업체 인증은 유료 등급": "Verification is a paid tier",
  "국세청 사업자 확인 + 서류 · 상품 운영자 검토 후 공개": "Tax-office business check plus operator review of documents and products",
  "품목": "Products", "전 품목 종합": "All categories", "전 세계 공급사가 같은 품목으로 경쟁": "Suppliers worldwide compete in the same category",
  "한국 금형 · 정밀가공 · 공구 · 배관 부품 특화": "Focused on Korean molds, precision parts, tools and pipe components",
  "바이어가 보는 가격": "Price the buyer sees",
  "도착 원가 계산 확인 안 됨 (공개 안내 기준)": "No landed-cost calculation found (per public guide)",
  "출고가 · FOB 중심": "Ex-works / FOB prices",
  "관세 · 부가세 · 운임 · 환율을 더한 42개국 도착 원가": "Landed cost for 42 countries with duty, VAT, freight and FX",
  "문의 응대": "Inquiry handling", "KOTRA 담당자 매칭 (평일 근무시간)": "Matched by KOTRA staff (weekday hours)",
  "셀러가 직접 영어로 응대": "Seller replies in English directly",
  "AI가 즉시 정리 · 매칭, 앱 메시지와 이메일 알림": "AI sorts and matches at once; in-app and email alerts",
  "수출 서류 · 통관": "Documents · Customs", "공개 안내에서 확인 안 됨": "Not found in public guide", "셀러가 따로 준비": "Prepared separately by seller",
  "상업송장 · 포장명세서 자동, 운송 추적, 통관 조회, 운임 견적 비교": "Automatic invoice and packing list, shipment tracking, customs progress, freight quote comparison",
  "성과 확인": "Results", "방문자 · 등록 수 집계 (2020 국정감사)": "Visitor and listing counts (2020 National Assembly audit)",
  "노출 · 문의 통계": "Impression and inquiry stats",
  "문의 → 견적 → 거래 → 대금, 실제 성사율과 금액": "Inquiry → quote → deal → payment, with real conversion and amounts",
  "제조사 준비": "What the maker needs", "등록 후 회사가 직접 운영": "Run by the company after listing",
  "교육 수강 · 연회비 · 전담 인력": "Training, annual fee, dedicated staff",
  "한국어 화면, 수출 담당자 없이 시작. 등록은 직접 도와 드림": "Korean screens, no export staff needed. We help with listing in person",
  "buyKOREA는 무료이고 등록된 바이어가 많습니다. 우리는 이제 시작한 서비스라 바이어 수로 경쟁하지 않고, 처음 3건 수수료 면제와 품목 특화로 바이어를 모읍니다. 출처: 2018 국정감사(전자신문 2018-10-29), 2020 국정감사(더퍼블릭), KOTRA buyKOREA 안내 자료. 알리바바 항목은 공개된 서비스 안내 기준이며 회원 등급에 따라 다를 수 있습니다.":
    "buyKOREA is free and has many registered buyers. We have only just started, so we do not compete on buyer numbers; we attract buyers with a category focus and no fee on the first 3 deals. Sources: 2018 National Assembly audit (ETNews, 2018-10-29), 2020 National Assembly audit (The Public), KOTRA buyKOREA guide. Alibaba entries follow its public service guide and may differ by membership tier.",
  // 8 품목 · 요금
  "주력 품목과 요금": "Focus products and pricing",
  "금형 · 정밀가공 부품": "Molds · precision machined parts", "HS 8480 등": "HS 8480 etc.",
  "엔드밀 · 밀링 공구": "End mills · milling tools", "맞대기용접 관이음쇠": "Butt-weld pipe fittings", "플랜지": "Flanges",
  "다이아몬드 연삭 공구": "Diamond grinding tools", "와이어로프": "Wire rope",
  "엔드밀, 맞대기용접 관이음쇠, 다이아몬드 연삭 공구, 와이어로프는 한국이 세계 수출 3위인 품목입니다 (UN Comtrade 2024).":
    "Korea is the world’s No. 3 exporter of end mills, butt-weld pipe fittings, diamond grinding tools and wire rope (UN Comtrade 2024).",
  "가입 · 상품 등록": "Sign-up · listing", "입점비, 등록비, 광고비, 연회비가 없습니다.": "No joining, listing, advertising or annual fees.",
  "도착 원가 확인과 견적 요청 모두 무료입니다.": "Checking landed cost and requesting quotes are both free.",
  "처음 거래": "First deals", "3건 무료": "3 free", "회사마다 처음 3건은 수수료가 없습니다.": "No fee on each company’s first 3 deals.",
  "이곳에서 만난 바이어": "Buyers met here",
  "새 바이어와 첫 거래 1%, 같은 바이어와 재거래 0.5% (상업송장 물품 금액 기준). 건당 최소 20달러, 최대 2,000달러, 회사당 연 3,000달러 상한. 직접 데려온 바이어와의 거래는 무료입니다.":
    "1% on the first deal with a new buyer and 0.5% on repeat deals with the same buyer (goods value on the commercial invoice). Minimum USD 20 and maximum USD 2,000 per deal, capped at USD 3,000 per company per year. Deals with buyers you bring yourself are free.",
  "수수료는 바이어 대금을 모두 받은 뒤 부가세 포함 원화 금액으로 청구합니다. 이씨연구실은 간이과세자라서 세금계산서 대신 영수증을 발행합니다.":
    "The fee is charged to the supplier in KRW, VAT included, only after the buyer’s payment has been received in full. As a simplified-VAT business, LEESSI LAB issues receipts instead of tax invoices.",
  // 9 Project 02
  "문제 01": "Problem 01", "공고가 흩어져 있습니다": "Notices are scattered",
  "부처, 지자체, 진흥원마다 따로 올라오는 공고를 매일 찾아볼 사람이 작은 회사에는 없습니다.":
    "Ministries, local governments and agencies each post their own notices, and a small company has no one to check them every day.",
  "문제 02": "Problem 02", "자격 확인이 어렵습니다": "Eligibility is hard to check",
  "업종, 지역, 업력, 매출 조건을 공고문마다 읽고 따져야 해서, 되는지 알기 전에 포기하게 됩니다.":
    "Industry, region, company age and revenue conditions must be read notice by notice, so companies give up before knowing whether they qualify.",
  "문제 03": "Problem 03", "신청서 쓸 시간이 없습니다": "No time to write the application",
  "사업계획서와 제출 서류는 대표나 실무자가 본업을 하면서 써야 합니다. 마감을 놓치기 쉽습니다.":
    "Business plans and documents have to be written by the owner or staff alongside their main job, so deadlines are easily missed.",
  "왜 이씨연구실인가": "Why LEESSI LAB",
  "무역 서비스에서 이미 국세청 확인을 거친 회사 정보, 업종, 품목, 수출 실적을 다루고 있습니다. 같은 제조사가 같은 정보로 지원사업까지 찾고 준비할 수 있으면, 회사 정보를 두 번 쓸 필요가 없습니다. 해외 판매를 준비하며 교육, 비용, 회사 설득을 혼자 감당해 본 경험도 그대로 이어집니다.":
    "The trade service already holds tax-office-verified company data, industry, products and export records. If the same manufacturer can find and prepare support programs with the same data, nothing has to be entered twice. Our own experience of handling training, cost and internal persuasion alone while preparing to sell abroad carries over as well.",
  // 10 계획
  "이렇게 만들 계획입니다": "How we plan to build it",
  "맞춤 공고": "Matched notices", "업종, 지역, 업력, 규모를 한 번 입력하면 맞는 공고만 골라 매일 알려 줍니다.":
    "Enter industry, region, company age and size once, and get only the matching notices every day.",
  "자격 미리 보기": "Eligibility preview", "공고문 조건을 체크리스트로 풀어 우리 회사가 해당하는지 먼저 보여 줍니다.":
    "Notice conditions become a checklist that shows first whether your company qualifies.",
  "마감 · 서류 관리": "Deadlines · documents", "신청 기간과 제출 서류를 일정으로 정리하고 마감 전에 알려 줍니다.":
    "Application periods and required documents are laid out as a schedule, with reminders before the deadline.",
  "신청서 초안": "Application draft", "회사 정보와 실적으로 사업계획서 초안을 AI가 만들고, 대표가 다듬어 제출합니다.":
    "AI drafts the business plan from company data and records; the owner refines and submits it.",
  "무역 서비스와 연결": "Linked to the trade service",
  "무역 서비스에 등록한 회사 · 상품 정보를 그대로 쓰고, 수출바우처 같은 수출 지원사업은 수출 건과 이어집니다.":
    "Company and product data from the trade service is reused, and export support programs such as the export voucher connect to actual export deals.",
  "데이터": "Data", "기업마당 등 공공기관이 공개하는 지원사업 공고를 받아 씁니다. 공고 원문 링크를 함께 보여 줍니다.":
    "We use support-program notices published by public bodies such as Bizinfo, and show a link to the original notice.",
  "수익 모델 (검토 중)": "Revenue model (under review)",
  "공고 찾기와 알림은 무료, 신청서 초안과 서류 준비 지원은 유료로 검토하고 있습니다.":
    "Finding notices and alerts would be free; application drafts and document support are being considered as paid.",
  "진행 단계": "Stage", "지금은 기획 단계입니다. 무역 서비스 입점 제조사의 의견을 먼저 듣고 만들 기능을 정합니다.":
    "We are at the planning stage. We will first listen to manufacturers on the trade service and then decide what to build.",
  // 11 문의
  "협업, 제휴,": "Partnerships, collaboration",
  "서비스 문의를 받습니다.": "and service inquiries are welcome.",
  "무역 서비스 가입과 입점은 app.leessilab.com에서 바로 할 수 있습니다. 등록하다 막히면 연락 주세요. 화면을 같이 보며 도와 드립니다. 다음 프로젝트에 대한 의견도 환영합니다. 미리 연락 주시면 연구실에서 방문 상담도 가능합니다.":
    "You can sign up for the trade service right away at app.leessilab.com. If you get stuck, contact us and we will go through the screen with you. Feedback on our next project is welcome too. Let us know in advance and you can visit the lab. We are in Korea (UTC+9); feel free to write in your own language.",
  "776-49-01255 · 대표 이준연": "776-49-01255 · CEO Lee Junyeon",
  "사업자 확인을 거친 공급사": "Suppliers with a verified business status",
  "사진이나 설명을 넣으면 AI가 등록 칸을 채우고, 바이어가 올린 구매 요청에는 공급사가 값과 납기를 제안합니다. 입점 전 제조사 명부에서도 견적을 요청할 수 있습니다.": "Add photos or a description and AI fills in the listing fields. Suppliers answer buyers' purchase requests with a price and lead time. Buyers can also request quotes from a directory of manufacturers that have not joined yet.",
  "수출 서류 · 원산지": "Export documents · Origin",
  "한 번 입력한 정보로 상업송장과 포장명세서를 만들고, 올린 서류는 AI가 읽어 칸을 채웁니다. FTA 원산지 기준은 원재료 명세로 계산합니다.": "Enter deal details once to produce the commercial invoice and packing list. AI reads uploaded documents and fills the fields. FTA origin criteria are calculated from the bill of materials.",
  "받은 포워더 견적을 같은 통화로 비교해 도착 원가에 반영하고, 포워더 · 관세사 · 포장 · 운송 업체는 작업 링크로 결과를 바로 적습니다.": "Freight quotes you receive are compared in one currency and reflected in landed cost. Forwarders, customs brokers, packers and truckers enter results through a work link.",
  "가입 · 등록 무료, 처음 3건 무료, 이곳에서 만난 바이어만 1%(같은 바이어의 그 뒤 주문 0.5%)": "Free to join and list, first 3 deals free, 1% only for buyers met here (0.5% on later orders from the same buyer)",
  "같은 바이어와 먼저 주문을 확정한 건 1%, 그 뒤 주문은 대금 받은 순서와 상관없이 0.5% (상업송장 물품 금액 기준). 건당 최소 20달러, 최대 2,000달러, 회사당 연 3,000달러 상한. 직접 데려온 바이어와의 거래는 무료입니다.": "1% on the first order confirmed with a buyer, 0.5% on that buyer's later orders regardless of payment order (based on the commercial invoice goods value). Minimum $20 and maximum $2,000 per deal, capped at $3,000 per company per year. Deals with buyers you bring yourself are free.",
  "입금 계좌 확인": "Payment account check",
  "대금은 바이어가 공급사 계좌로 직접 보냅니다. 예금주가 회사 명의와 같은지 확인한 계좌만 견적서에 들어가고, 바뀌면 바이어에게 알립니다.": "The buyer pays the supplier's account directly. Only accounts whose holder matches the company name go into quotes, and buyers are notified if it changes.",
};
