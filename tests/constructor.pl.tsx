import { expect, test } from '@playwright/test';

const BUN_ID = '643d69a5c3f7b9001cfa093c';
const BUN_NAME = 'Краторная булка N-200i';
const MAIN_ID = '643d69a5c3f7b9001cfa0941';
const MAIN_NAME = 'Биокотлета из марсианской Магнолии';
const ORDER_NUMBER = '54321';

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false,
    });
    await page.goto('/');
  });

  test('добавляет булку и начинку в конструктор', async ({ page }) => {
    const constructorSection = page.locator('section').filter({
      has: page.getByRole('button', { name: 'Оформить заказ' }),
    });

    await expect(constructorSection.getByText('Выберите булки')).toHaveCount(2);
    await expect(constructorSection.getByText('Выберите начинку')).toBeVisible();

    const bunCard = page.locator('li', { hasText: BUN_NAME });
    const mainCard = page.locator('li', { hasText: MAIN_NAME });

    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(constructorSection.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(constructorSection.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    await expect(constructorSection.getByText(MAIN_NAME)).toBeVisible();
  });

  test('открывает и закрывает модальное окно ингредиента', async ({ page }) => {
    await page.getByText(BUN_NAME).click();

    const modalRoot = page.locator('#modals');
    await expect(modalRoot.getByText('Детали ингредиента')).toBeVisible();
    await expect(modalRoot.getByText(BUN_NAME)).toBeVisible();
    await expect(
      modalRoot
        .locator('li', { hasText: 'Калории, ккал' })
        .getByText('420', { exact: true })
    ).toBeVisible();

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

    const constructorSection = page.locator('section').filter({
      has: page.getByRole('button', { name: 'Оформить заказ' }),
    });

    const bunCard = page.locator('li', { hasText: BUN_NAME });
    const mainCard = page.locator('li', { hasText: MAIN_NAME });

    await bunCard.getByRole('button', { name: 'Добавить' }).click();
    await mainCard.getByRole('button', { name: 'Добавить' }).click();

    await expect(constructorSection.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(constructorSection.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    await expect(constructorSection.getByText(MAIN_NAME)).toBeVisible();

    const orderRequestPromise = page.waitForRequest(
      (req) => req.url().includes('/api/orders') && req.method() === 'POST'
    );
    await page.getByRole('button', { name: 'Оформить заказ' }).click();
    const orderRequest = await orderRequestPromise;
    expect(
      (orderRequest.postDataJSON() as { ingredients: string[] }).ingredients
    ).toEqual([BUN_ID, MAIN_ID, BUN_ID]);

    const modalRoot = page.locator('#modals');
    const orderNumberText = modalRoot.getByText(ORDER_NUMBER, { exact: true });
    await expect(orderNumberText).toBeVisible();

    await expect(constructorSection.getByText(`${BUN_NAME} (верх)`)).toBeHidden();
    await expect(constructorSection.getByText(`${BUN_NAME} (низ)`)).toBeHidden();
    await expect(constructorSection.getByText(MAIN_NAME)).toBeHidden();
    await expect(constructorSection.getByText('Выберите булки')).toHaveCount(2);
    await expect(constructorSection.getByText('Выберите начинку')).toBeVisible();

    await modalRoot.getByRole('button', { name: 'Закрыть' }).click();
    await expect(orderNumberText).toBeHidden();
  });
});
