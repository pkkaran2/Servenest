import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OrderState {
  userOrders: any[];
  adminOrders: any[];
  loading: boolean;
}

const initialState: OrderState = {
  userOrders: [],
  adminOrders: [],
  loading: false,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setUserOrders: (state, action: PayloadAction<any[]>) => {
      state.userOrders = action.payload;
    },
    setAdminOrders: (state, action: PayloadAction<any[]>) => {
      state.adminOrders = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setUserOrders, setAdminOrders, setLoading } = orderSlice.actions;
export default orderSlice.reducer;
