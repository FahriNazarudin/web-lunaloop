import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en/translation.json" with { type: "json" };
import id from "../locales/id/translation.json" with { type: "json" };

function savedLanguage() {
  try {
    const saved =
      localStorage.getItem("language") ??
      localStorage.getItem("lunaloop.nav-language");
    return saved === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

i18n.on("languageChanged", (language) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
    const title = document.querySelector("title[data-store]");
    if (title) title.textContent = i18n.t("common.siteTitle");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", i18n.t("common.siteDescription"));
  }
  try {
    localStorage.setItem("language", language);
  } catch {
    // Switching languages still works if storage is blocked.
  }
});

i18n.use(initReactI18next).init({
  resources: {
    id: { translation: id },
    en: { translation: en },
  },
  lng: savedLanguage(),
  supportedLngs: ["id", "en"],
  fallbackLng: "id",
  interpolation: { escapeValue: false },
});

export default i18n;
