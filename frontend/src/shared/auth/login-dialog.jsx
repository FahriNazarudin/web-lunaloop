import { lazy, Suspense } from "react";
import Modal from "../../components/common/modal";

const AuthForm = lazy(() => import("./auth-form"));

export default function LoginDialog({ onDismiss }) {
  return (
    <Modal
      className="account-card"
      title="Masuk ke akunmu"
      description="Masuk untuk menyimpan produk ke keranjang."
      onDismiss={onDismiss}
    >
      <Suspense fallback={<p role="status">Memuat formulir…</p>}>
        <AuthForm mode="login" inDialog />
      </Suspense>
    </Modal>
  );
}
