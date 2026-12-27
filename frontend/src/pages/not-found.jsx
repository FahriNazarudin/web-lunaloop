import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { ArrowUpRight, House, Search } from "lucide-react";
import { Form, Link, useRouteError } from "react-router";
import Button from "../components/common/button";
import Footer from "../components/layout/footer";
import Navbar from "../components/layout/navbar";
import { routes } from "../utils/routes";

const shortcuts = [
  ["nav.collection", routes.product.index],
  ["nav.cart", routes.cart],
  ["nav.account.orders", routes.order.index],
  ["common.about", routes.about],
];

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function NotFoundPage() {
  return (
    <div className="flex bg-paper min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <PageError error={{ status: 404 }} />
      </main>
      <Footer />
    </div>
  );
}

function CatalogShortcuts() {
  const { t } = useTranslation();
  return (
    <section className="bg-paper" aria-labelledby="shortcut-heading">
      <div className="container py-section grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="min-w-0">
          <h2
            id="shortcut-heading"
            className="text-heading text-primary text-balance"
          >
            {t("notFound.find")}
          </h2>
          <Form
            action={routes.product.index}
            method="get"
            role="search"
            className="mt-6 flex max-w-lg items-center gap-2 rounded-full border border-control-line p-1 pl-4"
          >
            <Search
              size={18}
              aria-hidden="true"
              className="shrink-0 text-muted"
            />
            <input
              type="search"
              name="q"
              aria-label={t("common.findProducts")}
              placeholder={t("products.search")}
              maxLength={120}
              className="min-w-0 flex-1 bg-transparent py-2 placeholder:text-muted placeholder:opacity-100"
            />
            <Button type="submit" pill>
              {t("common.search")}
            </Button>
          </Form>
        </div>
        <nav
          aria-label={t("notFound.shortcuts")}
          className="grid sm:grid-cols-2 sm:gap-x-8"
        >
          {shortcuts.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-between gap-3 border-b border-outline py-5 font-medium hover:text-primary hover:underline"
            >
              {t(label)}
              <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

function moveLayers(event) {
  if (event.pointerType !== "mouse") return;
  const { left, top, width, height } =
    event.currentTarget.getBoundingClientRect();
  const style = event.currentTarget.style;
  style.setProperty(
    "--shift-x",
    `${((event.clientX - left) / width - 0.5) * 20}px`,
  );
  style.setProperty(
    "--shift-y",
    `${((event.clientY - top) / height - 0.5) * 16}px`,
  );
}

export function PageError({ error }) {
  const { t } = useTranslation();
  if (error?.status === 404) {
    return (
      <>
        <title>{t("notFound.title")}</title>
        <section
          className="bg-surface py-[clamp(3rem,6vw,6rem)] text-center"
          onPointerMove={moveLayers}
          onPointerLeave={({ currentTarget }) => {
            currentTarget.style.removeProperty("--shift-x");
            currentTarget.style.removeProperty("--shift-y");
          }}
        >
          <div className="container">
            <div
              className="relative mx-auto mb-6 w-fit pr-[0.07em] text-[clamp(5rem,28vw,12rem)] font-bold leading-[0.85] tracking-[-0.07em] text-primary motion-safe:[@media(pointer:fine)]:[translate:var(--shift-x,0px)_var(--shift-y,0px)] transition-[translate] duration-panel ease-motion"
              aria-hidden="true"
            >
              <span>404</span>
              <svg
                viewBox="0 0 64 64"
                className="absolute -right-[0.23em] -top-[0.05em] w-[0.38em] rotate-[30deg] text-control-line motion-safe:[@media(pointer:fine)]:[translate:calc(-2*var(--shift-x,0px))_calc(-2*var(--shift-y,0px))] transition-[translate] duration-control ease-motion"
                fill="none"
              >
                <circle cx="32" cy="32" r="31" fill="currentColor" />
                <path
                  d="M12 9a31 31 0 0 1 0 46M52 9a31 31 0 0 0 0 46"
                  stroke="white"
                  strokeWidth="3.5"
                />
              </svg>
            </div>
            <h1 className="text-[clamp(1.75rem,7vw,4.5rem)] !leading-[1.06] !tracking-[-0.045em]">
              <span className="sr-only">404. </span>
              {t("notFound.page")}
              <em className="block text-primary">{t("notFound.missing")}</em>
            </h1>
            <p className="mx-auto mt-5 max-w-[46ch] [overflow-wrap:anywhere] text-pretty text-muted tablet:text-lg">
              {translateMessage(t, error.message) || t("notFound.hint")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button pill to={routes.home}>
                <House size={18} aria-hidden="true" />
                {t("common.home")}
              </Button>
              <Button pill variant="outline" to={routes.contact}>
                {t("common.contact")}
              </Button>
            </div>
          </div>
        </section>
        <CatalogShortcuts />
      </>
    );
  }

  return (
    <section className="container pt-6 pb-10 tablet:py-12">
      <div className="max-w-3xl rounded-panel border border-outline bg-surface p-5 tablet:p-8">
        <h1 className="text-heading text-primary [overflow-wrap:anywhere]">
          {t("notFound.unavailable")}
        </h1>
        <p className="mb-6 mt-5 whitespace-pre-wrap [overflow-wrap:anywhere] leading-relaxed text-muted">
          {translateMessage(t, error?.message) || t("notFound.tryHome")}
        </p>
        <Button to={routes.home} pill>
          {t("common.home")}
        </Button>
      </div>
    </section>
  );
}
