import { getFeedsApi, getOrdersApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { RootState } from '@services/store';
import type { TFeedState, TOrder, TOrdersData } from '@utils-types';

type TFeedSliceState = TFeedState & {
  userOrders: TOrder[];
  isUserOrdersLoading: boolean;
};

const initialState: TFeedSliceState = {
  orders: [],
  total: 0,
  totalToday: 0,
  userOrders: [],
  isLoading: false,
  isUserOrdersLoading: false,
  error: null,
};

export const fetchFeeds = createAsyncThunk(
  'feed/fetchAll',
  async (): Promise<TOrdersData> => await getFeedsApi()
);

export const fetchUserOrders = createAsyncThunk(
  'feed/fetchUserOrders',
  async (): Promise<TOrder[]> => await getOrdersApi()
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.isUserOrdersLoading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.isUserOrdersLoading = false;
        state.userOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.isUserOrdersLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить историю заказов';
      });
  },
});

export const selectFeedOrders = (state: RootState): TOrder[] => state.feed.orders;

export const selectFeedState = (state: RootState): TFeedState => state.feed;

export const selectUserOrders = (state: RootState): TOrder[] => state.feed.userOrders;

export const feedReducer = feedSlice.reducer;
