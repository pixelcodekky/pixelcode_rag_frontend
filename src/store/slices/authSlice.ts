import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Tracks only WHETHER we're authenticated, never the key value.
 * The key itself lives in src/lib/keyStore.ts, deliberately outside Redux.
 */
interface AuthState {
  isUnlocked: boolean;
  lastAuthError: string | null;
}

const initialState: AuthState = {
  isUnlocked: false,
  lastAuthError: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    unlocked(state) {
      state.isUnlocked = true;
      state.lastAuthError = null;
    },
    locked(state, action: PayloadAction<string | null>) {
      state.isUnlocked = false;
      state.lastAuthError = action.payload;
    },
  },
});

export const { unlocked, locked } = authSlice.actions;
export default authSlice.reducer;
