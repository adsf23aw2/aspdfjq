export const CHARITY_RATE = 0.1;
export const FREE_DELIVERY_THRESHOLD_RUB = 3500;
export const STANDARD_DELIVERY_RUB = 390;

export type WaterHardness = 'soft' | 'medium' | 'hard';
export type StainLevel = 'light' | 'medium' | 'heavy';

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  priceRub: number;
  weightKg: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotalRub: number;
  deliveryRub: number;
  remainingForFreeDeliveryRub: number;
  totalRub: number;
  charityContributionRub: number;
  totalWeightKg: number;
}

export interface DosageInput {
  loadKg: number;
  waterHardness: WaterHardness;
  stainLevel: StainLevel;
  packWeightKg: number;
  packPriceRub: number;
  baseGramsPer5Kg?: number;
}

export interface DosageResult {
  gramsPerWash: number;
  washesPerPack: number;
  costPerWashRub: number;
  marketCostPerWashRub: number;
  savingsPerPackRub: number;
}

export interface CheckoutFormInput {
  name: string;
  phone: string;
  address: string;
  paymentMethod: 'cod' | 'online';
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'phone' | 'address', string>>;
}

export function formatRub(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('ru-RU')} ₽`;
}

export function calculateCartTotals(items: CartItem[]): CartTotals {
  let itemCount = 0;
  let subtotalRub = 0;
  let totalWeightKg = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    itemCount += qty;
    subtotalRub += item.priceRub * qty;
    totalWeightKg += item.weightKg * qty;
  }

  const deliveryRub =
    subtotalRub === 0 || subtotalRub >= FREE_DELIVERY_THRESHOLD_RUB ? 0 : STANDARD_DELIVERY_RUB;
  const remainingForFreeDeliveryRub =
    subtotalRub === 0 ? FREE_DELIVERY_THRESHOLD_RUB : Math.max(0, FREE_DELIVERY_THRESHOLD_RUB - subtotalRub);
  const charityContributionRub = Math.round(subtotalRub * CHARITY_RATE);
  const totalRub = subtotalRub + deliveryRub;

  return {
    itemCount,
    subtotalRub,
    deliveryRub,
    remainingForFreeDeliveryRub,
    totalRub,
    charityContributionRub,
    totalWeightKg: Number(totalWeightKg.toFixed(1)),
  };
}

export function addOrIncrementCartItem(items: CartItem[], incoming: Omit<CartItem, 'quantity'>): CartItem[] {
  const existingIndex = items.findIndex(
    (item) => item.productId === incoming.productId && item.variantId === incoming.variantId,
  );
  if (existingIndex === -1) {
    return [...items, { ...incoming, quantity: 1 }];
  }
  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item,
  );
}

export function updateCartItemQuantity(items: CartItem[], variantId: string, delta: number): CartItem[] {
  return items
    .map((item) => (item.variantId === variantId ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function calculateDosage(input: DosageInput): DosageResult {
  const safeLoad = Math.min(20, Math.max(1, input.loadKg));
  const safeWeightKg = Math.max(0.5, input.packWeightKg);
  const safePrice = Math.max(1, input.packPriceRub);
  const baseGrams = input.baseGramsPer5Kg ?? 55;

  const hardnessMultiplier =
    input.waterHardness === 'soft' ? 0.85 : input.waterHardness === 'hard' ? 1.25 : 1.0;
  const stainMultiplier =
    input.stainLevel === 'light' ? 0.8 : input.stainLevel === 'heavy' ? 1.35 : 1.0;

  const rawGrams = baseGrams * (safeLoad / 5) * hardnessMultiplier * stainMultiplier;
  const gramsPerWash = Math.max(20, Math.round(rawGrams / 5) * 5);

  const packGrams = safeWeightKg * 1000;
  const washesPerPack = Math.max(1, Math.floor(packGrams / gramsPerWash));
  const costPerWashRub = Math.round(safePrice / washesPerPack);

  // Market powder benchmark: ~150g per 5kg load at ~450 RUB/kg
  const marketGramsPerWash = Math.round(150 * (safeLoad / 5) * hardnessMultiplier * stainMultiplier);
  const marketCostPerWashRub = Math.max(costPerWashRub + 1, Math.round((marketGramsPerWash / 1000) * 440));
  const savingsPerPackRub = Math.max(0, (marketCostPerWashRub - costPerWashRub) * washesPerPack);

  return {
    gramsPerWash,
    washesPerPack,
    costPerWashRub,
    marketCostPerWashRub,
    savingsPerPackRub,
  };
}

export function calculateCharityProgressPercent(raisedRub: number, goalRub: number): number {
  if (goalRub <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((raisedRub / goalRub) * 100)));
}

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutValidationResult {
  const errors: CheckoutValidationResult['errors'] = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Укажите имя получателя (минимум 2 символа)';
  }
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Введите корректный номер телефона (от 10 цифр)';
  }
  if (input.address.trim().length < 6) {
    errors.address = 'Укажите город и адрес доставки';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderCode(seedNumber?: number): string {
  const num = seedNumber ?? (1040 + Math.floor(Math.random() * 8900));
  return `LW-${num}`;
}

export function pluralizeRu(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.floor(count));
  const mod100 = abs % 100;
  const mod10 = abs % 10;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

