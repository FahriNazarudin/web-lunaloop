import { lazy, Suspense, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const AuthForm = lazy(() => import("./auth-form"));

export default function LoginDialog({ onDismiss }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="account-card login-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <h2 id={titleId}>Masuk ke akunmu</h2>
      <p id={descriptionId} className="page-intro">
        Masuk untuk menyimpan produk ke keranjang.
      </p>
      <Suspense fallback={<p role="status">Memuat formulir…</p>}>
        <AuthForm mode="login" inDialog />
      </Suspense>
      <button
        type="button"
        className="login-dialog-close"
        aria-label="Tutup pop-up login"
        onClick={onDismiss}
      >
        <X size={22} aria-hidden="true" />
      </button>
    </dialog>
  );
}
