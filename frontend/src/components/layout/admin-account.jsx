import { useTranslation } from "react-i18next";
import AccountButton from "./navbar/account-button";
import LanguageButton from "./navbar/language-button";

export default function AdminAccount() {
  const { t } = useTranslation();
  const copy = t("nav.account", { returnObjects: true });
  const menu = t("admin.menu");

  return (
    <nav
      className="admin-header-controls store-nav flex shrink-0 items-center gap-2 [--store-nav-panel-right:0.75rem] sm:[--store-nav-panel-right:1.25rem]"
      aria-label={menu}
    >
      <LanguageButton />
      <AccountButton
        role="admin"
        labels={{ ...copy, menu }}
        showLinks={false}
      />
    </nav>
  );
}
