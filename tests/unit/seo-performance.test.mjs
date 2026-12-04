import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('SEO generation includes the homepage and exactly the eight catalogue product URLs', () => {
  const sitemap = read('../../public/sitemap.xml');
  const ids = ['halo-h1', 'aero-earbuds', 'sonora-speaker', 'power-bank', 'usb-charger', 'pulse-watch', 'usb-drive', 'usb-cables'];
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 9);
  for (const id of ids) assert.ok(sitemap.includes(`/products/${id}/`), `missing sitemap URL for ${id}`);
  assert.ok(read('../../public/robots.txt').includes('/sitemap.xml'));
});

test('SEO metadata is selected-product aware and emits Product JSON-LD without placeholder offers', () => {
  const seo = read('../../src/ui/ProductSEO.tsx');
  assert.match(seo, /useProduct\(\)/);
  assert.match(seo, /og:title/);
  assert.match(seo, /og:image/);
  assert.match(seo, /application\/ld\+json/);
  assert.match(seo, /@type': 'Product'/);
  assert.match(seo, /!product\.priceIsPlaceholder/);
  const generator = read('../../scripts/generate-seo.mjs');
  assert.match(generator, /dist\/products\/\$\{product\.id\}\/index\.html/);
  assert.match(generator, /--sitemap/);
  assert.match(generator, /--pages/);
  assert.match(read('../../src/core/preferences/ProductContext.tsx'), /window\.location\.pathname\.match/);
});

test('heavy 3D and below-the-fold product content are code split and deferred', () => {
  const app = read('../../src/App.tsx');
  assert.match(app, /lazy\(\(\) => import\('\.\/canvas\/SceneCanvas'\)\)/);
  assert.match(app, /lazy\(\(\) => import\('\.\/ui\/Details\/ProductDetails'\)\)/);
  assert.match(app, /DeferredMount/);
});

test('product images have responsive AVIF and WebP derivatives for browser negotiation', () => {
  const image = read('../../src/ui/media/ResponsiveProductImage.tsx');
  assert.match(image, /image\/avif/);
  assert.match(image, /image\/webp/);
  for (const product of ['headphone', 'earbuds', 'speaker', 'power-bank', 'usb-box', 'pulse-watch', 'usb-drive', 'usb-cables']) {
    assert.ok(existsSync(new URL(`../../public/products/${product}.480.avif`, import.meta.url)), `missing AVIF for ${product}`);
    assert.ok(existsSync(new URL(`../../public/products/${product}.480.webp`, import.meta.url)), `missing WebP for ${product}`);
  }
  const widthMap = image.split('const widthsByImage:')[1];
  const entries = [...widthMap.matchAll(/'([^']+\.jpg)': \[([^\]]+)\]/g)];
  assert.equal(entries.length, 8);
  for (const [, filename, widthsText] of entries) {
    const base = filename.replace(/\.jpg$/, '');
    for (const width of widthsText.split(',').map((value) => value.trim())) {
      for (const format of ['avif', 'webp']) {
        assert.ok(existsSync(new URL(`../../public/products/${base}.${width}.${format}`, import.meta.url)), `missing ${format} ${width}w for ${base}`);
      }
    }
  }
});

test('AR model-viewer script is loaded only after device support is detected', () => {
  const html = read('../../index.html');
  const ar = read('../../src/ui/ARButton.tsx');
  assert.ok(!html.includes('model-viewer.min.js'));
  assert.match(ar, /if \(!supported\) return/);
  assert.match(ar, /model-viewer@4\.1\.0/);
});

test('focus visibility and reduced-motion safeguards are present', () => {
  const css = ['tokens', 'layout', 'layout-utilities', 'layout-accessibility', 'hero', 'dock', 'dock-catalog', 'cart', 'details', 'comparison', 'motion', 'motion-accessibility']
    .map((name) => read(`../../src/styles/${name}.css`)).join('\\n');
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
