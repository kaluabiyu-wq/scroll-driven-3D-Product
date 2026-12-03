import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('launch content centralizes editable placeholder copy for all eight products', () => {
  const content = read('../../src/config/content.ts');
  for (const id of ['halo-h1', 'aero-earbuds', 'sonora-speaker', 'power-bank', 'usb-charger', 'pulse-watch', 'usb-drive', 'usb-cables']) {
    assert.match(content, new RegExp(`['"]${id}['"]\\s*:`));
  }
  for (const section of ['specs:', 'features:', 'inTheBox:', 'faq:', 'testimonials:']) assert.ok(content.includes(section));
  assert.match(content, /Placeholder customer/);
  assert.match(content, /not real customer reviews|not publish this placeholder/i);
});

test('checkout URL is public Vite env and Buy action has a safe unconfigured state', () => {
  const vite = read('../../vite.config.ts');
  const checkout = read('../../src/config/checkout.ts');
  const cart = read('../../src/ui/CartDrawer.tsx');
  assert.match(vite, /envPrefix:\s*\['VITE_',\s*'CHECKOUT_URL'\]/);
  assert.match(checkout, /import\.meta\.env\.CHECKOUT_URL/);
  assert.match(cart, /startCheckout\(\)/);
  assert.match(cart, /Checkout is not configured/);
});

test('sticky buy bar reflects selected product and finish and adds the active variant to cart', () => {
  const sticky = read('../../src/ui/StickyBuyBar.tsx');
  assert.match(sticky, /product\.name/);
  assert.match(sticky, /variant\.name/);
  assert.match(sticky, /cart\.add\(product\.id, variant\.id\)/);
});
