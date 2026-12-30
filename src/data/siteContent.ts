// =====================================================================
// ЦЕНТРАЛИЗОВАННЫЙ ФАЙЛ ДАННЫХ САЙТА EP.KZ (ТОО «Проект-Инжиниринг.кз»)
// Полностью соответствует ТЗ заказчика (Редакция 29.12.2026):
// Светлая тема (#FFFFFF / #F0F4F5 / #006570 / #333333), KZ / RU / EN,
// 7 реальных проектов (36 фото, по 4–6 кадров на проект).
// =====================================================================

export type SiteLang = 'KZ' | 'RU' | 'EN';

export type ProjectCategory =
  | 'Все'
  | 'Промышленные'
  | 'Общественные и курортные'
  | 'Административные';

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  category: Exclude<ProjectCategory, 'Все'>;
  city: string;
  year: string;
  stage: string;
  status: string;
  image: string;
  photos: string[];
  imageAlt: string;
  summary: string;
  task: string;
  solution: string;
  specs: { label: string; value: string }[];
  planType: 'villa' | 'office' | 'atrium' | 'loft';
}

export interface ServiceItem {
  id: string;
  title: string;
  duration: string;
  summary: string;
  deliverables: string[];
  format: string;
}

export interface ProcessStage {
  step: string;
  title: string;
  description: string;
  output: string;
}

export interface DocumentItem {
  id: string;
  code: string;
  title: string;
  description: string;
  meta: string;
  status: string;
  pdfUrl?: string;
  fileSize?: string;
}

export const UI_TRANSLATIONS: Record<
  SiteLang,
  {
    nav: {
      about: string;
      services: string;
      projects: string;
      documents: string;
      contact: string;
      intro: string;
    };
    hero: {
      line1: string;
      line2: string;
      subtitleLine1: string;
      subtitleLine2: string;
      cta: string;
      pause: string;
      play: string;
      prev: string;
      next: string;
    };
    sections: {
      aboutTitle: string;
      servicesTitle: string;
      servicesHint: string;
      projectsTitle: string;
      projectsSubtitle: string;
      allCategories: string;
      allYears: string;
      yearLabel: string;
      openAlbum: string;
      photosCount: string;
      processTitle: string;
      processHint: string;
      documentsTitle: string;
      documentsCta: string;
      contactTitle: string;
      contactSubtitle: string;
      qrTitle: string;
      qrSubtitle: string;
      mapButton: string;
    };
    form: {
      name: string;
      company: string;
      phone: string;
      email: string;
      objectType: string;
      address: string;
      description: string;
      file: string;
      fileHint: string;
      consent: string;
      submit: string;
      successTitle: string;
      successReset: string;
      errName: string;
      errPhone: string;
      errConsent: string;
    };
  }
> = {
  RU: {
    nav: {
      about: 'О компании',
      services: 'Услуги',
      projects: 'Проекты',
      documents: 'Документы',
      contact: 'Контакты',
      intro: 'Интро',
    },
    hero: {
      line1: 'ПРОЕКТИРУЕМ',
      line2: 'БУДУЩЕЕ',
      subtitleLine1: 'Архитектура. Проектирование. Инжиниринг.',
      subtitleLine2: 'От концепции до реализации.',
      cta: 'Смотреть проекты',
      pause: 'Пауза',
      play: 'Автопоказ',
      prev: 'Предыдущий слайд',
      next: 'Следующий слайд',
    },
    sections: {
      aboutTitle: 'О компании',
      servicesTitle: 'Услуги',
      servicesHint:
        'ПСД, архитектура, конструкции, технология (ТХ), инженерные сети, экспертиза и авторский надзор.',
      projectsTitle: 'Портфолио проектов',
      projectsSubtitle:
        'Реальные объекты EP.KZ — по 4–6 ракурсов на каждый проект. Фильтруйте по типу и году или нажмите на любой кадр.',
      allCategories: 'Все',
      allYears: 'Все годы',
      yearLabel: 'Год:',
      openAlbum: 'Открыть альбом',
      photosCount: 'фото',
      processTitle: 'От чертежа к готовой архитектуре',
      processHint:
        'Последовательный инженерный цикл с контрольной точкой на каждом этапе.',
      documentsTitle: 'Документы',
      documentsCta: 'Запросить пакет PDF',
      contactTitle: 'Контакты и заявка',
      contactSubtitle:
        'Заполните короткий бриф или прикрепите исходные данные (ТЗ, схему участка, PDF) — подготовим коммерческое предложение.',
      qrTitle: 'QR-визитка',
      qrSubtitle: 'Быстрый переход к контактам и сайту EP.KZ',
      mapButton: 'Открыть на карте (Шымкент)',
    },
    form: {
      name: 'Имя *',
      company: 'Компания',
      phone: 'Телефон *',
      email: 'Email',
      objectType: 'Тип объекта',
      address: 'Адрес / город объекта',
      description: 'Описание задачи',
      file: 'Прикрепить файл (ТЗ, генплан, PDF, DWG)',
      fileHint: 'До 20 МБ · PDF, JPG, PNG, DWG, ZIP',
      consent: 'Я согласен(на) на обработку персональных данных *',
      submit: 'Отправить заявку',
      successTitle: 'Заявка готова к отправке',
      successReset: 'Отправить новую заявку',
      errName: 'Укажите ваше имя.',
      errPhone: 'Укажите корректный телефон или email для связи.',
      errConsent: 'Подтвердите согласие на обработку персональных данных.',
    },
  },
  KZ: {
    nav: {
      about: 'Компания туралы',
      services: 'Қызметтер',
      projects: 'Жобалар',
      documents: 'Құжаттар',
      contact: 'Байланыс',
      intro: 'Интро',
    },
    hero: {
      line1: 'БОЛАШАҚТЫ',
      line2: 'ЖОБАЛАЙМЫЗ',
      subtitleLine1: 'Сәулет. Жобалау. Инжиниринг.',
      subtitleLine2: 'Тұжырымдамадан іске асыруға дейін.',
      cta: 'Жобаларды көру',
      pause: 'Кідірту',
      play: 'Автокөрсету',
      prev: 'Алдыңғы слайд',
      next: 'Келесі слайд',
    },
    sections: {
      aboutTitle: 'Компания туралы',
      servicesTitle: 'Қызметтер',
      servicesHint:
        'ЖСҚ, сәулет, конструкциялар, технология (ТХ), инженерлік желілер, сараптама және авторлық қадағалау.',
      projectsTitle: 'Жобалар портфолиосы',
      projectsSubtitle:
        'EP.KZ нақты нысандары — әр жобаға 4–6 ракурс. Түрі мен жылы бойынша сүзгіден өткізіңіз немесе кез келген суретті басыңыз.',
      allCategories: 'Барлығы',
      allYears: 'Барлық жылдар',
      yearLabel: 'Жыл:',
      openAlbum: 'Альбомды ашу',
      photosCount: 'фото',
      processTitle: 'Сызбадан дайын сәулетке дейін',
      processHint:
        'Әр кезеңде нақты нәтижесі бар жүйелі инженерлік цикл.',
      documentsTitle: 'Құжаттар',
      documentsCta: 'PDF пакетін сұрау',
      contactTitle: 'Байланыс және өтінім',
      contactSubtitle:
        'Қысқаша брифті толтырыңыз немесе бастапқы деректерді (ТТ, PDF) тіркеңіз — коммерциялық ұсыныс дайындаймыз.',
      qrTitle: 'QR-визитка',
      qrSubtitle: 'EP.KZ байланыстарына жылдам өту',
      mapButton: 'Картадан ашу (Шымкент)',
    },
    form: {
      name: 'Аты-жөніңіз *',
      company: 'Компания',
      phone: 'Телефон *',
      email: 'Email',
      objectType: 'Нысан түрі',
      address: 'Нысан мекенжайы / қаласы',
      description: 'Тапсырма сипаттамасы',
      file: 'Файл тіркеу (ТТ, бас жоспар, PDF, DWG)',
      fileHint: '20 МБ дейін · PDF, JPG, PNG, DWG, ZIP',
      consent: 'Дербес деректерді өңдеуге келісемін *',
      submit: 'Өтінім жіберу',
      successTitle: 'Өтінім жіберуге дайын',
      successReset: 'Жаңа өтінім жіберу',
      errName: 'Аты-жөніңізді көрсетіңіз.',
      errPhone: 'Байланыс телефонын немесе email енгізіңіз.',
      errConsent: 'Дербес деректерді өңдеуге келісімді растаңыз.',
    },
  },
  EN: {
    nav: {
      about: 'About',
      services: 'Services',
      projects: 'Projects',
      documents: 'Documents',
      contact: 'Contact',
      intro: 'Intro',
    },
    hero: {
      line1: 'DESIGNING',
      line2: 'THE FUTURE',
      subtitleLine1: 'Architecture. Design. Engineering.',
      subtitleLine2: 'From concept to completion.',
      cta: 'View projects',
      pause: 'Pause',
      play: 'Autoplay',
      prev: 'Previous slide',
      next: 'Next slide',
    },
    sections: {
      aboutTitle: 'About company',
      servicesTitle: 'Services',
      servicesHint:
        'Full PSD documentation, architecture, structural & process engineering, utilities, expertise, and supervision.',
      projectsTitle: 'Project portfolio',
      projectsSubtitle:
        'Real EP.KZ projects — 4 to 6 renders per object. Filter by category and year or click any image to inspect.',
      allCategories: 'All',
      allYears: 'All years',
      yearLabel: 'Year:',
      openAlbum: 'Open album',
      photosCount: 'photos',
      processTitle: 'From engineering drawing to built architecture',
      processHint: 'Structured engineering stages with clear deliverables at each step.',
      documentsTitle: 'Documents',
      documentsCta: 'Request PDF package',
      contactTitle: 'Contacts & brief',
      contactSubtitle:
        'Fill in the project brief or attach your initial data (TOR, site plan, PDF) to receive a tailored proposal.',
      qrTitle: 'QR Business Card',
      qrSubtitle: 'Quick access to EP.KZ contacts and website',
      mapButton: 'Open on map (Shymkent)',
    },
    form: {
      name: 'Name *',
      company: 'Company',
      phone: 'Phone *',
      email: 'Email',
      objectType: 'Facility type',
      address: 'Site address / city',
      description: 'Project description',
      file: 'Attach file (TOR, site plan, PDF, DWG)',
      fileHint: 'Up to 20 MB · PDF, JPG, PNG, DWG, ZIP',
      consent: 'I agree to the processing of personal data *',
      submit: 'Submit request',
      successTitle: 'Request ready to send',
      successReset: 'Send another request',
      errName: 'Please enter your name.',
      errPhone: 'Please provide a valid phone number or email.',
      errConsent: 'Please confirm personal data processing consent.',
    },
  },
};

export const STUDIO_INFO = {
  brand: 'EP.KZ',
  domain: 'E-PROJECT.KZ',
  legalName: 'ТОО «Проект-инжиниринг.кз»',
  bin: '130740010873',
  licenseNumber: 'ГСЛ-19005185 (II категория)',
  licenseDate: '01.03.2019',
  foundedYear: '2013',
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Все',
  'Промышленные',
  'Общественные и курортные',
  'Административные',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'industrial-terminal-fuel',
    code: 'EP-01',
    title: 'Нефтебаза и топливно-логистический терминал',
    category: 'Промышленные',
    city: 'Республика Казахстан',
    year: '2026',
    stage: 'Комплексная ПСД · ГП · Сети',
    status: 'Промышленность',
    image: '/images/projects/proj-06/01.jpg',
    photos: [
      '/images/projects/proj-06/01.jpg',
      '/images/projects/proj-06/02.jpg',
      '/images/projects/proj-06/03.jpg',
      '/images/projects/proj-06/04.jpg',
      '/images/projects/proj-06/05.jpg',
      '/images/projects/proj-06/06.jpg',
    ],
    imageAlt: 'Промышленная нефтебаза с крытыми резервуарными парками и ж/д эстакадой',
    summary:
      'Промышленный топливно-логистический комплекс с железнодорожной сливной эстакадой, крытыми резервуарными площадками, постами налива автоцистерн и модульным АБК.',
    task: 'Организовать безопасную технологическую логистику приёма и отгрузки топлива с соблюдением требований промышленной и пожарной безопасности РК.',
    solution:
      'Чёткое разделение ж/д зоны и проездов автоцистерн, большепролётные защитные навесы из металлоконструкций, автономные инженерные сети и противопожарные разрывы.',
    specs: [
      { label: 'Категория', value: 'Промышленность / Логистика' },
      { label: 'Разделы ПСД', value: 'ГП / ТХ / КМ / КЖ / ОВ / ВК / ЭОМ / ПБ' },
      { label: 'Конструктив', value: 'Металлокаркас / ж/б основания' },
      { label: 'Год', value: '2026' },
    ],
    planType: 'office',
  },
  {
    id: 'industrial-abk-complex',
    code: 'EP-02',
    title: 'Производственно-административный комплекс (АБК)',
    category: 'Промышленные',
    city: 'Республика Казахстан',
    year: '2026',
    stage: 'ЭП + Рабочий проект (АР / КМ / КЖ)',
    status: 'Производство',
    image: '/images/projects/proj-01/01.jpg',
    photos: [
      '/images/projects/proj-01/01.jpg',
      '/images/projects/proj-01/02.jpg',
      '/images/projects/proj-01/03.jpg',
      '/images/projects/proj-01/04.jpg',
      '/images/projects/proj-01/05.jpg',
    ],
    imageAlt: 'Современный производственно-административный комплекс с панорамным остеклением',
    summary:
      'Современное производственное и административное здание с витражной входной группой, сэндвич-панелями и благоустроенной парковочной площадкой.',
    task: 'Объединить административный блок и производственные площади в единый функциональный объём с представительным фасадом.',
    solution:
      'Изогнутый фасад с ленточным остеклением и акцентным витражным холлом формирует узнаваемый силуэт, а конструктивная сетка позволяет свободно планировать цеха.',
    specs: [
      { label: 'Категория', value: 'Производство и АБК' },
      { label: 'Фасад', value: 'Сэндвич-панели / структурный витраж' },
      { label: 'Разделы', value: 'ГП / АР / КМ / Инженерные сети' },
      { label: 'Год', value: '2026' },
    ],
    planType: 'office',
  },
  {
    id: 'cou-shymkent-police',
    code: 'EP-03',
    title: 'Центр оперативного управления ДП г. Шымкент',
    category: 'Административные',
    city: 'г. Шымкент',
    year: '2025',
    stage: 'Архитектурная концепция + ПСД',
    status: 'Административный объект',
    image: '/images/projects/proj-04/01.jpg',
    photos: [
      '/images/projects/proj-04/01.jpg',
      '/images/projects/proj-04/02.jpg',
      '/images/projects/proj-04/03.jpg',
      '/images/projects/proj-04/04.jpg',
      '/images/projects/proj-04/05.jpg',
    ],
    imageAlt: 'Центр оперативного управления Департамента полиции города Шымкент',
    summary:
      'Административное здание Центра оперативного управления Департамента полиции г. Шымкент с монументальным входным порталом и декоративной фасадной решёткой.',
    task: 'Создать строгий, статусный и технологически защищённый облик государственного объекта с выраженной входной осью и фасадными развёртками.',
    solution:
      'Светлый каменный портал с перфорированным орнаментальным экраном контрастирует с графитовыми ламелями и вертикальными вставками под дерево.',
    specs: [
      { label: 'Локация', value: 'г. Шымкент' },
      { label: 'Назначение', value: 'Административно-оперативное здание' },
      { label: 'Материалы', value: 'Камень / металл / фасадные ламели' },
      { label: 'Год', value: '2025' },
    ],
    planType: 'atrium',
  },
  {
    id: 'aray-deluxe-thermal-resort',
    code: 'EP-04',
    title: 'ARAY DELUXE Thermal Resort',
    category: 'Общественные и курортные',
    city: 'Республика Казахстан',
    year: '2025',
    stage: 'ЭП + Генплан + Визуализация',
    status: 'Курортный комплекс',
    image: '/images/projects/proj-02/01.jpg',
    photos: [
      '/images/projects/proj-02/01.jpg',
      '/images/projects/proj-02/02.jpg',
      '/images/projects/proj-02/03.jpg',
      '/images/projects/proj-02/04.jpg',
      '/images/projects/proj-02/05.jpg',
      '/images/projects/proj-02/06.jpg',
    ],
    imageAlt: 'Термальный курортный комплекс ARAY DELUXE Thermal Resort и генеральный план',
    summary:
      'Многофункциональный термальный гостиничный комплекс с номерным фондом, купольной обзорной зоной, банным корпусом и комплексной проработкой генплана.',
    task: 'Связать гостиничный корпус, спа-зону и территорию благоустройства в цельный всесезонный курортный ансамбль.',
    solution:
      'Цилиндрическая доминанта со стеклянным куполом объединяет жилое крыло и термальный корпус с графическим фасадом, а генплан упорядочивает подъезды и озеленение.',
    specs: [
      { label: 'Категория', value: 'Гостинично-курортный комплекс' },
      { label: 'Состав', value: 'Отель / Термальный спа / Генплан' },
      { label: 'Разделы', value: 'ГП / АР / КР / ОВ / ВК / ЭОМ' },
      { label: 'Год', value: '2025' },
    ],
    planType: 'villa',
  },
  {
    id: 'dome-aquapark-resort',
    code: 'EP-05',
    title: 'Всесезонный купольный аквапарк и зона отдыха',
    category: 'Общественные и курортные',
    city: 'Республика Казахстан',
    year: '2025',
    stage: 'Концепция + Конструктив купола (КМ)',
    status: 'Рекреационный комплекс',
    image: '/images/projects/proj-07/01.jpg',
    photos: [
      '/images/projects/proj-07/01.jpg',
      '/images/projects/proj-07/02.jpg',
      '/images/projects/proj-07/03.jpg',
      '/images/projects/proj-07/04.jpg',
      '/images/projects/proj-07/05.jpg',
      '/images/projects/proj-07/06.jpg',
    ],
    imageAlt: 'Купольный аквапарк с пространственной стальной сеткой, бассейнами и горками',
    summary:
      'Крупный рекреационный комплекс с большепролётным светопрозрачным геодезическим куполом, открытыми лагунными бассейнами, водными горками и детскими площадками.',
    task: 'Спроектировать круглогодичный аквапарк с плавным переходом между крытым купольным пространством и летней пляжной зоной.',
    solution:
      'Пространственная стальная оболочка купола обеспечивает максимальное естественное освещение, а ландшафтная планировка зонирует активный и семейный отдых.',
    specs: [
      { label: 'Категория', value: 'Аквапарк и рекреация' },
      { label: 'Конструктив', value: 'Большепролётный стальной купол' },
      { label: 'Инженерия', value: 'Водоподготовка / ОВ / Климат' },
      { label: 'Год', value: '2025' },
    ],
    planType: 'atrium',
  },
  {
    id: 'royal-club-fitness-spa',
    code: 'EP-06',
    title: 'ROYAL CLUB Fitness & SPA',
    category: 'Общественные и курортные',
    city: 'Республика Казахстан',
    year: '2024',
    stage: 'Эскизный и рабочий проект',
    status: 'Спортивно-оздоровительный центр',
    image: '/images/projects/proj-05/01.jpg',
    photos: [
      '/images/projects/proj-05/01.jpg',
      '/images/projects/proj-05/02.jpg',
      '/images/projects/proj-05/03.jpg',
      '/images/projects/proj-05/04.jpg',
    ],
    imageAlt: 'Спортивно-оздоровительный комплекс ROYAL CLUB Fitness & SPA с арочной кровлей',
    summary:
      'Спортивно-оздоровительный комплекс с арочным большепролётным покрытием, панорамным верхним уровнем, летней террасой и декоративной орнаментальной вертикалью.',
    task: 'Разместить тренажёрные залы, SPA-зону и ресторанную террасу в одном выразительном здании с обилием естественного света.',
    solution:
      'Арочная кровля перекрывает просторные тренировочные залы второго этажа без промежуточных опор, а каменный цоколь подчёркивает масштаб комплекса.',
    specs: [
      { label: 'Категория', value: 'Фитнес и SPA-комплекс' },
      { label: 'Покрытие', value: 'Большепролётная арочная ферма' },
      { label: 'Фасад', value: 'Натуральный камень / витраж' },
      { label: 'Год', value: '2024' },
    ],
    planType: 'loft',
  },
  {
    id: 'murajay-cultural-center',
    code: 'EP-07',
    title: 'Культурно-выставочный центр «MURAJAY»',
    category: 'Общественные и курортные',
    city: 'Республика Казахстан',
    year: '2024',
    stage: 'ЭП + АР + Инженерные сети',
    status: 'Общественный объект',
    image: '/images/projects/proj-03/01.jpg',
    photos: [
      '/images/projects/proj-03/01.jpg',
      '/images/projects/proj-03/02.jpg',
      '/images/projects/proj-03/03.jpg',
      '/images/projects/proj-03/04.jpg',
    ],
    imageAlt: 'Культурно-выставочный центр MURAJAY с панорамными витражами',
    summary:
      'Компактное двухэтажное общественно-выставочное здание с двухсветной витражной входной группой, козырьком на тягах и доступной средой.',
    task: 'Создать лаконичное, экономичное в строительстве общественное пространство с понятной навигацией и выразительным главным фасадом.',
    solution:
      'Чистая кубическая форма со строгими горизонтальными поясами, двухуровневым остеклением холла и вертикальным акцентным пилоном названия.',
    specs: [
      { label: 'Категория', value: 'Общественное / музейное здание' },
      { label: 'Этажность', value: '2 этажа' },
      { label: 'Остекление', value: 'Двухсветный витраж + козырёк' },
      { label: 'Год', value: '2024' },
    ],
    planType: 'loft',
  },
];

// 5 избранных объектов для слайдера на главном экране (01 / 05 по ТЗ)
export const HERO_FEATURED_IDS = [
  'industrial-terminal-fuel',
  'industrial-abk-complex',
  'cou-shymkent-police',
  'aray-deluxe-thermal-resort',
  'dome-aquapark-resort',
];

export const STUDIO_COPY = {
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
  manifestoTitle: 'ТОО «Проект-Инжиниринг.кз» · г. Шымкент',
  manifestoText:
    'Работаем с производственными предприятиями, инвесторами, девелоперами и государственными заказчиками с 2013 года. Отвечаем за точность чертежей, соответствие нормам РК и прохождение экспертизы.',
  manifestoTags: [
    'Промышленные объекты',
    'Комплексная ПСД',
    'Инженерные сети',
    'Сопровождение экспертизы',
  ],
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'industrial',
    title: 'Промышленные объекты',
    duration: 'По масштабу объекта',
    summary:
      'Проектирование производственных цехов, заводов, нефтебаз, логистических терминалов, складских комплексов, АБК и инфраструктурных сооружений.',
    deliverables: [
      'Генеральный план (ГП) с логистикой транспорта и технологических потоков',
      'Архитектурные (АР) и конструктивные решения (КМ, КЖ) для большепролётных зданий',
      'Технологические решения (ТХ) с расстановкой оборудования и крановых путей',
      'Учёт промышленной безопасности, пожарных и санитарно-защитных норм РК',
    ],
    format: 'ЭП + Рабочий проект (PDF / DWG / BIM)',
  },
  {
    id: 'psd',
    title: 'Комплексная ПСД',
    duration: '6–14 недель',
    summary:
      'Полная разработка проектно-сметной документации всех разделов для строительства, реконструкции и технического перевооружения объектов.',
    deliverables: [
      'Пояснительная записка (ПЗ), ГП, АР, КР/КМ/КЖ, ПОС и технологический раздел',
      'Сметная документация и ведомости объёмов работ для точного бюджетирования',
      'Разделы ООС, пожарной безопасности и энергоэффективности',
      'Внутренняя увязка смежных разделов без коллизий на площадке',
    ],
    format: 'Полный комплект ПСД по нормам РК',
  },
  {
    id: 'networks',
    title: 'Инженерные сети и ТХ',
    duration: '4–8 недель',
    summary:
      'Проектирование наружных и внутренних инженерных систем, технологических линий и коммуникаций для промышленных и общественных площадок.',
    deliverables: [
      'Электроснабжение и освещение (ЭС, ЭОМ), ТП и наружные кабельные линии',
      'Водоснабжение, канализация, ливневые и очистные сети (ВК, НВК)',
      'Отопление, промышленная вентиляция, аспирация и кондиционирование (ОВ)',
      'Слаботочные системы, автоматизация (АТХ) и газоснабжение',
    ],
    format: 'Рабочие чертежи и спецификации сетей',
  },
  {
    id: 'supervision',
    title: 'Авторский надзор',
    duration: 'Весь период строительства',
    summary:
      'Системный контроль соответствия строительно-монтажных работ утверждённой проектной документации и строительным нормативам.',
    deliverables: [
      'Регулярные выезды специалистов на строительную площадку',
      'Ведение журнала авторского надзора и освидетельствование скрытых работ',
      'Оперативное согласование технических решений и узлов с подрядчиком',
      'Контроль соответствия применяемых материалов и оборудования проекту',
    ],
    format: 'Договор авторского надзора + акты',
  },
  {
    id: 'expertise',
    title: 'Сопровождение экспертизы',
    duration: 'До получения заключения',
    summary:
      'Полное техническое сопровождение проектно-сметной документации при прохождении государственной и вневедомственной экспертизы.',
    deliverables: [
      'Предварительный аудит комплектности и соответствия нормам РК',
      'Загрузка комплекта ПСД и взаимодействие с экспертами по всем разделам',
      'Оперативная отработка и снятие замечаний в установленные сроки',
      'Доведение проекта до получения положительного заключения экспертизы',
    ],
    format: 'Положительное заключение экспертизы',
  },
];

export const DOCUMENTS_LIST: DocumentItem[] = [
  {
    id: 'license',
    code: 'ГСЛ-19005185',
    title: 'Государственная лицензия на проектную деятельность (II категория)',
    description:
      'Выдана ТОО «Проект-инжиниринг.кз» (БИН 130740010873) ГУ «Управление ГАСК города Шымкент» от 01.03.2019. Включает градостроительное, архитектурное, строительное (КМ/КЖ), технологическое проектирование и инженерные сети.',
    meta: 'II категория · от 01.03.2019',
    status: 'Открыть PDF',
    pdfUrl: '/docs/license-gsl-19005185.pdf',
    fileSize: '326 КБ',
  },
  {
    id: 'attestat',
    code: 'ЭК-001432',
    title: 'Аттестат эксперта (инженер-проектировщик)',
    description:
      'Официальный аттестат № ЭК-001432 (уникальный номер 26029269, выдан 19.12.2026 Управлением ГАСК г. Шымкент) на право выполнения экспертных и проектных работ в сфере архитектуры, градостроительства и строительства.',
    meta: 'ГАСК г. Шымкент · 19.12.2026',
    status: 'Открыть PDF',
    pdfUrl: '/docs/attestat-ek-001432.pdf',
    fileSize: '415 КБ',
  },
  {
    id: 'requisites',
    code: 'БИН 130740010873',
    title: 'Карточка предприятия ТОО «Проект-инжиниринг.кз»',
    description:
      '160021, Республика Казахстан, г. Шымкент, ул. Лескова, 84. Директор: Колесник А. Полные банковские реквизиты и уставные документы предоставляются для заключения договоров и тендеров.',
    meta: 'г. Шымкент, ул. Лескова, 84',
    status: 'Запросить реквизиты',
  },
  {
    id: 'psd-checklist',
    code: 'СП / СНиП РК',
    title: 'Состав комплексной проектно-сметной документации (ЭП / РП)',
    description:
      'Перечень разделов ПСД (ПЗ, ГП, АР, КР/КМ/КЖ, ТХ, ОВ, ВК, ЭОМ, ПБ, ООС, сметная документация) и бланк технического задания для запуска проектирования.',
    meta: 'Полный цикл ПСД',
    status: 'Заполнить бриф ниже',
  },
];

// 3-шаговая логика со страницы 4 ТЗ (01 Каркас · 02 Объём · 03 Презентация) + 2 этапа реализации
export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Каркас и ТЗ',
    description:
      'Исходные данные участка, техусловия, технологическая схема (ТХ) и несущий конструктивный каркас.',
    output: 'Подписанное ТЗ / Генплан',
  },
  {
    step: '02',
    title: 'Объём и инженерия',
    description:
      'Объёмно-планировочные решения, фасады, конструкции КМ/КЖ и увязка всех инженерных сетей.',
    output: 'Эскизный проект (ЭП)',
  },
  {
    step: '03',
    title: 'Презентация и ПСД',
    description:
      'Визуализация объекта, полный комплект проектно-сметной документации и сметные расчёты.',
    output: 'Полный комплект ПСД',
  },
  {
    step: '04',
    title: 'Экспертиза проекта',
    description:
      'Сопровождение в государственной или вневедомственной экспертизе до положительного заключения.',
    output: 'Заключение экспертизы',
  },
  {
    step: '05',
    title: 'Авторский надзор',
    description:
      'Контроль строительно-монтажных работ на площадке и сопровождение до ввода в эксплуатацию.',
    output: 'Ввод объекта',
  },
];

export const CONTACT_INFO = {
  legalName: 'ТОО «Проект-инжиниринг.кз» · БИН 130740010873',
  cities: '160021, Республика Казахстан, г. Шымкент, ул. Лескова, 84',
  phoneDisplay: '+7 (777) 094-20-82 · +7 (775) 528-53-94',
  phoneHref: 'tel:+77770942082',
  email: 'info@e-project.kz',
  website: 'www.e-project.kz',
  websiteHref: 'https://www.e-project.kz',
  whatsappHref: 'https://wa.me/77770942082',
  telegramHref: 'https://t.me/eprojectkz',
  mapHref: 'https://2gis.kz/shymkent/search/%D1%83%D0%BB%D0%B8%D1%86%D0%B0%20%D0%9B%D0%B5%D1%81%D0%BA%D0%BE%D0%B2%D0%B0%2084',
  schedule: 'Пн–Пт · 09:00–18:00 (GMT+5)',
};
