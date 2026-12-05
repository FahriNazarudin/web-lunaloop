import { Link } from "react-router";
import { routes } from "../../utils/routes";

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="grid min-h-dvh bg-paper text-ink md:grid-cols-2">
      <section className="grid content-center px-6 py-12 sm:px-12 md:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <header className="mb-9 text-center sm:mb-11">
            <Link
              className="mx-auto mb-6 inline-flex min-h-11 items-center"
              to={routes.home}
            >
              <img
                src="/images/lunaloop-wordmark.webp"
                width={480}
                height={67}
                alt="LunaLoop, beranda"
                className="auth-brand h-auto w-32"
              />
            </Link>
            <h1 className="text-balance text-3xl !font-bold">{title}</h1>
            <p className="mt-3 text-pretty text-muted">{description}</p>
          </header>
          {children}
        </div>
      </section>
      <div className="relative hidden border-l border-outline bg-subtle md:block">
        <img
          src="/images/Generated%20Image%20Sept%2009%202026%20from%20Google%20AI%20Studio%20(1).png"
          width={896}
          height={1195}
          alt=""
          className="absolute inset-0 size-full object-cover auth-photo"
        />
      </div>
    </main>
  );
}
