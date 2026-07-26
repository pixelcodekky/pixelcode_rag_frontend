import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export type ToastTone = "info" | "success" | "error" | "warning";

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
}

interface UiState {
  toasts: Toast[];
  isSidebarOpen: boolean;
}

const initialState: UiState = {
  toasts: [],
  isSidebarOpen: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toastShown: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
      },
      prepare(message: string, tone: ToastTone = "info") {
        return { payload: { id: nanoid(), message, tone } };
      },
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    sidebarToggled(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
  },
});

export const { toastShown, toastDismissed, sidebarToggled } = uiSlice.actions;
export default uiSlice.reducer;
