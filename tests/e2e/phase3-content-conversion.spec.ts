import { test, expect } from '@playwright/test';

test('launch sections and explicit content placeholders render', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /the details, clearly/i })).toBeAttached();
  await expect(page.getByRole('heading', { name: /made to make sense/i })).toBeAttached();
  await expect(page.getByRole('heading', { name: /in the box/i })).toBeAttached();
  await expect(page.getByRole('heading', { name: /frequently asked questions/i })).toBeAttached();
  await expect(page.getByText(/not real customer reviews/i)).toBeAttached();
});

test('sticky purchase bar shows active product and finish and adds it to cart', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('.sticky-buy-bar');
  await expect(bar).toBeVisible();
  await expect(bar.locator('.sticky-buy-bar__product strong')).toContainText(/headphones/i);
  await expect(bar.locator('.sticky-buy-bar__product span')).toBeVisible();
  await bar.getByRole('button', { name: /add to cart/i }).click();
  await expect(page.locator('.cart-toggle')).toContainText('1');
});

test('cart Buy action explains missing checkout configuration', async ({ page }) => {
  await page.goto('/');
  await page.locator('.sticky-buy-bar').getByRole('button', { name: /add to cart/i }).click();
  await page.getByRole('button', { name: /open cart/i }).click();
  await page.getByRole('button', { name: /^buy/i }).click();
  await expect(page.getByRole('status')).toContainText(/Checkout is not configured\. Set CHECKOUT_URL/i);
});
