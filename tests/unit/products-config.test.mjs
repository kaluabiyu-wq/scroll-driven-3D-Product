import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspectGlb } from '../../scripts/check-asset-budget.mjs';
import { PRODUCTS, DEFAULT_PRODUCT_ID, getProduct } from '../../src/config/products.ts';

test('catalogue contains the eight products supplied in the real-product photo archive', () => {
  assert.deepEqual(PRODUCTS.map((product) => product.id), [
    'halo-h1', 'aero-earbuds', 'sonora-speaker', 'power-bank',
    'usb-charger', 'pulse-watch', 'usb-drive', 'usb-cables',
  ]);
  assert.equal(new Set(PRODUCTS.map((product) => product.id)).size, PRODUCTS.length);
  assert.equal(getProduct(DEFAULT_PRODUCT_ID).id, DEFAULT_PRODUCT_ID);
});

test('each product has a supplied image, camera, scroll keys, finish and hotspots', async () => {
  for (const product of PRODUCTS) {
    assert.ok(product.image.startsWith('/products/'), `${product.id} image path`);
    assert.ok(product.price === null || product.price > 0, `${product.id} price must be supplied or unset`);
    assert.equal(product.camera.length, 3);
    assert.ok(product.rotationKeys.length >= 2);
    assert.ok(product.variants.length >= 1);
    assert.ok(product.hotspots.length >= 1);
    for (const chapter of ['design', 'sound', 'explode', 'comfort', 'features']) {
      assert.ok(product.story[chapter]?.title, `${product.id} ${chapter} title`);
      assert.ok(product.story[chapter]?.text, `${product.id} ${chapter} copy`);
    }
    const image = await readFile(new URL(`../../public${product.image}`, import.meta.url));
    assert.ok(image.length > 1000, `${product.id} image should not be empty`);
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

test('the headphone hero keeps its existing procedural scene and every catalogue product has a GLB companion', () => {
  assert.ok(getProduct('halo-h1').model.endsWith('.glb'));
  assert.match(getProduct('halo-h1').modelNote ?? '', /procedural/i);
  for (const product of PRODUCTS.filter((item) => item.id !== 'halo-h1')) {
    assert.ok(product.model.endsWith('.glb'), `${product.id} has a dedicated GLB`);
    assert.match(product.modelNote ?? '', /not an exact scan/i);
  }
});
