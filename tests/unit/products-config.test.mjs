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
    assert.equal(product.variants.length, 3, `${product.id} owns its three finish presets`);
    assert.equal(new Set(product.variants.map((variant) => variant.id)).size, product.variants.length);
    for (const variant of product.variants) {
      for (const colour of [variant.shell, variant.accent, variant.foam]) {
        assert.match(colour, /^#[0-9a-f]{6}$/i, `${product.id}/${variant.id} colour`);
      }
    }
    assert.ok(product.explodeParts?.length, `${product.id} owns its exploded parts`);
    assert.equal(new Set(product.explodeParts.map((part) => part.name)).size, product.explodeParts.length);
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

test('every product owns three finish presets with unique ids and valid material colours', () => {
  for (const product of PRODUCTS) {
    assert.equal(product.variants.length, 3, `${product.id} finish count`);
    const ids = product.variants.map((variant) => variant.id);
    assert.equal(new Set(ids).size, ids.length, `${product.id} finish ids are unique`);
    for (const variant of product.variants) {
      for (const colour of [variant.shell, variant.accent, variant.foam]) {
        assert.match(colour, /^#[0-9a-f]{6}$/i, `${product.id}/${variant.id} colour`);
      }
    }
  }
});

test('the headphone exploded-part manifest preserves every procedural mesh name exactly once', () => {
  const requiredNames = [
    'headband', 'yoke_l', 'yoke_r', 'cushion_l', 'cushion_r',
    'driver_l', 'driver_r', 'cup_l', 'cup_r', 'logo_l', 'logo_r',
  ];
  const parts = getProduct('halo-h1').explodeParts ?? [];
  const names = parts.map((part) => part.name);
  assert.deepEqual([...names].sort(), [...requiredNames].sort());
  assert.equal(new Set(names).size, names.length);
});

test('every product exploded part has a finite direction, positive distance and valid stagger delay', () => {
  for (const product of PRODUCTS) {
    for (const part of product.explodeParts ?? []) {
      assert.equal(part.dir.length, 3);
      assert.ok(part.dir.every(Number.isFinite), `${product.id}/${part.name} direction`);
      assert.ok(Number.isFinite(part.distance) && part.distance > 0, `${product.id}/${part.name} distance`);
      assert.ok(Number.isFinite(part.delay) && part.delay >= 0 && part.delay < 1, `${product.id}/${part.name} delay`);
    }
  }
});

test('every headphone exploded part has a matching animated callout', async () => {
  const requiredNames = getProduct('halo-h1').explodeParts?.map((part) => part.name) ?? [];
  const source = await readFile(new URL('../../src/canvas/callouts/CalloutLayer.tsx', import.meta.url), 'utf8');
  for (const name of requiredNames) assert.match(source, new RegExp(`name: '${name}'`));
  assert.match(source, /cylinderGeometry/);
});

test('product variants and exploded parts are not shadowed by legacy global config modules', async () => {
  const source = await readFile(new URL('../../src/config/products.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /from ['"]\.\/variants['"]/);
  assert.doesNotMatch(source, /from ['"]\.\/parts['"]/);
  const checker = await readFile(new URL('../../scripts/check-part-names.mjs', import.meta.url), 'utf8');
  assert.match(checker, /import \{ PRODUCTS \} from '\.\.\/src\/config\/products\.ts'/);
  assert.match(checker, /product\.explodeParts/);
  assert.match(checker, /product\.hotspots/);
});
