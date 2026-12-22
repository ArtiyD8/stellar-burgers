import { fetchIngredients, ingredientsReducer } from './ingredientsSlice';

import type { TIngredient } from '@utils-types';

const mockIngredients: TIngredient[] = [
  {
    _id: '643d69a5c3f7b9001cfa093c',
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
  },
  {
    _id: '643d69a5c3f7b9001cfa0941',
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
  },
];

describe('ingredientsReducer', () => {
  const initialState = {
    items: [],
    isLoading: false,
    error: null,
  };

  it('возвращает начальное состояние для неизвестного экшена', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual(
      initialState
    );
  });

  it('устанавливает isLoading при fetchIngredients.pending', () => {
    const state = ingredientsReducer(
      { ...initialState, error: { message: 'Ошибка' } },
      fetchIngredients.pending('request-id', undefined)
    );

    expect(state).toEqual({
      items: [],
      isLoading: true,
      error: null,
    });
  });

  it('сохраняет ингредиенты и сбрасывает isLoading при fetchIngredients.fulfilled', () => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.fulfilled(mockIngredients, 'request-id', undefined)
    );

    expect(state).toEqual({
      items: mockIngredients,
      isLoading: false,
      error: null,
    });
  });

  it('сохраняет ошибку и сбрасывает isLoading при fetchIngredients.rejected', () => {
    const error = new Error('Ошибка загрузки');
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.rejected(error, 'request-id', undefined)
    );

    expect(state.isLoading).toBe(false);
    expect(state.items).toEqual([]);
    expect(state.error?.message).toBe('Ошибка загрузки');
  });
});
