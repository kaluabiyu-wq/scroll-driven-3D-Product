import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../../src/config/products.ts';

test('every catalogue product has three selectable finish variants', () => {
  for (const product of PRODUCTS) {
    assert.equal(product.variants.length, 3, `${product.id} should expose three variants`);
    assert.equal(new Set(product.variants.map((variant) => variant.id)).size, 3);
    for (const variant of product.variants) {
      assert.match(variant.shell, /^#[0-9a-f]{6}$/i);
      assert.match(variant.accent, /^#[0-9a-f]{6}$/i);
      assert.ok(variant.metalness >= 0 && variant.metalness <= 1);
      assert.ok(variant.roughness >= 0 && variant.roughness <= 1);
    }
  }
});

test('sample prices are explicitly marked as placeholders', () => {
  for (const product of PRODUCTS) {
    assert.equal(product.priceIsPlaceholder, true);
    assert.ok(Number.isFinite(product.price));
  }
});

test('every GLB-backed catalogue product selects a mobile model on low tier', () => {
  for (const product of PRODUCTS.filter((item) => item.model)) {
    assert.ok(product.mobileModel, `${product.id} is missing mobileModel`);
  }
});
