import {
  addIngredient,
  clearConstructor,
  constructorReducer,
  moveIngredient,
  removeIngredient,
} from './constructorSlice';
import { createOrder } from './orderSlice';

import type { TConstructorIngredient, TIngredient, TOrder } from '@utils-types';

const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: 'https://code.s3.yandex.net/react/code/bun-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png',
};

const secondBun: TIngredient = {
  ...bun,
  _id: 'bun-2',
  name: 'Флюоресцентная булка R2-D3',
  price: 988,
};

const rawMainIngredient: TIngredient = {
  _id: 'main-1',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 242,
  calories: 4242,
  price: 424,
  image: 'https://code.s3.yandex.net/react/code/meat-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png',
};

const mainIngredient: TConstructorIngredient = {
  ...rawMainIngredient,
  id: 'instance-1',
};

const secondMainIngredient: TConstructorIngredient = {
  ...rawMainIngredient,
  id: 'instance-2',
};

const sauceIngredient: TConstructorIngredient = {
  _id: 'sauce-1',
  id: 'instance-3',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'https://code.s3.yandex.net/react/code/sauce-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-02-large.png',
};

const cheeseIngredient: TConstructorIngredient = {
  _id: 'main-2',
  id: 'instance-4',
  name: 'Сыр с астероидной плесенью',
  type: 'main',
  proteins: 84,
  fat: 48,
  carbohydrates: 420,
  calories: 3377,
  price: 4142,
  image: 'https://code.s3.yandex.net/react/code/cheese.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/cheese-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/cheese-large.png',
};

const mockOrder: TOrder = {
  _id: 'order-1',
  status: 'done',
  name: 'Space бургер',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  number: 12345,
  ingredients: [bun._id, mainIngredient._id, bun._id],
};

describe('constructorReducer', () => {
  const initialState = {
    bun: null,
    ingredients: [],
  };

  it('возвращает начальное состояние для неизвестного экшена', () => {
    expect(constructorReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual(
      initialState
    );
  });

  it('добавляет и заменяет булку', () => {
    const firstState = constructorReducer(initialState, addIngredient(bun));
    expect(firstState.bun?._id).toBe(bun._id);
    expect(firstState.bun?.id).toBeTruthy();

    const replacedState = constructorReducer(firstState, addIngredient(secondBun));
    expect(replacedState.bun?._id).toBe(secondBun._id);
    expect(replacedState.ingredients).toEqual([]);
  });

  it('добавляет две одинаковые начинки с разными уникальными id', () => {
    const firstState = constructorReducer(
      initialState,
      addIngredient(rawMainIngredient)
    );
    const secondState = constructorReducer(firstState, addIngredient(rawMainIngredient));

    expect(secondState.ingredients).toHaveLength(2);
    expect(secondState.ingredients[0]._id).toBe(rawMainIngredient._id);
    expect(secondState.ingredients[1]._id).toBe(rawMainIngredient._id);
    expect(secondState.ingredients[0].id).toBeTruthy();
    expect(secondState.ingredients[1].id).toBeTruthy();
    expect(secondState.ingredients[0].id).not.toBe(secondState.ingredients[1].id);
  });

  it('удаляет нужный ингредиент по id', () => {
    const filledState = {
      bun: null,
      ingredients: [mainIngredient, secondMainIngredient],
    };

    const withoutFirst = constructorReducer(
      filledState,
      removeIngredient(mainIngredient.id)
    );
    expect(withoutFirst.ingredients).toEqual([secondMainIngredient]);

    const withoutSecond = constructorReducer(
      filledState,
      removeIngredient(secondMainIngredient.id)
    );
    expect(withoutSecond.ingredients).toEqual([mainIngredient]);
  });

  it('меняет порядок ингредиентов при корректных индексах', () => {
    const state = constructorReducer(
      {
        bun: null,
        ingredients: [mainIngredient, sauceIngredient, cheeseIngredient],
      },
      moveIngredient({ from: 0, to: 2 })
    );

    expect(state.ingredients).toEqual([
      sauceIngredient,
      cheeseIngredient,
      mainIngredient,
    ]);
  });

  it('не меняет порядок при некорректных индексах', () => {
    const filledState = { bun: null, ingredients: [mainIngredient, sauceIngredient] };
    const state = constructorReducer(filledState, moveIngredient({ from: 0, to: 5 }));

    expect(state).toEqual(filledState);
  });

  it('очищает конструктор при clearConstructor', () => {
    const state = constructorReducer(
      { bun: { ...bun, id: 'bun-instance' }, ingredients: [mainIngredient] },
      clearConstructor()
    );

    expect(state).toEqual(initialState);
  });

  it('очищает конструктор при createOrder.fulfilled', () => {
    const state = constructorReducer(
      { bun: { ...bun, id: 'bun-instance' }, ingredients: [mainIngredient] },
      createOrder.fulfilled(mockOrder, 'request-id', [bun._id, mainIngredient._id])
    );

    expect(state).toEqual(initialState);
  });
});
