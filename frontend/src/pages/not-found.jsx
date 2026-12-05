import { useRouteError } from "react-router";
import { routes } from "../utils/routes";
import Button from "../components/common/button";

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function PageError({ error }) {
  return (
    <section className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="rounded-panel border border-outline bg-surface p-5 tablet:p-8 max-w-3xl">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          {error?.status === 404
            ? "Halaman tidak ditemukan"
            : "Halaman belum bisa dimuat"}
        </h1>
        <p className="mb-6 mt-5 whitespace-pre-wrap break-anywhere leading-relaxed text-muted">
          {error?.message || "Coba kembali ke beranda."}
        </p>
        <Button to={routes.home}>Kembali ke beranda</Button>
      </div>
    </section>
  );
}
