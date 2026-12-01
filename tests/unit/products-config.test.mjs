import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspectGlb } from '../../scripts/check-asset-budget.mjs';
import { PRODUCTS, DEFAULT_PRODUCT_ID, getProduct } from '../../src/config/products.ts';

test('catalogue has four distinct products including three independent GLB models', () => {
  assert.equal(PRODUCTS.length, 4);
  assert.equal(PRODUCTS.filter((product) => product.model.endsWith('.glb')).length, 3);
  assert.equal(new Set(PRODUCTS.map((product) => product.id)).size, PRODUCTS.length);
  assert.equal(getProduct(DEFAULT_PRODUCT_ID).id, DEFAULT_PRODUCT_ID);
});

test('each product has its own price, camera, scroll keys, finishes and hotspots', () => {
  for (const product of PRODUCTS) {
    assert.ok(product.price > 0, `${product.id} price`);
    assert.equal(product.camera.length, 3);
    assert.ok(product.rotationKeys.length >= 2);
    assert.ok(product.variants.length >= 2);
    assert.ok(product.hotspots.length >= 1);
    for (const chapter of ['design', 'sound', 'explode', 'comfort', 'features']) {
      assert.ok(product.story[chapter]?.title, `${product.id} ${chapter} title`);
      assert.ok(product.story[chapter]?.text, `${product.id} ${chapter} copy`);
    }
  }
});

test('unknown product ids safely resolve to the default product', () => {
  assert.equal(getProduct('not-a-product').id, DEFAULT_PRODUCT_ID);
});


test('each configured GLB is a valid compact binary glTF asset', async () => {
  for (const product of PRODUCTS.filter((item) => item.model)) {
    const bytes = await readFile(new URL(`../../public${product.model}`, import.meta.url));
    const report = inspectGlb(bytes, 'desktop');
    assert.equal(report.violations.length, 0, `${product.id} asset budget`);
    assert.ok(report.triangles > 0, `${product.id} has renderable triangles`);
  }
});
