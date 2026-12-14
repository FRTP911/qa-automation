import { test, expect } from '@playwright/test';
import { USERS } from './data';

test.describe('Бічне меню (індивідуальне завдання)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('меню відкривається та містить очікувані пункти', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Menu' }).click();

    const nav = page.getByRole('navigation');
    await expect(nav).toBeVisible();

    await expect(nav.getByRole('button')).toHaveCount(4);
    await expect(nav.getByRole('link')).toHaveCount(1);

    await expect(page.getByTestId('inventory-sidebar-link')).toHaveText(
      'All Items',
    );
    await expect(page.getByTestId('dynamic-catalog-sidebar-link')).toHaveText(
      'Dynamic Catalog',
    );
    await expect(page.getByTestId('about-sidebar-link')).toHaveText('About');
    await expect(page.getByTestId('logout-sidebar-link')).toHaveText('Logout');
    await expect(page.getByTestId('reset-sidebar-link')).toHaveText(
      'Reset App State',
    );
  });

  test('вихід через Logout повертає на сторінку входу', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page).not.toHaveURL(/inventory/);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByTestId('username')).toBeVisible();
  });
});
