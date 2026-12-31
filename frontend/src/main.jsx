import { PhotoFilters } from "./components/common/store-photo";
import "./config/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { store } from "./store";
import { sessionRequested } from "./store/actions";
import "./index.css";

store.dispatch(sessionRequested());
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PhotoFilters />
    <App />
  </StrictMode>,
);
