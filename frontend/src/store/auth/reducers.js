import { createSlice } from "@reduxjs/toolkit";

const auth = createSlice({
  name: "auth",
  initialState: {
    session: { user: null, loading: true, error: "" },
    request: { id: null, pending: false, error: "", message: "" },
  },
  reducers: {
    sessionRequested() {},
    sessionChecked(state, { payload }) {
      if (state.session.loading) state.session = { ...payload, loading: false };
    },
    authRequested(state, { payload: { id } }) {
      if (!state.request.pending) {
        state.request = { id, pending: true, error: "", message: "" };
      }
    },
    authSucceeded(state, { payload: { mode, data } }) {
      state.request.pending = false;
      state.request.message = data?.message ?? "";
      if (mode !== "forgot-password") {
        const user = mode === "login" || mode === "register" ? data : null;
        state.session = { user, loading: false, error: "" };
      }
    },
    authFailed(state, { payload }) {
      state.request.pending = false;
      state.request.error = payload;
    },
  },
});

export const {
  sessionRequested,
  sessionChecked,
  authRequested,
  authSucceeded,
  authFailed,
} = auth.actions;
export default auth.reducer;
