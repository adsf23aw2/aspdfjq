import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CharitySection } from './components/CharitySection';
import { DosageCalculator } from './components/DosageCalculator';
import { Header } from './components/Header';
import { PackEmblem } from './components/PackEmblem';
import { ProductModal } from './components/ProductModal';
import { SteamOverlay } from './components/SteamOverlay';
import {
  HERO_MEDIA,
  INITIAL_CHARITY_REPORTS,
  INITIAL_CHARITY_STATE,
  LAB_MEDIA,
  LAB_SPEC_ROWS,
  PRODUCTS,
  type CharityReportItem,
  type Product,
  type ProductCategory,
  type ProductVariant,
} from './data/catalog';
import {
  addOrIncrementCartItem,
  calculateCartTotals,
  formatRub,
  pluralizeRu,
  updateCartItemQuantity,
  type CartItem,
} from './utils/shopLogic';

const STORAGE_CART_KEY = 'lomfka_white_cart_v1';
const STORAGE_CHARITY_KEY = 'lomfka_white_charity_v1';

interface StoredCharityData {
  raisedRub: number;
  donorsCount: number;
  powderDonatedKg: number;
  reports: CharityReportItem[];
}

const FILTER_OPTIONS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'Все составы' },
  { id: 'powder', label: 'Порошки' },
  { id: 'crystals', label: 'Кристаллы' },
  { id: 'industrial', label: 'Пром-тара' },
];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return [];
  });

  const [charity, setCharity] = useState<StoredCharityData>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CHARITY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredCharityData;
        if (typeof parsed?.raisedRub === 'number' && Array.isArray(parsed?.reports)) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return {
      raisedRub: INITIAL_CHARITY_STATE.raisedRub,
      donorsCount: INITIAL_CHARITY_STATE.donorsCount,
      powderDonatedKg: INITIAL_CHARITY_STATE.powderDonatedKg,
      reports: INITIAL_CHARITY_REPORTS,
    };
  });

  const [categoryFilter, setCategoryFilter] = useState<ProductCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [archiveMode, setArchiveMode] = useState<'processed' | 'original'>('processed');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHARITY_KEY, JSON.stringify(charity));
    } catch {
      // ignore quota errors
    }
  }, [charity]);

  const filteredProducts = useMemo(() => {
    if (categoryFilter === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  const handleAddToCart = (product: Product, variant?: ProductVariant) => {
    const targetVariant =
      variant ?? product.variants[Math.min(1, product.variants.length - 1)] ?? product.variants[0];
    setCart((prev) =>
      addOrIncrementCartItem(prev, {
        productId: product.id,
        variantId: targetVariant.id,
        name: product.name,
        variantLabel: targetVariant.label,
        priceRub: targetVariant.priceRub,
        weightKg: targetVariant.weightKg,
      }),
    );
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleUpdateQty = (variantId: string, delta: number) => {
    setCart((prev) => updateCartItemQuantity(prev, variantId, delta));
  };

  const handleClearCart = () => setCart([]);

  const formatTodayRu = () => {
    return new Date().toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleOrderConfirmed = (charityContributionRub: number, orderCode: string) => {
    if (charityContributionRub <= 0) return;
    setCharity((prev) => ({
      raisedRub: prev.raisedRub + charityContributionRub,
      donorsCount: prev.donorsCount + 1,
      powderDonatedKg: prev.powderDonatedKg + 2,
      reports: [
        {
          id: `order-${Date.now()}`,
          date: formatTodayRu(),
          recipient: `Отчисление 10% с заказа #${orderCode}`,
          items: 'Автоматический перевод в фонд лекарств и белья для бабушек',
          amountRub: charityContributionRub,
        },
        ...prev.reports,
      ],
    }));
  };

  const handleDirectDonation = (amountRub: number, donorName: string) => {
    setCharity((prev) => ({
      ...prev,
      raisedRub: prev.raisedRub + amountRub,
      donorsCount: prev.donorsCount + 1,
      reports: [
        {
          id: `don-${Date.now()}`,
          date: formatTodayRu(),
          recipient: `Прямой перевод: ${donorName}`,
          items: 'Целевая помощь на медикаменты и уход',
          amountRub,
        },
        ...prev.reports,
      ],
    }));
  };

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#12100C] text-[#F2ECE1]">
      <Header cartCount={cartTotals.itemCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        {/* SECTION 1: HERO — Balanced 2-column split keeping both faces un-occluded */}
        <section className="relative overflow-hidden border-b border-[#D9A520]/15 bg-[#12100C]">
          {/* Animated steam vapor layer across hero */}
          <SteamOverlay intensity="hero" />
          <div aria-hidden="true" className="desert-grain pointer-events-none absolute inset-0 opacity-45" />

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-stretch gap-8 py-8 sm:py-12 lg:min-h-[580px] lg:grid-cols-12 lg:gap-10 lg:py-0">
              {/* Left: Rugged typography & CTA on clean dark desert ground */}
              <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5 lg:py-14">
                <p className="font-mono text-xs tracking-[0.08em] text-[#D9A520] sm:text-sm">
                  Лаборатория чистоты · Нью-Мексико
                </p>
                <h1 className="font-display mt-3 text-4xl font-bold leading-[1.03] tracking-[0.01em] text-[#F2ECE1] sm:text-5xl lg:text-[56px] [text-wrap:balance]">
                  99,1% чистоты. Промышленный удар по грязи.
                </h1>
                <p className="mt-4 max-w-md text-base leading-relaxed text-[#CFC6B4]">
                  Концентрированный порошок Lomfka White справляется с мазутом, сажей и застарелыми пятнами от 20 °C. Без фосфатов. 10% с каждой пачки — в фонд помощи больным бабушкам.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <a
                    href="#catalog"
                    className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap bg-[#D9A520] px-6 text-sm font-semibold text-[#12100C] transition-colors duration-150 hover:bg-[#EBB835]"
                  >
                    Смотреть составы
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#charity"
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b border-[#F2ECE1]/40 text-sm font-medium text-[#F2ECE1] transition-colors hover:border-[#D9A520] hover:text-[#D9A520]"
                  >
                    Фонд помощи бабушкам
                  </a>
                </div>
              </div>

              {/* Right: Clear, un-occluded Breaking Bad desert scene */}
              <div className="order-1 flex items-stretch lg:order-2 lg:col-span-7 lg:py-8">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#D9A520]/25 bg-[#1A1711] lg:aspect-auto lg:h-full">
                  <img
                    src={HERO_MEDIA.processed}
                    alt={HERO_MEDIA.altProcessed}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[center_20%] desert-grade"
                  />
                  {/* Subtle amber seam vignette only at the edges so faces remain crisp */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100C]/65 via-transparent to-[#D9A520]/8"
                  />
                  <SteamOverlay intensity="subtle" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-3 font-mono text-[11px] text-[#F2ECE1]/90">
                    <span className="truncate">Полевая смена · Нью-Мексико</span>
                    <span className="shrink-0 whitespace-nowrap text-[#D9A520]">Пар · 99,1%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column industrial proof strip below hero */}
          <div className="border-t border-[#F2ECE1]/10 bg-[#16130E]">
            <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#F2ECE1]/10 sm:grid-cols-4 sm:divide-y-0">
              {[
                { value: '99,1%', label: 'Очистка активного сырья' },
                { value: '20–95 °C', label: 'Рабочий диапазон воды' },
                { value: '18 кг', label: 'Стальной пром-барабан' },
                { value: '10%', label: 'С каждой пачки бабушкам' },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-5 sm:px-6">
                  <div className="font-display text-2xl font-bold tabular-nums text-[#D9A520] sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-[#A89F8D] sm:text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: FEATURED CATALOG */}
        <section id="catalog" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 border-b border-[#F2ECE1]/10 pb-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#D9A520]">
                  Каталог составов
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold leading-tight text-[#F2ECE1] sm:text-4xl [text-wrap:balance]">
                  Порошки, кристаллы и промышленная тара
                </h2>
              </div>

              {/* Interactive filter control (buttons allowed) */}
              <div
                role="group"
                aria-label="Фильтр товаров по типу"
                className="flex shrink-0 flex-wrap gap-1.5 md:flex-nowrap"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = categoryFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategoryFilter(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] shrink-0 whitespace-nowrap border px-3 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm ${
                        active
                          ? 'border-[#D9A520] bg-[#D9A520] text-[#12100C]'
                          : 'border-[#F2ECE1]/15 bg-[#1A1711] text-[#A89F8D] hover:text-[#F2ECE1]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-column uniform product grid */}
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const defaultVariant =
                  product.variants[Math.min(1, product.variants.length - 1)] ?? product.variants[0];
                const isAdded = justAddedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col border border-[#F2ECE1]/12 bg-[#1A1711] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#D9A520]/45"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#12100C] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A520]"
                      aria-label={`Подробнее о ${product.name}`}
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] desert-grade"
                        />
                      ) : (
                        <PackEmblem product={product} />
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-xs text-[#A89F8D]">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Чистота {product.purity}</span>
                        {product.badge && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#D9A520]">{product.badge}</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display mt-2 text-2xl font-bold leading-snug text-[#F2ECE1]">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-left transition-colors hover:text-[#D9A520]"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="mt-1.5 text-sm leading-relaxed text-[#A89F8D]">
                        {product.shortTag}. {defaultVariant.label} — {defaultVariant.washes}{' '}
                        {pluralizeRu(defaultVariant.washes, 'стирка', 'стирки', 'стирок')}.
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F2ECE1]/10 pt-4">
                        <div>
                          <div className="font-mono text-xl font-semibold tabular-nums text-[#F2ECE1]">
                            {formatRub(defaultVariant.priceRub)}
                          </div>
                          <div className="font-mono text-[11px] tabular-nums text-[#A89F8D]">
                            {defaultVariant.label}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, defaultVariant)}
                          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap px-4 text-xs font-semibold transition-colors sm:text-sm ${
                            isAdded
                              ? 'bg-[#F2ECE1] text-[#12100C]'
                              : 'bg-[#D9A520] text-[#12100C] hover:bg-[#EBB835]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              Добавлено
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                              В корзину
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: INDUSTRIAL QUALITY & DOSAGE CALCULATOR */}
        <section
          id="technology"
          className="border-t border-[#D9A520]/15 bg-[#15120D] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-[#D9A520]">
                Промышленное качество
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold leading-tight text-[#F2ECE1] sm:text-4xl [text-wrap:balance]">
                Формула цеха против обычного масс-маркета
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#A89F8D]">
                Вместо дешёвого наполнителя из соли и соды — плотный концентрат активного кислорода и энзимов. Меньше граммов на барабан, нулевой осадок на ткани и защита нагревательного элемента.
              </p>
            </div>

            {/* Clean tabular lab specs table */}
            <div className="mt-10 overflow-x-auto border-y border-[#F2ECE1]/12">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#F2ECE1]/12 text-xs text-[#A89F8D]">
                    <th className="py-3.5 pr-4 font-medium">Показатель испытания</th>
                    <th className="py-3.5 pr-4 font-medium text-[#D9A520]">Lomfka White</th>
                    <th className="py-3.5 pr-4 font-medium">Обычный порошок</th>
                    <th className="py-3.5 font-medium text-right">Стандарт</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1]/8">
                  {LAB_SPEC_ROWS.map((row) => (
                    <tr key={row.parameter}>
                      <td className="py-4 pr-4 font-medium text-[#F2ECE1]">{row.parameter}</td>
                      <td className="py-4 pr-4 font-mono font-semibold tabular-nums text-[#D9A520]">
                        {row.lomfkaValue}
                      </td>
                      <td className="py-4 pr-4 font-mono tabular-nums text-[#A89F8D]">
                        {row.marketAvg}
                      </td>
                      <td className="py-4 text-right font-mono text-xs text-[#A89F8D]">
                        {row.standard}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Dosage Calculator */}
            <div className="mt-12">
              <DosageCalculator onSelectRecommended={scrollToCatalog} />
            </div>
          </div>
        </section>

        {/* SECTION 4: PHOTO ARCHIVE (PROCESSED BREAKING BAD PHOTOS VS ORIGINALS) */}
        <section id="lab" className="relative overflow-hidden border-t border-[#D9A520]/15 bg-[#12100C] py-20 sm:py-24">
          <SteamOverlay intensity="subtle" />

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-wider text-[#D9A520]">
                  Фотоархив цеха
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold leading-tight text-[#F2ECE1] sm:text-4xl [text-wrap:balance]">
                  Смена в пустыне Нью-Мексико
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A89F8D] sm:text-base">
                  Каждая партия проходит ручной контроль сыпучести и белизны. Переключите режим, чтобы сравнить кинематографическую обработку в жёлтом фильтре пустыни с исходными кадрами.
                </p>
              </div>

              <div
                role="group"
                aria-label="Переключатель версии фотографий"
                className="inline-flex shrink-0 border border-[#F2ECE1]/15 bg-[#1A1711] p-1"
              >
                <button
                  type="button"
                  onClick={() => setArchiveMode('processed')}
                  aria-pressed={archiveMode === 'processed'}
                  className={`min-h-[38px] whitespace-nowrap px-4 text-xs font-semibold transition-colors sm:text-sm ${
                    archiveMode === 'processed'
                      ? 'bg-[#D9A520] text-[#12100C]'
                      : 'text-[#A89F8D] hover:text-[#F2ECE1]'
                  }`}
                >
                  Стиль пустыни
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveMode('original')}
                  aria-pressed={archiveMode === 'original'}
                  className={`min-h-[38px] whitespace-nowrap px-4 text-xs font-semibold transition-colors sm:text-sm ${
                    archiveMode === 'original'
                      ? 'bg-[#D9A520] text-[#12100C]'
                      : 'text-[#A89F8D] hover:text-[#F2ECE1]'
                  }`}
                >
                  Исходные фото
                </button>
              </div>
            </div>

            <div className="mt-10 grid items-stretch gap-8 md:grid-cols-12">
              <figure className="flex flex-col border border-[#F2ECE1]/12 bg-[#1A1711] md:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#12100C] md:flex-1">
                  <img
                    src={archiveMode === 'processed' ? HERO_MEDIA.processed : HERO_MEDIA.original}
                    alt={
                      archiveMode === 'processed'
                        ? HERO_MEDIA.altProcessed
                        : HERO_MEDIA.altOriginal
                    }
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover object-[center_22%] transition-opacity duration-300 ${
                      archiveMode === 'processed' ? 'desert-grade' : ''
                    }`}
                  />
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1]/10 px-5 py-3.5 text-xs text-[#A89F8D]">
                  <span>
                    {archiveMode === 'processed'
                      ? 'Выездная варка концентрата у парового трейлера'
                      : 'Исходный кадр #01 до обработки'}
                  </span>
                  <span className="font-mono text-[#D9A520]">
                    {archiveMode === 'processed' ? 'Жёлтый фильтр · 35 мм' : 'Оригинал'}
                  </span>
                </figcaption>
              </figure>

              <figure className="flex flex-col border border-[#F2ECE1]/12 bg-[#1A1711] md:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#12100C] md:flex-1">
                  <img
                    src={archiveMode === 'processed' ? LAB_MEDIA.processed : LAB_MEDIA.original}
                    alt={
                      archiveMode === 'processed'
                        ? LAB_MEDIA.altProcessed
                        : LAB_MEDIA.altOriginal
                    }
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
                      archiveMode === 'processed' ? 'desert-grade' : ''
                    }`}
                  />
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1]/10 px-5 py-3.5 text-xs text-[#A89F8D]">
                  <span>
                    {archiveMode === 'processed'
                      ? 'Испытание мелкой фракции после помола'
                      : 'Исходный кадр #02 до обработки'}
                  </span>
                  <span className="font-mono text-[#D9A520]">
                    {archiveMode === 'processed' ? 'Пар · Пыльца' : 'Оригинал'}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* SECTION 5: CHARITY FUND FOR SICK GRANDMOTHERS */}
        <CharitySection
          raisedRub={charity.raisedRub}
          goalRub={INITIAL_CHARITY_STATE.goalRub}
          donorsCount={charity.donorsCount}
          powderDonatedKg={charity.powderDonatedKg}
          reports={charity.reports}
          onDonate={handleDirectDonation}
        />
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#F2ECE1]/10 bg-[#12100C] py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <div className="font-display text-xl font-bold tracking-[0.06em] text-[#F2ECE1]">
              LOMFKA WHITE
            </div>
            <p className="mt-1 text-xs text-[#A89F8D]">
              Промышленный стиральный порошок · Фонд помощи «Чистая забота»
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#A89F8D]">
            <a href="#catalog" className="hover:text-[#F2ECE1]">
              Каталог
            </a>
            <a href="#technology" className="hover:text-[#F2ECE1]">
              Технология
            </a>
            <a href="#lab" className="hover:text-[#F2ECE1]">
              Фотоархив
            </a>
            <a href="#charity" className="hover:text-[#F2ECE1]">
              Фонд
            </a>
            <span className="font-mono text-[#A89F8D]/80">© 2026 Lomfka White</span>
          </div>
        </div>
      </footer>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        onOrderConfirmed={handleOrderConfirmed}
      />
    </div>
  );
}
