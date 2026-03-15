import { expect, test } from '@playwright/test';

test('renders the exchange form inputs, helper guidance, and preset controls', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'RUB amount presets' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'USDT amount presets' })).toBeVisible();
  await expect(page.getByText(/10,000 to 70,000,000 RUB/i)).toBeVisible();
});
