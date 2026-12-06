import { useNavLanguage } from "../../hooks/use-nav-language";
import AccountButton from "./navbar/account-button";
import LanguageButton from "./navbar/language-button";

const labels = {
  id: {
    language: "Bahasa",
    menu: "Menu admin",
    logout: "Logout",
    pending: "Memproses…",
  },
  en: {
    language: "Language",
    menu: "Admin menu",
    logout: "Logout",
    pending: "Signing out…",
  },
};

export default function AdminAccount() {
  const [language, selectLanguage] = useNavLanguage();
  const copy = labels[language];

  return (
    <div
      className="admin-header-controls store-nav flex shrink-0 items-center gap-2 [--store-nav-panel-right:1rem] sm:[--store-nav-panel-right:1.25rem]"
      lang={language}
    >
      <LanguageButton
        language={language}
        label={copy.language}
        onSelect={selectLanguage}
      />
      <AccountButton role="admin" labels={copy} showLinks={false} />
    </div>
  );
}
