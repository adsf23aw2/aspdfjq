import type { Product } from '../data/catalog';
import { pluralizeRu } from '../utils/shopLogic';

interface PackEmblemProps {
  product: Product;
}

export function PackEmblem({ product }: PackEmblemProps) {
  const accentColor =
    product.accentTone === 'blue'
      ? '#6FB2D2'
      : product.accentTone === 'steel'
        ? '#B8B09E'
        : '#D9A520';

  const bgGradient =
    product.accentTone === 'blue'
      ? 'radial-gradient(circle at 70% 25%, rgba(111,178,210,0.18), rgba(26,23,17,0.98) 65%)'
      : product.accentTone === 'steel'
        ? 'radial-gradient(circle at 65% 28%, rgba(184,176,158,0.16), rgba(26,23,17,0.98) 65%)'
        : 'radial-gradient(circle at 68% 24%, rgba(217,165,32,0.20), rgba(26,23,17,0.98) 65%)';

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden select-none"
      style={{ background: bgGradient }}
    >
      {/* Subtle architectural grid lines */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${product.id}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#F2ECE1" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${product.id})`} />
      </svg>

      {/* Periodic-table inspired industrial chemical plate */}
      <div className="relative z-10 flex items-center gap-6 px-6">
        <div
          className="flex h-28 w-28 shrink-0 flex-col justify-between border bg-[#12100C]/90 p-3 shadow-xl"
          style={{ borderColor: accentColor }}
        >
          <div className="flex items-start justify-between font-mono text-xs tabular-nums text-[#A89F8D]">
            <span>{product.atomicNumber}</span>
            <span style={{ color: accentColor }}>{product.purity}</span>
          </div>
          <div
            className="font-display text-5xl leading-none font-bold tracking-tight"
            style={{ color: '#F2ECE1' }}
          >
            {product.symbol}
          </div>
          <div className="font-mono text-[10px] tracking-wider text-[#A89F8D]">
            {product.tempRange}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          <span className="font-mono text-[11px] tracking-wider text-[#A89F8D]">
            {product.categoryLabel}
          </span>
          <span className="font-display text-2xl leading-tight font-bold text-[#F2ECE1]">
            {product.name.replace('Lomfka ', '')}
          </span>
          <span className="text-xs text-[#A89F8D]">{product.shortTag}</span>
          <span className="mt-1 font-mono text-xs tabular-nums" style={{ color: accentColor }}>
            {product.variants[0].label} — {product.variants[0].washes}{' '}
            {pluralizeRu(product.variants[0].washes, 'стирка', 'стирки', 'стирок')}
          </span>
        </div>
      </div>
    </div>
  );
}
