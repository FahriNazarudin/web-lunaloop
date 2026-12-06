import { ArrowLeft, ArrowUpRight, SearchX } from "lucide-react";
import { Link, useRouteError } from "react-router";
import { Button } from "../components/ui/button";
import { routes } from "../utils/routes";

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh bg-paper">
      <PageError error={{ status: 404 }} />
    </main>
  );
}

export function PageError({ error }) {
  if (error?.status === 404) {
    return (
      <section className="grid min-h-[75dvh] grid-rows-[1fr_auto] gap-8 px-5 pb-6 pt-8 text-center text-ink sm:px-8 sm:pb-10 sm:pt-12">
        <div className="relative isolate grid min-h-80 place-items-center overflow-hidden py-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 grid select-none place-items-center whitespace-nowrap text-[clamp(9rem,34vw,35rem)] font-bold leading-none tracking-[-0.075em] text-tinted-surface"
          >
            404
          </span>
          <div className="flex max-w-xl flex-col items-center gap-5">
            <span className="grid size-14 place-items-center rounded-2xl border border-outline bg-paper shadow-sm sm:size-16">
              <SearchX className="size-7 text-muted" aria-hidden="true" />
            </span>
            <div className="grid gap-3">
              <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Halaman tidak ditemukan
              </h1>
              <p className="mx-auto max-w-md break-anywhere text-pretty leading-relaxed text-muted sm:text-lg">
                {error.message ||
                  "Tautan ini mungkin keliru atau halamannya sudah dipindahkan."}
              </p>
            </div>
            <Button asChild size="lg" className="mt-2 min-h-11 rounded-xl">
              <Link to={routes.home}>
                <ArrowLeft data-icon="inline-start" aria-hidden="true" />
                Kembali ke beranda
              </Link>
            </Button>
          </div>
        </div>
        <footer className="flex flex-col items-center gap-1">
          <p className="text-sm text-muted">Mencari cover raket?</p>
          <Button asChild variant="link" className="min-h-11">
            <Link to={routes.product.index}>
              Jelajahi koleksi
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </Button>
        </footer>
      </section>
    );
  }

  return (
    <section className="px-6 pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="max-w-3xl rounded-panel border border-outline bg-surface p-5 tablet:p-8">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          Halaman belum bisa dimuat
        </h1>
        <p className="mb-6 mt-5 whitespace-pre-wrap break-anywhere leading-relaxed text-muted">
          {error?.message || "Coba kembali ke beranda."}
        </p>
        <Button asChild className="min-h-11">
          <Link to={routes.home}>Kembali ke beranda</Link>
        </Button>
      </div>
    </section>
  );
}
