import { ArrowUpRight, House, Search } from "lucide-react";
import { Form, Link, useRouteError } from "react-router";
import Button from "../components/common/button";
import Footer from "../components/layout/footer";
import Navbar from "../components/layout/navbar";
import { routes } from "../utils/routes";
import "./not-found.css";

const shortcuts = [
  ["Koleksi", routes.product.index],
  ["Keranjang", routes.cart],
  ["Pesanan saya", routes.order.index],
  ["Tentang LunaLoop", routes.about],
];

export default function RouteError() {
  return <PageError error={useRouteError()} />;
}

export function NotFoundPage() {
  return (
    <div className="shop-theme flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <PageError error={{ status: 404 }} />
      </main>
      <Footer />
    </div>
  );
}

function CatalogShortcuts() {
  return (
    <section className="bg-paper" aria-labelledby="shortcut-heading">
      <div className="shop-container home-section grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="min-w-0">
          <h2 id="shortcut-heading" className="shop-heading text-balance">
            Cari produk atau pilih halaman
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
              aria-label="Cari produk"
              placeholder="Cari motif cover…"
              maxLength={120}
              className="min-w-0 flex-1 bg-transparent py-2 placeholder:text-muted placeholder:opacity-100"
            />
            <Button type="submit" className="shop-pill">
              Cari
            </Button>
          </Form>
        </div>
        <nav
          aria-label="Tautan cepat"
          className="grid sm:grid-cols-2 sm:gap-x-8"
        >
          {shortcuts.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-between gap-3 border-b border-outline py-5 font-medium hover:text-primary hover:underline"
            >
              {label}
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
  if (error?.status === 404) {
    return (
      <>
        <title>Halaman tidak ditemukan | LunaLoop</title>
        <section
          className="not-found-hero"
          onPointerMove={moveLayers}
          onPointerLeave={({ currentTarget }) => {
            currentTarget.style.removeProperty("--shift-x");
            currentTarget.style.removeProperty("--shift-y");
          }}
        >
          <div className="shop-container">
            <div className="not-found-code" aria-hidden="true">
              <span>404</span>
              <svg viewBox="0 0 64 64" className="not-found-ball" fill="none">
                <circle cx="32" cy="32" r="31" fill="currentColor" />
                <path
                  d="M12 9a31 31 0 0 1 0 46M52 9a31 31 0 0 0 0 46"
                  stroke="white"
                  strokeWidth="3.5"
                />
              </svg>
            </div>
            <h1>
              <span className="sr-only">404. </span>Halaman ini
              <em className="block text-primary">tidak ditemukan.</em>
            </h1>
            <p className="mx-auto mt-5 max-w-[46ch] break-anywhere text-pretty text-muted tablet:text-lg">
              {error.message ||
                "Periksa kembali tautannya. Halaman ini mungkin sudah pindah atau dihapus."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button className="shop-pill" to={routes.home}>
                <House size={18} aria-hidden="true" />
                Kembali ke beranda
              </Button>
              <Button
                className="shop-pill"
                variant="outline"
                to={routes.contact}
              >
                Hubungi kami
              </Button>
            </div>
          </div>
        </section>
        <CatalogShortcuts />
      </>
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
