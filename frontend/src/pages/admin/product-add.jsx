import { Link } from "react-router";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section className="mx-auto w-full max-w-6xl">
      <nav
        className="breadcrumb mb-6 flex flex-wrap items-center gap-2 break-anywhere text-sm text-muted"
        aria-label="Jejak navigasi"
      >
        <Link to={routes.admin.products}>Produk</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tambah produk</span>
      </nav>
      <div className="mb-6 border-b border-outline pb-5">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
          Tambah produk
        </h1>
      </div>
      <ProductForm />
    </section>
  );
}
