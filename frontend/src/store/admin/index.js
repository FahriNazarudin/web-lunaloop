import { createSlice } from "@reduxjs/toolkit";
import { call, put, takeLatest } from "redux-saga/effects";
import axiosInstance from "../../api-backend/axios-instance";

const admin = createSlice({
  name: "admin",
  initialState: { dashboard: {} },
  reducers: {
    getDashboard(state, { payload: key }) {
      state.dashboard = { key };
    },
    dashboardLoaded(state, { payload }) {
      if (state.dashboard.key === payload.key) state.dashboard = payload;
    },
  },
});

export const { getDashboard } = admin.actions;
export default admin.reducer;

function* loadDashboard({ payload: key }) {
  const controller = new AbortController();
  try {
    const data = yield call(
      [axiosInstance, axiosInstance.get],
      "/admin/dashboard",
      {
        requiresAuth: true,
        signal: controller.signal,
      },
    );
    yield put(admin.actions.dashboardLoaded({ key, data }));
  } catch (error) {
    yield put(admin.actions.dashboardLoaded({ key, error: error.message }));
  } finally {
    controller.abort();
  }
}

export function* adminSaga() {
  yield takeLatest(getDashboard.type, loadDashboard);
}
