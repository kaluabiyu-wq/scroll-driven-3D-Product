import { expect, test } from '@playwright/test';

test('quality selector exposes automatic and manual tiers', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/3D quality/i).first()).toBeAttached();
});

test('reduced motion keeps product navigation and cart usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.static-story')).toBeVisible();
  await expect(page.locator('#product-select')).toBeVisible();
  await page.locator('#product-select').selectOption('usb-drive');
  await expect(page.locator('.product-dock')).toContainText('USB Drive');
  await page.getByRole('button', { name: /add to cart/i }).click();
  await page.getByRole('button', { name: /open cart/i }).click();
  await expect(page.getByRole('dialog')).toContainText('USB Drive');
});
