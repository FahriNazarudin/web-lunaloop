import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { zodResolver } from "@hookform/resolvers/zod";
import { statusClasses } from "../../components/common/status";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { TextInput } from "@/components/ui/form-text-input";
import { useEffect, useId } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { selectAuth } from "@/store/auth/selector";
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
import { authRequested } from "@/store/actions";
import { routes } from "../../utils/routes";

export default function AuthForm({ mode, inDialog = false }) {
  const { t } = useTranslation();
  const screen = t(`auth.${mode}`, { returnObjects: true });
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
  } = useSelector(selectAuth);
  const dispatch = useDispatch();
  const id = useId();
  const error = request.id === id && request.error;
  const message = request.id === id && request.message;

  useEffect(() => {
    if (reset || inDialog) return;
    if (error) toast.error(translateMessage(t, error), { id });
    return () => toast.dismiss(id);
  }, [error, id, inDialog, reset, t]);

  function showValidationError(errors) {
    const firstError = Object.values(errors)[0]?.message;
    if (firstError) toast.error(translateMessage(t, firstError), { id });
  }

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
    toast.dismiss(id);
    dispatch(authRequested({ id, mode, fields }));
  }

  const invalidLink = reset && !resetTokenSchema.safeParse(token).success;
  const content = (
    <>
      {invalidLink ? (
        <>
          <p className={statusClasses("error")} role="alert">
            {t("validation.invalidLink")}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.forgotPassword}>{t("auth.newLink")}</Link>
          </Button>
        </>
      ) : message ? (
        <>
          <p className={statusClasses("success")} role="status">
            {translateMessage(t, message)}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link to={routes.auth.login} state={state}>
              {t("auth.back")}
            </Link>
          </Button>
        </>
      ) : (
        <Form
          key={reset ? token : mode}
          className={
            !inDialog && (login || registering)
              ? "group/fields grid min-h-[19.25rem] content-between gap-5"
              : "group/fields grid gap-5"
          }
          onSubmit={submit}
          onSubmitError={reset || inDialog ? undefined : showValidationError}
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
                      label={t("auth.firstName")}
                      autoComplete="given-name"
                      placeholder={t("auth.firstName")}
                      mandatory
                      maxLength={100}
                      error={errors.firstName?.message}
                      {...register("firstName", { deps: "lastName" })}
                    />
                    <TextInput
                      label={t("auth.lastName")}
                      autoComplete="family-name"
                      placeholder={t("auth.lastName")}
                      mandatory
                      maxLength={100}
                      error={errors.lastName?.message}
                      {...register("lastName")}
                    />
                  </div>
                ) : null}
                {reset ? null : (
                  <TextInput
                    label={t("auth.email")}
                    type="email"
                    autoComplete={login ? "username" : "email"}
                    placeholder={t("auth.placeholder")}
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
                    label={t(reset ? "auth.newPassword" : "auth.password")}
                    placeholder={
                      registering
                        ? t("auth.minimum")
                        : login && !inDialog
                          ? t("auth.passwordHint")
                          : undefined
                    }
                    error={errors.password?.message}
                    {...register("password")}
                  />
                ) : null}
                {reset ? (
                  <PasswordInput
                    label={t("auth.confirmPassword")}
                    error={errors.confirmPassword?.message}
                    {...register("confirmPassword")}
                  />
                ) : null}
              </FieldGroup>
              {error && Object.keys(errors).length === 0 ? (
                <p
                  className="[overflow-wrap:anywhere] text-sm text-error-text"
                  role="alert"
                >
                  {translateMessage(t, error)}
                </p>
              ) : null}
              {login ? (
                <Link
                  className={
                    inDialog
                      ? "-my-3 inline-flex min-h-11 items-center justify-self-end text-control-text text-sm font-medium underline underline-offset-4"
                      : "-my-2 inline-flex min-h-11 items-center justify-self-end text-control-text text-sm font-semibold underline underline-offset-4"
                  }
                  to={routes.auth.forgotPassword}
                  state={state}
                >
                  {t("auth.forgot-password.title")}
                </Link>
              ) : null}
              <Button
                className="min-h-12 w-full rounded-full"
                type="submit"
                disabled={request.pending}
              >
                {request.pending ? t("auth.pending") : screen.submit}
              </Button>
            </>
          )}
        </Form>
      )}
      {message || invalidLink ? null : (
        <p className="mt-5 text-center text-sm text-muted">
          {screen.prompt && `${screen.prompt} `}
          <Link
            className="inline-flex min-h-11 items-center text-control-text font-semibold underline underline-offset-4"
            to={login ? routes.auth.register : routes.auth.login}
            state={state}
          >
            {screen.alternate ?? t("auth.back")}
          </Link>
        </p>
      )}
    </>
  );

  if (inDialog) return content;
  return (
    <AuthLayout
      title={screen.title}
      description={screen.description}
      mode={mode}
      routeState={state}
    >
      {content}
    </AuthLayout>
  );
}
