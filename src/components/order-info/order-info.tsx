import { OrderInfoUI, Preloader } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { selectFeedOrders, selectUserOrders } from '@services/slices/feedSlice';
import { selectIngredients } from '@services/slices/ingredientsSlice';
import {
  clearCurrentOrder,
  fetchOrderByNumber,
  selectCurrentOrder,
} from '@services/slices/orderSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams();
  const dispatch = useDispatch();
  const orderNumber = Number(number);

  const feedOrders = useSelector(selectFeedOrders);
  const userOrders = useSelector(selectUserOrders);
  const currentOrder = useSelector(selectCurrentOrder);
  const ingredients = useSelector(selectIngredients);

  const orderData = useMemo(() => {
    const existing =
      feedOrders.find((item) => item.number === orderNumber) ??
      userOrders.find((item) => item.number === orderNumber);
    if (existing) {
      return existing;
    }
    if (currentOrder?.number === orderNumber) {
      return currentOrder;
    }
    return null;
  }, [feedOrders, userOrders, currentOrder, orderNumber]);

  useEffect(() => {
    if (!orderData && !Number.isNaN(orderNumber)) {
      void dispatch(fetchOrderByNumber(orderNumber));
    }
    return (): void => {
      dispatch(clearCurrentOrder());
    };
  }, [dispatch, orderNumber]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
