import { useTranslation } from "react-i18next";
import { lazy, Suspense } from "react";
import Modal from "../../components/common/modal";
import Status from "../../components/common/status";

const AuthForm = lazy(() => import("./auth-form"));

export default function LoginDialog({ onDismiss }) {
  const { t } = useTranslation();
  return (
    <Modal
      className="auth-login-dialog"
      title={t("auth.dialog")}
      description={t("auth.dialogHint")}
      onDismiss={onDismiss}
    >
      <Suspense fallback={<Status>{t("auth.loading")}</Status>}>
        <AuthForm mode="login" inDialog />
      </Suspense>
    </Modal>
  );
}
