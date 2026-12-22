import { expect, test } from '@playwright/test';

const BUN_NAME = 'Краторная булка N-200i';
const MAIN_NAME = 'Биокотлета из марсианской Магнолии';
const ORDER_NUMBER = '54321';

test.describe('add ingredients to constructor works correctly', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false,
    });
    await page.goto('/');
  });

  test('добавляет булку и начинку в конструктор', async ({ page }) => {
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    const mainCard = page.locator('li', { hasText: MAIN_NAME });

    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(page.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(page.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    await expect(page.locator('section').nth(1).getByText(MAIN_NAME)).toBeVisible();
  });

  test('открывает и закрывает модальное окно ингредиента', async ({ page }) => {
    await page.getByText(BUN_NAME).click();

    const modalRoot = page.locator('#modals');
    await expect(modalRoot.getByText('Детали ингредиента')).toBeVisible();
    await expect(modalRoot.getByText(BUN_NAME)).toBeVisible();
    await expect(modalRoot.getByText('420')).toBeVisible();

    await modalRoot.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modalRoot.getByText('Детали ингредиента')).toBeHidden();

    await page.getByText(BUN_NAME).click();
    await expect(modalRoot.getByText('Детали ингредиента')).toBeVisible();

    await page.mouse.click(10, 10);
    await expect(modalRoot.getByText('Детали ингредиента')).toBeHidden();
  });

  test('оформляет заказ и очищает конструктор', async ({ page, context }) => {
    await page.routeFromHAR('tests/hars/user.har', {
      url: '**/api/auth/user',
      update: false,
    });
    await page.routeFromHAR('tests/hars/order.har', {
      url: '**/api/orders',
      update: false,
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer fake-access-token',
        url: 'http://localhost:4000',
      },
    ]);
    await page.addInitScript(() => {
      window.localStorage.setItem('refreshToken', 'fake-refresh-token');
    });

    await page.reload();

    const bunCard = page.locator('li', { hasText: BUN_NAME });
    const mainCard = page.locator('li', { hasText: MAIN_NAME });

    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modalRoot = page.locator('#modals');
    await expect(modalRoot.getByText(ORDER_NUMBER)).toBeVisible();

    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();

    await modalRoot.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modalRoot.getByText(ORDER_NUMBER)).toBeHidden();
  });
});
