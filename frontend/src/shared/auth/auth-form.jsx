import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import PasswordInput from "../../components/common/password-input";
import AuthLayout from "../../components/layout/auth-layout";
import {
  Link,
  matchPath,
  Navigate,
  useLocation,
  useSearchParams,
} from "react-router";
import { authSchemas, resetTokenSchema } from "../../schemas/auth-schema";
import { authRequested } from "../../store/auth/actions";
import { routes } from "../../utils/routes";

const screens = {
  login: {
    title: "Selamat datang kembali",
    description: "Masuk ke akun LunaLoop kamu.",
    submit: "Masuk",
  },
  register: {
    title: "Buat akun",
    description: "Buat akun LunaLoop dengan nama dan alamat email kamu.",
    submit: "Daftar",
  },
  "forgot-password": {
    title: "Lupa kata sandi?",
    description:
      "Masukkan email akunmu untuk menerima tautan atur ulang kata sandi.",
    submit: "Kirim tautan",
  },
  "reset-password": {
    title: "Kata sandi baru",
    description: "Pilih kata sandi dengan minimal 8 karakter.",
    submit: "Simpan kata sandi",
  },
};

export default function AuthForm({ mode, inDialog = false }) {
  const screen = screens[mode];
  const login = mode === "login";
  const register = mode === "register";
  const reset = mode === "reset-password";
  const { state } = useLocation();
  const fromCart = state?.from === routes.cart;
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const user = useSelector((store) => store.auth.session.user);
  const request = useSelector((store) => store.auth.request);
  const dispatch = useDispatch();
  const id = useId();
  const [validationError, setValidationError] = useState("");
  const error = validationError || (request.id === id && request.error);
  const message = request.id === id && request.message;

  if (!inDialog && user && (login || register)) {
    if (user.role === "admin")
      return <Navigate to={routes.admin.index} replace />;
    if (fromCart) return <Navigate to={routes.cart} replace />;
    if (
      state?.from === routes.order.index ||
      (typeof state?.from === "string" &&
        matchPath(routes.order.detail, state.from))
    ) {
      return <Navigate to={state.from} replace />;
    }
    return <Navigate to={routes.profile} replace />;
  }

  function submit(event) {
    event.preventDefault();
    if (request.pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const result = authSchemas[mode].safeParse(
      reset ? { ...fields, token } : fields,
    );
    if (!result.success) {
      setValidationError(result.error.issues[0].message);
      return;
    }
    setValidationError("");
    dispatch(authRequested({ id, mode, fields: result.data }));
  }

  const invalidLink = reset && !resetTokenSchema.safeParse(token).success;
  const content = (
    <>
      {invalidLink ? (
        <>
          <p className="message message-error" role="alert">
            Tautan atur ulang kata sandi tidak valid.
          </p>
          <Link className="button" to={routes.auth.forgotPassword}>
            Minta tautan baru
          </Link>
        </>
      ) : message ? (
        <>
          <p className="message message-success" role="status">
            {message}
          </p>
          <Link className="button" to={routes.auth.login}>
            Kembali ke halaman masuk
          </Link>
        </>
      ) : (
        <form
          className="stack-form grid gap-4"
          onSubmit={submit}
          noValidate
          aria-busy={request.pending}
        >
          {register ? (
            <label>
              Nama lengkap
              <input
                autoComplete="name"
                name="name"
                placeholder="Nama kamu"
                required
                maxLength={100}
              />
            </label>
          ) : null}
          {reset ? null : (
            <label>
              Alamat email
              <input
                type="email"
                autoComplete="email"
                name="email"
                placeholder="nama@email.com"
                required
                autoFocus={inDialog}
                maxLength={254}
              />
            </label>
          )}
          {login || register || reset ? (
            <PasswordInput
              id={`${id}-password`}
              isLogin={login}
              label={reset ? "Kata sandi baru" : "Kata sandi"}
            />
          ) : null}
          {reset ? (
            <label>
              Ulangi kata sandi
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
              />
            </label>
          ) : null}
          {login ? (
            <Link
              className="text-link forgot-link"
              to={routes.auth.forgotPassword}
            >
              Lupa kata sandi?
            </Link>
          ) : null}
          {error ? (
            <p className="message message-error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="button" disabled={request.pending}>
            {request.pending ? "Memproses…" : screen.submit}
          </button>
        </form>
      )}
      {message || invalidLink ? null : (
        <p className="account-footer">
          {login ? (
            <>
              Belum punya akun?{" "}
              <Link
                className="text-link"
                to={routes.auth.register}
                state={fromCart ? state : undefined}
              >
                Daftar
              </Link>
            </>
          ) : register ? (
            <>
              Sudah punya akun?{" "}
              <Link
                className="text-link"
                to={routes.auth.login}
                state={fromCart ? state : undefined}
              >
                Masuk
              </Link>
            </>
          ) : (
            <Link className="text-link" to={routes.auth.login}>
              Kembali ke halaman masuk
            </Link>
          )}
        </p>
      )}
    </>
  );

  if (inDialog) return content;
  return (
    <AuthLayout title={screen.title} description={screen.description}>
      {content}
    </AuthLayout>
  );
}
