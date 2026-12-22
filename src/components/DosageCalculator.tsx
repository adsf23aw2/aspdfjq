import { useState } from 'react';
import {
  calculateDosage,
  formatRub,
  pluralizeRu,
  type StainLevel,
  type WaterHardness,
} from '../utils/shopLogic';

interface DosageCalculatorProps {
  onSelectRecommended: () => void;
}

export function DosageCalculator({ onSelectRecommended }: DosageCalculatorProps) {
  const [loadKg, setLoadKg] = useState(6);
  const [waterHardness, setWaterHardness] = useState<WaterHardness>('medium');
  const [stainLevel, setStainLevel] = useState<StainLevel>('medium');
  const [packType, setPackType] = useState<'classic3' | 'pro18'>('classic3');

  const packConfig =
    packType === 'classic3'
      ? { label: 'Classic 3 кг', weightKg: 3, priceRub: 1490, baseGrams: 55 }
      : { label: 'Hazmat Pro 18 кг', weightKg: 18, priceRub: 6290, baseGrams: 60 };

  const result = calculateDosage({
    loadKg,
    waterHardness,
    stainLevel,
    packWeightKg: packConfig.weightKg,
    packPriceRub: packConfig.priceRub,
    baseGramsPer5Kg: packConfig.baseGrams,
  });

  return (
    <div className="border border-[#F2ECE1]/12 bg-[#1A1711] p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F2ECE1]/10 pb-4">
        <h3 className="font-display text-2xl font-bold tracking-wide text-[#F2ECE1]">
          Калькулятор расхода и экономии
        </h3>
        <span className="font-mono text-xs tabular-nums text-[#A89F8D]">
          Норма цеха · точность ±5 г
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Pack selector */}
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-[#A89F8D]">
              Формат упаковки
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPackType('classic3')}
                aria-pressed={packType === 'classic3'}
                className={`min-h-[44px] border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  packType === 'classic3'
                    ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                    : 'border-[#F2ECE1]/12 bg-[#12100C] text-[#A89F8D] hover:text-[#F2ECE1]'
                }`}
              >
                Classic 3 кг · 1 490 ₽
              </button>
              <button
                type="button"
                onClick={() => setPackType('pro18')}
                aria-pressed={packType === 'pro18'}
                className={`min-h-[44px] border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  packType === 'pro18'
                    ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                    : 'border-[#F2ECE1]/12 bg-[#12100C] text-[#A89F8D] hover:text-[#F2ECE1]'
                }`}
              >
                Hazmat Pro 18 кг
              </button>
            </div>
          </fieldset>

          {/* Load slider */}
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <label htmlFor="load-kg-slider" className="text-[#A89F8D]">
                Загрузка барабана
              </label>
              <span className="font-mono font-semibold tabular-nums text-[#F2ECE1]">
                {loadKg} кг белья
              </span>
            </div>
            <input
              id="load-kg-slider"
              type="range"
              min={2}
              max={15}
              step={1}
              value={loadKg}
              onChange={(e) => setLoadKg(Number(e.target.value))}
              className="amber-slider w-full"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-[#A89F8D]">
              <span>2 кг</span>
              <span>8 кг</span>
              <span>15 кг</span>
            </div>
          </div>

          {/* Water hardness */}
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-[#A89F8D]">
              Жёсткость воды
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'soft', label: 'Мягкая' },
                  { id: 'medium', label: 'Средняя' },
                  { id: 'hard', label: 'Жёсткая' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWaterHardness(item.id)}
                  aria-pressed={waterHardness === item.id}
                  className={`min-h-[42px] border px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                    waterHardness === item.id
                      ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                      : 'border-[#F2ECE1]/12 bg-[#12100C] text-[#A89F8D] hover:text-[#F2ECE1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Stain level */}
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-[#A89F8D]">
              Уровень загрязнения
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'Освежить' },
                  { id: 'medium', label: 'Обычная' },
                  { id: 'heavy', label: 'Спецодежда' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStainLevel(item.id)}
                  aria-pressed={stainLevel === item.id}
                  className={`min-h-[42px] border px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                    stainLevel === item.id
                      ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                      : 'border-[#F2ECE1]/12 bg-[#12100C] text-[#A89F8D] hover:text-[#F2ECE1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Computed output */}
        <div className="flex flex-col justify-between bg-[#12100C] p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="border-b border-[#F2ECE1]/10 pb-4">
              <div className="text-xs text-[#A89F8D]">Рекомендуемая доза</div>
              <div
                data-testid="dosage-grams"
                className="font-display mt-1 text-5xl font-bold tabular-nums text-[#D9A520]"
              >
                {result.gramsPerWash} г
              </div>
              <div className="mt-1 font-mono text-xs text-[#A89F8D]">
                {(() => {
                  const scoops = Math.max(1, Math.round(result.gramsPerWash / 35));
                  return `примерно ${scoops} ${pluralizeRu(scoops, 'мерный совок', 'мерных совка', 'мерных совков')}`;
                })()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-[#A89F8D]">Стирок из тары</div>
                <div
                  data-testid="dosage-washes"
                  className="font-mono mt-1 text-xl font-semibold tabular-nums text-[#F2ECE1]"
                >
                  {result.washesPerPack}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89F8D]">Цена 1 стирки</div>
                <div className="font-mono mt-1 text-xl font-semibold tabular-nums text-[#F2ECE1]">
                  {formatRub(result.costPerWashRub)}
                </div>
              </div>
            </div>

            <div className="border-t border-[#F2ECE1]/10 pt-4 text-sm">
              <div className="flex items-center justify-between text-[#A89F8D]">
                <span>Обычный порошок:</span>
                <span className="font-mono tabular-nums line-through">
                  {formatRub(result.marketCostPerWashRub)} / стирка
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between font-medium text-[#F2ECE1]">
                <span>Экономия с {packConfig.label}:</span>
                <span className="font-mono tabular-nums text-[#D9A520]">
                  +{formatRub(result.savingsPerPackRub)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onSelectRecommended}
            className="mt-6 min-h-[44px] w-full bg-[#D9A520] px-4 py-2.5 text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#EBB835]"
          >
            Выбрать состав в каталоге
          </button>
        </div>
      </div>
    </div>
  );
}
