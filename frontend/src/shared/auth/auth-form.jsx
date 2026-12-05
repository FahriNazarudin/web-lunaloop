import { statusClasses } from "../../components/common/status";
import Button from "../../components/common/button";
import Input from "../../components/common/input";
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
  const {
    session: { user },
    request,
  } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const id = useId();
  const [validationIssue, setValidationIssue] = useState(null);
  const error =
    validationIssue?.message || (request.id === id && request.error);
  const errorId = `${id}-error`;
  const message = request.id === id && request.message;

  function fieldError(name) {
    if (validationIssue?.path[0] !== name) return {};
    return { "aria-invalid": true, "aria-describedby": errorId };
  }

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
      setValidationIssue(result.error.issues[0]);
      return;
    }
    setValidationIssue(null);
    dispatch(authRequested({ id, mode, fields: result.data }));
  }

  const invalidLink = reset && !resetTokenSchema.safeParse(token).success;
  const content = (
    <>
      {invalidLink ? (
        <>
          <p className={statusClasses("error")} role="alert">
            Tautan atur ulang kata sandi tidak valid.
          </p>
          <Button className="!w-full" to={routes.auth.forgotPassword}>
            Minta tautan baru
          </Button>
        </>
      ) : message ? (
        <>
          <p className={statusClasses("success")} role="status">
            {message}
          </p>
          <Button className="!w-full" to={routes.auth.login}>
            Kembali ke halaman masuk
          </Button>
        </>
      ) : (
        <form
          className="grid gap-5"
          onSubmit={submit}
          noValidate
          aria-busy={request.pending}
        >
          {register ? (
            <label className="grid gap-1.5 text-sm font-semibold">
              Nama lengkap
              <Input
                autoComplete="name"
                name="name"
                placeholder="Nama kamu"
                required
                maxLength={100}
                {...fieldError("name")}
              />
            </label>
          ) : null}
          {reset ? null : (
            <label className="grid gap-1.5 text-sm font-semibold">
              Alamat email
              <Input
                type="email"
                autoComplete="email"
                name="email"
                placeholder="nama@email.com"
                required
                autoFocus={inDialog}
                maxLength={254}
                {...fieldError("email")}
              />
            </label>
          )}
          {login || register || reset ? (
            <PasswordInput
              isLogin={login}
              label={reset ? "Kata sandi baru" : "Kata sandi"}
              placeholder={login ? "Kata sandi akunmu" : "Minimal 8 karakter"}
              {...fieldError("password")}
            />
          ) : null}
          {reset ? (
            <PasswordInput
              name="confirmPassword"
              label="Ulangi kata sandi"
              {...fieldError("confirmPassword")}
            />
          ) : null}
          {error ? (
            <p id={errorId} className="text-sm text-error-text" role="alert">
              {error}
            </p>
          ) : null}
          {login ? (
            <Link
              className="font-semibold underline underline-offset-4 -my-2 inline-flex min-h-11 items-center justify-self-end text-sm"
              to={routes.auth.forgotPassword}
            >
              Lupa kata sandi?
            </Link>
          ) : null}
          <Button className="!w-full" type="submit" disabled={request.pending}>
            {request.pending ? "Memproses…" : screen.submit}
          </Button>
        </form>
      )}
      {message || invalidLink ? null : (
        <p className="mt-5 text-center text-sm text-muted auth-links">
          {login ? (
            <>
              Belum punya akun?{" "}
              <Link
                className="font-semibold underline underline-offset-4"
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
                className="font-semibold underline underline-offset-4"
                to={routes.auth.login}
                state={fromCart ? state : undefined}
              >
                Masuk
              </Link>
            </>
          ) : (
            <Link
              className="font-semibold underline underline-offset-4"
              to={routes.auth.login}
            >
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
