import { Link, useRouteError } from "react-router";

export default function RouteError() {
  const error = useRouteError();
  return (
    <section className="shell content-page narrow">
      <h1>
        {error?.status === 404
          ? "Halaman tidak ditemukan"
          : "Halaman belum bisa dimuat"}
      </h1>
      <p>{error?.message || "Coba kembali ke beranda."}</p>
      <Link to="/" className="button">
        Kembali ke beranda
      </Link>
    </section>
  );
}
