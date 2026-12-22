import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#catalog', label: 'Каталог' },
  { href: '#technology', label: 'Технология' },
  { href: '#lab', label: 'Фотоархив' },
  { href: '#charity', label: 'Фонд' },
];

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9A520]/15 bg-[#12100C]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-[0.06em] text-[#F2ECE1] transition-colors hover:text-[#D9A520] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A520] sm:text-2xl"
        >
          LOMFKA WHITE
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#A89F8D] transition-colors hover:text-[#F2ECE1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A520]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Открыть корзину, товаров: ${cartCount}`}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap bg-[#D9A520] px-4 text-sm font-semibold text-[#12100C] transition-colors duration-150 hover:bg-[#EBB835] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2ECE1]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Корзина (${cartCount})` : 'Корзина'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F2ECE1]/15 text-[#F2ECE1] transition-colors hover:border-[#D9A520]/60 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="border-t border-[#D9A520]/15 bg-[#16130E] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center border-b border-[#F2ECE1]/5 px-2 text-base font-medium text-[#F2ECE1] last:border-b-0 hover:text-[#D9A520]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
