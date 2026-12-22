import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCartItem,
  calculateCartTotals,
  calculateCharityProgressPercent,
  calculateDosage,
  pluralizeRu,
  updateCartItemQuantity,
  validateCheckoutForm,
} from './shopLogic';

test('calculateCartTotals computes subtotal, free delivery, and 10% charity cut', () => {
  const below = calculateCartTotals([
    {
      productId: 'lw-classic',
      variantId: 'lw-classic-3',
      name: 'Lomfka White Classic',
      variantLabel: '3 кг',
      priceRub: 1490,
      weightKg: 3,
      quantity: 2,
    },
  ]);
  assert.equal(below.itemCount, 2);
  assert.equal(below.subtotalRub, 2980);
  assert.equal(below.deliveryRub, 390);
  assert.equal(below.remainingForFreeDeliveryRub, 520);
  assert.equal(below.charityContributionRub, 298);
  assert.equal(below.totalRub, 3370);
  assert.equal(below.totalWeightKg, 6);

  const above = calculateCartTotals([
    {
      productId: 'lw-hazmat-pro',
      variantId: 'lw-hz-18',
      name: 'Lomfka Hazmat Pro 18 кг',
      variantLabel: '18 кг барабан',
      priceRub: 6290,
      weightKg: 18,
      quantity: 1,
    },
  ]);
  assert.equal(above.deliveryRub, 0);
  assert.equal(above.remainingForFreeDeliveryRub, 0);
  assert.equal(above.totalRub, 6290);
  assert.equal(above.charityContributionRub, 629);
});

test('addOrIncrementCartItem and updateCartItemQuantity manage quantities cleanly', () => {
  const base = addOrIncrementCartItem([], {
    productId: 'lw-classic',
    variantId: 'lw-classic-3',
    name: 'Lomfka White Classic',
    variantLabel: '3 кг',
    priceRub: 1490,
    weightKg: 3,
  });
  assert.equal(base.length, 1);
  assert.equal(base[0].quantity, 1);

  const inc = addOrIncrementCartItem(base, {
    productId: 'lw-classic',
    variantId: 'lw-classic-3',
    name: 'Lomfka White Classic',
    variantLabel: '3 кг',
    priceRub: 1490,
    weightKg: 3,
  });
  assert.equal(inc[0].quantity, 2);

  const dec = updateCartItemQuantity(inc, 'lw-classic-3', -1);
  assert.equal(dec[0].quantity, 1);

  const removed = updateCartItemQuantity(dec, 'lw-classic-3', -1);
  assert.equal(removed.length, 0);
});

test('calculateDosage scales with load weight, hardness, and stain severity', () => {
  const standard = calculateDosage({
    loadKg: 5,
    waterHardness: 'medium',
    stainLevel: 'medium',
    packWeightKg: 3,
    packPriceRub: 1490,
    baseGramsPer5Kg: 55,
  });
  const heavy = calculateDosage({
    loadKg: 8,
    waterHardness: 'hard',
    stainLevel: 'heavy',
    packWeightKg: 3,
    packPriceRub: 1490,
    baseGramsPer5Kg: 55,
  });

  assert.equal(standard.gramsPerWash, 55);
  assert.equal(standard.washesPerPack, 54);
  assert.ok(heavy.gramsPerWash > standard.gramsPerWash);
  assert.ok(heavy.washesPerPack < standard.washesPerPack);
  assert.ok(standard.savingsPerPackRub > 0);
});

test('calculateCharityProgressPercent clamps cleanly to 0..100', () => {
  assert.equal(calculateCharityProgressPercent(482500, 750000), 64);
  assert.equal(calculateCharityProgressPercent(900000, 750000), 100);
  assert.equal(calculateCharityProgressPercent(-500, 750000), 0);
});

test('validateCheckoutForm rejects incomplete inputs and accepts valid data', () => {
  const bad = validateCheckoutForm({
    name: 'А',
    phone: '1234',
    address: 'Дом',
    paymentMethod: 'cod',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.address);

  const ok = validateCheckoutForm({
    name: 'Алексей Морозов',
    phone: '+7 (999) 123-45-67',
    address: 'Москва, ул. Ленина, д. 12, кв. 4',
    paymentMethod: 'cod',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('pluralizeRu handles Russian singular, few, and many forms', () => {
  assert.equal(pluralizeRu(1, 'стирка', 'стирки', 'стирок'), 'стирка');
  assert.equal(pluralizeRu(2, 'стирка', 'стирки', 'стирок'), 'стирки');
  assert.equal(pluralizeRu(42, 'стирка', 'стирки', 'стирок'), 'стирки');
  assert.equal(pluralizeRu(11, 'стирка', 'стирки', 'стирок'), 'стирок');
  assert.equal(pluralizeRu(12, 'стирка', 'стирки', 'стирок'), 'стирок');
  assert.equal(pluralizeRu(55, 'стирка', 'стирки', 'стирок'), 'стирок');
});

