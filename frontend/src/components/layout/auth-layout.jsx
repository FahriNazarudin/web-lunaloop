import { ArrowLeft } from "lucide-react";
import { Link, NavLink } from "react-router";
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
  const back = accountFlow ? routes.home : routes.auth.login;

  return (
    <main className="shop-theme grid min-h-dvh tablet:grid-cols-2">
      <aside className="hidden min-w-0 flex-col justify-between gap-8 border-r border-outline bg-tinted-surface p-[var(--gutter)] tablet:flex">
        <Link to={routes.home} className="w-fit">
          <img
            src="/images/wordmark.svg"
            width="172"
            height="24"
            alt="LunaLoop, beranda"
          />
        </Link>
        <div className="aspect-[4/3] overflow-hidden rounded-panel border border-outline bg-photo-surface">
          <img
            src="/images/942519c7-268a-49d7-9b1e-c55ca0e34123.png"
            alt=""
            className="size-full object-cover"
          />
        </div>
        {accountFlow ? (
          <div>
            <p className="font-semibold">
              Simpan alamat, lacak pesanan, dan belanja lebih cepat.
            </p>
            <p className="mt-1 text-sm text-muted">
              Akses riwayat pembelian serta status pembayaran Midtrans kamu
              kapan saja.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Atur ulang kata sandi LunaLoop melalui tautan yang dikirim ke
            emailmu.
          </p>
        )}
      </aside>

      <div className="auth-form-panel flex min-w-0 flex-col px-[var(--gutter)] py-6 tablet:justify-center tablet:py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="relative mb-6 flex min-h-11 items-center justify-center tablet:hidden">
            <Link
              className="shop-round absolute left-0 grid place-items-center"
              to={back}
              aria-label={
                accountFlow ? "Kembali ke beranda" : "Kembali ke halaman masuk"
              }
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <Link to={routes.home}>
              <img
                src="/images/wordmark-small.svg"
                width="143"
                height="20"
                alt="LunaLoop"
              />
            </Link>
          </div>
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
          ) : (
            <Link
              className="mb-4 hidden w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline tablet:inline-flex"
              to={back}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Kembali ke Masuk
            </Link>
          )}
          <div
            className={
              accountFlow
                ? undefined
                : "rounded-panel border border-outline p-5 tablet:border-0 tablet:p-0"
            }
          >
            <header className="mb-6">
              <h1 className="shop-heading">{title}</h1>
              {description && (
                <p className="mt-1 text-sm text-muted">{description}</p>
              )}
            </header>
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
