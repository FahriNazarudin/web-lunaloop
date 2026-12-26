import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { ADD_PRODUCT, UPDATE_PRODUCT } from "./product/action-types.js";
import rootReducer from "./root-reducer.js";
import rootSaga from "./root-saga.js";

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
      serializableCheck: {
        ignoredActions: [ADD_PRODUCT, UPDATE_PRODUCT],
        ignoredActionPaths: [
          "meta.arg",
          "meta.baseQueryMeta",
          "payload.onError",
          "payload.onSuccess",
        ],
      },
    }).concat(sagaMiddleware),
  // Auth actions may carry form credentials.
  devTools: false,
});

sagaMiddleware.run(rootSaga);
