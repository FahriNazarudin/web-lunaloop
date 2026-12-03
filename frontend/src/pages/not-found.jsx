import { Link, useRouteError } from "react-router";
import { routes } from "../utils/routes";

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function PageError({ error }) {
  return (
    <section className="shell content-page narrow">
      <h1>
        {error?.status === 404
          ? "Halaman tidak ditemukan"
          : "Halaman belum bisa dimuat"}
      </h1>
      <p>{error?.message || "Coba kembali ke beranda."}</p>
      <Link to={routes.home} className="button">
        Kembali ke beranda
      </Link>
    </section>
  );
}
