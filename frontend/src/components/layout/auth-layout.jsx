import { ArrowLeft } from "lucide-react";
import { Link, NavLink } from "react-router";
import { AuthNavbar } from "./navbar";
import { routes } from "../../utils/routes";

const accountModes = [
  { path: routes.auth.login, label: "Masuk" },
  { path: routes.auth.register, label: "Daftar" },
];

export default function AuthLayout({
  title,
  description,
  mode,
  routeState,
  children,
}) {
  const accountFlow = mode === "login" || mode === "register";
  const showNavbar = accountFlow || mode === "forgot-password";

  return (
    <div className="shop-theme flex min-h-dvh flex-col">
      {showNavbar && <AuthNavbar />}
      <main className="grid flex-1 place-items-center px-[var(--gutter)] py-8 tablet:py-12">
        <div className="auth-form-panel w-full min-w-0 max-w-md">
          {(accountFlow || !showNavbar) && (
            <div className="relative mb-6 flex min-h-11 items-center justify-center">
              {!showNavbar && (
                <Link
                  className="shop-round absolute left-0 grid place-items-center tablet:hidden"
                  to={routes.auth.login}
                  aria-label="Kembali ke halaman masuk"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </Link>
              )}
              <Link to={routes.home} className="flex min-h-11 items-center">
                <img
                  src="/images/wordmark.svg"
                  className="h-auto w-[143px] tablet:w-[172px]"
                  width="143"
                  height="20"
                  alt="LunaLoop, beranda"
                />
              </Link>
            </div>
          )}
          {accountFlow ? (
            <nav
              className="mb-6 grid grid-cols-2 rounded-full border border-outline bg-tinted-surface p-1 text-sm font-semibold"
              aria-label="Akun LunaLoop"
            >
              {accountModes.map(({ path, label }) => (
                <NavLink
                  key={path}
                  to={path}
                  state={routeState}
                  end
                  className="flex min-h-11 items-center justify-center rounded-full aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          ) : null}
          <header className="mb-6 text-center">
            <h1 className="shop-heading">{title}</h1>
            {description && (
              <p className="mt-1 text-sm text-muted">{description}</p>
            )}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
