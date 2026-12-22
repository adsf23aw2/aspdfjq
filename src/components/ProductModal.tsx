import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductVariant } from '../data/catalog';
import { CHARITY_RATE, formatRub, pluralizeRu } from '../utils/shopLogic';
import { PackEmblem } from './PackEmblem';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[Math.min(1, product.variants.length - 1)].id);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const charityRub = Math.round(activeVariant.priceRub * CHARITY_RATE);
  const pricePerWash = Math.round(activeVariant.priceRub / activeVariant.washes);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#D9A520]/25 bg-[#1A1711] md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть карточку товара"
          className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center bg-[#12100C]/85 text-[#F2ECE1] transition-colors hover:bg-[#D9A520] hover:text-[#12100C]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left visual */}
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#12100C] md:aspect-auto md:min-h-[420px]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover desert-grade"
            />
          ) : (
            <PackEmblem product={product} />
          )}
        </div>

        {/* Right purchase module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A89F8D]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Чистота {product.purity}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{product.tempRange}</span>
            </div>

            <h2
              id="product-modal-title"
              className="font-display mt-2 text-3xl font-bold leading-tight text-[#F2ECE1]"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#A89F8D]">
              {product.description}
            </p>

            <ul className="mt-5 space-y-2 border-t border-[#F2ECE1]/10 pt-4 text-sm text-[#F2ECE1]">
              {product.highlights.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 bg-[#D9A520]" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <fieldset className="mt-6">
              <legend className="mb-2 text-xs font-medium text-[#A89F8D]">
                Выберите фасовку
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={selected}
                      className={`min-h-[42px] border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:text-sm ${
                        selected
                          ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                          : 'border-[#F2ECE1]/15 bg-[#12100C] text-[#A89F8D] hover:text-[#F2ECE1]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-7 border-t border-[#F2ECE1]/10 pt-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <div className="font-mono text-2xl font-semibold tabular-nums text-[#F2ECE1]">
                  {formatRub(activeVariant.priceRub)}
                </div>
                <div className="font-mono text-xs tabular-nums text-[#A89F8D]">
                  {activeVariant.washes}{' '}
                  {pluralizeRu(activeVariant.washes, 'стирка', 'стирки', 'стирок')} ·{' '}
                  {formatRub(pricePerWash)} / цикл
                </div>
              </div>
              <div className="text-right text-xs text-[#D9A520]">
                В фонд бабушкам:
                <div className="font-mono font-semibold tabular-nums">
                  {formatRub(charityRub)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, activeVariant);
                onClose();
              }}
              className="mt-4 min-h-[48px] w-full bg-[#D9A520] px-5 text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#EBB835]"
            >
              Добавить в корзину — {formatRub(activeVariant.priceRub)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
