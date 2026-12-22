export type ProductCategory = 'all' | 'powder' | 'crystals' | 'industrial';

export interface ProductVariant {
  id: string;
  label: string;
  weightKg: number;
  priceRub: number;
  washes: number;
}

export interface Product {
  id: string;
  symbol: string;
  atomicNumber: string;
  name: string;
  shortTag: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  description: string;
  purity: string;
  tempRange: string;
  image?: string;
  accentTone: 'amber' | 'blue' | 'steel';
  badge?: string;
  dosageBaseGrams: number;
  highlights: string[];
  variants: ProductVariant[];
}

export interface LabSpecRow {
  parameter: string;
  lomfkaValue: string;
  marketAvg: string;
  standard: string;
}

export interface CharityReportItem {
  id: string;
  date: string;
  recipient: string;
  items: string;
  amountRub: number;
}

export const HERO_MEDIA = {
  processed: './src/assets/images/hero_lomfka_desert_1797960522606.jpg',
  original: './assets/aistudio/____________419c9fe2.png',
  altProcessed:
    'Основатель Lomfka White в жёлтом комбинезоне с порошком на лице рядом с химиком у парового трейлера в пустыне Нью-Мексико',
  altOriginal: 'Исходное фото основателя до обработки в стиле пустыни Нью-Мексико',
};

export const LAB_MEDIA = {
  processed: './src/assets/images/founder_flour_closeup_1797960521913.jpg',
  original: './assets/aistudio/____________a3294880.png',
  altProcessed:
    'Крупный план основателя с белым порошком на лице в цеху с густым паром и жёлтым светом Нью-Мексико',
  altOriginal: 'Исходный портрет до кинематографической обработки',
};

export const GRANDMA_MEDIA = {
  src: './src/assets/images/grandma_charity_portrait_1797960524643.jpg',
  alt: 'Пожилая бабушка в вязаной шали рядом со стопкой свежевыстиранного белого белья у солнечного окна',
};

export const PRODUCTS: Product[] = [
  {
    id: 'lw-classic',
    symbol: 'Lw',
    atomicNumber: '99.1',
    name: 'Lomfka White Classic',
    shortTag: 'Универсальный концентрат',
    category: 'powder',
    categoryLabel: 'Порошок',
    description:
      'Флагманский промышленный концентрат без фосфатов. Удаляет застарелый пот, траву, кофе и строительную пыль с первого цикла даже в жёсткой воде.',
    purity: '99,1%',
    tempRange: '20–95 °C',
    image: './src/assets/images/product_classic_powder_1797960523725.jpg',
    accentTone: 'amber',
    badge: 'Хит цеха',
    dosageBaseGrams: 55,
    highlights: [
      'Кислородный активатор TAED работает уже при 20 °C',
      'Не оставляет меловых разводов на тёмной одежде',
      '0% фосфатов и хлора — безопасно для септиков',
    ],
    variants: [
      { id: 'lw-classic-1.5', label: '1,5 кг', weightKg: 1.5, priceRub: 890, washes: 27 },
      { id: 'lw-classic-3', label: '3 кг', weightKg: 3, priceRub: 1490, washes: 55 },
      { id: 'lw-classic-6', label: '6 кг', weightKg: 6, priceRub: 2690, washes: 110 },
    ],
  },
  {
    id: 'lw-blue-crystal',
    symbol: 'Bc',
    atomicNumber: '99.4',
    name: 'Lomfka Blue Crystal',
    shortTag: 'Синие энзимные гранулы',
    category: 'crystals',
    categoryLabel: 'Кристаллы',
    description:
      'Концентрированные синие кристаллы с шестикомпонентным энзимным ядром. Полностью растворяются за 18 секунд и возвращают белой ткани холодный заводской оттенок.',
    purity: '99,4%',
    tempRange: '20–60 °C',
    image: './src/assets/images/product_blue_crystals_1797960523136.jpg',
    accentTone: 'blue',
    badge: 'Новая партия',
    dosageBaseGrams: 42,
    highlights: [
      'Мгновенное растворение в холодной воде за 18 секунд',
      'Тройной оптический отбеливатель без разрушения волокон',
      'Стальная герметичная банка для защиты от влаги',
    ],
    variants: [
      { id: 'lw-blue-1.2', label: '1,2 кг', weightKg: 1.2, priceRub: 1290, washes: 29 },
      { id: 'lw-blue-2.4', label: '2,4 кг', weightKg: 2.4, priceRub: 2290, washes: 58 },
      { id: 'lw-blue-4.8', label: '4,8 кг', weightKg: 4.8, priceRub: 4190, washes: 115 },
    ],
  },
  {
    id: 'lw-hazmat-pro',
    symbol: 'Hz',
    atomicNumber: '18.0',
    name: 'Lomfka Hazmat Pro 18 кг',
    shortTag: 'Промышленный барабан',
    category: 'industrial',
    categoryLabel: 'Пром-тара',
    description:
      'Стальной герметичный барабан для прачечных, автосервисов, гостиниц и цехов. Максимальная щёлочность для спецодежды с минимальной ценой одной стирки.',
    purity: '99,2%',
    tempRange: '30–95 °C',
    image: './src/assets/images/product_industrial_drum_1797960524085.jpg',
    accentTone: 'amber',
    badge: 'Для бизнеса',
    dosageBaseGrams: 60,
    highlights: [
      'До 300 промышленных загрузок из одного барабана',
      'Сертифицирован для прачечных и пищевых производств',
      'Сталь барабана защищает состав от слёживания 3 года',
    ],
    variants: [
      { id: 'lw-hz-9', label: '9 кг ведро', weightKg: 9, priceRub: 3490, washes: 150 },
      { id: 'lw-hz-18', label: '18 кг барабан', weightKg: 18, priceRub: 6290, washes: 300 },
      { id: 'lw-hz-36', label: '2 × 18 кг', weightKg: 36, priceRub: 11490, washes: 600 },
    ],
  },
  {
    id: 'lw-desert-oxy',
    symbol: 'Ox',
    atomicNumber: '15.9',
    name: 'Lomfka Desert Oxy',
    shortTag: 'Кислородный усилитель',
    category: 'crystals',
    categoryLabel: 'Кристаллы',
    description:
      'Активный перкарбонат натрия высокой очистки. Усиливает основной порошок против серых полотенец, жёлтых воротничков и следов ржавчины.',
    purity: '98,9%',
    tempRange: '40–95 °C',
    accentTone: 'amber',
    dosageBaseGrams: 35,
    highlights: [
      'Распадается только на соду, воду и активный кислород',
      'Идеален для замачивания кухонных полотенец и простыней',
      'Совместим с любым порошком Lomfka White',
    ],
    variants: [
      { id: 'lw-ox-1.5', label: '1,5 кг', weightKg: 1.5, priceRub: 790, washes: 42 },
      { id: 'lw-ox-3', label: '3 кг', weightKg: 3, priceRub: 1390, washes: 85 },
    ],
  },
  {
    id: 'lw-grease-breaker',
    symbol: 'Gb',
    atomicNumber: '94.0',
    name: 'Lomfka Grease Breaker',
    shortTag: 'Против мазута и масла',
    category: 'industrial',
    categoryLabel: 'Пром-тара',
    description:
      'Усиленный щелочной состав для рабочих роб, гаражной формы и ресторанных фартуков. Расщепляет моторное масло, сажу и животный жир без кипячения.',
    purity: '98,6%',
    tempRange: '40–95 °C',
    accentTone: 'steel',
    dosageBaseGrams: 68,
    highlights: [
      'Двойная доза неионогенных ПАВ против нефтепродуктов',
      'Блокирует повторное оседание сажи в барабане',
      'Защита ТЭНа встроенным антинакипином',
    ],
    variants: [
      { id: 'lw-gb-5', label: '5 кг мешок', weightKg: 5, priceRub: 2190, washes: 74 },
      { id: 'lw-gb-10', label: '10 кг ведро', weightKg: 10, priceRub: 3990, washes: 148 },
    ],
  },
  {
    id: 'lw-soft-care',
    symbol: 'Sc',
    atomicNumber: '06.0',
    name: 'Lomfka Soft Care',
    shortTag: 'Гипоаллергенный порошок',
    category: 'powder',
    categoryLabel: 'Порошок',
    description:
      'Чистая формула без резкой отдушки и красителей. Разработана специально для чувствительной кожи, постельного белья пожилых людей и детских вещей.',
    purity: '99,5%',
    tempRange: '20–60 °C',
    accentTone: 'blue',
    dosageBaseGrams: 48,
    highlights: [
      '0% отдушек, красителей и фосфатов',
      'Полностью выполаскивается за один цикл',
      'Рекомендован для пансионатов и домашнего ухода',
    ],
    variants: [
      { id: 'lw-sc-2', label: '2 кг', weightKg: 2, priceRub: 1090, washes: 42 },
      { id: 'lw-sc-4', label: '4 кг', weightKg: 4, priceRub: 1990, washes: 84 },
    ],
  },
];

export const LAB_SPEC_ROWS: LabSpecRow[] = [
  {
    parameter: 'Массовая доля активного кислорода',
    lomfkaValue: '14,8%',
    marketAvg: '4–6%',
    standard: 'ГОСТ 32479',
  },
  {
    parameter: 'Растворимость при +20 °C',
    lomfkaValue: '18 сек',
    marketAvg: '75–120 сек',
    standard: 'ISO 105-C06',
  },
  {
    parameter: 'Содержание фосфатов',
    lomfkaValue: '0,0%',
    marketAvg: '15–30%',
    standard: 'ТР ТС 009',
  },
  {
    parameter: 'Удаление мазута и жира (60 °C)',
    lomfkaValue: '96,4%',
    marketAvg: '61,0%',
    standard: 'Внутренний тест',
  },
  {
    parameter: 'Средний расход на 5 кг белья',
    lomfkaValue: '55 г',
    marketAvg: '150 г',
    standard: 'Норма цеха',
  },
];

export const INITIAL_CHARITY_STATE = {
  goalRub: 750000,
  raisedRub: 482500,
  donorsCount: 318,
  powderDonatedKg: 640,
};

export const INITIAL_CHARITY_REPORTS: CharityReportItem[] = [
  {
    id: 'rep-1',
    date: '14 декабря 2026',
    recipient: 'Пансионат «Тихая роща», Тверская область',
    items: 'Лекарства от давления, 24 комплекта хлопкового белья, 60 кг Soft Care',
    amountRub: 84500,
  },
  {
    id: 'rep-2',
    date: '02 декабря 2026',
    recipient: 'Адресная помощь: 11 одиноких бабушек, г. Воронеж',
    items: 'Курс витаминов и обезболивающих, тёплые пледы и доставка продуктов',
    amountRub: 62000,
  },
  {
    id: 'rep-3',
    date: '19 ноября 2026',
    recipient: 'Сельская больница и отделение ухода, Костромская область',
    items: 'Поставка 4 барабанов Hazmat Pro и гигиенических наборов',
    amountRub: 51200,
  },
];
