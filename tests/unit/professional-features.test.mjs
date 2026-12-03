import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRODUCTS } from '../../src/config/products.ts';

test('every catalogue product has three selectable finish variants', () => {
  for (const product of PRODUCTS) {
    assert.equal(product.variants.length, 3, `${product.id} should expose three variants`);
    assert.equal(new Set(product.variants.map((variant) => variant.id)).size, 3);
    for (const variant of product.variants) {
      for (const colour of [variant.shell, variant.accent, variant.foam]) {
        assert.match(colour, /^#[0-9a-f]{6}$/i);
      }
      assert.ok(variant.metalness >= 0 && variant.metalness <= 1);
      assert.ok(variant.roughness >= 0 && variant.roughness <= 1);
    }
  }
});

test('sample prices are explicitly marked as placeholders', () => {
  for (const product of PRODUCTS) {
    assert.equal(product.priceIsPlaceholder, true);
    assert.ok(Number.isFinite(product.price));
    assert.match(product.currency, /^[A-Z]{3}$/);
  }
});

test('every catalogue product has desktop and mobile model paths', () => {
  for (const product of PRODUCTS) {
    assert.ok(product.model, `${product.id} is missing desktop model`);
    assert.ok(product.mobileModel, `${product.id} is missing mobile model`);
  }
});

test('cart implementation supports line identity, quantity, subtotal and removal', () => {
  const source = readFileSync(new URL('../../src/core/preferences/CartContext.tsx', import.meta.url), 'utf8');
  for (const contract of ['productId', 'variantId', 'quantity', 'subtotal', 'setQuantity', 'remove', 'clear']) {
    assert.ok(source.includes(contract), `CartContext is missing ${contract}`);
  }
  assert.match(source, /found \? old\.map/);
  assert.match(source, /quantity < 1 \? old\.filter/);
});

test('cart drawer labels placeholder pricing and does not claim checkout is live', () => {
  const source = readFileSync(new URL('../../src/ui/CartDrawer.tsx', import.meta.url), 'utf8');
  assert.match(source, /illustrative placeholders/);
  assert.match(source, /Checkout is not configured/);
  assert.match(source, /CHECKOUT_URL/);
  assert.match(source, /disabled=\{!cart\.lines\.length\}/);
});

test('product finish changes are validated against the selected product variants', () => {
  const source = readFileSync(new URL('../../src/core/preferences/VariantContext.tsx', import.meta.url), 'utf8');
  assert.match(source, /product\.variants\.some\(\(item\) => item\.id === id\)/);
  assert.match(source, /product\.variants\.find/);
});
