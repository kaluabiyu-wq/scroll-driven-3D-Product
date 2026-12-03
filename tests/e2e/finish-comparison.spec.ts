import { expect, test } from '@playwright/test';

test('each product exposes its three configured finish choices', async ({ page }) => {
  await page.goto('/');
  const products = [
    'Headphones', 'Earbuds', 'Speaker', 'Power Bank',
    'USB Charger', 'Smartwatch', 'USB Drive', 'USB Cables',
  ];
  for (const product of products) {
    await page.locator('#product-select').selectOption({ label: product });
    const choices = page.locator('.product-dock .color-switcher .color-option');
    await expect(choices).toHaveCount(3);
    await expect(choices.filter({ hasText: 'As pictured' })).toHaveCount(1);
    await expect(choices.filter({ hasText: 'Sand' })).toHaveCount(1);
    await expect(choices.filter({ hasText: 'Ice' })).toHaveCount(1);
  }
});

test('selecting a finish updates the active option', async ({ page }) => {
  await page.goto('/');
  const ice = page.getByRole('button', { name: 'Ice finish' }).first();
  await ice.click();
  await expect(ice).toHaveAttribute('aria-pressed', 'true');
});

test('cart supports add, quantity changes, subtotal and removal', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /add to cart/i }).click();
  await page.getByRole('button', { name: /open cart/i }).click();
  await expect(page.getByRole('dialog', { name: /shopping cart/i })).toBeVisible();
  await expect(page.locator('.cart-lines')).toContainText('Headphones');
  await expect(page.locator('.cart-subtotal')).toContainText('$49.99');
  await page.getByRole('button', { name: /increase headphones quantity/i }).click();
  await expect(page.locator('.cart-subtotal')).toContainText('$99.98');
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('buy action clearly reports that payment is not connected', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /add to cart/i }).click();
  await page.getByRole('button', { name: /open cart/i }).click();
  await page.getByRole('button', { name: /^buy/i }).click();
  await expect(page.getByRole('status')).toContainText('Checkout is not connected yet');
});
