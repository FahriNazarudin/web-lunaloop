import { Link } from "react-router";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section>
      <nav
        className="breadcrumb mb-6 flex flex-wrap items-center gap-2 break-anywhere text-sm text-muted"
        aria-label="Jejak navigasi"
      >
        <Link to={routes.admin.products}>Produk</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tambah produk</span>
      </nav>
      <div className="admin-heading mb-6 flex flex-wrap items-center justify-between gap-4  pb-4">
        <h1>Tambah produk</h1>
      </div>
      <ProductForm />
    </section>
  );
}
