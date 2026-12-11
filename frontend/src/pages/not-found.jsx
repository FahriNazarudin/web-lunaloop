import { SearchX } from "lucide-react";
import { Link, useRouteError } from "react-router";
import Button from "../components/common/button";
import Footer from "../components/layout/footer";
import Navbar from "../components/layout/navbar";
import { routes } from "../utils/routes";

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function NotFoundPage() {
  return (
    <div className="shop-theme flex min-h-dvh flex-col">
      <Navbar />
      <main className="grid flex-1">
        <PageError error={{ status: 404 }} />
      </main>
      <Footer />
    </div>
  );
}

export function PageError({ error }) {
  if (error?.status === 404) {
    return (
      <section className="shop-container grid min-h-[min(75dvh,54rem)] place-items-center py-12 text-center">
        <div className="mx-auto grid w-full max-w-lg justify-items-center gap-6">
          <span className="grid size-16 place-items-center rounded-full border border-outline bg-tinted-surface text-primary">
            <SearchX className="size-8" aria-hidden="true" />
          </span>
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">404</p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight tablet:text-5xl">
              Halaman tidak ditemukan
            </h1>
            <p className="mx-auto mt-3 max-w-sm break-anywhere text-pretty text-sm text-muted">
              {error.message ||
                "Tautan ini mungkin keliru atau halamannya sudah dipindahkan."}
            </p>
          </div>
          <div className="grid w-full gap-2 tablet:flex tablet:justify-center">
            <Button
              to={routes.home}
              className="shop-pill !w-full tablet:!w-fit"
            >
              Kembali ke beranda
            </Button>
            <Button
              to={routes.product.index}
              variant="outline"
              className="shop-pill !w-full !border-primary !text-primary tablet:!w-fit"
            >
              Jelajahi koleksi
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shop-container shop-page">
      <div className="max-w-3xl rounded-panel border border-outline bg-surface p-5 tablet:p-8">
        <h1 className="shop-heading break-anywhere">
          Halaman belum bisa dimuat
        </h1>
        <p className="mb-6 mt-5 whitespace-pre-wrap break-anywhere leading-relaxed text-muted">
          {error?.message || "Coba kembali ke beranda."}
        </p>
        <Button to={routes.home} className="shop-pill">
          Kembali ke beranda
        </Button>
      </div>
    </section>
  );
}
