import { Heart } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { GRANDMA_MEDIA, type CharityReportItem } from '../data/catalog';
import { calculateCharityProgressPercent, formatRub } from '../utils/shopLogic';

interface CharitySectionProps {
  raisedRub: number;
  goalRub: number;
  donorsCount: number;
  powderDonatedKg: number;
  reports: CharityReportItem[];
  onDonate: (amountRub: number, donorName: string) => void;
}

const PRESET_AMOUNTS = [500, 1000, 2500];

export function CharitySection({
  raisedRub,
  goalRub,
  donorsCount,
  powderDonatedKg,
  reports,
  onDonate,
}: CharitySectionProps) {
  const [selectedAmount, setSelectedAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [recentNotice, setRecentNotice] = useState<string | null>(null);

  const progressPct = calculateCharityProgressPercent(raisedRub, goalRub);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amount = customAmount.trim() ? Number(customAmount.replace(/\D/g, '')) : selectedAmount;
    if (!Number.isFinite(amount) || amount < 50) {
      setError('Минимальная сумма пожертвования — 50 ₽');
      return;
    }
    setError('');
    const displayName = donorName.trim() || 'Анонимный помощник';
    onDonate(amount, displayName);
    setRecentNotice(`Спасибо, ${displayName}! Перечислено ${formatRub(amount)} в фонд помощи бабушкам.`);
    setCustomAmount('');
    setDonorName('');
  };

  return (
    <section
      id="charity"
      className="border-t border-[#D9A520]/15 bg-[#17140F] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          {/* Left: Documentary grandmother photo */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#F2ECE1]/12 bg-[#12100C] lg:h-full lg:aspect-auto">
              <img
                src={GRANDMA_MEDIA.src}
                alt={GRANDMA_MEDIA.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100C]/90 via-[#12100C]/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="font-mono text-xs text-[#D9A520]">
                  Подопечная фонда · Тверская область
                </div>
                <p className="mt-1.5 text-sm leading-snug text-[#F2ECE1]">
                  «Свежее чистое бельё и нужные лекарства вовремя — это спокойствие, когда живёшь одна.»
                </p>
              </div>
            </div>
          </div>

          {/* Right: Charity mission, live progress bar, donation form */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="text-xs font-medium tracking-wider text-[#D9A520]">
                Фонд «Чистая забота»
              </div>
              <h2 className="font-display mt-2 text-3xl font-bold leading-tight text-[#F2ECE1] sm:text-4xl [text-wrap:balance]">
                Сбор на лекарства и уход для больных бабушек
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#A89F8D]">
                10% с каждой проданной пачки Lomfka White автоматически направляется на покупку медикаментов, тёплого постельного белья и гипоаллергенного порошка для одиноких пожилых женщин и небольших пансионатов.
              </p>

              {/* Progress block */}
              <div className="mt-6 border border-[#F2ECE1]/12 bg-[#12100C] p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#A89F8D]">Собрано сейчас</div>
                    <div
                      data-testid="charity-raised"
                      className="font-display mt-0.5 text-4xl font-bold tabular-nums text-[#D9A520]"
                    >
                      {formatRub(raisedRub)}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums text-[#A89F8D]">
                    Цель: <span className="text-[#F2ECE1]">{formatRub(goalRub)}</span> ({progressPct}%)
                  </div>
                </div>

                <div
                  className="mt-4 h-2.5 w-full overflow-hidden bg-[#F2ECE1]/10"
                  role="progressbar"
                  aria-valuenow={progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Прогресс сбора фонда Чистая забота"
                >
                  <div
                    className="h-full bg-[#D9A520] transition-[width] duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#F2ECE1]/10 pt-3 text-xs text-[#A89F8D] sm:grid-cols-3">
                  <div>
                    Участников:{' '}
                    <span
                      data-testid="charity-donors"
                      className="font-mono font-semibold tabular-nums text-[#F2ECE1]"
                    >
                      {donorsCount}
                    </span>
                  </div>
                  <div>
                    Передано порошка:{' '}
                    <span className="font-mono font-semibold tabular-nums text-[#F2ECE1]">
                      {powderDonatedKg} кг
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    Отчисление:{' '}
                    <span className="font-mono font-semibold tabular-nums text-[#D9A520]">
                      10% с заказа
                    </span>
                  </div>
                </div>
              </div>

              {/* Donation form */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {PRESET_AMOUNTS.map((amt) => {
                    const active = !customAmount.trim() && selectedAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          setCustomAmount('');
                          setError('');
                        }}
                        aria-pressed={active}
                        className={`min-h-[44px] border px-4 font-mono text-sm font-semibold tabular-nums transition-colors ${
                          active
                            ? 'border-[#D9A520] bg-[#D9A520] text-[#12100C]'
                            : 'border-[#F2ECE1]/15 bg-[#12100C] text-[#F2ECE1] hover:border-[#D9A520]'
                        }`}
                      >
                        +{formatRub(amt)}
                      </button>
                    );
                  })}
                  <label className="sr-only" htmlFor="custom-donation">
                    Своя сумма в рублях
                  </label>
                  <input
                    id="custom-donation"
                    type="text"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setError('');
                    }}
                    placeholder="Своя сумма, ₽"
                    className="h-[44px] w-36 border border-[#F2ECE1]/15 bg-[#12100C] px-3 font-mono text-sm text-[#F2ECE1] placeholder:font-sans placeholder:text-[#A89F8D]/60 focus:border-[#D9A520] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="sr-only" htmlFor="donor-name">
                    Ваше имя (необязательно)
                  </label>
                  <input
                    id="donor-name"
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Ваше имя (необязательно)"
                    className="h-[46px] flex-1 border border-[#F2ECE1]/15 bg-[#12100C] px-3 text-sm text-[#F2ECE1] placeholder:text-[#A89F8D]/60 focus:border-[#D9A520] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#D9A520] px-6 text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#EBB835]"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    Поддержать фонд
                  </button>
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}
                {recentNotice && (
                  <p
                    role="status"
                    className="border border-[#D9A520]/40 bg-[#D9A520]/10 px-3.5 py-2.5 text-sm text-[#F2ECE1]"
                  >
                    {recentNotice}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Transparent reports ledger */}
        <div className="mt-12 border-t border-[#F2ECE1]/10 pt-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-bold tracking-wide text-[#F2ECE1]">
              Отчёты о передаче помощи
            </h3>
            <span className="font-mono text-xs text-[#A89F8D]">
              Последние поступления и закупки
            </span>
          </div>
          <div className="divide-y divide-[#F2ECE1]/10 border-y border-[#F2ECE1]/10">
            {reports.slice(0, 5).map((report) => (
              <div
                key={report.id}
                className="grid gap-2 py-3.5 text-sm sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <span className="font-mono text-xs tabular-nums text-[#A89F8D] sm:col-span-2">
                  {report.date}
                </span>
                <div className="sm:col-span-8">
                  <span className="font-medium text-[#F2ECE1]">{report.recipient}</span>
                  <span className="mx-2 text-[#A89F8D]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A89F8D]">{report.items}</span>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#D9A520] sm:col-span-2 sm:text-right">
                  {formatRub(report.amountRub)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
