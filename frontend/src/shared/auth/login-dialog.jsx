import { lazy, Suspense } from "react";
import Modal from "../../components/common/modal";
import Status from "../../components/common/status";

const AuthForm = lazy(() => import("./auth-form"));

export default function LoginDialog({ onDismiss }) {
  return (
    <Modal
      className="auth-login-dialog"
      title="Masuk ke akunmu"
      description="Masuk untuk menyimpan produk ke keranjang."
      onDismiss={onDismiss}
    >
      <Suspense fallback={<Status>Memuat formulir…</Status>}>
        <AuthForm mode="login" inDialog />
      </Suspense>
    </Modal>
  );
}
