// 바이어 사용 가이드 PDF 언어별 문구 (2026-12-06). 기준은 en.
// {label} 은 앱 화면의 실제 글자(tools/guide-labels.json, 데모 앱에서 언어별로 뽑음)로 바뀜. {countries} 는 SVC.countries.
// 화면은 assets/guide-buyer/<code>/*.jpg (en 은 assets/guide-buyer/*.jpg).
export const GUIDE_ORDER = ["en","es","pt","vi","id","ar","tr","pl","hu","sk"];

export const GUIDE = {
  "en": {
    "title": "LEESSI LAB Buyer guide",
    "ft": "LEESSI LAB · Buyer guide · operated by {op}, Korea",
    "step": "Step",
    "cont": "continued",
    "help": "Help",
    "live": "Live screen · app.leessilab.com",
    "demo": "Example screen · demo data (company and product names are examples)",
    "cover": {
      "tag": "Buyer guide",
      "h1": "How to source<br>Korean parts on<br>LEESSI LAB",
      "sub": "From sign-up to your first order, step by step with real screens.<br>Company and product names on example screens are for illustration only."
    },
    "steps": [
      [
        "Open LEESSI LAB",
        "Go to app.leessilab.com. The site opens in your browser’s language. You can switch to any of 30 languages at the top right.",
        [
          "Choose <b>{iwantbuy}</b> (overseas importer) and press <b>{next}</b>.",
          "Buying on LEESSI LAB is free. There are no membership, listing or quote fees for buyers."
        ]
      ],
      [
        "Choose your import country",
        "Pick the country you import into. Prices and required documents are then shown for that country.",
        [
          "{countries} countries are covered: the United States, Canada, Mexico, all 27 EU member states, the United Kingdom, Türkiye, China, Japan, Taiwan, India, Vietnam, Thailand, Indonesia, Saudi Arabia, the United Arab Emirates and Singapore. Buyers in other countries can also sign up, request quotes and order, but the landed cost is not calculated for them yet.",
          "You can change it any time from <b>{importCountry}</b> in the top bar."
        ]
      ],
      [
        "Sign up with your company",
        "Enter your company name and country, then create your account with your email address. We send a confirmation email to finish sign-up.",
        [
          "Company website and LEI (Legal Entity Identifier) are optional. If you enter an LEI, we check it against the GLEIF registry.",
          "Your phone number and email are not shown to suppliers."
        ]
      ],
      [
        "Search for parts",
        "Search by part name, model number, supplier or HS code. Each result shows the landed cost per unit for your country.",
        [
          "After sign-in the <b>AI assistant</b> asks what you are looking for. You can open it again from any screen.",
          "The strip at the top shows what we check on every supplier: business status with the Korean tax office, factory registration in the public registry, export record from export declarations, and an official-source landed cost.",
          "Certification tags (for example ISO 9001, IATF 16949) and an FTA tag appear on each card when they apply.",
          "Only products reviewed by LEESSI LAB are listed."
        ]
      ],
      [
        "Search many parts at once",
        "Choose <b>{manyAtOnce}</b> and paste a list, one item per line, with the quantity. You can paste the name and quantity columns straight from Excel.",
        [
          "Up to 40 lines in one search. Any language works.",
          "Can’t find the part? Choose <b>{cantFind}</b> and describe it. The AI picks matching suppliers for you."
        ]
      ],
      [
        "Read the product page",
        "The big number is the all-in price to your port, per unit. Change the quantity or switch between sea and air to see it update.",
        [
          "The bar splits the price into goods, transport, duty and fees.",
          "The card below the price shows how many times the supplier price you pay in the end, and any additional duties such as US Section 232. Press <b>{seeWhy}</b> to see the reasons. Savings from a free trade agreement (for example KORUS) are shown too.",
          "<b>{atAGlance}</b>: minimum order, production time, transit time, total time to receive, and how fast the supplier usually replies.",
          "Below that: compare with what you pay now, the shipping route, tasks on your side when importing, and the documents the supplier provides."
        ]
      ],
      [
        "Check the landed cost details",
        "Press <b>{seeWhy}</b> and open <b>{amountsByItem}</b> to see every line: goods, freight, insurance, import duty, additional duties, customs fees, broker fee and port charges.",
        [
          "Each rate shows its official source and date, such as the USITC tariff schedule or a central bank exchange rate.",
          "Values marked <b>{estimate}</b> are market estimates. Your forwarder’s quote is final.",
          "Import VAT you can reclaim is shown separately and not added to the total."
        ]
      ],
      [
        "Request a quote",
        "Press <b>{requestQuote}</b>. The quantity and destination port are filled in. Add a message if you like, then press <b>{send}</b>.",
        [
          "The supplier is notified in the app and by email. Replies arrive in <b>{messages}</b>.",
          "Messages are translated automatically. You write and read in your own language and can always view the original text.",
          "Drawings and specifications can be attached to messages."
        ]
      ],
      [
        "Track your deals",
        "<b>{deals}</b> lists the quote requests you sent and the orders in progress.",
        [
          "A quote request shows <b>{awaitingReply}</b> until the supplier answers.",
          "When the supplier turns your request into an order, it moves to <b>{ordersInProgress}</b> with its current step."
        ]
      ],
      [
        "Follow an order to delivery",
        "Open an order to see where it is: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> tells you what to prepare on your side, with a link to the official rule (for example US CBP customs bonds).",
          "<b>{yourTasks}</b> is a checklist for your import. <b>{documents}</b> shows which shipping documents are ready.",
          "After departure you can track sea and air shipments here. Direct tracking from shipping lines is planned.",
          "When you report a payment, attach the transfer slip and the AI reads the date and amount. When the goods arrive, press <b>Goods received</b>.",
          "You send payment directly to the supplier’s verified bank account."
        ]
      ],
      [
        "Approval report and market data",
        "Press <b>Create approval report</b> on a product page to create an import review report for your manager or purchasing team, filled in with market statistics, duties, freight, exchange rates and landed cost from official sources.",
        [
          "The report is ready to print or save as PDF.",
          "<b>{marketData}</b> shows how much Korea exports of molds, tools, piping and precision parts to your country, from official UN trade statistics (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Questions?<br>Email us.",
      "p": "Tell us the part, quantity and your import country, and we will help you find a Korean supplier. You can write in your own language.",
      "rows": [
        "Email",
        "Service",
        "Fees for buyers",
        "Payment",
        "Operator"
      ],
      "fees": "None. Searching, landed cost and quote requests are free.",
      "pay": "Paid directly to the supplier under the agreed terms.",
      "reg": "Republic of Korea · Business registration"
    }
  },
  "es": {
    "title": "Guía del comprador LEESSI LAB",
    "ft": "LEESSI LAB · Guía del comprador · operado por {op}, Corea",
    "step": "Paso",
    "cont": "continuación",
    "help": "Ayuda",
    "live": "Pantalla real · app.leessilab.com",
    "demo": "Pantalla de ejemplo · datos de demostración (los nombres de empresas y productos son ejemplos)",
    "cover": {
      "tag": "Guía del comprador",
      "h1": "Cómo comprar<br>piezas coreanas en<br>LEESSI LAB",
      "sub": "Del registro a su primer pedido, paso a paso con pantallas reales.<br>Los nombres de empresas y productos de las pantallas de ejemplo son solo ilustrativos."
    },
    "steps": [
      [
        "Abra LEESSI LAB",
        "Entre en app.leessilab.com. El sitio se abre en el idioma de su navegador. Puede cambiar a cualquiera de los 30 idiomas arriba a la derecha.",
        [
          "Elija <b>{iwantbuy}</b> (importador en el extranjero) y pulse <b>{next}</b>.",
          "Comprar en LEESSI LAB es gratis. Los compradores no pagan membresía, publicación ni cotizaciones."
        ]
      ],
      [
        "Elija su país de importación",
        "Elija el país al que importa. Los precios y los documentos requeridos se muestran para ese país.",
        [
          "Hay {countries} países disponibles: Estados Unidos, Canadá, México, los 27 Estados miembros de la UE, el Reino Unido, Turquía, China, Japón, Taiwán, India, Vietnam, Tailandia, Indonesia, Arabia Saudita, Emiratos Árabes Unidos y Singapur. Los compradores de otros países también pueden registrarse, pedir cotizaciones y hacer pedidos, aunque todavía no se calcula el coste puesto en destino para ellos.",
          "Puede cambiarlo en cualquier momento desde <b>{importCountry}</b> en la barra superior."
        ]
      ],
      [
        "Regístrese con su empresa",
        "Escriba el nombre y el país de su empresa y cree su cuenta con su correo electrónico. Le enviamos un correo de confirmación para terminar el registro.",
        [
          "El sitio web de la empresa y el LEI (identificador de entidad jurídica) son opcionales. Si escribe un LEI, lo verificamos en el registro GLEIF.",
          "Su teléfono y su correo no se muestran a los proveedores."
        ]
      ],
      [
        "Busque piezas",
        "Busque por nombre de pieza, modelo, proveedor o código SA. Cada resultado muestra el costo puesto en destino por unidad para su país.",
        [
          "Al iniciar sesión, el <b>Asistente de AI</b> le pregunta qué busca. Puede volver a abrirlo desde cualquier pantalla.",
          "La franja superior muestra lo que verificamos de cada proveedor: situación fiscal ante la oficina de impuestos de Corea, registro de fábrica en el registro público, historial de exportación según las declaraciones de exportación y un costo puesto en destino con fuentes oficiales.",
          "Las etiquetas de certificación (por ejemplo ISO 9001, IATF 16949) y la etiqueta FTA aparecen en cada tarjeta cuando corresponden.",
          "Solo se publican productos revisados por LEESSI LAB."
        ]
      ],
      [
        "Busque muchas piezas a la vez",
        "Elija <b>{manyAtOnce}</b> y pegue una lista, un artículo por línea, con la cantidad. Puede pegar las columnas de nombre y cantidad directamente desde Excel.",
        [
          "Hasta 40 líneas por búsqueda. Sirve cualquier idioma.",
          "¿No encuentra la pieza? Elija <b>{cantFind}</b> y descríbala. La IA elige proveedores adecuados por usted."
        ]
      ],
      [
        "Lea la página del producto",
        "El número grande es el precio total hasta su puerto, por unidad. Cambie la cantidad o elija mar o aire para ver cómo se actualiza.",
        [
          "La barra divide el precio en mercancía, transporte, aranceles y gastos.",
          "La tarjeta bajo el precio muestra cuántas veces el precio del proveedor paga al final y los aranceles adicionales, como los de la Sección 232 de EE. UU. Pulse <b>{seeWhy}</b> para ver los motivos. También se muestra el ahorro por un tratado de libre comercio (por ejemplo KORUS).",
          "<b>{atAGlance}</b>: pedido mínimo, tiempo de producción, tiempo de tránsito, plazo total de recepción y la rapidez con que suele responder el proveedor.",
          "Más abajo: comparación con lo que paga hoy, la ruta de envío, sus tareas al importar y los documentos que entrega el proveedor."
        ]
      ],
      [
        "Revise el detalle del costo puesto",
        "Pulse <b>{seeWhy}</b> y abra <b>{amountsByItem}</b> para ver cada línea: mercancía, flete, seguro, arancel de importación, aranceles adicionales, tasas aduaneras, honorarios del agente y gastos portuarios.",
        [
          "Cada tasa muestra su fuente oficial y su fecha, como el arancel de la USITC o el tipo de cambio de un banco central.",
          "Los valores marcados como <b>{estimate}</b> son estimaciones de mercado. La cotización de su transitario es la definitiva.",
          "El IVA de importación recuperable se muestra aparte y no se suma al total."
        ]
      ],
      [
        "Pida una cotización",
        "Pulse <b>{requestQuote}</b>. La cantidad y el puerto de destino ya están llenos. Añada un mensaje si quiere y pulse <b>{send}</b>.",
        [
          "El proveedor recibe un aviso en la app y por correo. Las respuestas llegan a <b>{messages}</b>.",
          "Los mensajes se traducen automáticamente. Usted escribe y lee en su idioma y siempre puede ver el texto original.",
          "Puede adjuntar planos y especificaciones a los mensajes."
        ]
      ],
      [
        "Siga sus negocios",
        "<b>{deals}</b> muestra las solicitudes de cotización enviadas y los pedidos en curso.",
        [
          "Una solicitud muestra <b>{awaitingReply}</b> hasta que el proveedor responde.",
          "Cuando el proveedor convierte su solicitud en pedido, pasa a <b>{ordersInProgress}</b> con su etapa actual."
        ]
      ],
      [
        "Siga el pedido hasta la entrega",
        "Abra un pedido para ver dónde está: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> le dice qué preparar de su lado, con un enlace a la norma oficial (por ejemplo, las fianzas aduaneras de la CBP de EE. UU.).",
          "<b>{yourTasks}</b> es una lista de control para su importación. <b>{documents}</b> muestra qué documentos de embarque están listos.",
          "Tras la salida puede seguir aquí los envíos marítimos y aéreos. El seguimiento directo con las navieras está previsto.",
          "Al avisar de un pago, adjunte el comprobante y la AI lee la fecha y el importe. Cuando llegue la mercancía, pulse <b>He recibido la mercancía</b>.",
          "Usted paga directamente a la cuenta bancaria verificada del proveedor."
        ]
      ],
      [
        "Informe de aprobación y datos de mercado",
        "Pulse <b>Crear informe de aprobación</b> en la página de un producto para crear un informe de importación para su responsable o el equipo de compras, con estadísticas de mercado, aranceles, flete, tipos de cambio y coste puesto en destino de fuentes oficiales.",
        [
          "El informe queda listo para imprimir o guardar en PDF.",
          "<b>{marketData}</b> muestra cuánto exporta Corea a su país en moldes, herramientas, tubería y piezas de precisión, según las estadísticas comerciales oficiales de la ONU (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "¿Preguntas?<br>Escríbanos.",
      "p": "Díganos la pieza, la cantidad y su país de importación, y le ayudamos a encontrar un proveedor coreano. Puede escribir en su propio idioma.",
      "rows": [
        "Correo",
        "Servicio",
        "Costo para compradores",
        "Pago",
        "Operador"
      ],
      "fees": "Ninguno. La búsqueda, el costo puesto y las cotizaciones son gratis.",
      "pay": "Directo al proveedor según las condiciones acordadas.",
      "reg": "República de Corea · Registro mercantil"
    }
  },
  "pt": {
    "title": "Guia do comprador LEESSI LAB",
    "ft": "LEESSI LAB · Guia do comprador · operado por {op}, Coreia",
    "step": "Passo",
    "cont": "continuação",
    "help": "Ajuda",
    "live": "Tela real · app.leessilab.com",
    "demo": "Tela de exemplo · dados de demonstração (nomes de empresas e produtos são exemplos)",
    "cover": {
      "tag": "Guia do comprador",
      "h1": "Como comprar<br>peças coreanas na<br>LEESSI LAB",
      "sub": "Do cadastro ao primeiro pedido, passo a passo com telas reais.<br>Nomes de empresas e produtos nas telas de exemplo são apenas ilustrativos."
    },
    "steps": [
      [
        "Abra a LEESSI LAB",
        "Acesse app.leessilab.com. O site abre no idioma do seu navegador. Você pode mudar para qualquer um dos 30 idiomas no canto superior direito.",
        [
          "Escolha <b>{iwantbuy}</b> (importador no exterior) e toque em <b>{next}</b>.",
          "Comprar na LEESSI LAB é grátis. Compradores não pagam mensalidade, anúncio nem cotação."
        ]
      ],
      [
        "Escolha o país de importação",
        "Escolha o país para onde você importa. Preços e documentos exigidos passam a ser mostrados para esse país.",
        [
          "São {countries} países: Estados Unidos, Canadá, México, os 27 Estados-membros da UE, Reino Unido, Turquia, China, Japão, Taiwan, Índia, Vietnã, Tailândia, Indonésia, Arábia Saudita, Emirados Árabes Unidos e Singapura. Compradores de outros países também podem se cadastrar, pedir cotações e fazer pedidos, mas o custo no destino ainda não é calculado para eles.",
          "Você pode mudá-lo a qualquer momento em <b>{importCountry}</b>, na barra superior."
        ]
      ],
      [
        "Cadastre sua empresa",
        "Informe o nome e o país da empresa e crie sua conta com seu e-mail. Enviamos um e-mail de confirmação para concluir o cadastro.",
        [
          "Site da empresa e LEI (Identificador de Entidade Legal) são opcionais. Se você informar um LEI, nós o verificamos no registro GLEIF.",
          "Seu telefone e seu e-mail não são mostrados aos fornecedores."
        ]
      ],
      [
        "Busque peças",
        "Busque por nome da peça, modelo, fornecedor ou código SH. Cada resultado mostra o custo posto no destino por unidade para o seu país.",
        [
          "Depois do login, o <b>Assistente de AI</b> pergunta o que você procura. Você pode abri-lo de novo em qualquer tela.",
          "A faixa no topo mostra o que verificamos em cada fornecedor: situação fiscal na Receita da Coreia, registro de fábrica no cadastro público, histórico de exportação pelas declarações de exportação e um custo posto no destino com fontes oficiais.",
          "Selos de certificação (por exemplo ISO 9001, IATF 16949) e o selo FTA aparecem em cada cartão quando se aplicam.",
          "Só são listados produtos revisados pela LEESSI LAB."
        ]
      ],
      [
        "Busque várias peças de uma vez",
        "Escolha <b>{manyAtOnce}</b> e cole uma lista, um item por linha, com a quantidade. Você pode colar as colunas de nome e quantidade direto do Excel.",
        [
          "Até 40 linhas por busca. Qualquer idioma funciona.",
          "Não achou a peça? Escolha <b>{cantFind}</b> e descreva o que precisa. A IA escolhe os fornecedores adequados para você."
        ]
      ],
      [
        "Leia a página do produto",
        "O número grande é o preço total até o seu porto, por unidade. Mude a quantidade ou alterne entre marítimo e aéreo para ver a atualização.",
        [
          "A barra divide o preço em mercadoria, transporte, impostos de importação e taxas.",
          "O cartão abaixo do preço mostra quantas vezes o preço do fornecedor você paga no final e as tarifas adicionais, como as da Seção 232 dos EUA. Toque em <b>{seeWhy}</b> para ver os motivos. A economia por acordo de livre comércio (por exemplo KORUS) também aparece.",
          "<b>{atAGlance}</b>: pedido mínimo, prazo de produção, tempo de trânsito, prazo total de recebimento e a rapidez com que o fornecedor costuma responder.",
          "Mais abaixo: comparação com o que você paga hoje, a rota de envio, suas tarefas na importação e os documentos que o fornecedor entrega."
        ]
      ],
      [
        "Confira o detalhe do custo posto",
        "Toque em <b>{seeWhy}</b> e abra <b>{amountsByItem}</b> para ver cada linha: mercadoria, frete, seguro, imposto de importação, tarifas adicionais, taxas aduaneiras, honorários do despachante e despesas portuárias.",
        [
          "Cada alíquota mostra a fonte oficial e a data, como a tabela tarifária da USITC ou o câmbio de um banco central.",
          "Valores marcados como <b>{estimate}</b> são estimativas de mercado. A cotação do seu agente de cargas é a final.",
          "O IVA de importação recuperável aparece separado e não entra no total."
        ]
      ],
      [
        "Peça uma cotação",
        "Toque em <b>{requestQuote}</b>. A quantidade e o porto de destino já vêm preenchidos. Escreva uma mensagem se quiser e toque em <b>{send}</b>.",
        [
          "O fornecedor é avisado no app e por e-mail. As respostas chegam em <b>{messages}</b>.",
          "As mensagens são traduzidas automaticamente. Você escreve e lê no seu idioma e sempre pode ver o texto original.",
          "Desenhos e especificações podem ser anexados às mensagens."
        ]
      ],
      [
        "Acompanhe seus negócios",
        "<b>{deals}</b> lista as cotações que você pediu e os pedidos em andamento.",
        [
          "Uma cotação mostra <b>{awaitingReply}</b> até o fornecedor responder.",
          "Quando o fornecedor transforma sua solicitação em pedido, ela passa para <b>{ordersInProgress}</b> com a etapa atual."
        ]
      ],
      [
        "Acompanhe o pedido até a entrega",
        "Abra um pedido para ver onde ele está: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> diz o que preparar do seu lado, com link para a regra oficial (por exemplo, as garantias aduaneiras da CBP dos EUA).",
          "<b>{yourTasks}</b> é uma lista de verificação da sua importação. <b>{documents}</b> mostra quais documentos de embarque estão prontos.",
          "Após a partida, você pode rastrear aqui embarques marítimos e aéreos. O rastreamento direto com os armadores está previsto.",
          "Ao avisar um pagamento, anexe o comprovante e a AI lê a data e o valor. Quando a mercadoria chegar, toque em <b>Recebi a mercadoria</b>.",
          "Você paga diretamente na conta bancária verificada do fornecedor."
        ]
      ],
      [
        "Relatório de aprovação e dados de mercado",
        "Toque em <b>Criar relatório de aprovação</b> na página de um produto para criar um relatório de importação para o seu gestor ou a equipe de compras, com estatísticas de mercado, impostos, frete, câmbio e custo no destino de fontes oficiais.",
        [
          "O relatório fica pronto para imprimir ou salvar em PDF.",
          "<b>{marketData}</b> mostra quanto a Coreia exporta para o seu país em moldes, ferramentas, tubulação e peças de precisão, com estatísticas oficiais de comércio da ONU (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Dúvidas?<br>Escreva para nós.",
      "p": "Diga a peça, a quantidade e o seu país de importação, e ajudamos você a achar um fornecedor coreano. Pode escrever no seu próprio idioma.",
      "rows": [
        "E-mail",
        "Serviço",
        "Custo para compradores",
        "Pagamento",
        "Operador"
      ],
      "fees": "Nenhum. Busca, custo posto e cotações são grátis.",
      "pay": "Direto ao fornecedor, nas condições combinadas.",
      "reg": "República da Coreia · Registro comercial"
    }
  },
  "vi": {
    "title": "Hướng dẫn cho người mua LEESSI LAB",
    "ft": "LEESSI LAB · Hướng dẫn cho người mua · vận hành bởi {op}, Hàn Quốc",
    "step": "Bước",
    "cont": "tiếp theo",
    "help": "Hỗ trợ",
    "live": "Màn hình thật · app.leessilab.com",
    "demo": "Màn hình ví dụ · dữ liệu minh họa (tên công ty và sản phẩm chỉ là ví dụ)",
    "cover": {
      "tag": "Hướng dẫn cho người mua",
      "h1": "Cách mua<br>linh kiện Hàn Quốc trên<br>LEESSI LAB",
      "sub": "Từ đăng ký đến đơn hàng đầu tiên, từng bước với màn hình thật.<br>Tên công ty và sản phẩm trên màn hình ví dụ chỉ để minh họa."
    },
    "steps": [
      [
        "Mở LEESSI LAB",
        "Vào app.leessilab.com. Trang mở bằng ngôn ngữ của trình duyệt. Bạn có thể đổi sang bất kỳ ngôn ngữ nào trong 30 ngôn ngữ ở góc trên bên phải.",
        [
          "Chọn <b>{iwantbuy}</b> (nhà nhập khẩu ở nước ngoài) rồi bấm <b>{next}</b>.",
          "Mua hàng trên LEESSI LAB miễn phí. Người mua không trả phí thành viên, phí đăng tin hay phí báo giá."
        ]
      ],
      [
        "Chọn nước nhập khẩu",
        "Chọn nước bạn nhập hàng vào. Giá và chứng từ cần có sẽ được hiển thị theo nước đó.",
        [
          "Có {countries} nước: Hoa Kỳ, Canada, Mexico, 27 nước thành viên EU, Vương quốc Anh, Thổ Nhĩ Kỳ, Trung Quốc, Nhật Bản, Đài Loan, Ấn Độ, Việt Nam, Thái Lan, Indonesia, Ả Rập Xê Út, Các Tiểu vương quốc Ả Rập Thống nhất và Singapore. Người mua ở quốc gia khác vẫn đăng ký, yêu cầu báo giá và đặt hàng được, nhưng chưa tính được giá về đến nơi.",
          "Bạn có thể đổi bất cứ lúc nào ở <b>{importCountry}</b> trên thanh trên cùng."
        ]
      ],
      [
        "Đăng ký bằng công ty của bạn",
        "Nhập tên và quốc gia của công ty, rồi tạo tài khoản bằng email. Chúng tôi gửi email xác nhận để hoàn tất đăng ký.",
        [
          "Website công ty và LEI (mã định danh pháp nhân) là không bắt buộc. Nếu bạn nhập LEI, chúng tôi đối chiếu với cơ sở dữ liệu GLEIF.",
          "Số điện thoại và email của bạn không hiển thị cho nhà cung cấp."
        ]
      ],
      [
        "Tìm linh kiện",
        "Tìm theo tên linh kiện, mã model, nhà cung cấp hoặc mã HS. Mỗi kết quả hiển thị giá về đến nơi trên mỗi đơn vị cho nước của bạn.",
        [
          "Sau khi đăng nhập, <b>Trợ lý AI</b> sẽ hỏi bạn đang tìm gì. Bạn có thể mở lại từ bất kỳ màn hình nào.",
          "Dải trên cùng cho biết những gì chúng tôi kiểm tra ở mỗi nhà cung cấp: tình trạng kinh doanh tại cơ quan thuế Hàn Quốc, đăng ký nhà máy trong sổ đăng ký công, lịch sử xuất khẩu từ tờ khai xuất khẩu và giá về đến nơi theo nguồn chính thức.",
          "Nhãn chứng nhận (ví dụ ISO 9001, IATF 16949) và nhãn FTA hiện trên từng thẻ khi áp dụng.",
          "Chỉ những sản phẩm đã được LEESSI LAB xem xét mới được đăng."
        ]
      ],
      [
        "Tìm nhiều linh kiện cùng lúc",
        "Chọn <b>{manyAtOnce}</b> rồi dán danh sách, mỗi dòng một mặt hàng kèm số lượng. Bạn có thể dán thẳng cột tên và số lượng từ Excel.",
        [
          "Tối đa 40 dòng mỗi lần tìm. Ngôn ngữ nào cũng được.",
          "Không tìm thấy linh kiện? Chọn <b>{cantFind}</b> và mô tả nó. AI sẽ chọn nhà cung cấp phù hợp cho bạn."
        ]
      ],
      [
        "Đọc trang sản phẩm",
        "Con số lớn là giá trọn gói đến cảng của bạn, trên mỗi đơn vị. Đổi số lượng hoặc chuyển giữa đường biển và đường hàng không để thấy giá cập nhật.",
        [
          "Thanh màu chia giá thành hàng hóa, vận chuyển, thuế và phí.",
          "Thẻ bên dưới giá cho biết tổng số tiền cuối cùng bằng bao nhiêu lần giá của nhà cung cấp, cùng các khoản thuế bổ sung như thuế Mục 232 của Hoa Kỳ. Bấm <b>{seeWhy}</b> để xem lý do. Khoản tiết kiệm nhờ hiệp định thương mại tự do (ví dụ KORUS) cũng được hiển thị.",
          "<b>{atAGlance}</b>: đơn tối thiểu, thời gian sản xuất, thời gian vận chuyển, tổng thời gian nhận hàng và tốc độ phản hồi thường thấy của nhà cung cấp.",
          "Bên dưới: so sánh với giá bạn đang trả, tuyến vận chuyển, việc bạn cần làm khi nhập khẩu và chứng từ nhà cung cấp cung cấp."
        ]
      ],
      [
        "Xem chi tiết giá về đến nơi",
        "Bấm <b>{seeWhy}</b> rồi mở <b>{amountsByItem}</b> để xem từng dòng: hàng hóa, cước vận chuyển, bảo hiểm, thuế nhập khẩu, thuế bổ sung, phí hải quan, phí đại lý và phí cảng.",
        [
          "Mỗi mức thuế suất ghi nguồn chính thức và ngày, như biểu thuế USITC hoặc tỷ giá của ngân hàng trung ương.",
          "Giá trị có nhãn <b>{estimate}</b> là ước tính theo thị trường. Báo giá của công ty giao nhận mới là con số cuối cùng.",
          "Thuế GTGT nhập khẩu được khấu trừ hiển thị riêng và không cộng vào tổng."
        ]
      ],
      [
        "Yêu cầu báo giá",
        "Bấm <b>{requestQuote}</b>. Số lượng và cảng đến đã được điền sẵn. Thêm lời nhắn nếu muốn, rồi bấm <b>{send}</b>.",
        [
          "Nhà cung cấp nhận thông báo trong ứng dụng và qua email. Phản hồi đến trong <b>{messages}</b>.",
          "Tin nhắn được dịch tự động. Bạn viết và đọc bằng ngôn ngữ của mình và luôn xem được bản gốc.",
          "Có thể đính kèm bản vẽ và thông số kỹ thuật vào tin nhắn."
        ]
      ],
      [
        "Theo dõi giao dịch",
        "<b>{deals}</b> liệt kê các yêu cầu báo giá bạn đã gửi và các đơn hàng đang thực hiện.",
        [
          "Yêu cầu báo giá hiện <b>{awaitingReply}</b> cho đến khi nhà cung cấp trả lời.",
          "Khi nhà cung cấp chuyển yêu cầu của bạn thành đơn hàng, nó chuyển sang <b>{ordersInProgress}</b> kèm bước hiện tại."
        ]
      ],
      [
        "Theo dõi đơn hàng đến khi nhận",
        "Mở một đơn hàng để xem nó đang ở đâu: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> cho biết bạn cần chuẩn bị gì, kèm liên kết đến quy định chính thức (ví dụ bảo lãnh hải quan của CBP Hoa Kỳ).",
          "<b>{yourTasks}</b> là danh sách việc cần làm cho lô nhập khẩu. <b>{documents}</b> cho biết chứng từ vận chuyển nào đã sẵn sàng.",
          "Sau khi hàng khởi hành, bạn theo dõi được lô hàng đường biển và đường hàng không tại đây. Theo dõi trực tiếp từ hãng tàu dự kiến sẽ được kết nối.",
          "Khi báo đã chuyển tiền, hãy đính kèm chứng từ, AI sẽ đọc ngày và số tiền. Khi hàng đến, bấm <b>Tôi đã nhận hàng</b>.",
          "Bạn chuyển tiền thẳng vào tài khoản ngân hàng đã được xác minh của nhà cung cấp."
        ]
      ],
      [
        "Báo cáo trình duyệt và dữ liệu thị trường",
        "Bấm <b>Tạo báo cáo phê duyệt</b> ở trang sản phẩm để tạo báo cáo nhập khẩu cho cấp trên hoặc bộ phận mua hàng, gồm số liệu thị trường, thuế, cước, tỷ giá và giá về đến nơi từ nguồn chính thức.",
        [
          "Báo cáo có thể in hoặc lưu PDF ngay.",
          "<b>{marketData}</b> cho biết Hàn Quốc xuất khẩu bao nhiêu khuôn mẫu, dụng cụ, phụ kiện đường ống và linh kiện chính xác sang nước bạn, theo thống kê thương mại chính thức của Liên Hợp Quốc (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Có câu hỏi?<br>Hãy gửi email.",
      "p": "Cho chúng tôi biết linh kiện, số lượng và nước nhập khẩu, chúng tôi sẽ giúp bạn tìm nhà cung cấp Hàn Quốc. Bạn có thể viết bằng ngôn ngữ của mình.",
      "rows": [
        "Email",
        "Dịch vụ",
        "Phí cho người mua",
        "Thanh toán",
        "Đơn vị vận hành"
      ],
      "fees": "Không có. Tìm kiếm, giá về đến nơi và yêu cầu báo giá đều miễn phí.",
      "pay": "Trả trực tiếp cho nhà cung cấp theo điều kiện đã thỏa thuận.",
      "reg": "Hàn Quốc · Số đăng ký kinh doanh"
    }
  },
  "id": {
    "title": "Panduan pembeli LEESSI LAB",
    "ft": "LEESSI LAB · Panduan pembeli · dioperasikan oleh {op}, Korea",
    "step": "Langkah",
    "cont": "lanjutan",
    "help": "Bantuan",
    "live": "Layar asli · app.leessilab.com",
    "demo": "Layar contoh · data demo (nama perusahaan dan produk hanya contoh)",
    "cover": {
      "tag": "Panduan pembeli",
      "h1": "Cara membeli<br>komponen Korea di<br>LEESSI LAB",
      "sub": "Dari pendaftaran hingga pesanan pertama, langkah demi langkah dengan layar asli.<br>Nama perusahaan dan produk pada layar contoh hanya untuk ilustrasi."
    },
    "steps": [
      [
        "Buka LEESSI LAB",
        "Buka app.leessilab.com. Situs terbuka dalam bahasa browser Anda. Anda bisa beralih ke salah satu dari 30 bahasa di kanan atas.",
        [
          "Pilih <b>{iwantbuy}</b> (importir luar negeri) lalu tekan <b>{next}</b>.",
          "Membeli di LEESSI LAB gratis. Pembeli tidak membayar biaya keanggotaan, iklan, atau penawaran."
        ]
      ],
      [
        "Pilih negara impor",
        "Pilih negara tujuan impor Anda. Harga dan dokumen yang diperlukan lalu ditampilkan untuk negara itu.",
        [
          "Tersedia {countries} negara: Amerika Serikat, Kanada, Meksiko, 27 negara anggota UE, Inggris, Turki, Tiongkok, Jepang, Taiwan, India, Vietnam, Thailand, Indonesia, Arab Saudi, Uni Emirat Arab, dan Singapura. Pembeli dari negara lain juga bisa mendaftar, meminta penawaran, dan memesan, tetapi biaya sampai tujuan belum dihitung untuk negara tersebut.",
          "Anda bisa mengubahnya kapan saja di <b>{importCountry}</b> pada bilah atas."
        ]
      ],
      [
        "Daftar dengan perusahaan Anda",
        "Isi nama dan negara perusahaan, lalu buat akun dengan alamat email Anda. Kami mengirim email konfirmasi untuk menyelesaikan pendaftaran.",
        [
          "Situs web perusahaan dan LEI (Legal Entity Identifier) bersifat opsional. Jika Anda mengisi LEI, kami mencocokkannya dengan registri GLEIF.",
          "Nomor telepon dan email Anda tidak ditampilkan kepada pemasok."
        ]
      ],
      [
        "Cari komponen",
        "Cari berdasarkan nama komponen, nomor model, pemasok, atau kode HS. Setiap hasil menampilkan biaya sampai tujuan per unit untuk negara Anda.",
        [
          "Setelah masuk, <b>Asisten AI</b> menanyakan apa yang Anda cari. Anda bisa membukanya lagi dari layar mana pun.",
          "Strip di bagian atas menunjukkan apa yang kami periksa pada setiap pemasok: status usaha di kantor pajak Korea, registrasi pabrik di registri publik, riwayat ekspor dari dokumen pemberitahuan ekspor, dan biaya sampai tujuan dari sumber resmi.",
          "Label sertifikasi (misalnya ISO 9001, IATF 16949) dan label FTA muncul di setiap kartu bila berlaku.",
          "Hanya produk yang sudah ditinjau LEESSI LAB yang ditampilkan."
        ]
      ],
      [
        "Cari banyak komponen sekaligus",
        "Pilih <b>{manyAtOnce}</b> lalu tempel daftar, satu barang per baris, beserta jumlahnya. Anda bisa menempel kolom nama dan jumlah langsung dari Excel.",
        [
          "Hingga 40 baris per pencarian. Bahasa apa pun bisa.",
          "Tidak menemukan komponennya? Pilih <b>{cantFind}</b> dan jelaskan. AI akan memilihkan pemasok yang cocok."
        ]
      ],
      [
        "Baca halaman produk",
        "Angka besar adalah harga total sampai pelabuhan Anda, per unit. Ubah jumlah atau pilih laut atau udara untuk melihat perubahannya.",
        [
          "Bilah membagi harga menjadi barang, transportasi, bea masuk, dan biaya.",
          "Kartu di bawah harga menunjukkan berapa kali lipat harga pemasok yang Anda bayar pada akhirnya, serta bea tambahan seperti bea Section 232 AS. Tekan <b>{seeWhy}</b> untuk melihat alasannya. Penghematan dari perjanjian perdagangan bebas (misalnya KORUS) juga ditampilkan.",
          "<b>{atAGlance}</b>: pesanan minimum, waktu produksi, waktu pengiriman, total waktu sampai diterima, dan seberapa cepat pemasok biasanya membalas.",
          "Di bawahnya: perbandingan dengan harga yang Anda bayar sekarang, rute pengiriman, tugas Anda saat impor, dan dokumen dari pemasok."
        ]
      ],
      [
        "Periksa rincian biaya sampai tujuan",
        "Tekan <b>{seeWhy}</b> lalu buka <b>{amountsByItem}</b> untuk melihat setiap baris: barang, ongkos angkut, asuransi, bea masuk, bea tambahan, biaya kepabeanan, biaya agen, dan biaya pelabuhan.",
        [
          "Setiap tarif mencantumkan sumber resmi dan tanggalnya, seperti jadwal tarif USITC atau kurs bank sentral.",
          "Nilai bertanda <b>{estimate}</b> adalah perkiraan pasar. Penawaran forwarder Anda yang menjadi angka akhir.",
          "PPN impor yang bisa dikreditkan ditampilkan terpisah dan tidak ditambahkan ke total."
        ]
      ],
      [
        "Minta penawaran",
        "Tekan <b>{requestQuote}</b>. Jumlah dan pelabuhan tujuan sudah terisi. Tambahkan pesan bila perlu, lalu tekan <b>{send}</b>.",
        [
          "Pemasok diberi tahu di aplikasi dan lewat email. Balasan masuk ke <b>{messages}</b>.",
          "Pesan diterjemahkan otomatis. Anda menulis dan membaca dalam bahasa Anda dan selalu bisa melihat teks aslinya.",
          "Gambar teknik dan spesifikasi bisa dilampirkan ke pesan."
        ]
      ],
      [
        "Pantau transaksi Anda",
        "<b>{deals}</b> menampilkan permintaan penawaran yang Anda kirim dan pesanan yang sedang berjalan.",
        [
          "Permintaan penawaran menampilkan <b>{awaitingReply}</b> sampai pemasok menjawab.",
          "Saat pemasok mengubah permintaan Anda menjadi pesanan, pesanan pindah ke <b>{ordersInProgress}</b> beserta tahapnya saat ini."
        ]
      ],
      [
        "Ikuti pesanan sampai diterima",
        "Buka pesanan untuk melihat posisinya: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> memberi tahu apa yang perlu Anda siapkan, dengan tautan ke aturan resmi (misalnya jaminan kepabeanan CBP AS).",
          "<b>{yourTasks}</b> adalah daftar periksa impor Anda. <b>{documents}</b> menunjukkan dokumen pengiriman mana yang sudah siap.",
          "Setelah berangkat, kiriman laut dan udara bisa dilacak di sini. Pelacakan langsung dari perusahaan pelayaran direncanakan.",
          "Saat melaporkan pembayaran, lampirkan bukti transfer dan AI membaca tanggal serta jumlahnya. Saat barang tiba, tekan <b>Barang sudah diterima</b>.",
          "Anda membayar langsung ke rekening bank pemasok yang sudah diverifikasi."
        ]
      ],
      [
        "Laporan persetujuan dan data pasar",
        "Tekan <b>Buat laporan persetujuan</b> di halaman produk untuk membuat laporan impor bagi atasan atau tim pembelian, berisi statistik pasar, bea, ongkos angkut, kurs, dan biaya sampai tujuan dari sumber resmi.",
        [
          "Laporan siap dicetak atau disimpan sebagai PDF.",
          "<b>{marketData}</b> menunjukkan berapa banyak Korea mengekspor cetakan, perkakas, perpipaan, dan komponen presisi ke negara Anda, dari statistik perdagangan resmi PBB (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Ada pertanyaan?<br>Kirim email.",
      "p": "Beri tahu kami komponen, jumlah, dan negara impor Anda, dan kami bantu mencarikan pemasok Korea. Anda bisa menulis dalam bahasa Anda.",
      "rows": [
        "Email",
        "Layanan",
        "Biaya untuk pembeli",
        "Pembayaran",
        "Operator"
      ],
      "fees": "Tidak ada. Pencarian, biaya sampai tujuan, dan permintaan penawaran gratis.",
      "pay": "Dibayar langsung ke pemasok sesuai syarat yang disepakati.",
      "reg": "Republik Korea · No. registrasi usaha"
    }
  },
  "ar": {
    "title": "دليل المشتري LEESSI LAB",
    "ft": "LEESSI LAB · دليل المشتري · تشغيل {op}، كوريا",
    "step": "الخطوة",
    "cont": "تابع",
    "help": "المساعدة",
    "live": "شاشة حقيقية · app.leessilab.com",
    "demo": "شاشة مثال · بيانات تجريبية (أسماء الشركات والمنتجات أمثلة)",
    "cover": {
      "tag": "دليل المشتري",
      "h1": "كيف تشتري<br>القطع الكورية عبر<br>LEESSI LAB",
      "sub": "من التسجيل حتى أول طلب، خطوة بخطوة بشاشات حقيقية.<br>أسماء الشركات والمنتجات في شاشات المثال للتوضيح فقط."
    },
    "steps": [
      [
        "افتح LEESSI LAB",
        "ادخل إلى app.leessilab.com. يفتح الموقع بلغة متصفحك، ويمكنك التبديل إلى أي من 30 لغة من أعلى الشاشة.",
        [
          "اختر <b>{iwantbuy}</b> (مستورد في الخارج) ثم اضغط <b>{next}</b>.",
          "الشراء عبر LEESSI LAB مجاني. لا يدفع المشترون رسوم عضوية أو إدراج أو عروض أسعار."
        ]
      ],
      [
        "اختر بلد الاستيراد",
        "اختر البلد الذي تستورد إليه، فتظهر الأسعار والمستندات المطلوبة لذلك البلد.",
        [
          "تشمل الخدمة {countries} بلدًا: الولايات المتحدة وكندا والمكسيك ودول الاتحاد الأوروبي الـ27 والمملكة المتحدة وتركيا والصين واليابان وتايوان والهند وفيتنام وتايلاند وإندونيسيا والمملكة العربية السعودية والإمارات العربية المتحدة وسنغافورة. يستطيع المشترون من بلدان أخرى التسجيل وطلب عروض الأسعار والشراء أيضاً، لكن التكلفة حتى الوصول لا تُحسب لبلدانهم بعد.",
          "يمكنك تغييره في أي وقت من <b>{importCountry}</b> في الشريط العلوي."
        ]
      ],
      [
        "سجّل باسم شركتك",
        "أدخل اسم شركتك وبلدها، ثم أنشئ حسابك ببريدك الإلكتروني. نرسل بريد تأكيد لإكمال التسجيل.",
        [
          "موقع الشركة ورمز LEI (معرّف الكيان القانوني) اختياريان. إذا أدخلت LEI نتحقق منه في سجل GLEIF.",
          "لا يظهر رقم هاتفك وبريدك الإلكتروني للموردين."
        ]
      ],
      [
        "ابحث عن القطع",
        "ابحث باسم القطعة أو رقم الطراز أو المورد أو رمز النظام المنسق (HS). تعرض كل نتيجة تكلفة الوصول للوحدة إلى بلدك.",
        [
          "بعد تسجيل الدخول يسألك <b>مساعد AI</b> عما تبحث عنه، ويمكنك فتحه من جديد من أي شاشة.",
          "يعرض الشريط العلوي ما نتحقق منه لدى كل مورد: الوضع التجاري لدى مصلحة الضرائب الكورية، وتسجيل المصنع في السجل العام، وسجل التصدير من بيانات التصدير، وتكلفة وصول من مصادر رسمية.",
          "تظهر شارات الشهادات (مثل ISO 9001 وIATF 16949) وشارة FTA على كل بطاقة عند انطباقها.",
          "لا تُعرض إلا المنتجات التي راجعتها LEESSI LAB."
        ]
      ],
      [
        "ابحث عن قطع كثيرة دفعة واحدة",
        "اختر <b>{manyAtOnce}</b> والصق قائمة، عنصر في كل سطر مع الكمية. يمكنك لصق عمودي الاسم والكمية من Excel مباشرة.",
        [
          "حتى 40 سطرًا في البحث الواحد، وبأي لغة.",
          "لم تجد القطعة؟ اختر <b>{cantFind}</b> وصِفها، فيختار الذكاء الاصطناعي الموردين المناسبين لك."
        ]
      ],
      [
        "اقرأ صفحة المنتج",
        "الرقم الكبير هو السعر الشامل للوحدة حتى ميناءك. غيّر الكمية أو بدّل بين الشحن البحري والجوي لترى التحديث.",
        [
          "يقسم الشريط السعر إلى بضاعة ونقل ورسوم جمركية ورسوم أخرى.",
          "تُظهر البطاقة أسفل السعر كم ضعفًا من سعر المورد تدفع في النهاية، والرسوم الإضافية مثل رسوم المادة 232 الأمريكية. اضغط <b>{seeWhy}</b> لمعرفة الأسباب. كما يظهر التوفير من اتفاقيات التجارة الحرة (مثل KORUS).",
          "<b>{atAGlance}</b>: الحد الأدنى للطلب، ومدة الإنتاج، ومدة النقل، والمدة الكلية حتى الاستلام، وسرعة رد المورد عادة.",
          "وتحت ذلك: مقارنة بما تدفعه الآن، ومسار الشحن، ومهامك عند الاستيراد، والمستندات التي يقدمها المورد."
        ]
      ],
      [
        "راجع تفاصيل تكلفة الوصول",
        "اضغط <b>{seeWhy}</b> ثم افتح <b>{amountsByItem}</b> لترى كل بند: البضاعة والشحن والتأمين ورسوم الاستيراد والرسوم الإضافية ورسوم الجمارك وأتعاب المخلّص ورسوم الميناء.",
        [
          "يظهر لكل معدل مصدره الرسمي وتاريخه، مثل جدول تعريفة USITC أو سعر صرف بنك مركزي.",
          "القيم الموسومة بـ <b>{estimate}</b> تقديرات سوقية، وعرض وكيل الشحن هو الرقم النهائي.",
          "ضريبة القيمة المضافة على الاستيراد القابلة للاسترداد تُعرض منفصلة ولا تُضاف إلى الإجمالي."
        ]
      ],
      [
        "اطلب عرض سعر",
        "اضغط <b>{requestQuote}</b>. الكمية وميناء الوصول معبّآن مسبقًا. أضف رسالة إن أردت ثم اضغط <b>{send}</b>.",
        [
          "يصل إشعار إلى المورد في التطبيق وبالبريد الإلكتروني، وتصلك الردود في <b>{messages}</b>.",
          "تُترجم الرسائل تلقائيًا؛ تكتب وتقرأ بلغتك ويمكنك دائمًا رؤية النص الأصلي.",
          "يمكن إرفاق الرسومات والمواصفات بالرسائل."
        ]
      ],
      [
        "تابع صفقاتك",
        "تعرض <b>{deals}</b> طلبات عروض الأسعار التي أرسلتها والطلبات الجارية.",
        [
          "يظهر طلب عرض السعر بحالة <b>{awaitingReply}</b> حتى يرد المورد.",
          "عندما يحوّل المورد طلبك إلى طلب شراء، ينتقل إلى <b>{ordersInProgress}</b> مع مرحلته الحالية."
        ]
      ],
      [
        "تابع الطلب حتى الاستلام",
        "افتح الطلب لترى أين وصل: <b>{production} ← {exportPrep} ← {transport} ← {customsClearance} ← {receive}</b>.",
        [
          "تخبرك <b>{nextStep}</b> بما تجهّزه من جهتك، مع رابط إلى القاعدة الرسمية (مثل الضمانات الجمركية لدى CBP الأمريكية).",
          "<b>{yourTasks}</b> قائمة تحقق لاستيرادك، و<b>{documents}</b> تُظهر مستندات الشحن الجاهزة.",
          "بعد المغادرة يمكنك هنا تتبع الشحنات البحرية والجوية. ومن المقرر ربط التتبع المباشر مع خطوط الملاحة.",
          "عند الإبلاغ عن دفعة أرفق إشعار التحويل فيقرأ الذكاء الاصطناعي التاريخ والمبلغ. وعند وصول البضاعة اضغط <b>استلمت البضاعة</b>.",
          "ترسل الدفعة مباشرة إلى الحساب المصرفي الموثّق للمورّد."
        ]
      ],
      [
        "تقرير الموافقة وبيانات السوق",
        "اضغط <b>إنشاء تقرير الاعتماد</b> في صفحة المنتج لإنشاء تقرير استيراد لمديرك أو لفريق المشتريات، يتضمن إحصاءات السوق والرسوم والشحن وأسعار الصرف والتكلفة حتى الوصول من مصادر رسمية.",
        [
          "التقرير جاهز للطباعة أو الحفظ بصيغة PDF.",
          "تُظهر <b>{marketData}</b> حجم صادرات كوريا إلى بلدك من القوالب والأدوات والأنابيب والقطع الدقيقة، وفق إحصاءات التجارة الرسمية للأمم المتحدة (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "لديك سؤال؟<br>راسلنا.",
      "p": "أخبرنا بالقطعة والكمية وبلد الاستيراد، وسنساعدك في إيجاد مورد كوري. يمكنك الكتابة بلغتك.",
      "rows": [
        "البريد",
        "الخدمة",
        "الرسوم على المشترين",
        "الدفع",
        "المشغّل"
      ],
      "fees": "لا شيء. البحث وتكلفة الوصول وطلبات عروض الأسعار مجانية.",
      "pay": "يُدفع مباشرة إلى المورد وفق الشروط المتفق عليها.",
      "reg": "جمهورية كوريا · رقم السجل التجاري"
    }
  },
  "tr": {
    "title": "LEESSI LAB Alıcı rehberi",
    "ft": "LEESSI LAB · Alıcı rehberi · işleten {op}, Kore",
    "step": "Adım",
    "cont": "devamı",
    "help": "Yardım",
    "live": "Gerçek ekran · app.leessilab.com",
    "demo": "Örnek ekran · demo veri (şirket ve ürün adları örnektir)",
    "cover": {
      "tag": "Alıcı rehberi",
      "h1": "LEESSI LAB’de<br>Kore parçaları<br>nasıl alınır",
      "sub": "Kayıttan ilk siparişe, gerçek ekranlarla adım adım.<br>Örnek ekranlardaki şirket ve ürün adları yalnızca örnek amaçlıdır."
    },
    "steps": [
      [
        "LEESSI LAB’i açın",
        "app.leessilab.com adresine gidin. Site tarayıcınızın dilinde açılır. Sağ üstten 30 dilden herhangi birine geçebilirsiniz.",
        [
          "<b>{iwantbuy}</b> (yurt dışındaki ithalatçı) seçeneğini seçip <b>{next}</b> düğmesine basın.",
          "LEESSI LAB’de satın almak ücretsizdir. Alıcılar üyelik, ilan veya teklif ücreti ödemez."
        ]
      ],
      [
        "İthalat ülkenizi seçin",
        "İthalat yaptığınız ülkeyi seçin. Fiyatlar ve gerekli belgeler o ülkeye göre gösterilir.",
        [
          "{countries} ülke kapsanıyor: ABD, Kanada, Meksika, 27 AB üyesi ülke, Birleşik Krallık, Türkiye, Çin, Japonya, Tayvan, Hindistan, Vietnam, Tayland, Endonezya, Suudi Arabistan, Birleşik Arap Emirlikleri ve Singapur. Diğer ülkelerden alıcılar da kayıt olabilir, teklif isteyebilir ve sipariş verebilir; ancak onlar için varış maliyeti henüz hesaplanmıyor.",
          "Üst çubuktaki <b>{importCountry}</b> alanından istediğiniz zaman değiştirebilirsiniz."
        ]
      ],
      [
        "Şirketinizle kaydolun",
        "Şirket adınızı ve ülkenizi girin, ardından e-posta adresinizle hesabınızı oluşturun. Kaydı tamamlamak için bir onay e-postası göndeririz.",
        [
          "Şirket web sitesi ve LEI (Tüzel Kişi Tanımlayıcısı) isteğe bağlıdır. LEI girerseniz GLEIF kaydından doğrularız.",
          "Telefon numaranız ve e-postanız tedarikçilere gösterilmez."
        ]
      ],
      [
        "Parça arayın",
        "Parça adı, model numarası, tedarikçi veya GTİP (HS) koduyla arayın. Her sonuç, ülkeniz için birim başına varış maliyetini gösterir.",
        [
          "Giriş yaptıktan sonra <b>AI asistanı</b> ne aradığınızı sorar. Her ekrandan yeniden açabilirsiniz.",
          "Üstteki şerit her tedarikçide neyi kontrol ettiğimizi gösterir: Kore vergi idaresindeki faaliyet durumu, kamu sicilindeki fabrika kaydı, ihracat beyannamelerinden ihracat geçmişi ve resmi kaynaklı varış maliyeti.",
          "Sertifika etiketleri (ör. ISO 9001, IATF 16949) ve FTA etiketi, geçerli olduğunda her kartta görünür.",
          "Yalnızca LEESSI LAB’in incelediği ürünler listelenir."
        ]
      ],
      [
        "Birçok parçayı tek seferde arayın",
        "<b>{manyAtOnce}</b> seçeneğini seçin ve her satıra bir ürün ve miktarı gelecek şekilde bir liste yapıştırın. Ad ve miktar sütunlarını doğrudan Excel’den yapıştırabilirsiniz.",
        [
          "Tek aramada en fazla 40 satır. Her dil olur.",
          "Parçayı bulamadınız mı? <b>{cantFind}</b> seçeneğini seçip tarif edin. Yapay zekâ uygun tedarikçileri sizin için seçer."
        ]
      ],
      [
        "Ürün sayfasını okuyun",
        "Büyük rakam, limanınıza kadar birim başına her şey dahil fiyattır. Miktarı değiştirin veya deniz ile hava arasında geçiş yaparak güncellendiğini görün.",
        [
          "Çubuk fiyatı mal, taşıma, gümrük vergisi ve ücretler olarak ayırır.",
          "Fiyatın altındaki kart, sonunda tedarikçi fiyatının kaç katını ödediğinizi ve ABD Section 232 vergileri gibi ek vergileri gösterir. Nedenlerini görmek için <b>{seeWhy}</b> düğmesine basın. Serbest ticaret anlaşmasından (ör. KORUS) gelen tasarruf da gösterilir.",
          "<b>{atAGlance}</b>: asgari sipariş, üretim süresi, taşıma süresi, teslim almaya kadar toplam süre ve tedarikçinin genelde ne kadar hızlı yanıt verdiği.",
          "Altında: şu an ödediğinizle karşılaştırma, sevkiyat rotası, ithalatta size düşen işler ve tedarikçinin sağladığı belgeler."
        ]
      ],
      [
        "Varış maliyeti ayrıntılarını inceleyin",
        "<b>{seeWhy}</b> düğmesine basıp <b>{amountsByItem}</b> bölümünü açın; her satırı görürsünüz: mal, navlun, sigorta, gümrük vergisi, ek vergiler, gümrük ücretleri, müşavir ücreti ve liman masrafları.",
        [
          "Her oran, USITC tarife cetveli veya bir merkez bankası kuru gibi resmi kaynağını ve tarihini gösterir.",
          "<b>{estimate}</b> olarak işaretli değerler piyasa tahminidir. Kesin rakam, nakliyecinizin teklifidir.",
          "İndirilebilir ithalat KDV’si ayrı gösterilir ve toplama eklenmez."
        ]
      ],
      [
        "Teklif isteyin",
        "<b>{requestQuote}</b> düğmesine basın. Miktar ve varış limanı doldurulmuştur. İsterseniz bir mesaj ekleyip <b>{send}</b> düğmesine basın.",
        [
          "Tedarikçiye uygulamada ve e-postayla bildirim gider. Yanıtlar <b>{messages}</b> bölümüne gelir.",
          "Mesajlar otomatik çevrilir. Kendi dilinizde yazıp okursunuz ve orijinal metni her zaman görebilirsiniz.",
          "Mesajlara teknik çizim ve şartname eklenebilir."
        ]
      ],
      [
        "İşlemlerinizi takip edin",
        "<b>{deals}</b>, gönderdiğiniz teklif isteklerini ve devam eden siparişleri listeler.",
        [
          "Bir teklif isteği, tedarikçi yanıt verene kadar <b>{awaitingReply}</b> olarak görünür.",
          "Tedarikçi isteğinizi siparişe dönüştürdüğünde, güncel adımıyla birlikte <b>{ordersInProgress}</b> bölümüne geçer."
        ]
      ],
      [
        "Siparişi teslimata kadar izleyin",
        "Nerede olduğunu görmek için bir siparişi açın: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b>, sizin tarafınızda neyi hazırlamanız gerektiğini resmi kurala bağlantıyla söyler (ör. ABD CBP gümrük teminatları).",
          "<b>{yourTasks}</b>, ithalatınız için bir kontrol listesidir. <b>{documents}</b>, hangi sevkiyat belgelerinin hazır olduğunu gösterir.",
          "Çıkıştan sonra deniz ve hava sevkiyatlarını buradan takip edebilirsiniz. Armatörlerden doğrudan takip planlanıyor.",
          "Ödeme bildirirken dekontu ekleyin; AI tarihi ve tutarı okur. Mal geldiğinde <b>Malı teslim aldım</b> düğmesine basın.",
          "Ödemeyi doğrudan tedarikçinin doğrulanmış banka hesabına gönderirsiniz."
        ]
      ],
      [
        "Onay raporu ve pazar verileri",
        "Yöneticiniz veya satın alma ekibi için bir ithalat raporu oluşturmak üzere ürün sayfasında <b>Onay raporu oluştur</b> düğmesine basın. Rapor; pazar istatistikleri, vergiler, navlun, kur ve varış maliyetiyle resmi kaynaklardan doldurulur.",
        [
          "Rapor yazdırılmaya veya PDF olarak kaydedilmeye hazırdır.",
          "<b>{marketData}</b>, Kore’nin ülkenize ne kadar kalıp, takım, boru bağlantı parçası ve hassas parça ihraç ettiğini BM resmi ticaret istatistiklerinden (UN Comtrade) gösterir."
        ]
      ]
    ],
    "end": {
      "h": "Sorunuz mu var?<br>Bize yazın.",
      "p": "Parçayı, miktarı ve ithalat ülkenizi bildirin; Koreli bir tedarikçi bulmanıza yardım edelim. Kendi dilinizde yazabilirsiniz.",
      "rows": [
        "E-posta",
        "Hizmet",
        "Alıcı ücretleri",
        "Ödeme",
        "İşleten"
      ],
      "fees": "Yok. Arama, varış maliyeti ve teklif istekleri ücretsizdir.",
      "pay": "Anlaşılan koşullarla doğrudan tedarikçiye ödenir.",
      "reg": "Kore Cumhuriyeti · Ticari sicil no."
    }
  },
  "pl": {
    "title": "Przewodnik kupującego LEESSI LAB",
    "ft": "LEESSI LAB · Przewodnik kupującego · operator: {op}, Korea",
    "step": "Krok",
    "cont": "ciąg dalszy",
    "help": "Pomoc",
    "live": "Prawdziwy ekran · app.leessilab.com",
    "demo": "Ekran przykładowy · dane demonstracyjne (nazwy firm i produktów są przykładowe)",
    "cover": {
      "tag": "Przewodnik kupującego",
      "h1": "Jak kupować<br>koreańskie części w<br>LEESSI LAB",
      "sub": "Od rejestracji do pierwszego zamówienia, krok po kroku na prawdziwych ekranach.<br>Nazwy firm i produktów na ekranach przykładowych służą wyłącznie ilustracji."
    },
    "steps": [
      [
        "Otwórz LEESSI LAB",
        "Wejdź na app.leessilab.com. Strona otwiera się w języku Twojej przeglądarki. W prawym górnym rogu możesz wybrać dowolny z 30 języków.",
        [
          "Wybierz <b>{iwantbuy}</b> (importer z zagranicy) i naciśnij <b>{next}</b>.",
          "Zakupy w LEESSI LAB są bezpłatne. Kupujący nie płacą za członkostwo, ogłoszenia ani zapytania ofertowe."
        ]
      ],
      [
        "Wybierz kraj importu",
        "Wybierz kraj, do którego importujesz. Ceny i wymagane dokumenty są wtedy pokazywane dla tego kraju.",
        [
          "Obsługujemy {countries} kraje: Stany Zjednoczone, Kanadę, Meksyk, wszystkie 27 państw UE, Wielką Brytanię, Turcję, Chiny, Japonię, Tajwan, Indie, Wietnam, Tajlandię, Indonezję, Arabię Saudyjską, Zjednoczone Emiraty Arabskie i Singapur. Kupujący z innych krajów też mogą się zarejestrować, prosić o oferty i zamawiać, ale koszt z dostawą nie jest dla nich jeszcze liczony.",
          "Możesz go zmienić w każdej chwili w polu <b>{importCountry}</b> na górnym pasku."
        ]
      ],
      [
        "Zarejestruj firmę",
        "Wpisz nazwę i kraj firmy, a potem utwórz konto przy użyciu adresu e-mail. Wysyłamy e-mail potwierdzający, aby zakończyć rejestrację.",
        [
          "Strona firmy i LEI (identyfikator podmiotu prawnego) są opcjonalne. Jeśli podasz LEI, sprawdzimy go w rejestrze GLEIF.",
          "Twój numer telefonu i e-mail nie są pokazywane dostawcom."
        ]
      ],
      [
        "Szukaj części",
        "Szukaj po nazwie części, numerze modelu, dostawcy lub kodzie HS. Każdy wynik pokazuje koszt dostawy za sztukę do Twojego kraju.",
        [
          "Po zalogowaniu <b>Asystent AI</b> pyta, czego szukasz. Możesz go otworzyć ponownie z każdego ekranu.",
          "Pasek u góry pokazuje, co sprawdzamy u każdego dostawcy: status działalności w koreańskim urzędzie skarbowym, rejestrację zakładu w rejestrze publicznym, historię eksportu z deklaracji eksportowych oraz koszt dostawy z oficjalnych źródeł.",
          "Oznaczenia certyfikatów (np. ISO 9001, IATF 16949) i oznaczenie FTA pojawiają się na karcie, gdy mają zastosowanie.",
          "Wyświetlamy tylko produkty sprawdzone przez LEESSI LAB."
        ]
      ],
      [
        "Szukaj wielu części naraz",
        "Wybierz <b>{manyAtOnce}</b> i wklej listę: jedna pozycja w wierszu, z ilością. Kolumny z nazwą i ilością możesz wkleić prosto z Excela.",
        [
          "Do 40 wierszy w jednym wyszukiwaniu. W dowolnym języku.",
          "Nie możesz znaleźć części? Wybierz <b>{cantFind}</b> i opisz ją. AI dobierze odpowiednich dostawców."
        ]
      ],
      [
        "Przeczytaj stronę produktu",
        "Duża liczba to cena całkowita za sztukę do Twojego portu. Zmień ilość lub przełącz między transportem morskim a lotniczym, aby zobaczyć aktualizację.",
        [
          "Pasek dzieli cenę na towar, transport, cło i opłaty.",
          "Karta pod ceną pokazuje, ile razy więcej niż cena dostawcy zapłacisz ostatecznie, oraz dodatkowe cła, np. z sekcji 232 w USA. Naciśnij <b>{seeWhy}</b>, aby zobaczyć powody. Widać też oszczędność z umowy o wolnym handlu (np. KORUS).",
          "<b>{atAGlance}</b>: minimalne zamówienie, czas produkcji, czas transportu, łączny czas do odbioru i to, jak szybko dostawca zwykle odpowiada.",
          "Niżej: porównanie z tym, ile płacisz teraz, trasa wysyłki, Twoje zadania przy imporcie i dokumenty od dostawcy."
        ]
      ],
      [
        "Sprawdź szczegóły kosztu dostawy",
        "Naciśnij <b>{seeWhy}</b> i otwórz <b>{amountsByItem}</b>, aby zobaczyć każdą pozycję: towar, fracht, ubezpieczenie, cło, cła dodatkowe, opłaty celne, wynagrodzenie agenta i opłaty portowe.",
        [
          "Każda stawka ma oficjalne źródło i datę, np. taryfę USITC lub kurs banku centralnego.",
          "Wartości oznaczone jako <b>{estimate}</b> to szacunki rynkowe. Ostateczna jest wycena Twojego spedytora.",
          "Podlegający odliczeniu VAT importowy jest pokazany osobno i nie jest doliczany do sumy."
        ]
      ],
      [
        "Poproś o ofertę",
        "Naciśnij <b>{requestQuote}</b>. Ilość i port docelowy są już wpisane. Dodaj wiadomość, jeśli chcesz, i naciśnij <b>{send}</b>.",
        [
          "Dostawca dostaje powiadomienie w aplikacji i e-mailem. Odpowiedzi trafiają do <b>{messages}</b>.",
          "Wiadomości są tłumaczone automatycznie. Piszesz i czytasz w swoim języku, a tekst oryginalny jest zawsze dostępny.",
          "Do wiadomości można dołączać rysunki i specyfikacje."
        ]
      ],
      [
        "Śledź swoje transakcje",
        "<b>{deals}</b> pokazuje wysłane zapytania ofertowe i zamówienia w toku.",
        [
          "Zapytanie ofertowe ma status <b>{awaitingReply}</b>, dopóki dostawca nie odpowie.",
          "Gdy dostawca zamieni zapytanie w zamówienie, trafia ono do <b>{ordersInProgress}</b> z bieżącym etapem."
        ]
      ],
      [
        "Śledź zamówienie aż do dostawy",
        "Otwórz zamówienie, aby zobaczyć, na jakim jest etapie: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> mówi, co przygotować po Twojej stronie, z linkiem do oficjalnych przepisów (np. zabezpieczeń celnych CBP w USA).",
          "<b>{yourTasks}</b> to lista kontrolna Twojego importu. <b>{documents}</b> pokazuje, które dokumenty przewozowe są gotowe.",
          "Po wyjściu ładunku możesz tu śledzić przesyłki morskie i lotnicze. Bezpośrednie śledzenie u armatorów jest planowane.",
          "Zgłaszając płatność, dołącz potwierdzenie przelewu, a AI odczyta datę i kwotę. Gdy towar dotrze, naciśnij <b>Towar odebrany</b>.",
          "Płacisz bezpośrednio na zweryfikowane konto bankowe dostawcy."
        ]
      ],
      [
        "Raport do akceptacji i dane rynkowe",
        "Na stronie produktu naciśnij <b>Utwórz raport do akceptacji</b>, aby utworzyć raport importowy dla przełożonego lub działu zakupów ze statystykami rynku, cłami, frachtem, kursami i kosztem z dostawą z oficjalnych źródeł.",
        [
          "Raport można od razu wydrukować lub zapisać jako PDF.",
          "<b>{marketData}</b> pokazuje, ile form, narzędzi, elementów rurociągów i części precyzyjnych Korea eksportuje do Twojego kraju, według oficjalnych statystyk handlowych ONZ (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Masz pytania?<br>Napisz do nas.",
      "p": "Podaj część, ilość i kraj importu, a pomożemy znaleźć koreańskiego dostawcę. Możesz pisać w swoim języku.",
      "rows": [
        "E-mail",
        "Serwis",
        "Opłaty dla kupujących",
        "Płatność",
        "Operator"
      ],
      "fees": "Brak. Wyszukiwanie, koszt dostawy i zapytania ofertowe są bezpłatne.",
      "pay": "Bezpośrednio dostawcy, na uzgodnionych warunkach.",
      "reg": "Republika Korei · Nr rejestracyjny firmy"
    }
  },
  "hu": {
    "title": "LEESSI LAB vevői útmutató",
    "ft": "LEESSI LAB · Vevői útmutató · üzemeltető: {op}, Korea",
    "step": "Lépés",
    "cont": "folytatás",
    "help": "Segítség",
    "live": "Valódi képernyő · app.leessilab.com",
    "demo": "Példa képernyő · bemutató adatok (a cég- és termékneveket példaként használjuk)",
    "cover": {
      "tag": "Vevői útmutató",
      "h1": "Így szerezhet be<br>koreai alkatrészeket a<br>LEESSI LAB-en",
      "sub": "A regisztrációtól az első rendelésig, lépésről lépésre, valódi képernyőkkel.<br>A példa képernyők cég- és terméknevei csak illusztrációk."
    },
    "steps": [
      [
        "Nyissa meg a LEESSI LAB-et",
        "Lépjen az app.leessilab.com oldalra. Az oldal a böngészője nyelvén nyílik meg. Jobb fent a 30 nyelv bármelyikére átválthat.",
        [
          "Válassza a(z) <b>{iwantbuy}</b> lehetőséget (külföldi importőr), majd nyomja meg a(z) <b>{next}</b> gombot.",
          "A LEESSI LAB-en a vásárlás ingyenes. A vevők nem fizetnek tagsági, hirdetési vagy ajánlatkérési díjat."
        ]
      ],
      [
        "Válassza ki az importáló országot",
        "Válassza ki, melyik országba importál. Az árak és a szükséges okmányok ezután erre az országra jelennek meg.",
        [
          "{countries} ország érhető el: az Egyesült Államok, Kanada, Mexikó, az EU mind a 27 tagállama, az Egyesült Királyság, Törökország, Kína, Japán, Tajvan, India, Vietnám, Thaiföld, Indonézia, Szaúd-Arábia, az Egyesült Arab Emírségek és Szingapúr. Más országok vásárlói is regisztrálhatnak, kérhetnek ajánlatot és rendelhetnek, de számukra a teljes beszerzési költséget még nem számítjuk ki.",
          "Bármikor módosíthatja a felső sáv <b>{importCountry}</b> mezőjében."
        ]
      ],
      [
        "Regisztráljon a cégével",
        "Adja meg cége nevét és országát, majd hozza létre fiókját az e-mail-címével. A regisztráció befejezéséhez megerősítő e-mailt küldünk.",
        [
          "A cég weboldala és az LEI (jogalany-azonosító) nem kötelező. Ha megad LEI-t, a GLEIF nyilvántartásban ellenőrizzük.",
          "Telefonszámát és e-mail-címét a beszállítók nem látják."
        ]
      ],
      [
        "Keressen alkatrészeket",
        "Keressen alkatrésznév, típusszám, beszállító vagy HS-kód alapján. Minden találat mutatja az országába számított egységenkénti beérkezési költséget.",
        [
          "Bejelentkezés után az <b>AI-asszisztens</b> megkérdezi, mit keres. Bármelyik képernyőről újra megnyithatja.",
          "A felső sáv mutatja, mit ellenőrzünk minden beszállítónál: a működési státuszt a koreai adóhatóságnál, az üzem bejegyzését a nyilvános nyilvántartásban, az exporttörténetet a kiviteli nyilatkozatok alapján, valamint a hivatalos forrásokra épülő beérkezési költséget.",
          "A tanúsítványcímkék (pl. ISO 9001, IATF 16949) és az FTA-címke megjelenik a kártyán, ha vonatkozik rá.",
          "Csak a LEESSI LAB által ellenőrzött termékek jelennek meg."
        ]
      ],
      [
        "Keressen sok alkatrészt egyszerre",
        "Válassza a(z) <b>{manyAtOnce}</b> lehetőséget, és illesszen be egy listát: soronként egy tétel a mennyiséggel. A név- és mennyiségoszlopot közvetlenül Excelből is beillesztheti.",
        [
          "Egy keresésben legfeljebb 40 sor, bármilyen nyelven.",
          "Nem találja az alkatrészt? Válassza a(z) <b>{cantFind}</b> lehetőséget, és írja le. A mesterséges intelligencia kiválasztja a megfelelő beszállítókat."
        ]
      ],
      [
        "Olvassa el a termékoldalt",
        "A nagy szám az egységenkénti teljes ár az Ön kikötőjéig. Módosítsa a mennyiséget, vagy váltson tengeri és légi szállítás között, és nézze, hogyan frissül.",
        [
          "A sáv az árat áru, szállítás, vám és díjak szerint bontja.",
          "Az ár alatti kártya mutatja, hogy végül a beszállítói ár hányszorosát fizeti, és a pótvámokat, például az USA 232. szakasz szerinti vámjait. Az okokért nyomja meg a(z) <b>{seeWhy}</b> gombot. A szabadkereskedelmi megállapodásból (pl. KORUS) eredő megtakarítás is látható.",
          "<b>{atAGlance}</b>: minimális rendelés, gyártási idő, szállítási idő, a kézhezvételig tartó teljes idő és az, hogy a beszállító általában milyen gyorsan válaszol.",
          "Alatta: összevetés azzal, amit most fizet, a szállítási útvonal, az Ön teendői az importnál és a beszállító által adott okmányok."
        ]
      ],
      [
        "Nézze meg a beérkezési költség részleteit",
        "Nyomja meg a(z) <b>{seeWhy}</b> gombot, és nyissa meg a(z) <b>{amountsByItem}</b> részt; minden tételt lát: áru, fuvar, biztosítás, vám, pótvámok, vámkezelési díjak, vámügynöki díj és kikötői költségek.",
        [
          "Minden kulcsnál látszik a hivatalos forrás és a dátum, például az USITC vámtarifa vagy egy jegybanki árfolyam.",
          "A(z) <b>{estimate}</b> jelölésű értékek piaci becslések. A szállítmányozó ajánlata a végleges.",
          "A visszaigényelhető import-áfa külön látszik, és nem adódik hozzá a végösszeghez."
        ]
      ],
      [
        "Kérjen ajánlatot",
        "Nyomja meg a(z) <b>{requestQuote}</b> gombot. A mennyiség és a célkikötő ki van töltve. Ha szeretne, írjon üzenetet, majd nyomja meg a(z) <b>{send}</b> gombot.",
        [
          "A beszállító értesítést kap az alkalmazásban és e-mailben. A válaszok a(z) <b>{messages}</b> részbe érkeznek.",
          "Az üzeneteket automatikusan lefordítjuk. Ön a saját nyelvén ír és olvas, az eredeti szöveg pedig mindig megtekinthető.",
          "Az üzenetekhez rajzok és műszaki leírások csatolhatók."
        ]
      ],
      [
        "Kövesse az ügyleteit",
        "A(z) <b>{deals}</b> rész mutatja az elküldött ajánlatkéréseket és a folyamatban lévő rendeléseket.",
        [
          "Egy ajánlatkérés <b>{awaitingReply}</b> állapotú, amíg a beszállító nem válaszol.",
          "Amikor a beszállító rendeléssé alakítja a kérését, az átkerül a(z) <b>{ordersInProgress}</b> részbe az aktuális lépéssel."
        ]
      ],
      [
        "Kövesse a rendelést a kézhezvételig",
        "Nyisson meg egy rendelést, és látja, hol tart: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "A(z) <b>{nextStep}</b> megmondja, mit kell előkészítenie, a hivatalos szabályra mutató hivatkozással (pl. az amerikai CBP vámbiztosítékai).",
          "A(z) <b>{yourTasks}</b> az importja ellenőrzőlistája. A(z) <b>{documents}</b> mutatja, mely szállítási okmányok készültek el.",
          "Indulás után itt követheti a tengeri és légi szállítmányokat. A hajózási társaságok közvetlen követése tervben van.",
          "A fizetés bejelentésekor csatolja az átutalási bizonylatot, az AI kiolvassa a dátumot és az összeget. Az áru megérkezésekor nyomja meg ezt: <b>Megkaptam az árut</b>.",
          "Közvetlenül a beszállító ellenőrzött bankszámlájára fizet."
        ]
      ],
      [
        "Jóváhagyási jelentés és piaci adatok",
        "A termékoldalon nyomja meg a <b>Jóváhagyási jelentés készítése</b> gombot, és importjelentést kap vezetője vagy a beszerzés számára piaci statisztikákkal, vámokkal, fuvardíjjal, árfolyammal és teljes beszerzési költséggel, hivatalos forrásokból.",
        [
          "A jelentés azonnal nyomtatható vagy PDF-be menthető.",
          "A(z) <b>{marketData}</b> megmutatja, mennyi szerszámot, forgácsolószerszámot, csőidomot és precíziós alkatrészt exportál Korea az Ön országába, az ENSZ hivatalos kereskedelmi statisztikái (UN Comtrade) alapján."
        ]
      ]
    ],
    "end": {
      "h": "Kérdése van?<br>Írjon nekünk.",
      "p": "Írja meg az alkatrészt, a mennyiséget és az importáló országot, és segítünk koreai beszállítót találni. Írhat a saját nyelvén.",
      "rows": [
        "E-mail",
        "Szolgáltatás",
        "Díj a vevőknek",
        "Fizetés",
        "Üzemeltető"
      ],
      "fees": "Nincs. A keresés, a beérkezési költség és az ajánlatkérés ingyenes.",
      "pay": "Közvetlenül a beszállítónak, a megállapodott feltételekkel.",
      "reg": "Koreai Köztársaság · Cégjegyzékszám"
    }
  },
  "sk": {
    "title": "Príručka pre kupujúcich LEESSI LAB",
    "ft": "LEESSI LAB · Príručka pre kupujúcich · prevádzkuje {op}, Kórea",
    "step": "Krok",
    "cont": "pokračovanie",
    "help": "Pomoc",
    "live": "Skutočná obrazovka · app.leessilab.com",
    "demo": "Ukážková obrazovka · demo údaje (názvy firiem a produktov sú príklady)",
    "cover": {
      "tag": "Príručka pre kupujúcich",
      "h1": "Ako nakupovať<br>kórejské diely na<br>LEESSI LAB",
      "sub": "Od registrácie po prvú objednávku, krok za krokom so skutočnými obrazovkami.<br>Názvy firiem a produktov na ukážkových obrazovkách slúžia len na ilustráciu."
    },
    "steps": [
      [
        "Otvorte LEESSI LAB",
        "Prejdite na app.leessilab.com. Stránka sa otvorí v jazyku vášho prehliadača. Vpravo hore môžete prepnúť na ktorýkoľvek z 30 jazykov.",
        [
          "Vyberte <b>{iwantbuy}</b> (zahraničný dovozca) a stlačte <b>{next}</b>.",
          "Nakupovanie na LEESSI LAB je bezplatné. Kupujúci neplatia členské, poplatky za inzerciu ani za cenové ponuky."
        ]
      ],
      [
        "Vyberte krajinu dovozu",
        "Vyberte krajinu, do ktorej dovážate. Ceny a potrebné doklady sa potom zobrazia pre túto krajinu.",
        [
          "Pokrývame {countries} krajín: USA, Kanadu, Mexiko, všetkých 27 členských štátov EÚ, Spojené kráľovstvo, Turecko, Čínu, Japonsko, Taiwan, Indiu, Vietnam, Thajsko, Indonéziu, Saudskú Arábiu, Spojené arabské emiráty a Singapur. Kupujúci z iných krajín sa tiež môžu zaregistrovať, žiadať ponuky a objednávať, no náklady s dovozom sa pre nich zatiaľ nepočítajú.",
          "Kedykoľvek ju zmeníte v poli <b>{importCountry}</b> na hornej lište."
        ]
      ],
      [
        "Zaregistrujte svoju firmu",
        "Zadajte názov a krajinu firmy a vytvorte si účet so svojou e-mailovou adresou. Na dokončenie registrácie vám pošleme potvrdzovací e-mail.",
        [
          "Webová stránka firmy a LEI (identifikátor právnickej osoby) sú nepovinné. Ak zadáte LEI, overíme ho v registri GLEIF.",
          "Vaše telefónne číslo a e-mail sa dodávateľom nezobrazujú."
        ]
      ],
      [
        "Vyhľadajte diely",
        "Hľadajte podľa názvu dielu, čísla modelu, dodávateľa alebo kódu HS. Každý výsledok ukazuje náklady na dovoz za kus do vašej krajiny.",
        [
          "Po prihlásení sa vás <b>AI asistent</b> opýta, čo hľadáte. Otvoriť ho môžete znova z ktorejkoľvek obrazovky.",
          "Pás hore ukazuje, čo overujeme pri každom dodávateľovi: stav podnikania na kórejskom daňovom úrade, registráciu závodu vo verejnom registri, históriu vývozu z vývozných colných vyhlásení a náklady na dovoz z oficiálnych zdrojov.",
          "Značky certifikátov (napr. ISO 9001, IATF 16949) a značka FTA sa na karte zobrazia, keď platia.",
          "Zobrazujeme len produkty, ktoré LEESSI LAB skontroloval."
        ]
      ],
      [
        "Hľadajte veľa dielov naraz",
        "Vyberte <b>{manyAtOnce}</b> a vložte zoznam, jednu položku na riadok s množstvom. Stĺpce s názvom a množstvom môžete vložiť priamo z Excelu.",
        [
          "Až 40 riadkov v jednom vyhľadávaní. V akomkoľvek jazyku.",
          "Nenašli ste diel? Vyberte <b>{cantFind}</b> a opíšte ho. AI za vás vyberie vhodných dodávateľov."
        ]
      ],
      [
        "Prečítajte si stránku produktu",
        "Veľké číslo je celková cena za kus do vášho prístavu. Zmeňte množstvo alebo prepnite medzi námornou a leteckou dopravou a uvidíte, ako sa zmení.",
        [
          "Pruh rozdeľuje cenu na tovar, dopravu, clo a poplatky.",
          "Karta pod cenou ukazuje, koľkonásobok ceny dodávateľa nakoniec zaplatíte, a dodatočné clá, napríklad podľa oddielu 232 v USA. Stlačte <b>{seeWhy}</b> a uvidíte dôvody. Zobrazuje sa aj úspora z dohody o voľnom obchode (napr. KORUS).",
          "<b>{atAGlance}</b>: minimálna objednávka, čas výroby, čas prepravy, celkový čas do prevzatia a ako rýchlo dodávateľ zvyčajne odpovedá.",
          "Nižšie: porovnanie s tým, čo platíte teraz, trasa prepravy, vaše úlohy pri dovoze a doklady od dodávateľa."
        ]
      ],
      [
        "Pozrite si podrobnosti nákladov na dovoz",
        "Stlačte <b>{seeWhy}</b> a otvorte <b>{amountsByItem}</b>; uvidíte každú položku: tovar, prepravné, poistenie, dovozné clo, dodatočné clá, colné poplatky, odmenu colného deklaranta a prístavné poplatky.",
        [
          "Pri každej sadzbe je uvedený oficiálny zdroj a dátum, napríklad colný sadzobník USITC alebo kurz centrálnej banky.",
          "Hodnoty označené <b>{estimate}</b> sú trhové odhady. Konečná je ponuka vášho špeditéra.",
          "Odpočítateľná DPH pri dovoze sa zobrazuje zvlášť a nepripočítava sa k súčtu."
        ]
      ],
      [
        "Požiadajte o cenovú ponuku",
        "Stlačte <b>{requestQuote}</b>. Množstvo a cieľový prístav sú vyplnené. Ak chcete, pridajte správu a stlačte <b>{send}</b>.",
        [
          "Dodávateľ dostane upozornenie v aplikácii aj e-mailom. Odpovede prídu do <b>{messages}</b>.",
          "Správy sa prekladajú automaticky. Píšete a čítate vo svojom jazyku a pôvodný text je vždy k dispozícii.",
          "K správam môžete priložiť výkresy a špecifikácie."
        ]
      ],
      [
        "Sledujte svoje obchody",
        "<b>{deals}</b> zobrazuje odoslané žiadosti o ponuku a rozpracované objednávky.",
        [
          "Žiadosť o ponuku má stav <b>{awaitingReply}</b>, kým dodávateľ neodpovie.",
          "Keď dodávateľ zmení vašu žiadosť na objednávku, presunie sa do <b>{ordersInProgress}</b> s aktuálnym krokom."
        ]
      ],
      [
        "Sledujte objednávku až po doručenie",
        "Otvorte objednávku a uvidíte, kde je: <b>{production} → {exportPrep} → {transport} → {customsClearance} → {receive}</b>.",
        [
          "<b>{nextStep}</b> vám povie, čo pripraviť na vašej strane, s odkazom na oficiálne pravidlo (napr. colné záruky CBP v USA).",
          "<b>{yourTasks}</b> je kontrolný zoznam pre váš dovoz. <b>{documents}</b> ukazuje, ktoré prepravné doklady sú pripravené.",
          "Po odoslaní tu môžete sledovať námorné a letecké zásielky. Priame sledovanie u rejdárov je v pláne.",
          "Pri nahlásení platby priložte potvrdenie o prevode a AI z neho prečíta dátum a sumu. Keď tovar príde, stlačte <b>Tovar prevzatý</b>.",
          "Platíte priamo na overený bankový účet dodávateľa."
        ]
      ],
      [
        "Schvaľovacia správa a údaje o trhu",
        "Na stránke produktu stlačte <b>Vytvoriť schvaľovaciu správu</b> a vytvorte dovoznú správu pre nadriadeného alebo nákup so štatistikami trhu, clami, prepravou, kurzami a nákladmi s dovozom z oficiálnych zdrojov.",
        [
          "Správu môžete hneď vytlačiť alebo uložiť ako PDF.",
          "<b>{marketData}</b> ukazuje, koľko foriem, nástrojov, potrubných dielov a presných dielov Kórea vyváža do vašej krajiny, podľa oficiálnych obchodných štatistík OSN (UN Comtrade)."
        ]
      ]
    ],
    "end": {
      "h": "Máte otázky?<br>Napíšte nám.",
      "p": "Napíšte nám diel, množstvo a krajinu dovozu a pomôžeme vám nájsť kórejského dodávateľa. Môžete písať vo svojom jazyku.",
      "rows": [
        "E-mail",
        "Služba",
        "Poplatky pre kupujúcich",
        "Platba",
        "Prevádzkovateľ"
      ],
      "fees": "Žiadne. Vyhľadávanie, náklady na dovoz aj žiadosti o ponuku sú bezplatné.",
      "pay": "Priamo dodávateľovi podľa dohodnutých podmienok.",
      "reg": "Kórejská republika · Registračné číslo"
    }
  }
};
