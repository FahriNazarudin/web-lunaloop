import { useTranslation } from "react-i18next";
import AccountButton from "./navbar/account-button";
import LanguageButton from "./navbar/language-button";

export default function AdminAccount() {
  const { t } = useTranslation();
  const copy = t("nav.account", { returnObjects: true });
  const menu = t("admin.menu");

  return (
    <nav
      className="flex shrink-0 items-center gap-2 [--panel-right:0.75rem] sm:[--panel-right:1.25rem]"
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
