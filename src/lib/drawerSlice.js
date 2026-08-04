// src/lib/drawerSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  open: false,
  selectedItem: null,
  dealModalOpen: false,
  activeDeal: null,
};

export const drawerSlice = createSlice({
  name: "drawer",
  initialState,
  reducers: {
    openDrawer: (state, action) => {
      state.open = true;
      state.selectedItem = action.payload; // payload is the item object
    },
    closeDrawer: (state) => {
      state.open = false;
      state.selectedItem = null;
    },
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
    openDealModal: (state, action) => {
      state.dealModalOpen = true;
      state.activeDeal = action.payload;
    },
    closeDealModal: (state) => {
      state.dealModalOpen = false;
      state.activeDeal = null;
    },
  },
});

export const {
  openDrawer,
  closeDrawer,
  setSelectedItem,
  openDealModal,
  closeDealModal,
} = drawerSlice.actions;
export default drawerSlice.reducer;
