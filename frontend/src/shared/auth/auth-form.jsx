import { zodResolver } from "@hookform/resolvers/zod";
import { statusClasses } from "../../components/common/status";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { TextInput } from "@/components/ui/form-text-input";
import { useId } from "react";
import { useNavLanguage } from "../../hooks/use-nav-language";
import { authText } from "./auth-copy";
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
    title: "Selamat datang",
    description: "Masuk ke akun LunaLoop kamu.",
    submit: "Masuk",
    prompt: "Belum punya akun?",
    alternate: "Daftar",
  },
  register: {
    title: "Buat akun",
    description: "Daftar dengan nama dan email kamu.",
    submit: "Daftar",
    prompt: "Sudah punya akun?",
    alternate: "Masuk",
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
  const registering = mode === "register";
  const reset = mode === "reset-password";
  const [navLanguage, selectLanguage] = useNavLanguage();
  const language = inDialog ? "id" : navLanguage;
  const t = (text) => authText(language, text);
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
  const error = request.id === id && request.error;
  const message = request.id === id && request.message;

  if (!inDialog && user && (login || registering)) {
    if (user.role === "admin")
      return <Navigate to={routes.admin.index} replace />;
    if (fromCart) return <Navigate to={routes.cart} replace />;
    if (
      state?.from === routes.order.index ||
      (typeof state?.from === "string" &&
        (matchPath(routes.order.detail, state.from) ||
          matchPath(routes.order.thankYou, state.from)))
    ) {
      return <Navigate to={state.from} replace />;
    }
    return <Navigate to={routes.profile} replace />;
  }

  function submit(fields) {
    if (request.pending) return;
    dispatch(authRequested({ id, mode, fields }));
  }

  const invalidLink = reset && !resetTokenSchema.safeParse(token).success;
  const content = (
    <>
      {invalidLink ? (
        <>
          <p className={statusClasses("error")} role="alert">
            {t("Tautan atur ulang kata sandi tidak valid.")}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.forgotPassword}>
              {t("Minta tautan baru")}
            </Link>
          </Button>
        </>
      ) : message ? (
        <>
          <p className={statusClasses("success")} role="status">
            {t(message)}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.login} state={state}>
              {t("Kembali ke halaman masuk")}
            </Link>
          </Button>
        </>
      ) : (
        <Form
          key={reset ? token : mode}
          className={
            !inDialog && (login || registering)
              ? "grid min-h-[19.25rem] content-between gap-5"
              : "grid gap-5"
          }
          onSubmit={submit}
          useFormProps={{
            resolver: zodResolver(authSchemas[mode]),
            mode: registering ? "onTouched" : "onSubmit",
            defaultValues: reset ? { token } : undefined,
          }}
          aria-busy={request.pending}
        >
          {({ register, formState: { errors } }) => (
            <>
              <FieldGroup>
                {registering ? (
                  <div className="grid grid-cols-2 gap-3">
                    <TextInput
                      label={t("Nama depan")}
                      autoComplete="given-name"
                      placeholder={t("Nama depan")}
                      mandatory
                      maxLength={100}
                      error={t(errors.firstName?.message)}
                      {...register("firstName", { deps: "lastName" })}
                    />
                    <TextInput
                      label={t("Nama belakang")}
                      autoComplete="family-name"
                      placeholder={t("Nama belakang")}
                      mandatory
                      maxLength={100}
                      error={t(errors.lastName?.message)}
                      {...register("lastName")}
                    />
                  </div>
                ) : null}
                {reset ? null : (
                  <TextInput
                    label={t("Alamat email")}
                    type="email"
                    autoComplete={login ? "username" : "email"}
                    placeholder={
                      language === "en" ? "you@example.com" : "nama@email.com"
                    }
                    mandatory
                    autoFocus={inDialog}
                    maxLength={254}
                    error={t(errors.email?.message)}
                    {...register("email")}
                  />
                )}
                {login || registering || reset ? (
                  <PasswordInput
                    isLogin={login}
                    language={language}
                    label={t(reset ? "Kata sandi baru" : "Kata sandi")}
                    placeholder={
                      registering
                        ? t("Minimal 8 karakter")
                        : login && !inDialog
                          ? t("Kata sandi akunmu")
                          : undefined
                    }
                    error={t(errors.password?.message)}
                    {...register("password")}
                  />
                ) : null}
                {reset ? (
                  <PasswordInput
                    language={language}
                    label={t("Ulangi kata sandi")}
                    error={t(errors.confirmPassword?.message)}
                    {...register("confirmPassword")}
                  />
                ) : null}
              </FieldGroup>
              {error && Object.keys(errors).length === 0 ? (
                <p
                  className="break-anywhere text-sm text-error-text"
                  role="alert"
                >
                  {t(error)}
                </p>
              ) : null}
              {login ? (
                <Link
                  className={
                    inDialog
                      ? "-my-3 inline-flex min-h-11 items-center justify-self-end text-sm font-medium underline underline-offset-4"
                      : "-my-2 inline-flex min-h-11 items-center justify-self-end text-sm font-semibold underline underline-offset-4"
                  }
                  to={routes.auth.forgotPassword}
                  state={state}
                >
                  {t("Lupa kata sandi?")}
                </Link>
              ) : null}
              <Button
                className="min-h-11 w-full"
                type="submit"
                disabled={request.pending}
              >
                {t(request.pending ? "Memproses…" : screen.submit)}
              </Button>
            </>
          )}
        </Form>
      )}
      {message || invalidLink ? null : (
        <p className="mt-5 text-center text-sm text-muted auth-links">
          {screen.prompt && `${t(screen.prompt)} `}
          <Link
            className="font-semibold underline underline-offset-4"
            to={login ? routes.auth.register : routes.auth.login}
            state={state}
          >
            {t(screen.alternate ?? "Kembali ke halaman masuk")}
          </Link>
        </p>
      )}
    </>
  );

  if (inDialog) return content;
  return (
    <AuthLayout
      title={t(screen.title)}
      description={t(screen.description)}
      mode={mode}
      routeState={state}
      language={language}
      selectLanguage={selectLanguage}
    >
      {content}
    </AuthLayout>
  );
}
