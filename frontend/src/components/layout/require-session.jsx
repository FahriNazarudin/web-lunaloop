import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { statusClasses } from "../common/status";
import { buttonClasses } from "../common/button";
import { Navigate, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { selectSession } from "@/store/auth/selector";
import Status from "../common/status";
import { routes } from "../../utils/routes";

export default function RequireSession({
  children,
  admin = false,
  customer = false,
}) {
  const { t } = useTranslation();
  const { user, loading, error } = useSelector(selectSession);
  const { pathname } = useLocation();
  if (loading)
    return (
      <div className="px-6 pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
        <Status>{t("common.loadingAccount")}</Status>
      </div>
    );
  if (error)
    return (
      <div className="px-6 pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
        <p className={statusClasses("error")} role="alert">
          {translateMessage(t, error)}
        </p>
        <button
          className={buttonClasses("outline")}
          onClick={() => window.location.reload()}
        >
          {t("common.retry")}
        </button>
      </div>
    );
  if (!user)
    return (
      <Navigate to={routes.auth.login} state={{ from: pathname }} replace />
    );
  if (admin && user.role !== "admin")
    return <Navigate to={routes.profile} replace />;
  if (customer && user.role === "admin")
    return <Navigate to={routes.admin.index} replace />;
  return children;
}
