import { useState } from "react";

const storageKey = "lunaloop.nav-language";

export function useNavLanguage() {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === "en" ? "en" : "id";
    } catch {
      return "id";
    }
  });

  function selectLanguage(code) {
    setLanguage(code);
    try {
      localStorage.setItem(storageKey, code);
    } catch {
      // The selection still works when storage is unavailable.
    }
  }

  return [language, selectLanguage];
}
