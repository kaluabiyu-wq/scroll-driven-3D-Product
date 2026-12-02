import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PRODUCTS } from '../../src/config/products.ts';

function readGlbNames(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const jsonLength = bytes.readUInt32LE(12);
  assert.equal(bytes.readUInt32LE(16), 0x4e4f534a);
  const json = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength).trim());
  return new Set((json.nodes ?? []).map((node) => node.name).filter(Boolean));
}

const catalogue = PRODUCTS.filter((product) => product.id !== 'halo-h1');


test('all eight products own their camera path, scroll window and explode behaviour', () => {
  assert.equal(PRODUCTS.length, 8);
  for (const product of PRODUCTS) {
    assert.ok(product.cameraPath && product.cameraPath.length >= 4, `${product.id} has a camera path`);
    assert.ok(product.explodeTiming, `${product.id} has explode timing`);
    assert.ok(product.explodeParts && product.explodeParts.length > 0, `${product.id} has exploded parts`);
    assert.ok(product.scrollTiming.end > product.scrollTiming.start, `${product.id} has a valid scroll window`);
  }
});

test('every catalogue product has a dedicated GLB, camera path and explode configuration', () => {
  assert.equal(catalogue.length, 7);
  for (const product of catalogue) {
    assert.ok(product.model.endsWith('.glb'), `${product.id} has a GLB`);
    assert.ok(product.cameraPath && product.cameraPath.length >= 4, `${product.id} has a camera path`);
    assert.ok(product.explodeTiming, `${product.id} has explode timing`);
    assert.ok(product.explodeParts && product.explodeParts.length > 0, `${product.id} has exploded parts`);
    assert.ok(product.scrollTiming.end > product.scrollTiming.start, `${product.id} has a valid scroll window`);
  }
});

test('every hotspot and exploded part resolves to a named node in its GLB', async () => {
  for (const product of catalogue) {
    const path = new URL(`../../public${product.model}`, import.meta.url);
    const names = readGlbNames(await readFile(path));
    for (const hotspot of product.hotspots) {
      assert.ok(names.has(hotspot.id), `${product.id}: hotspot ${hotspot.id} has a GLB node`);
    }
    for (const part of product.explodeParts ?? []) {
      assert.ok(names.has(part.name), `${product.id}: exploded part ${part.name} has a GLB node`);
    }
  }
});
