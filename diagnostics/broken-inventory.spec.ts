import { test, expect } from '@playwright/test';
import { USERS } from '../tests/data';

test('intentionally broken inventory count', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(USERS.standard.username);
  await page.getByTestId('password').fill(USERS.standard.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/inventory\.html/);

  // Навмисна помилка: у каталозі 6 товарів, а очікуємо 7.
  await expect(page.locator('.inventory_item')).toHaveCount(7);
});
