import {
  DocumentItem,
  ProcessStage,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SiteLang,
} from './siteContent';

export const PAGE_TITLE: Record<SiteLang, string> = {
  RU: 'EP.KZ — Архитектура. Проектирование. Инжиниринг',
  KZ: 'EP.KZ — Сәулет. Жобалау. Инжиниринг',
  EN: 'EP.KZ — Architecture. Design. Engineering',
};

export const SKIP_TO_CONTENT: Record<SiteLang, string> = {
  RU: 'Перейти к основному содержимому',
  KZ: 'Негізгі мазмұнға өту',
  EN: 'Skip to main content',
};

export const HEADER_I18N: Record<
  SiteLang,
  {
    homeAria: string;
    navAria: string;
    mobileNavAria: string;
    mobileMenuAria: string;
    langGroupAria: string;
    presentation: string;
    presentationTitle: string;
    admin: string;
    adminAria: string;
    adminTitle: string;
    adminMobile: string;
    introTitle: string;
    replayIntroAria: string;
    openMenuAria: string;
    closeMenuAria: string;
    callAria: string;
    legalLabel: string;
  }
> = {
  RU: {
    homeAria: 'EP.KZ — На главную',
    navAria: 'Основная навигация',
    mobileNavAria: 'Мобильная навигация',
    mobileMenuAria: 'Мобильное меню',
    langGroupAria: 'Выбор языка',
    presentation: 'Презентация',
    presentationTitle: 'Открыть полноэкранную презентацию для переговорной',
    admin: 'Админ',
    adminAria: 'Открыть админ-панель',
    adminTitle: 'Админ-панель и загрузка 3D (Ctrl+Shift+A)',
    adminMobile: 'Админ-панель · 3D',
    introTitle: 'Повторить анимацию логотипа',
    replayIntroAria: 'Повторить интро',
    openMenuAria: 'Открыть меню',
    closeMenuAria: 'Закрыть меню',
    callAria: 'Позвонить в EP.KZ',
    legalLabel: 'ТОО «Проект-инжиниринг.кз»',
  },
  KZ: {
    homeAria: 'EP.KZ — Басты бетке',
    navAria: 'Негізгі навигация',
    mobileNavAria: 'Мобильді навигация',
    mobileMenuAria: 'Мобильді мәзір',
    langGroupAria: 'Тілді таңдау',
    presentation: 'Презентация',
    presentationTitle: 'Келіссөз бөлмесіне арналған толық экранды презентацияны ашу',
    admin: 'Әкімші',
    adminAria: 'Әкімші панелін ашу',
    adminTitle: 'Әкімші панелі және 3D жүктеу (Ctrl+Shift+A)',
    adminMobile: 'Әкімші панелі · 3D',
    introTitle: 'Логотип анимациясын қайталау',
    replayIntroAria: 'Интроны қайталау',
    openMenuAria: 'Мәзірді ашу',
    closeMenuAria: 'Мәзірді жабу',
    callAria: 'EP.KZ-ке қоңырау шалу',
    legalLabel: '«Проект-инжиниринг.кз» ЖШС',
  },
  EN: {
    homeAria: 'EP.KZ — Back to top',
    navAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    mobileMenuAria: 'Mobile menu',
    langGroupAria: 'Language selector',
    presentation: 'Pitch Deck',
    presentationTitle: 'Open full-screen boardroom presentation mode',
    admin: 'Admin',
    adminAria: 'Open admin panel',
    adminTitle: 'Admin panel & 3D uploads (Ctrl+Shift+A)',
    adminMobile: 'Admin Panel · 3D',
    introTitle: 'Replay logo animation',
    replayIntroAria: 'Replay intro',
    openMenuAria: 'Open menu',
    closeMenuAria: 'Close menu',
    callAria: 'Call EP.KZ',
    legalLabel: 'Project-Engineering.kz LLP',
  },
};

export const HERO_I18N: Record<
  SiteLang,
  {
    badge3d: string;
    badgeCarousel: string;
    carouselLabel: string;
    carouselAria: string;
    moreDetails: string;
    slideAriaPrefix: string;
    tabLayers: string;
    tabSchemes: string;
    tabExplode: string;
    layers: {
      architecture: string;
      networks: string;
      equipment: string;
      landscape: string;
    };
    displayMode: string;
    modeWireframe: string;
    modeVolume: string;
    modeRender: string;
    objectsLabel: string;
    explodeLabel: string;
    explodeAria: string;
    cameraPresets: string;
    autoLabel: string;
    playLabel: string;
    dayLabel: string;
    nightLabel: string;
    sunAria: string;
    photosWord: string;
    scrollDown: string;
    carouselToolbarAria: string;
    sceneToolbarAria: string;
    startAutoTitle: string;
    pauseAutoTitle: string;
    centerCameraTitle: string;
    nextModelTitle: string;
    modelShortLabels: Record<string, string>;
    presetLabels: Record<string, string>;
  }
> = {
  RU: {
    badge3d: 'ПРОМЫШЛЕННЫЙ ОБЪЕКТ',
    badgeCarousel: 'ПОРТФОЛИО EP.KZ',
    carouselLabel: 'Моушен-карусель',
    carouselAria: 'Фоновая галерея промышленных объектов',
    moreDetails: 'Подробнее',
    slideAriaPrefix: 'Перейти к проекту',
    tabLayers: 'Слои',
    tabSchemes: 'Схемы',
    tabExplode: 'Взрыв-схема',
    layers: {
      architecture: 'Архитектура',
      networks: 'Инженерные сети',
      equipment: 'Оборудование',
      landscape: 'Благоустройство',
    },
    displayMode: 'Режим отображения',
    modeWireframe: 'Каркас',
    modeVolume: 'Объём',
    modeRender: 'Рендер',
    objectsLabel: 'Объекты EP.KZ',
    explodeLabel: 'Разнесение слоёв',
    explodeAria: 'Взрыв-схема конструкции',
    cameraPresets: 'Ракурсы камеры',
    autoLabel: 'Авто',
    playLabel: 'Пуск',
    dayLabel: 'День',
    nightLabel: 'Ночь',
    sunAria: 'Время суток: день и ночь',
    photosWord: 'фото',
    scrollDown: 'Прокрутите вниз',
    carouselToolbarAria: 'Управление каруселью',
    sceneToolbarAria: 'Управление 3D-сценой',
    startAutoTitle: 'Запустить автопоказ',
    pauseAutoTitle: 'Поставить на паузу',
    centerCameraTitle: 'Центрировать камеру',
    nextModelTitle: 'Следующая 3D-модель',
    modelShortLabels: {
      ep00: 'EP-00 Завод',
      ep01: 'EP-01 Нефтебаза',
      ep05: 'EP-05 Аквапарк',
      ep03: 'EP-03 ЦОУ',
    },
    presetLabels: {
      iso: 'Изометрия',
      column: 'Колонна',
      tanks: 'Резервуары',
      top: 'Генплан',
      front: 'Фасад',
      rail: 'Ж/Д узел',
      pool: 'Лагуна',
      portal: 'Портал',
    },
  },
  KZ: {
    badge3d: 'ӨНЕРКӘСІПТІК НЫСАН',
    badgeCarousel: 'EP.KZ ПОРТФОЛИОСЫ',
    carouselLabel: 'Моушен-карусель',
    carouselAria: 'Өнеркәсіптік нысандардың фондық галереясы',
    moreDetails: 'Толығырақ',
    slideAriaPrefix: 'Жобаға өту',
    tabLayers: 'Қабаттар',
    tabSchemes: 'Схемалар',
    tabExplode: 'Жарылыс-схема',
    layers: {
      architecture: 'Сәулет',
      networks: 'Инженерлік желілер',
      equipment: 'Жабдықтар',
      landscape: 'Абаттандыру',
    },
    displayMode: 'Көрсету режимі',
    modeWireframe: 'Қаңқа',
    modeVolume: 'Көлем',
    modeRender: 'Рендер',
    objectsLabel: 'EP.KZ нысандары',
    explodeLabel: 'Қабаттарды ажырату',
    explodeAria: 'Құрылымның жарылыс-схемасы',
    cameraPresets: 'Камера ракурстары',
    autoLabel: 'Авто',
    playLabel: 'Қосу',
    dayLabel: 'Күндіз',
    nightLabel: 'Түн',
    sunAria: 'Тәулік уақыты: күндіз және түн',
    photosWord: 'фото',
    scrollDown: 'Төмен жылжытыңыз',
    carouselToolbarAria: 'Карусельді басқару',
    sceneToolbarAria: '3D-сақнаны басқару',
    startAutoTitle: 'Автокөрсетуді қосу',
    pauseAutoTitle: 'Кідірту',
    centerCameraTitle: 'Камераны орталықтандыру',
    nextModelTitle: 'Келесі 3D-модель',
    modelShortLabels: {
      ep00: 'EP-00 Зауыт',
      ep01: 'EP-01 Мұнай базасы',
      ep05: 'EP-05 Аквапарк',
      ep03: 'EP-03 ЖБО',
    },
    presetLabels: {
      iso: 'Изометрия',
      column: 'Колонна',
      tanks: 'Резервуарлар',
      top: 'Бас жоспар',
      front: 'Қасбет',
      rail: 'Т/Ж торабы',
      pool: 'Лагуна',
      portal: 'Портал',
    },
  },
  EN: {
    badge3d: 'INDUSTRIAL FACILITY',
    badgeCarousel: 'EP.KZ PORTFOLIO',
    carouselLabel: 'Motion Carousel',
    carouselAria: 'Background gallery of industrial facilities',
    moreDetails: 'More details',
    slideAriaPrefix: 'Go to project',
    tabLayers: 'Layers',
    tabSchemes: 'Schemes',
    tabExplode: 'Explode',
    layers: {
      architecture: 'Architecture',
      networks: 'Utilities',
      equipment: 'Equipment',
      landscape: 'Landscape',
    },
    displayMode: 'Render mode',
    modeWireframe: 'Wireframe',
    modeVolume: 'Massing',
    modeRender: 'Render',
    objectsLabel: 'EP.KZ Models',
    explodeLabel: 'Layer separation',
    explodeAria: 'Exploded structural view',
    cameraPresets: 'Camera views',
    autoLabel: 'Auto',
    playLabel: 'Play',
    dayLabel: 'Day',
    nightLabel: 'Night',
    sunAria: 'Time of day: day and night',
    photosWord: 'photos',
    scrollDown: 'Scroll down',
    carouselToolbarAria: 'Carousel controls',
    sceneToolbarAria: '3D scene controls',
    startAutoTitle: 'Start autoplay',
    pauseAutoTitle: 'Pause autoplay',
    centerCameraTitle: 'Reset camera view',
    nextModelTitle: 'Next 3D model',
    modelShortLabels: {
      ep00: 'EP-00 Plant',
      ep01: 'EP-01 Fuel Terminal',
      ep05: 'EP-05 Aquapark',
      ep03: 'EP-03 Command HQ',
    },
    presetLabels: {
      iso: 'Isometric',
      column: 'Column',
      tanks: 'Tank Farm',
      top: 'Site Plan',
      front: 'Elevation',
      rail: 'Rail Rack',
      pool: 'Lagoon',
      portal: 'Portal',
    },
  },
};

export const STUDIO_COPY_BY_LANG: Record<
  SiteLang,
  {
    heading: string;
    lead: string;
    pillars: { title: string; text: string }[];
    manifestoTitle: string;
    manifestoText: string;
    manifestoTags: string[];
  }
> = {
  RU: {
    heading: 'Архитектура и промышленный инжиниринг полного цикла',
    lead: 'С 2013 года студия EP.KZ (ТОО «Проект-Инжиниринг.кз», г. Шымкент) выполняет комплексную разработку проектно-сметной документации для промышленных, производственных, инфраструктурных и общественных объектов по всему Казахстану.',
    pillars: [
      {
        title: 'Промышленный инжиниринг',
        text: 'Проектируем заводы, нефтебазы, цеха, склады и логистические комплексы с точной увязкой технологии (ТХ) и конструкций (КМ/КЖ).',
      },
      {
        title: 'Полная ПСД и инженерные сети',
        text: 'Разрабатываем все разделы проектно-сметной документации, включая наружные и внутренние инженерные сети, автоматизацию и сметы.',
      },
      {
        title: 'Экспертиза и авторский надзор',
        text: 'Сопровождаем проект до получения положительного заключения экспертизы и контролируем точное выполнение решений на площадке.',
      },
    ],
    manifestoTitle: 'ТОО «Проект-инжиниринг.кз» · г. Шымкент',
    manifestoText:
      'Работаем с производственными предприятиями, инвесторами, девелоперами и государственными заказчиками с 2013 года. Отвечаем за точность чертежей, соответствие нормам РК и прохождение экспертизы.',
    manifestoTags: [
      'Промышленные объекты',
      'Комплексная ПСД',
      'Инженерные сети',
      'Сопровождение экспертизы',
    ],
  },
  KZ: {
    heading: 'Толық циклді сәулет және өнеркәсіптік инжиниринг',
    lead: '2013 жылдан бері EP.KZ студиясы («Проект-инжиниринг.кз» ЖШС, Шымкент қ.) бүкіл Қазақстан бойынша өнеркәсіптік, өндірістік, инфрақұрылымдық және қоғамдық нысандарға арналған жобалау-сметалық құжаттаманы кешенді әзірлейді.',
    pillars: [
      {
        title: 'Өнеркәсіптік инжиниринг',
        text: 'Зауыттар, мұнай базалары, цехтар, қоймалар және логистикалық кешендерді технология (ТХ) мен конструкцияларды (КМ/КЖ) дәл байланыстыра отырып жобалаймыз.',
      },
      {
        title: 'Толық ЖСҚ және инженерлік желілер',
        text: 'Сыртқы және ішкі инженерлік желілерді, автоматтандыру мен сметаларды қоса алғанда, жобалау-сметалық құжаттаманың барлық бөлімдерін әзірлейміз.',
      },
      {
        title: 'Сараптама және авторлық қадағалау',
        text: 'Жобаны оң сараптама қорытындысын алғанға дейін сүйемелдейміз және құрылыс алаңында шешімдердің дәл орындалуын бақылаймыз.',
      },
    ],
    manifestoTitle: '«Проект-инжиниринг.кз» ЖШС · Шымкент қ.',
    manifestoText:
      '2013 жылдан бері өндірістік кәсіпорындармен, инвесторлармен, девелоперлермен және мемлекеттік тапсырыс берушілермен жұмыс істейміз. Сызбалардың дәлдігіне, ҚР нормаларына сәйкестігіне және сараптамадан өтуіне жауап береміз.',
    manifestoTags: [
      'Өнеркәсіптік нысандар',
      'Кешенді ЖСҚ',
      'Инженерлік желілер',
      'Сараптаманы сүйемелдеу',
    ],
  },
  EN: {
    heading: 'Full-cycle architecture & industrial engineering',
    lead: 'Since 2013, EP.KZ Studio (Project-Engineering.kz LLP, Shymkent) has delivered comprehensive design and estimate documentation (PSD) for industrial, manufacturing, infrastructure, and civic facilities across Kazakhstan.',
    pillars: [
      {
        title: 'Industrial engineering',
        text: 'We design plants, fuel terminals, workshops, warehouses, and logistics hubs with precise coordination of process engineering (TX) and structures (KM/KZh).',
      },
      {
        title: 'Full PSD & utility networks',
        text: 'We produce all sections of design documentation, including external and internal utility networks, automation, and cost estimates.',
      },
      {
        title: 'Expertise & site supervision',
        text: 'We guide each project through positive statutory expertise approval and oversee faithful execution on the construction site.',
      },
    ],
    manifestoTitle: 'Project-Engineering.kz LLP · Shymkent',
    manifestoText:
      'Working with industrial enterprises, investors, developers, and public-sector clients since 2013. We stand behind drawing precision, Kazakhstani code compliance, and expertise approval.',
    manifestoTags: [
      'Industrial facilities',
      'Full PSD package',
      'Utility networks',
      'Expertise support',
    ],
  },
};

export const SERVICES_I18N: Record<
  SiteLang,
  {
    resultLabel: string;
    items: Record<string, Omit<ServiceItem, 'id'>>;
  }
> = {
  RU: { resultLabel: 'Результат:', items: {} },
  KZ: {
    resultLabel: 'Нәтиже:',
    items: {
      industrial: {
        title: 'Өнеркәсіптік нысандар',
        duration: 'Нысан ауқымына қарай',
        summary:
          'Өндірістік цехтар, зауыттар, мұнай базалары, логистикалық терминалдар, қойма кешендері, ӘТК және инфрақұрылымдық құрылыстарды жобалау.',
        deliverables: [
          'Көлік және технологиялық ағындар логистикасы бар бас жоспар (БЖ)',
          'Үлкен аралықты ғимараттарға арналған сәулеттік (АР) және конструктивтік (КМ, КЖ) шешімдер',
          'Жабдықтар мен кран жолдарын орналастыруы бар технологиялық шешімдер (ТХ)',
          'ҚР өнеркәсіптік, өрт және санитарлық-қорғау нормаларын ескеру',
        ],
        format: 'ЭЖ + Жұмыс жобасы (PDF / DWG / BIM)',
      },
      psd: {
        title: 'Кешенді ЖСҚ',
        duration: '6–14 апта',
        summary:
          'Нысандарды салу, қайта жаңарту және техникалық қайта жарақтандыру үшін барлық бөлімдердің жобалау-сметалық құжаттамасын толық әзірлеу.',
        deliverables: [
          'Түсіндірме жазба (ТЖ), БЖ, АР, КР/КМ/КЖ, ҚҰЖ және технологиялық бөлім',
          'Нақты бюджеттеуге арналған сметалық құжаттама мен жұмыс көлемі ведомостары',
          'ҚОҚ, өрт қауіпсіздігі және энергия тиімділігі бөлімдері',
          'Алаңда соқтығысуларсыз аралас бөлімдердің ішкі үйлестірілуі',
        ],
        format: 'ҚР нормалары бойынша толық ЖСҚ жинағы',
      },
      networks: {
        title: 'Инженерлік желілер және ТХ',
        duration: '4–8 апта',
        summary:
          'Өнеркәсіптік және қоғамдық алаңдарға арналған сыртқы және ішкі инженерлік жүйелерді, технологиялық желілерді және коммуникацияларды жобалау.',
        deliverables: [
          'Электрмен жабдықтау және жарықтандыру (ЭЖ, ЭЖЖ), ҚС және сыртқы кабель желілері',
          'Сумен жабдықтау, кәріз, нөсер және тазарту желілері (СҚ, НСҚ)',
          'Жылыту, өнеркәсіптік желдету, аспирация және ауа баптау (ЖЖ)',
          'Әлсіз ток жүйелері, автоматтандыру (АТХ) және газбен жабдықтау',
        ],
        format: 'Желілердің жұмыс сызбалары мен ерекшеліктері',
      },
      supervision: {
        title: 'Авторлық қадағалау',
        duration: 'Бүкіл құрылыс кезеңі',
        summary:
          'Құрылыс-монтаж жұмыстарының бекітілген жобалау құжаттамасына және құрылыс нормативтеріне сәйкестігін жүйелі бақылау.',
        deliverables: [
          'Мамандардың құрылыс алаңына тұрақты баруы',
          'Авторлық қадағалау журналын жүргізу және жасырын жұмыстарды куәландыру',
          'Мердігермен техникалық шешімдер мен тораптарды жедел келісу',
          'Қолданылатын материалдар мен жабдықтардың жобаға сәйкестігін бақылау',
        ],
        format: 'Авторлық қадағалау шарты + актілер',
      },
      expertise: {
        title: 'Сараптаманы сүйемелдеу',
        duration: 'Қорытынды алғанға дейін',
        summary:
          'Мемлекеттік және ведомстводан тыс сараптамадан өту кезінде жобалау-сметалық құжаттаманы толық техникалық сүйемелдеу.',
        deliverables: [
          'Жиынтықтылық пен ҚР нормаларына сәйкестікті алдын ала аудиттеу',
          'ЖСҚ жинағын жүктеу және барлық бөлімдер бойынша сарапшылармен өзара іс-қимыл',
          'Белгіленген мерзімде ескертулерді жедел пысықтау және жою',
          'Жобаны сараптаманың оң қорытындысын алғанға дейін жеткізу',
        ],
        format: 'Сараптаманың оң қорытындысы',
      },
    },
  },
  EN: {
    resultLabel: 'Deliverable:',
    items: {
      industrial: {
        title: 'Industrial facilities',
        duration: 'By project scale',
        summary:
          'Design of manufacturing workshops, plants, fuel terminals, logistics hubs, warehouses, administrative blocks, and infrastructure facilities.',
        deliverables: [
          'Master plan (GP) with truck logistics and process-flow coordination',
          'Architectural (AR) and structural solutions (KM, KZh) for long-span buildings',
          'Process engineering (TX) with equipment layouts and crane runways',
          'Compliance with Kazakhstan industrial, fire, and sanitary-zone codes',
        ],
        format: 'Concept + Working Design (PDF / DWG / BIM)',
      },
      psd: {
        title: 'Comprehensive PSD',
        duration: '6–14 weeks',
        summary:
          'Complete multi-discipline design and estimate documentation for new construction, reconstruction, and technical upgrades.',
        deliverables: [
          'Explanatory note, GP, AR, structural (KR/KM/KZh), construction plan, and TX',
          'Cost estimates and bills of quantities for accurate capital budgeting',
          'Environmental protection, fire safety, and energy efficiency sections',
          'Clash-free internal coordination across all engineering disciplines',
        ],
        format: 'Full PSD package per RK codes',
      },
      networks: {
        title: 'Utility networks & TX',
        duration: '4–8 weeks',
        summary:
          'Engineering of external and internal utility systems, process pipelines, and communications for industrial and public sites.',
        deliverables: [
          'Power supply & lighting (ES, EOM), substations, and external cable lines',
          'Water supply, sewerage, stormwater, and treatment networks (VK, NVK)',
          'Heating, industrial ventilation, aspiration, and HVAC systems (OV)',
          'Low-voltage systems, process automation (ATX), and gas supply',
        ],
        format: 'Working drawings & network specs',
      },
      supervision: {
        title: 'Author’s supervision',
        duration: 'Full build duration',
        summary:
          'Systematic verification that construction and installation works match the approved design documentation and building standards.',
        deliverables: [
          'Regular on-site engineering inspections',
          'Author’s supervision log and sign-off of concealed works',
          'Prompt resolution of technical details with contractors',
          'Verification of materials and equipment against specifications',
        ],
        format: 'Supervision contract + inspection acts',
      },
      expertise: {
        title: 'Expertise approval support',
        duration: 'Until approval issued',
        summary:
          'Full technical accompaniment of design and estimate documentation through state and non-governmental expertise review.',
        deliverables: [
          'Pre-submission completeness and RK code compliance audit',
          'PSD upload and direct coordination with discipline reviewers',
          'Rapid response and resolution of review comments on schedule',
          'Guidance through issuance of positive expertise conclusion',
        ],
        format: 'Positive expertise conclusion',
      },
    },
  },
};

export const TRUSTED_SECTOR_I18N: Record<SiteLang, Record<string, string>> = {
  RU: {},
  KZ: {
    Медицина: 'Медицина',
    Госсектор: 'Мемсектор',
    Акимат: 'Әкімдік',
    Образование: 'Білім беру',
    Строительство: 'Құрылыс',
    Коммерция: 'Коммерция',
    Логистика: 'Логистика',
    Промышленность: 'Өнеркәсіп',
    Сервис: 'Сервис',
    Автосервис: 'Автосервис',
    Инвестиции: 'Инвестициялар',
    'Группа компаний': 'Компаниялар тобы',
    Дистрибуция: 'Дистрибуция',
  },
  EN: {
    Медицина: 'Healthcare',
    Госсектор: 'Public sector',
    Акимат: 'Akimate',
    Образование: 'Education',
    Строительство: 'Construction',
    Коммерция: 'Commerce',
    Логистика: 'Logistics',
    Промышленность: 'Industry',
    Сервис: 'Services',
    Автосервис: 'Automotive',
    Инвестиции: 'Investments',
    'Группа компаний': 'Group',
    Дистрибуция: 'Distribution',
  },
};

export const TRUSTED_ARIA_I18N: Record<
  SiteLang,
  {
    logosAria: string;
    filterAria: string;
    prevPartners: string;
    nextPartners: string;
    carouselAria: string;
  }
> = {
  RU: {
    logosAria: 'Официальные логотипы заказчиков',
    filterAria: 'Фильтр заказчиков по направлению',
    prevPartners: 'Предыдущие партнёры',
    nextPartners: 'Следующие партнёры',
    carouselAria: 'Карусель логотипов заказчиков',
  },
  KZ: {
    logosAria: 'Тапсырыс берушілердің ресми логотиптері',
    filterAria: 'Тапсырыс берушілерді бағыты бойынша сүзу',
    prevPartners: 'Алдыңғы серіктестер',
    nextPartners: 'Келесі серіктестер',
    carouselAria: 'Тапсырыс берушілер логотиптері каруселі',
  },
  EN: {
    logosAria: 'Official client logos',
    filterAria: 'Filter clients by sector',
    prevPartners: 'Previous partners',
    nextPartners: 'Next partners',
    carouselAria: 'Client logos carousel',
  },
};

export const TRUSTED_CLIENT_NAMES: Record<Exclude<SiteLang, 'RU'>, Record<string, string>> = {
  EN: {
    '01': 'JV Inkai LLP',
    '02': 'Khimpharm JSC',
    '03': 'Shymkentmai JSC',
    '04': 'Transavia LLP',
    '05': 'Rijk Zwaan Almaty LLP',
    '06': 'Beibars Bottlers LLP',
    '07': 'Altyn-Dan LLP',
    '08': 'Reklamnye Materialy LLP',
    '09': 'Elektrokompleks-1 LLP',
    '10': 'Shymkent Medical College',
    '11': 'Interhospital Pharmacy No. 138 LLP',
    '12': 'State Institution "Construction Department of Sairam District"',
    '13': 'Office of the Akim of Akbulak Village',
    '14': 'State Institution "Housing & Utilities Department of Sairam District"',
    '15': 'Office of the Akim of Aksukent Village',
    '16': 'Office of the Akim of Kazygurt Village',
    '17': 'Municipal State Institution "Department of Housing, Utilities, Passenger Transport & Roads of Tulkubas District"',
    '18': 'Shymkent Higher Medical College',
    '19': 'Talan Construction LLP',
    '20': 'Alatau Duty Free LLP',
    '21': 'Yug Stroykonstruktsiya LLP',
    '22': 'Samal-Transit LLP',
    '23': 'Promsvyaz LLP',
    '24': 'Sin Yuan Steel LLP',
    '25': 'VVG Komfort LLP',
    '26': 'Hyundai Premium Astana LLP',
    '27': 'Temp LLP',
    '28': 'Sunkar Building-A LLP',
    '29': 'Azhio Mix LLP',
    '30': 'Baikra LLP',
    '31': 'Arai-Komfort LLP',
    '32': 'A.Biik LLP',
    '33': 'Good Invest LLP',
    '34': 'Azanat LLP',
    '35': 'Politek LLP',
    '36': 'Akbar-2 LLP',
    '37': 'BaiNaz Group LLP',
    '38': 'NURTAU Distribution Company LLP',
  },
  KZ: {
    '01': '«Инкай БК» ЖШС',
    '02': '«Химфарм» АҚ',
    '03': '«Шымкентмай» АҚ',
    '04': '«Трансавиа» ЖШС',
    '05': '«Rijk Zwaan Almaty» ЖШС',
    '06': '«Beibars Bottlers» ЖШС',
    '07': '«Алтын-Дән» ЖШС',
    '08': '«Рекламные материалы» ЖШС',
    '09': '«Электрокомплекс-1» ЖШС',
    '10': 'Шымкент медицина колледжі',
    '11': '«Ауруханааралық 138 дәріхана» ЖШС',
    '12': '«Сайрам ауданының құрылыс бөлімі» ММ',
    '13': 'Ақбұлақ ауылы әкімінің аппараты',
    '14': '«Сайрам ауданының ТКШ бөлімі» ММ',
    '15': 'Ақсукент ауылы әкімінің аппараты',
    '16': 'Қазығұрт ауылы әкімінің аппараты',
    '17': '«Түлкібас ауданының ТКШ, жолаушылар көлігі және автомобиль жолдары бөлімі» КММ',
    '18': 'Шымкент жоғары медицина колледжі',
    '19': '«Talan Construction» ЖШС',
    '20': '«Alatau Duty Free» ЖШС',
    '21': '«Юг Стройконструкция» ЖШС',
    '22': '«Самал-Транзит» ЖШС',
    '23': '«Промсвязь» ЖШС',
    '24': '«Sin Yuan Steel» ЖШС',
    '25': '«ВВГ комфорт» ЖШС',
    '26': '«Hyundai Premium Astana» ЖШС',
    '27': '«Temp» ЖШС',
    '28': '«Sunkar Building-A» ЖШС',
    '29': '«Ажио Микс» ЖШС',
    '30': '«Baikra» ЖШС',
    '31': '«Арай-комфорт» ЖШС',
    '32': '«А.Биик» ЖШС',
    '33': '«Good Invest» ЖШС',
    '34': '«Azanat» ЖШС',
    '35': '«Политэк» ЖШС',
    '36': '«Акбар-2» ЖШС',
    '37': '«BaiNaz Group» ЖШС',
    '38': '«NURTAU Distribution Company» ЖШС',
  },
};

export const PROCESS_I18N: Record<
  SiteLang,
  {
    hint: string;
    assemblyBadge: string;
    assemblySub: string;
    stages: ProcessStage[];
  }
> = {
  RU: {
    hint: 'Прокручивайте страницу или нажмите на любой этап — здание собирается в 3D от осей до готового объекта.',
    assemblyBadge: 'СБОРКА',
    assemblySub: '3D-конструктив от прокрутки',
    stages: [],
  },
  KZ: {
    hint: 'Бетті төмен жылжытыңыз немесе кез келген кезеңді басыңыз — ғимарат 3D форматта осьтерден дайын нысанға дейін жиналады.',
    assemblyBadge: 'ҚҰРАСТЫРУ',
    assemblySub: 'Айналдыруға байланған 3D-конструктив',
    stages: [
      {
        step: '01',
        title: 'Қаңқа және ТТ',
        description:
          'Учаскенің бастапқы деректері, техникалық шарттар, технологиялық схема (ТХ) және тірек конструктивтік қаңқа.',
        output: 'Қол қойылған ТТ / Бас жоспар',
      },
      {
        step: '02',
        title: 'Көлем және инженерия',
        description:
          'Көлемдік-жоспарлау шешімдері, қасбеттер, КМ/КЖ конструкциялары және барлық инженерлік желілерді үйлестіру.',
        output: 'Эскиздік жоба (ЭЖ)',
      },
      {
        step: '03',
        title: 'Презентация және ЖСҚ',
        description:
          'Нысанды визуализациялау, жобалау-сметалық құжаттаманың толық жинағы және сметалық есептеулер.',
        output: 'Толық ЖСҚ жинағы',
      },
      {
        step: '04',
        title: 'Жоба сараптамасы',
        description:
          'Мемлекеттік немесе ведомстводан тыс сараптамада оң қорытынды алғанға дейін сүйемелдеу.',
        output: 'Сараптама қорытындысы',
      },
      {
        step: '05',
        title: 'Авторлық қадағалау',
        description:
          'Құрылыс-монтаж жұмыстарын алаңда бақылау және пайдалануға бергенге дейін сүйемелдеу.',
        output: 'Нысанды іске қосу',
      },
    ],
  },
  EN: {
    hint: 'Scroll down or select any stage — the building assembles live in 3D from site axes to finished structure.',
    assemblyBadge: 'ASSEMBLY',
    assemblySub: 'Scroll-driven 3D structure',
    stages: [
      {
        step: '01',
        title: 'Frame & TOR',
        description:
          'Site survey data, utility conditions, process flow scheme (TX), and primary structural grid.',
        output: 'Signed TOR / Master plan',
      },
      {
        step: '02',
        title: 'Massing & systems',
        description:
          'Spatial layouts, facades, steel/concrete structures (KM/KZh), and coordinated utility networks.',
        output: 'Concept design (EP)',
      },
      {
        step: '03',
        title: 'Presentation & PSD',
        description:
          'Architectural visualization, complete design-estimate documentation, and cost calculations.',
        output: 'Full PSD package',
      },
      {
        step: '04',
        title: 'Statutory expertise',
        description:
          'Technical guidance through state or independent expertise until positive approval is granted.',
        output: 'Expertise approval',
      },
      {
        step: '05',
        title: 'Author’s supervision',
        description:
          'On-site construction quality control through final commissioning and handover.',
        output: 'Facility handover',
      },
    ],
  },
};

export const DOCUMENTS_I18N: Record<
  SiteLang,
  {
    subtitlePrefix: string;
    legalName: string;
    binWord: string;
    licenseSentence: string;
    licenseBadge: string;
    downloadPdfTitle: string;
    downloadAriaPrefix: string;
    items: Record<
      string,
      Partial<Pick<DocumentItem, 'code' | 'title' | 'description' | 'meta' | 'status' | 'fileSize'>>
    >;
  }
> = {
  RU: {
    subtitlePrefix: 'Официальные лицензии и аттестаты',
    legalName: 'ТОО «Проект-инжиниринг.кз»',
    binWord: 'БИН',
    licenseSentence: 'Государственная лицензия ГСЛ-19005185 (II категория) от 01.03.2019.',
    licenseBadge: 'Лицензия ГСЛ-19005185 (II категория)',
    downloadPdfTitle: 'Скачать PDF',
    downloadAriaPrefix: 'Скачать',
    items: {},
  },
  KZ: {
    subtitlePrefix: 'Ресми лицензиялар мен аттестаттар:',
    legalName: '«Проект-инжиниринг.кз» ЖШС',
    binWord: 'БСН',
    licenseSentence: '01.03.2019 ж. берілген ГСЛ-19005185 (II санат) мемлекеттік лицензиясы.',
    licenseBadge: 'ГСЛ-19005185 лицензиясы (II санат)',
    downloadPdfTitle: 'PDF жүктеу',
    downloadAriaPrefix: 'Жүктеу:',
    items: {
      license: {
        code: 'ГСЛ-19005185',
        title: 'Жобалау қызметіне арналған мемлекеттік лицензия (II санат)',
        description:
          '«Проект-инжиниринг.кз» ЖШС-не (БСН 130740010873) Шымкент қаласының МСҚБ басқармасы 01.03.2019 ж. берген. Қала құрылысы, сәулет, құрылыс (КМ/КЖ), технологиялық жобалау және инженерлік желілерді қамтиды.',
        meta: 'II санат · 01.03.2019',
        status: 'PDF ашу',
        fileSize: '326 КБ',
      },
      attestat: {
        code: 'ЭК-001432',
        title: 'Сарапшы аттестаты (инженер-жобалаушы)',
        description:
          'Сәулет, қала құрылысы және құрылыс саласында сараптамалық және жобалау жұмыстарын орындау құқығына берілген № ЭК-001432 ресми аттестаты (бірегей нөмірі 26029269, 19.12.2026 ж. Шымкент қ. МСҚБ басқармасы берген).',
        meta: 'Шымкент қ. МСҚБ · 19.12.2026',
        status: 'PDF ашу',
        fileSize: '415 КБ',
      },
      requisites: {
        code: 'БСН 130740010873',
        title: '«Проект-инжиниринг.кз» ЖШС кәсіпорын картасы',
        description:
          '160021, Қазақстан Республикасы, Шымкент қ., Лесков көшесі, 84. Директор: Колесник А. Толық банк деректемелері мен жарғылық құжаттар шарт жасасу және тендерлер үшін беріледі.',
        meta: 'Шымкент қ., Лесков к-сі, 84',
        status: 'Деректемелерді сұрау',
      },
      'psd-checklist': {
        code: 'ҚР ЕЖ / ҚНжЕ',
        title: 'Кешенді жобалау-сметалық құжаттама құрамы (ЭЖ / ЖЖ)',
        description:
          'ЖСҚ бөлімдерінің тізбесі (ТЖ, БЖ, АР, КР/КМ/КЖ, ТХ, ЖЖ, СҚ, ЭЖЖ, ӨҚ, ҚОҚ, сметалық құжаттама) және жобалауды бастауға арналған техникалық тапсырма бланкі.',
        meta: 'Толық ЖСҚ циклі',
        status: 'Төмендегі брифті толтыру',
      },
    },
  },
  EN: {
    subtitlePrefix: 'Official licenses and certificates of',
    legalName: 'Project-Engineering.kz LLP',
    binWord: 'BIN',
    licenseSentence: 'State License GSL-19005185 (Category II), issued 01.03.2019.',
    licenseBadge: 'License GSL-19005185 (Cat. II)',
    downloadPdfTitle: 'Download PDF',
    downloadAriaPrefix: 'Download',
    items: {
      license: {
        code: 'GSL-19005185',
        title: 'State License for Engineering & Design (Category II)',
        description:
          'Issued to Project-Engineering.kz LLP (BIN 130740010873) by the Department of State Architectural and Construction Control (GASK) of Shymkent on 01.03.2019. Covers urban planning, architecture, structural (KM/KZh), process engineering, and utility networks.',
        meta: 'Category II · 01.03.2019',
        status: 'Open PDF',
        fileSize: '326 KB',
      },
      attestat: {
        code: 'EK-001432',
        title: 'Expert Attestation Certificate (Design Engineer)',
        description:
          'Official certificate No. EK-001432 (unique ID 26029269, issued 19.12.2026 by GASK Shymkent) authorizing expert review and design works in architecture, urban planning, and construction.',
        meta: 'GASK Shymkent · 19.12.2026',
        status: 'Open PDF',
        fileSize: '415 KB',
      },
      requisites: {
        code: 'BIN 130740010873',
        title: 'Company Profile — Project-Engineering.kz LLP',
        description:
          '84 Leskova St., Shymkent 160021, Republic of Kazakhstan. Director: A. Kolesnik. Full banking details and statutory documents are provided for contracts and tenders.',
        meta: '84 Leskova St., Shymkent',
        status: 'Request details',
      },
      'psd-checklist': {
        code: 'SP / SNiP RK',
        title: 'Comprehensive PSD Documentation Scope (EP / RP)',
        description:
          'Full checklist of PSD sections (PZ, GP, AR, KR/KM/KZh, TX, OV, VK, EOM, fire safety, environmental protection, cost estimates) and TOR template to kick off design.',
        meta: 'Full PSD cycle',
        status: 'Fill in brief below',
      },
    },
  },
};

export const CONTACT_I18N: Record<
  SiteLang,
  {
    cities: string;
    legalName: string;
    objectTypes: string[];
    placeholders: {
      name: string;
      company: string;
      address: string;
      description: string;
    };
    chooseFile: string;
    replaceFile: string;
    removeFileAria: string;
    fileTooLarge: string;
    demoNote: string;
    fastResponseHint: string;
    readyHeading: string;
    readySubtitle: string;
    sendWhatsapp: string;
    sendEmail: string;
    emailSubject: string;
    attachFileNote: string;
    briefLabels: {
      name: string;
      company: string;
      phone: string;
      email: string;
      scope: string;
      address: string;
      details: string;
      file: string;
    };
    successThanks: string;
    successDirection: string;
    successFile: string;
    successTail: string;
    prefillNote: (title: string) => string;
    kbUnit: string;
    qrAria: string;
  }
> = {
  RU: {
    cities: '160021, Республика Казахстан, г. Шымкент, ул. Лескова, 84',
    legalName: 'ТОО «Проект-инжиниринг.кз» · БИН 130740010873',
    objectTypes: [
      'Промышленный объект',
      'Производство / Цех',
      'Логистика / Склад',
      'Комплексная ПСД',
      'Инженерные сети',
      'Общественный / Курортный',
    ],
    placeholders: {
      name: 'Анатолий',
      company: 'ТОО / организация',
      address: 'г. Шымкент, индустриальная зона...',
      description: 'Площадь, назначение, необходимые разделы ПСД, сроки...',
    },
    chooseFile: 'Выбрать файл',
    replaceFile: 'Заменить файл',
    removeFileAria: 'Удалить файл',
    fileTooLarge: 'Размер файла превышает 20 МБ.',
    demoNote: 'Демо-валидация на клиенте',
    fastResponseHint: 'Ответим в течение рабочего дня · WhatsApp или Email',
    readyHeading: 'Бриф сформирован',
    readySubtitle: 'Отправьте заявку удобным способом — все данные уже подставлены:',
    sendWhatsapp: 'Отправить в WhatsApp',
    sendEmail: 'Отправить на почту',
    emailSubject: 'Заявка на проектирование — EP.KZ',
    attachFileNote: 'Прикрепите выбранный файл в открывшемся окне мессенджера или почты.',
    briefLabels: {
      name: 'Имя',
      company: 'Компания',
      phone: 'Телефон',
      email: 'Email',
      scope: 'Направление',
      address: 'Адрес / город',
      details: 'Задача',
      file: 'Файл',
    },
    successThanks: 'Спасибо,',
    successDirection: 'Направление:',
    successFile: 'Файл:',
    successTail: 'После подключения серверного обработчика заявки будут отправляться на',
    prefillNote: (title) => `Интересует проектирование по аналогии с «${title}».`,
    kbUnit: 'КБ',
    qrAria: 'QR-визитка EP.KZ',
  },
  KZ: {
    cities: '160021, Қазақстан Республикасы, Шымкент қ., Лесков к-сі, 84',
    legalName: '«Проект-инжиниринг.кз» ЖШС · БСН 130740010873',
    objectTypes: [
      'Өнеркәсіптік нысан',
      'Өндіріс / Цех',
      'Логистика / Қойма',
      'Кешенді ЖСҚ',
      'Инженерлік желілер',
      'Қоғамдық / Курорттық',
    ],
    placeholders: {
      name: 'Аты-жөніңіз',
      company: 'ЖШС / ұйым',
      address: 'Шымкент қ., индустриялық аймақ...',
      description: 'Ауданы, мақсаты, қажетті ЖСҚ бөлімдері, мерзімі...',
    },
    chooseFile: 'Файл таңдау',
    replaceFile: 'Файлды ауыстыру',
    removeFileAria: 'Файлды өшіру',
    fileTooLarge: 'Файл өлшемі 20 МБ-тан асады.',
    demoNote: 'Клиент жағындағы демо-тексеру',
    fastResponseHint: 'Жұмыс күні ішінде жауап береміз · WhatsApp немесе Email',
    readyHeading: 'Бриф дайын',
    readySubtitle: 'Өтінімді ыңғайлы тәсілмен жіберіңіз — барлық деректер дайын:',
    sendWhatsapp: 'WhatsApp-қа жіберу',
    sendEmail: 'Поштаға жіберу',
    emailSubject: 'Жобалауға өтінім — EP.KZ',
    attachFileNote: 'Таңдалған файлды ашылған мессенджер немесе пошта терезесінде тіркеңіз.',
    briefLabels: {
      name: 'Аты-жөні',
      company: 'Компания',
      phone: 'Телефон',
      email: 'Email',
      scope: 'Бағыты',
      address: 'Мекенжай / қала',
      details: 'Тапсырма',
      file: 'Файл',
    },
    successThanks: 'Рахмет,',
    successDirection: 'Бағыты:',
    successFile: 'Файл:',
    successTail: 'Серверлік өңдеуші қосылғаннан кейін өтінімдер мына мекенжайға жіберіледі:',
    prefillNote: (title) => `«${title}» жобасына ұқсас жобалау қызықтырады.`,
    kbUnit: 'КБ',
    qrAria: 'EP.KZ QR-визиткасы',
  },
  EN: {
    cities: '84 Leskova St., Shymkent 160021, Republic of Kazakhstan',
    legalName: 'Project-Engineering.kz LLP · BIN 130740010873',
    objectTypes: [
      'Industrial facility',
      'Manufacturing / Plant',
      'Logistics / Warehouse',
      'Full PSD package',
      'Utility networks',
      'Public / Resort',
    ],
    placeholders: {
      name: 'Your name',
      company: 'Company / organization',
      address: 'Shymkent, industrial zone...',
      description: 'Floor area, purpose, required PSD sections, timeline...',
    },
    chooseFile: 'Choose file',
    replaceFile: 'Replace file',
    removeFileAria: 'Remove file',
    fileTooLarge: 'File size exceeds 20 MB.',
    demoNote: 'Client-side demo validation',
    fastResponseHint: 'Response within 1 business day · WhatsApp or Email',
    readyHeading: 'Brief prepared',
    readySubtitle: 'Send your brief with one click — all details are pre-filled:',
    sendWhatsapp: 'Send via WhatsApp',
    sendEmail: 'Send via Email',
    emailSubject: 'Engineering Inquiry — EP.KZ',
    attachFileNote: 'Please attach your selected file in the opened messenger or email window.',
    briefLabels: {
      name: 'Name',
      company: 'Company',
      phone: 'Phone',
      email: 'Email',
      scope: 'Scope',
      address: 'Address / city',
      details: 'Details',
      file: 'File',
    },
    successThanks: 'Thank you,',
    successDirection: 'Scope:',
    successFile: 'File:',
    successTail: 'Once the backend handler is connected, requests will be delivered to',
    prefillNote: (title) => `Interested in engineering similar to “${title}”.`,
    kbUnit: 'KB',
    qrAria: 'EP.KZ QR Business Card',
  },
};

export const PROJECTS_I18N: Record<
  SiteLang,
  {
    filterAria: string;
    categoryLabels: Record<ProjectCategory, string>;
    exploreProject: string;
    moreDetails: string;
    albumAria: string;
    carouselHint: string;
    turnLeftAria: string;
    turnRightAria: string;
    anglesAriaPrefix: string;
    angleAriaPrefix: string;
    drawer: {
      closeBackdropAria: string;
      closeAria: string;
      viewModeAria: string;
      tabAlbum: string;
      tabXray: string;
      tabPlan: string;
      showPhotoAriaPrefix: string;
      taskHeading: string;
      solutionHeading: string;
      discussCta: string;
    };
    viewer: {
      prevAngle: string;
      nextAngle: string;
      openAlbum: string;
      pause: string;
      autoplay: string;
      angleWord: string;
      cadLabel: string;
      renderLabel: string;
      compareAriaPrefix: string;
      planHeader: string;
      planFooter: string;
      planAriaPrefix: string;
      scaleUnit: string;
      planLabels: Record<string, string>;
    };
  }
> = {
  RU: {
    filterAria: 'Фильтр проектов по типу',
    categoryLabels: {
      Все: 'Все',
      Промышленные: 'Промышленные',
      'Общественные и курортные': 'Общественные и курортные',
      Административные: 'Административные',
    },
    exploreProject: 'Изучить проект',
    moreDetails: 'Подробнее',
    albumAria: 'Альбом проектов EP.KZ',
    carouselHint: 'Прокручивайте или кликните по боковому кадру',
    turnLeftAria: 'Повернуть карусель влево',
    turnRightAria: 'Повернуть карусель вправо',
    anglesAriaPrefix: 'Ракурсы проекта',
    angleAriaPrefix: 'Ракурс',
    drawer: {
      closeBackdropAria: 'Закрыть карточку проекта',
      closeAria: 'Закрыть',
      viewModeAria: 'Режим просмотра',
      tabAlbum: 'Альбом',
      tabXray: 'Рентген CAD',
      tabPlan: 'План-схема',
      showPhotoAriaPrefix: 'Показать фото',
      taskHeading: 'Задача',
      solutionHeading: 'Архитектурное решение',
      discussCta: 'Обсудить похожий проект',
    },
    viewer: {
      prevAngle: 'Предыдущий ракурс',
      nextAngle: 'Следующий ракурс',
      openAlbum: 'Открыть полный альбом',
      pause: 'Пауза',
      autoplay: 'Автопоказ',
      angleWord: 'ракурс',
      cadLabel: 'CAD',
      renderLabel: 'Рендер',
      compareAriaPrefix: 'Сравнение чертежа CAD и готового рендера для',
      planHeader: 'Схема плана',
      planFooter: 'УСЛОВНАЯ ПЛАН-СХЕМА (M 1:100)',
      planAriaPrefix: 'Схематичный архитектурный план объекта',
      scaleUnit: 'м',
      planLabels: {},
    },
  },
  KZ: {
    filterAria: 'Жобаларды түрі бойынша сүзу',
    categoryLabels: {
      Все: 'Барлығы',
      Промышленные: 'Өнеркәсіптік',
      'Общественные и курортные': 'Қоғамдық және курорттық',
      Административные: 'Әкімшілік',
    },
    exploreProject: 'Жобаны зерттеу',
    moreDetails: 'Толығырақ',
    albumAria: 'EP.KZ жобалар альбомы',
    carouselHint: 'Айналдырыңыз немесе бүйірлік кадрды басыңыз',
    turnLeftAria: 'Карусельді солға бұру',
    turnRightAria: 'Карусельді оңға бұру',
    anglesAriaPrefix: 'Жоба ракурстары',
    angleAriaPrefix: 'Ракурс',
    drawer: {
      closeBackdropAria: 'Жоба картасын жабу',
      closeAria: 'Жабу',
      viewModeAria: 'Көру режимі',
      tabAlbum: 'Альбом',
      tabXray: 'CAD рентген',
      tabPlan: 'Жоспар-схема',
      showPhotoAriaPrefix: 'Фотоны көрсету',
      taskHeading: 'Тапсырма',
      solutionHeading: 'Сәулеттік шешім',
      discussCta: 'Ұқсас жобаны талқылау',
    },
    viewer: {
      prevAngle: 'Алдыңғы ракурс',
      nextAngle: 'Келесі ракурс',
      openAlbum: 'Толық альбомды ашу',
      pause: 'Кідірту',
      autoplay: 'Автокөрсету',
      angleWord: 'ракурс',
      cadLabel: 'CAD',
      renderLabel: 'Рендер',
      compareAriaPrefix: 'CAD сызбасы мен дайын рендерді салыстыру:',
      planHeader: 'Жоспар схемасы',
      planFooter: 'ШАРТТЫ ЖОСПАР-СХЕМА (M 1:100)',
      planAriaPrefix: 'Нысанның шартты сәулеттік жоспары',
      scaleUnit: 'м',
      planLabels: {
        'ЦЕХ / ЗОНА 1': 'ЦЕХ / АЙМАҚ 1',
        АБК: 'ӘТК',
        'ТЕХ. ЯДРО': 'ТЕХ. ӨЗЕК',
        'СКЛАД / ЦЕХ 2': 'ҚОЙМА / ЦЕХ 2',
        ЛОГИСТИКА: 'ЛОГИСТИКА',
        'ГЛАВНЫЙ КОРПУС': 'БАС КОРПУС',
        НОМЕРА: 'НӨМІРЛЕР',
        ТЕРРАСА: 'ТЕРРАСА',
        'СПА / БАССЕЙН': 'СПА / БАССЕЙН',
        'БЛОК А': 'А БЛОГЫ',
        'ЦЕНТР / КУПОЛ': 'ОРТАЛЫҚ / КҮМБЕЗ',
        'БЛОК Б': 'Б БЛОГЫ',
        'ОСНОВНОЙ ЗАЛ': 'НЕГІЗГІ ЗАЛ',
        ХОЛЛ: 'ХОЛЛ',
        ВИТРАЖ: 'ВИТРАЖ',
      },
    },
  },
  EN: {
    filterAria: 'Filter projects by category',
    categoryLabels: {
      Все: 'All',
      Промышленные: 'Industrial',
      'Общественные и курортные': 'Public & Resort',
      Административные: 'Administrative',
    },
    exploreProject: 'Explore project',
    moreDetails: 'Details',
    albumAria: 'EP.KZ project album',
    carouselHint: 'Scroll or click any side card to rotate',
    turnLeftAria: 'Rotate carousel left',
    turnRightAria: 'Rotate carousel right',
    anglesAriaPrefix: 'Project views',
    angleAriaPrefix: 'View',
    drawer: {
      closeBackdropAria: 'Close project drawer',
      closeAria: 'Close',
      viewModeAria: 'Viewer mode',
      tabAlbum: 'Album',
      tabXray: 'CAD X-Ray',
      tabPlan: 'Floorplan',
      showPhotoAriaPrefix: 'Show photo',
      taskHeading: 'Challenge',
      solutionHeading: 'Architectural solution',
      discussCta: 'Discuss a similar project',
    },
    viewer: {
      prevAngle: 'Previous view',
      nextAngle: 'Next view',
      openAlbum: 'Open full album',
      pause: 'Pause',
      autoplay: 'Autoplay',
      angleWord: 'view',
      cadLabel: 'CAD',
      renderLabel: 'Render',
      compareAriaPrefix: 'Compare CAD blueprint and final render for',
      planHeader: 'Schematic plan',
      planFooter: 'SCHEMATIC FLOORPLAN (SCALE 1:100)',
      planAriaPrefix: 'Schematic architectural floorplan for',
      scaleUnit: 'm',
      planLabels: {
        'ЦЕХ / ЗОНА 1': 'HALL / ZONE 1',
        АБК: 'ADMIN',
        'ТЕХ. ЯДРО': 'TECH CORE',
        'СКЛАД / ЦЕХ 2': 'WAREHOUSE / HALL 2',
        ЛОГИСТИКА: 'LOGISTICS',
        'ГЛАВНЫЙ КОРПУС': 'MAIN BUILDING',
        НОМЕРА: 'ROOMS',
        ТЕРРАСА: 'TERRACE',
        'СПА / БАССЕЙН': 'SPA / POOL',
        'БЛОК А': 'BLOCK A',
        'ЦЕНТР / КУПОЛ': 'CORE / DOME',
        'БЛОК Б': 'BLOCK B',
        'ОСНОВНОЙ ЗАЛ': 'MAIN HALL',
        ХОЛЛ: 'LOBBY',
        ВИТРАЖ: 'GLAZING',
      },
    },
  },
};

type ProjectTranslation = Partial<
  Pick<ProjectItem, 'title' | 'city' | 'stage' | 'status' | 'imageAlt' | 'summary' | 'task' | 'solution' | 'specs'>
>;

const PROJECT_TRANSLATIONS: Record<Exclude<SiteLang, 'RU'>, Record<string, ProjectTranslation>> = {
  KZ: {
    'industrial-terminal-fuel': {
      title: 'Мұнай базасы және отын-логистикалық терминал',
      city: 'Қазақстан Республикасы',
      stage: 'Кешенді ЖСҚ · БЖ · Желілер',
      status: 'Өнеркәсіп',
      imageAlt: 'Жабық резервуар парктері мен теміржол эстакадасы бар өнеркәсіптік мұнай базасы',
      summary:
        'Теміржол төгу эстакадасы, жабық резервуар алаңдары, автоцистерналарға құю бекеттері және модульдік ӘТК бар өнеркәсіптік отын-логистикалық кешен.',
      task: 'ҚР өнеркәсіптік және өрт қауіпсіздігі талаптарын сақтай отырып, отынды қабылдау мен жөнелтудің қауіпсіз технологиялық логистикасын ұйымдастыру.',
      solution:
        'Теміржол аймағы мен автоцистерна жолдарын нақты бөлу, металл конструкциядан жасалған үлкен аралықты қалқалар, автономды инженерлік желілер және өртке қарсы алшақтықтар.',
      specs: [
        { label: 'Санат', value: 'Өнеркәсіп / Логистика' },
        { label: 'ЖСҚ бөлімдері', value: 'БЖ / ТХ / КМ / КЖ / ЖЖ / СҚ / ЭЖЖ / ӨҚ' },
        { label: 'Конструктив', value: 'Металл қаңқа / т/б негіздер' },
        { label: 'Жыл', value: '2026' },
      ],
    },
    'industrial-abk-complex': {
      title: 'Өндірістік-әкімшілік кешен (ӘТК)',
      city: 'Қазақстан Республикасы',
      stage: 'ЭЖ + Жұмыс жобасы (АР / КМ / КЖ)',
      status: 'Өндіріс',
      imageAlt: 'Панорамалық әйнектелген заманауи өндірістік-әкімшілік кешен',
      summary:
        'Витражды кіру тобы, сэндвич-панельдері және абаттандырылған тұрақ алаңы бар заманауи өндірістік және әкімшілік ғимарат.',
      task: 'Әкімшілік блок пен өндірістік алаңдарды өкілді қасбеті бар біртұтас функционалдық көлемге біріктіру.',
      solution:
        'Жолақты әйнектеуі мен акцентті витражды холлы бар иілген қасбет танымал силуэт қалыптастырады, ал конструктивтік тор цехтарды еркін жоспарлауға мүмкіндік береді.',
      specs: [
        { label: 'Санат', value: 'Өндіріс және ӘТК' },
        { label: 'Қасбет', value: 'Сэндвич-панель / құрылымдық витраж' },
        { label: 'Бөлімдер', value: 'БЖ / АР / КМ / Инженерлік желілер' },
        { label: 'Жыл', value: '2026' },
      ],
    },
    'cou-shymkent-police': {
      title: 'Шымкент қ. ПД Жедел басқару орталығы',
      city: 'Шымкент қ.',
      stage: 'Сәулеттік тұжырымдама + ЖСҚ',
      status: 'Әкімшілік нысан',
      imageAlt: 'Шымкент қаласы Полиция департаментінің Жедел басқару орталығы',
      summary:
        'Монументалды кіру порталы мен сәндік қасбет торы бар Шымкент қаласы Полиция департаментінің Жедел басқару орталығының әкімшілік ғимараты.',
      task: 'Мемлекеттік нысанға айқын кіру осі мен қасбет жаймалары бар қатаң, мәртебелі және технологиялық қорғалған бейне қалыптастыру.',
      solution:
        'Перфорацияланған ою-өрнекті экраны бар ашық тас портал графит ламельдермен және ағаш реңкті тік кірістірулермен үйлеседі.',
      specs: [
        { label: 'Орналасқан жері', value: 'Шымкент қ.' },
        { label: 'Мақсаты', value: 'Әкімшілік-жедел ғимарат' },
        { label: 'Материалдар', value: 'Тас / металл / қасбет ламельдері' },
        { label: 'Жыл', value: '2025' },
      ],
    },
    'aray-deluxe-thermal-resort': {
      title: 'ARAY DELUXE Thermal Resort',
      city: 'Қазақстан Республикасы',
      stage: 'ЭЖ + Бас жоспар + Визуализация',
      status: 'Курорттық кешен',
      imageAlt: 'ARAY DELUXE Thermal Resort термалдық курорттық кешені және бас жоспары',
      summary:
        'Нөмірлік қоры, күмбезді шолу аймағы, монша корпусы және кешенді бас жоспары бар көпфункционалды термалдық қонақүй кешені.',
      task: 'Қонақүй корпусын, спа-аймақты және абаттандыру аумағын біртұтас жыл бойғы курорттық ансамбльге біріктіру.',
      solution:
        'Шыны күмбезді цилиндрлік доминанта тұрғын қанат пен графиктік қасбетті термалдық корпусты біріктіреді, ал бас жоспар кірме жолдар мен көгалдандыруды реттейді.',
      specs: [
        { label: 'Санат', value: 'Қонақүй-курорттық кешен' },
        { label: 'Құрамы', value: 'Отель / Термалдық спа / Бас жоспар' },
        { label: 'Бөлімдер', value: 'БЖ / АР / КР / ЖЖ / СҚ / ЭЖЖ' },
        { label: 'Жыл', value: '2025' },
      ],
    },
    'dome-aquapark-resort': {
      title: 'Жыл бойғы күмбезді аквапарк және демалыс аймағы',
      city: 'Қазақстан Республикасы',
      stage: 'Тұжырымдама + Күмбез конструктиві (КМ)',
      status: 'Рекреациялық кешен',
      imageAlt: 'Кеңістіктік болат торы, бассейндері және сырғанақтары бар күмбезді аквапарк',
      summary:
        'Үлкен аралықты жарық өткізгіш геодезиялық күмбезі, ашық лагуна бассейндері, су сырғанақтары және балалар алаңдары бар ірі рекреациялық кешен.',
      task: 'Жабық күмбез кеңістігі мен жазғы жағажай аймағы арасында бірқалыпты өтуі бар жыл бойғы аквапарк жобалау.',
      solution:
        'Күмбездің кеңістіктік болат қабығы табиғи жарықты максималды қамтамасыз етеді, ал ландшафтық жоспарлау белсенді және отбасылық демалысты аймақтарға бөледі.',
      specs: [
        { label: 'Санат', value: 'Аквапарк және рекреация' },
        { label: 'Конструктив', value: 'Үлкен аралықты болат күмбез' },
        { label: 'Инженерия', value: 'Су дайындау / ЖЖ / Климат' },
        { label: 'Жыл', value: '2025' },
      ],
    },
    'royal-club-fitness-spa': {
      title: 'ROYAL CLUB Fitness & SPA',
      city: 'Қазақстан Республикасы',
      stage: 'Эскиздік және жұмыс жобасы',
      status: 'Спорттық-сауықтыру орталығы',
      imageAlt: 'Аркалы жабыны бар ROYAL CLUB Fitness & SPA спорттық-сауықтыру кешені',
      summary:
        'Аркалы үлкен аралықты жабыны, панорамалық жоғарғы деңгейі, жазғы террасасы және сәндік ою-өрнекті тік акценті бар спорттық-сауықтыру кешені.',
      task: 'Жаттығу залдарын, SPA-аймақты және мейрамхана террасасын табиғи жарығы мол бір әсерлі ғимаратқа орналастыру.',
      solution:
        'Аркалы шатыр екінші қабаттың кең жаттығу залдарын аралық тіректерсіз жабады, ал тас іргетас кешеннің ауқымын айқындайды.',
      specs: [
        { label: 'Санат', value: 'Фитнес және SPA-кешен' },
        { label: 'Жабын', value: 'Үлкен аралықты аркалы ферма' },
        { label: 'Қасбет', value: 'Табиғи тас / витраж' },
        { label: 'Жыл', value: '2024' },
      ],
    },
    'murajay-cultural-center': {
      title: '«MURAJAY» мәдени-көрме орталығы',
      city: 'Қазақстан Республикасы',
      stage: 'ЭЖ + АР + Инженерлік желілер',
      status: 'Қоғамдық нысан',
      imageAlt: 'Панорамалық витраждары бар MURAJAY мәдени-көрме орталығы',
      summary:
        'Екі жарықты витражды кіру тобы, тартқышты қалқасы және қолжетімді ортасы бар ықшам екі қабатты қоғамдық-көрме ғимараты.',
      task: 'Түсінікті навигациясы мен айқын бас қасбеті бар лаконикалық, құрылысы тиімді қоғамдық кеңістік құру.',
      solution:
        'Қатаң көлденең белдеулері бар таза текше пішін, холлдың екі деңгейлі әйнектелуі және атауы жазылған тік акцентті пилон.',
      specs: [
        { label: 'Санат', value: 'Қоғамдық / мұражай ғимараты' },
        { label: 'Қабат саны', value: '2 қабат' },
        { label: 'Әйнектеу', value: 'Екі жарықты витраж + қалқа' },
        { label: 'Жыл', value: '2024' },
      ],
    },
  },
  EN: {
    'industrial-terminal-fuel': {
      title: 'Fuel Depot & Logistics Terminal',
      city: 'Republic of Kazakhstan',
      stage: 'Full PSD · Master Plan · Utilities',
      status: 'Industrial',
      imageAlt: 'Industrial fuel terminal with covered tank farms and rail unloading rack',
      summary:
        'Industrial fuel-logistics complex featuring a railcar unloading rack, covered tank farms, tanker loading bays, and a modular administrative block.',
      task: 'Organize safe fuel receiving and dispatch logistics meeting Kazakhstan’s industrial and fire-safety regulations.',
      solution:
        'Clear separation of rail and tanker circulation lanes, long-span steel canopies, autonomous utility networks, and compliant fire setbacks.',
      specs: [
        { label: 'Category', value: 'Industrial / Logistics' },
        { label: 'PSD sections', value: 'GP / TX / KM / KZh / OV / VK / EOM / FS' },
        { label: 'Structure', value: 'Steel frame / RC foundations' },
        { label: 'Year', value: '2026' },
      ],
    },
    'industrial-abk-complex': {
      title: 'Industrial & Administrative Complex (ABK)',
      city: 'Republic of Kazakhstan',
      stage: 'Concept + Working Design (AR / KM / KZh)',
      status: 'Manufacturing',
      imageAlt: 'Modern manufacturing and administrative building with panoramic glazing',
      summary:
        'Modern manufacturing and office building featuring a curtain-wall entrance lobby, insulated sandwich panels, and landscaped parking.',
      task: 'Unite administrative offices and production bays into a single functional volume with a representative facade.',
      solution:
        'A curved facade with ribbon glazing and a feature glass lobby creates a recognizable silhouette, while the structural grid supports flexible workshop layouts.',
      specs: [
        { label: 'Category', value: 'Manufacturing & Admin' },
        { label: 'Facade', value: 'Sandwich panels / structural glazing' },
        { label: 'Sections', value: 'GP / AR / KM / Utilities' },
        { label: 'Year', value: '2026' },
      ],
    },
    'cou-shymkent-police': {
      title: 'Operational Command Center, Shymkent Police HQ',
      city: 'Shymkent',
      stage: 'Architectural concept + PSD',
      status: 'Administrative facility',
      imageAlt: 'Operational Command Center of the Shymkent Police Department',
      summary:
        'Administrative headquarters for the Shymkent Police Operational Command Center featuring a monumental stone portal and perforated ornamental facade screen.',
      task: 'Deliver a disciplined, authoritative, and secure architectural image for a public institution with a clear ceremonial entrance axis.',
      solution:
        'A pale stone portal with a perforated geometric screen contrasts against graphite louvers and vertical warm wood-tone accents.',
      specs: [
        { label: 'Location', value: 'Shymkent' },
        { label: 'Purpose', value: 'Administrative & operations HQ' },
        { label: 'Materials', value: 'Stone / metal / facade louvers' },
        { label: 'Year', value: '2025' },
      ],
    },
    'aray-deluxe-thermal-resort': {
      title: 'ARAY DELUXE Thermal Resort',
      city: 'Republic of Kazakhstan',
      stage: 'Concept + Master Plan + Visualization',
      status: 'Resort complex',
      imageAlt: 'ARAY DELUXE Thermal Resort hotel complex and master plan',
      summary:
        'Multifunctional thermal resort hotel with guest wings, a glazed dome observatory, bathhouse pavilion, and comprehensive master plan.',
      task: 'Unify hotel accommodation, thermal spa facilities, and landscaped grounds into a cohesive year-round resort ensemble.',
      solution:
        'A cylindrical glass-domed focal point connects the residential wing and thermal pavilion, while the master plan organizes vehicular access and greenery.',
      specs: [
        { label: 'Category', value: 'Hotel & thermal resort' },
        { label: 'Scope', value: 'Hotel / Thermal Spa / Master plan' },
        { label: 'Sections', value: 'GP / AR / KR / OV / VK / EOM' },
        { label: 'Year', value: '2025' },
      ],
    },
    'dome-aquapark-resort': {
      title: 'All-Season Dome Aquapark & Recreation Center',
      city: 'Republic of Kazakhstan',
      stage: 'Concept + Dome Structure (KM)',
      status: 'Recreation complex',
      imageAlt: 'Geodesic dome aquapark with steel space frame, lagoon pools, and slides',
      summary:
        'Large-scale recreation complex with a long-span glazed geodesic steel dome, outdoor lagoon pools, water slides, and family play zones.',
      task: 'Design a year-round waterpark offering seamless transitions between the indoor domed hall and outdoor summer beach zone.',
      solution:
        'The spatial steel dome shell maximizes natural daylighting while landscape zoning separates active slides from calm family relaxation areas.',
      specs: [
        { label: 'Category', value: 'Aquapark & recreation' },
        { label: 'Structure', value: 'Long-span steel dome' },
        { label: 'MEP', value: 'Water treatment / HVAC / Climate' },
        { label: 'Year', value: '2025' },
      ],
    },
    'royal-club-fitness-spa': {
      title: 'ROYAL CLUB Fitness & SPA',
      city: 'Republic of Kazakhstan',
      stage: 'Concept & working design',
      status: 'Sports & wellness center',
      imageAlt: 'ROYAL CLUB Fitness & SPA complex with arched long-span roof',
      summary:
        'Sports and wellness complex featuring an arched long-span roof, panoramic upper level, summer terrace, and ornamental vertical feature.',
      task: 'Accommodate gym halls, SPA facilities, and a dining terrace inside one expressive building filled with natural daylight.',
      solution:
        'The arched roof spans column-free second-floor training spaces while a grounded natural stone podium anchors the building massing.',
      specs: [
        { label: 'Category', value: 'Fitness & SPA complex' },
        { label: 'Roofing', value: 'Long-span arched truss' },
        { label: 'Facade', value: 'Natural stone / curtain wall' },
        { label: 'Year', value: '2024' },
      ],
    },
    'murajay-cultural-center': {
      title: 'MURAJAY Cultural & Exhibition Center',
      city: 'Republic of Kazakhstan',
      stage: 'Concept + AR + Utility Networks',
      status: 'Public facility',
      imageAlt: 'MURAJAY Cultural and Exhibition Center with panoramic glazed entrance',
      summary:
        'Compact two-story cultural exhibition building with a double-height glazed entrance hall, tension-rod canopy, and barrier-free access.',
      task: 'Create an understated, cost-efficient public space with intuitive wayfinding and a distinctive main elevation.',
      solution:
        'A clean cubic form articulated with crisp horizontal bands, two-story lobby glazing, and a vertical signage pylon.',
      specs: [
        { label: 'Category', value: 'Public / exhibition building' },
        { label: 'Floors', value: '2 stories' },
        { label: 'Glazing', value: 'Double-height curtain wall + canopy' },
        { label: 'Year', value: '2024' },
      ],
    },
  },
};

export function localizeProject(project: ProjectItem, lang: SiteLang): ProjectItem {
  if (lang === 'RU') return project;
  const ov = PROJECT_TRANSLATIONS[lang][project.id];
  if (!ov) return project;
  return { ...project, ...ov };
}

export function localizeService(service: ServiceItem, lang: SiteLang): ServiceItem {
  if (lang === 'RU') return service;
  const ov = SERVICES_I18N[lang].items[service.id];
  if (!ov) return service;
  return { ...service, ...ov };
}

export const FOOTER_I18N: Record<
  SiteLang,
  {
    admin: string;
    replayIntro: string;
    backToTop: string;
    copyrightTail: string;
  }
> = {
  RU: {
    admin: 'Админ',
    replayIntro: 'Повторить интро',
    backToTop: 'Наверх',
    copyrightTail: 'ТОО «Проект-инжиниринг.кз» · БИН 130740010873 · г. Шымкент',
  },
  KZ: {
    admin: 'Әкімші',
    replayIntro: 'Интроны қайталау',
    backToTop: 'Жоғарыға',
    copyrightTail: '«Проект-инжиниринг.кз» ЖШС · БСН 130740010873 · Шымкент қ.',
  },
  EN: {
    admin: 'Admin',
    replayIntro: 'Replay intro',
    backToTop: 'Back to top',
    copyrightTail: 'Project-Engineering.kz LLP · BIN 130740010873 · Shymkent',
  },
};

export const INTRO_SWITCHER_I18N: Record<
  SiteLang,
  {
    title: string;
    hideAria: string;
    cadLabel: string;
    axesLabel: string;
  }
> = {
  RU: {
    title: 'Варианты интро',
    hideAria: 'Скрыть панель интро',
    cadLabel: 'Интро 01 · CAD',
    axesLabel: 'Интро 02 · Оси',
  },
  KZ: {
    title: 'Интро нұсқалары',
    hideAria: 'Интро панелін жасыру',
    cadLabel: 'Интро 01 · CAD',
    axesLabel: 'Интро 02 · Осьтер',
  },
  EN: {
    title: 'Intro variants',
    hideAria: 'Hide intro switcher',
    cadLabel: 'Intro 01 · CAD',
    axesLabel: 'Intro 02 · Axes',
  },
};
