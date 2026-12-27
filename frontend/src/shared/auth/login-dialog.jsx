import { useTranslation } from "react-i18next";
import { lazy, Suspense } from "react";
import Modal from "../../components/common/modal";
import Status from "../../components/common/status";

const AuthForm = lazy(() => import("./auth-form"));

export default function LoginDialog({ onDismiss }) {
  const { t } = useTranslation();
  return (
    <Modal
      className="max-tablet:inset-x-0 max-tablet:bottom-0 max-tablet:top-auto max-tablet:m-0 max-tablet:w-full max-tablet:max-w-none max-tablet:rounded-b-none max-tablet:rounded-t-3xl max-tablet:!px-5 max-tablet:!py-8"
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
