import { useTranslation } from "react-i18next";
import { ArrowLeft } from "lucide-react";
import { Link, NavLink } from "react-router";
import { AuthNavbar } from "./navbar";
import { routes } from "../../utils/routes";

const accountModes = [
  { path: routes.auth.login, label: "auth.login.submit" },
  { path: routes.auth.register, label: "auth.register.submit" },
];

export default function AuthLayout({
  title,
  description,
  mode,
  routeState,
  children,
}) {
  const { t } = useTranslation();
  const accountFlow = mode === "login" || mode === "register";
  const reset = mode === "reset-password";

  return (
    <div className="flex bg-paper min-h-dvh flex-col">
      <title>{`${title} | LunaLoop`}</title>
      {!reset && <AuthNavbar floating={accountFlow} />}
      <main className="grid flex-1 place-items-center px-gutter py-8 tablet:py-12">
        <div className="w-full min-w-0 max-w-md">
          {(accountFlow || reset) && (
            <div className="relative mb-6 flex min-h-11 items-center justify-center">
              {reset && (
                <Link
                  className="min-h-11 w-11 rounded-full border border-outline text-control-text absolute left-0 grid place-items-center tablet:hidden"
                  to={routes.auth.login}
                  aria-label={t("auth.back")}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </Link>
              )}
              <Link
                to={routes.home}
                className="flex min-h-11 items-center text-control-text"
              >
                <img
                  src="/images/wordmark.svg"
                  className="h-auto w-[143px] tablet:w-[172px]"
                  width="143"
                  height="20"
                  alt={`LunaLoop, ${t("nav.home")}`}
                />
              </Link>
            </div>
          )}
          {accountFlow && (
            <nav
              className="mb-6 grid grid-cols-2 rounded-full border border-outline bg-tinted-surface p-1 text-sm font-semibold"
              aria-label={t("auth.account")}
            >
              {accountModes.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  state={routeState}
                  end
                  className="flex min-h-11 items-center justify-center rounded-full text-control-text aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
                >
                  {t(item.label)}
                </NavLink>
              ))}
            </nav>
          )}
          <header className="mb-6 text-center">
            <h1 className="text-heading text-primary">{title}</h1>
            {description && (
              <p
                className={
                  accountFlow
                    ? "mt-1 text-sm text-muted"
                    : "mt-2 text-pretty text-sm text-muted"
                }
              >
                {description}
              </p>
            )}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
