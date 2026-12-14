import { test, expect, type Page } from '@playwright/test';
import { USERS } from '../tests/data';

async function loginSlow(page: Page) {
  await page.goto('/');
  await page.getByTestId('username').fill(USERS.slow.username);
  await page.getByTestId('password').fill(USERS.slow.password);
  await page.getByRole('button', { name: 'Login' }).click();
}

test.describe('Експеримент із механізмом очікування', () => {
  test('фіксована пауза 1000 мс [pause-1000]', async ({ page }) => {
    await loginSlow(page);
    await page.waitForTimeout(1000);
    expect(await page.locator('.inventory_item').count()).toBe(6);
  });

  test('очікувальне твердження [expect]', async ({ page }) => {
    await loginSlow(page);
    await expect(page.locator('.inventory_item')).toHaveCount(6);
  });

  test('фіксована пауза 5000 мс [pause-5000]', async ({ page }) => {
    await loginSlow(page);
    await page.waitForTimeout(5000);
    expect(await page.locator('.inventory_item').count()).toBe(6);
  });

  test('фіксована пауза 8000 мс [pause-8000]', async ({ page }) => {
    await loginSlow(page);
    await page.waitForTimeout(8000);
    expect(await page.locator('.inventory_item').count()).toBe(6);
  });
});
