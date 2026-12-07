import { zodResolver } from "@hookform/resolvers/zod";
import { statusClasses } from "../../components/common/status";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { TextInput } from "@/components/ui/text-input";
import { useId } from "react";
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

const accountShowcaseImage = {
  src: "/images/942519c7-268a-49d7-9b1e-c55ca0e34123.png",
  width: 1586,
  height: 992,
  className: "object-[60%_center]",
};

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
  const registering = mode === "register";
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
  const error = request.id === id && request.error;
  const message = request.id === id && request.message;

  if (!inDialog && user && (login || registering)) {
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
            Tautan atur ulang kata sandi tidak valid.
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.forgotPassword}>Minta tautan baru</Link>
          </Button>
        </>
      ) : message ? (
        <>
          <p className={statusClasses("success")} role="status">
            {message}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.login}>Kembali ke halaman masuk</Link>
          </Button>
        </>
      ) : (
        <Form
          key={reset ? token : mode}
          className="grid gap-5"
          onSubmit={submit}
          useFormProps={{
            resolver: zodResolver(authSchemas[mode]),
            defaultValues: reset ? { token } : undefined,
          }}
          aria-busy={request.pending}
        >
          {({ register, formState: { errors } }) => (
            <>
              <FieldGroup>
                {registering ? (
                  <TextInput
                    label="Nama lengkap"
                    autoComplete="name"
                    placeholder="Nama kamu"
                    mandatory
                    maxLength={100}
                    error={errors.name?.message}
                    {...register("name")}
                  />
                ) : null}
                {reset ? null : (
                  <TextInput
                    label="Alamat email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@email.com"
                    mandatory
                    autoFocus={inDialog}
                    maxLength={254}
                    error={errors.email?.message}
                    {...register("email")}
                  />
                )}
                {login || registering || reset ? (
                  <PasswordInput
                    isLogin={login}
                    label={reset ? "Kata sandi baru" : "Kata sandi"}
                    placeholder={
                      login ? "Kata sandi akunmu" : "Minimal 8 karakter"
                    }
                    error={errors.password?.message}
                    {...register("password")}
                  />
                ) : null}
                {reset ? (
                  <PasswordInput
                    label="Ulangi kata sandi"
                    error={errors.confirmPassword?.message}
                    {...register("confirmPassword")}
                  />
                ) : null}
              </FieldGroup>
              {error && Object.keys(errors).length === 0 ? (
                <p className="text-sm text-error-text" role="alert">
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
              <Button
                className="min-h-11 w-full"
                type="submit"
                disabled={request.pending}
              >
                {request.pending ? "Memproses…" : screen.submit}
              </Button>
            </>
          )}
        </Form>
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
          ) : registering ? (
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
    <AuthLayout
      title={screen.title}
      description={screen.description}
      showcaseImage={reset ? undefined : accountShowcaseImage}
    >
      {content}
    </AuthLayout>
  );
}
