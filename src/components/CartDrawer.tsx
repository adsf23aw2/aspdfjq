import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  calculateCartTotals,
  formatRub,
  FREE_DELIVERY_THRESHOLD_RUB,
  generateOrderCode,
  validateCheckoutForm,
  type CartItem,
} from '../utils/shopLogic';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  onClearCart: () => void;
  onOrderConfirmed: (charityContributionRub: number, orderCode: string) => void;
}

interface ConfirmedOrder {
  code: string;
  totalRub: number;
  charityRub: number;
  customerName: string;
  address: string;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClearCart,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'address', string>>>({});
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateCartTotals(items);
  const freeProgress = Math.min(
    100,
    Math.round((totals.subtotalRub / FREE_DELIVERY_THRESHOLD_RUB) * 100),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm({ name, phone, address, paymentMethod });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const orderCode = generateOrderCode();
    setConfirmed({
      code: orderCode,
      totalRub: totals.totalRub,
      charityRub: totals.charityContributionRub,
      customerName: name.trim(),
      address: address.trim(),
    });
    onOrderConfirmed(totals.charityContributionRub, orderCode);
    onClearCart();
  };

  const resetAndClose = () => {
    setConfirmed(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Корзина и оформление заказа"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#D9A520]/20 bg-[#16130E]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F2ECE1]/10 px-6 py-4">
          <h2 className="font-display text-2xl font-bold tracking-wide text-[#F2ECE1]">
            Корзина
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Закрыть корзину"
            className="inline-flex h-10 w-10 items-center justify-center text-[#A89F8D] transition-colors hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmed ? (
            <div className="space-y-5 py-6">
              <div className="font-mono text-xs uppercase tracking-wider text-[#D9A520]">
                Заказ принят
              </div>
              <h3 className="font-display text-3xl font-bold text-[#F2ECE1]">
                Заказ #{confirmed.code} оформлен
              </h3>
              <p className="text-sm leading-relaxed text-[#A89F8D]">
                Спасибо, {confirmed.customerName}. Партия Lomfka White готовится к отправке по адресу:{' '}
                <span className="text-[#F2ECE1]">{confirmed.address}</span>.
              </p>

              <div className="space-y-2 border-y border-[#F2ECE1]/10 py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#A89F8D]">Сумма заказа</span>
                  <span className="font-mono font-semibold tabular-nums text-[#F2ECE1]">
                    {formatRub(confirmed.totalRub)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A89F8D]">Перечислено в фонд «Чистая забота»</span>
                  <span className="font-mono font-semibold tabular-nums text-[#D9A520]">
                    +{formatRub(confirmed.charityRub)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="min-h-[46px] w-full bg-[#D9A520] px-4 text-sm font-semibold text-[#12100C] hover:bg-[#EBB835]"
              >
                Вернуться в каталог
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-display text-2xl font-bold text-[#F2ECE1]">
                Корзина пока пуста
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#A89F8D]">
                Добавьте порошок, синие кристаллы или промышленный барабан из каталога. 10% с заказа пойдёт на помощь бабушкам.
              </p>
              <a
                href="#catalog"
                onClick={resetAndClose}
                className="mt-6 inline-flex min-h-[44px] items-center bg-[#D9A520] px-5 text-sm font-semibold text-[#12100C] hover:bg-[#EBB835]"
              >
                Перейти к каталогу
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Free delivery threshold */}
              <div className="border border-[#F2ECE1]/10 bg-[#12100C] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#A89F8D]">
                  {totals.remainingForFreeDeliveryRub > 0 ? (
                    <span>
                      До бесплатной доставки:{' '}
                      <strong className="font-mono tabular-nums text-[#F2ECE1]">
                        {formatRub(totals.remainingForFreeDeliveryRub)}
                      </strong>
                    </span>
                  ) : (
                    <span className="text-[#D9A520]">Бесплатная доставка активирована</span>
                  )}
                  <span className="font-mono tabular-nums">{freeProgress}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#F2ECE1]/10">
                  <div
                    className="h-full bg-[#D9A520] transition-[width] duration-200"
                    style={{ width: `${freeProgress}%` }}
                  />
                </div>
              </div>

              {/* Line items */}
              <ul className="divide-y divide-[#F2ECE1]/10">
                {items.map((item) => (
                  <li key={item.variantId} className="flex items-start justify-between gap-3 py-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-[#F2ECE1]">{item.name}</div>
                      <div className="mt-0.5 text-xs text-[#A89F8D]">
                        {item.variantLabel} · {formatRub(item.priceRub)}
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.variantId, -1)}
                          aria-label={`Уменьшить количество ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#F2ECE1]/15 text-[#F2ECE1] hover:border-[#D9A520]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-sm tabular-nums text-[#F2ECE1]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.variantId, 1)}
                          aria-label={`Увеличить количество ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#F2ECE1]/15 text-[#F2ECE1] hover:border-[#D9A520]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.variantId, -item.quantity)}
                          aria-label={`Удалить ${item.name} из корзины`}
                          className="ml-2 inline-flex h-8 w-8 items-center justify-center text-[#A89F8D] hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="font-mono text-sm font-semibold tabular-nums text-[#F2ECE1]">
                      {formatRub(item.priceRub * item.quantity)}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="space-y-2 border-t border-[#F2ECE1]/10 pt-4 text-sm">
                <div className="flex justify-between text-[#A89F8D]">
                  <span>Товары ({totals.totalWeightKg} кг)</span>
                  <span className="font-mono tabular-nums text-[#F2ECE1]">
                    {formatRub(totals.subtotalRub)}
                  </span>
                </div>
                <div className="flex justify-between text-[#A89F8D]">
                  <span>Доставка</span>
                  <span className="font-mono tabular-nums text-[#F2ECE1]">
                    {totals.deliveryRub === 0 ? 'Бесплатно' : formatRub(totals.deliveryRub)}
                  </span>
                </div>
                <div className="flex justify-between text-[#D9A520]">
                  <span>Из этой суммы в фонд бабушкам (10%)</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatRub(totals.charityContributionRub)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#F2ECE1]/10 pt-3 text-base font-semibold text-[#F2ECE1]">
                  <span>Итого</span>
                  <span className="font-mono tabular-nums">{formatRub(totals.totalRub)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleSubmit} className="space-y-4 border-t border-[#F2ECE1]/10 pt-5" noValidate>
                <h3 className="font-display text-xl font-bold text-[#F2ECE1]">
                  Оформление заказа
                </h3>

                <div>
                  <label htmlFor="checkout-name" className="mb-1 block text-xs text-[#A89F8D]">
                    Имя получателя
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Алексей Морозов"
                    className="h-11 w-full border border-[#F2ECE1]/15 bg-[#12100C] px-3 text-sm text-[#F2ECE1] placeholder:text-[#A89F8D]/50 focus:border-[#D9A520] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="mb-1 block text-xs text-[#A89F8D]">
                    Телефон
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 123-45-67"
                    className="h-11 w-full border border-[#F2ECE1]/15 bg-[#12100C] px-3 text-sm text-[#F2ECE1] placeholder:text-[#A89F8D]/50 focus:border-[#D9A520] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-address" className="mb-1 block text-xs text-[#A89F8D]">
                    Город и адрес доставки
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Москва, ул. Ленина, д. 12, кв. 4"
                    className="h-11 w-full border border-[#F2ECE1]/15 bg-[#12100C] px-3 text-sm text-[#F2ECE1] placeholder:text-[#A89F8D]/50 focus:border-[#D9A520] focus:outline-none"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-400">{errors.address}</p>
                  )}
                </div>

                <fieldset>
                  <legend className="mb-1.5 text-xs text-[#A89F8D]">Оплата</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      aria-pressed={paymentMethod === 'cod'}
                      className={`min-h-[42px] border px-3 text-xs font-medium transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                          : 'border-[#F2ECE1]/15 bg-[#12100C] text-[#A89F8D]'
                      }`}
                    >
                      При получении
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('online')}
                      aria-pressed={paymentMethod === 'online'}
                      className={`min-h-[42px] border px-3 text-xs font-medium transition-colors ${
                        paymentMethod === 'online'
                          ? 'border-[#D9A520] bg-[#D9A520]/15 text-[#F2ECE1]'
                          : 'border-[#F2ECE1]/15 bg-[#12100C] text-[#A89F8D]'
                      }`}
                    >
                      Перевод / счёт
                    </button>
                  </div>
                </fieldset>

                <button
                  type="submit"
                  className="min-h-[48px] w-full bg-[#D9A520] px-4 text-sm font-semibold text-[#12100C] transition-colors hover:bg-[#EBB835]"
                >
                  Подтвердить заказ — {formatRub(totals.totalRub)}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
