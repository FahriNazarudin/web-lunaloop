import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import auth from "./auth/reducers";
import authSaga from "./auth/sagas";

const saga = createSagaMiddleware();

export const store = configureStore({
  reducer: { auth },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(saga),
  // Auth actions may carry form credentials.
  devTools: false,
});

saga.run(authSaga);
