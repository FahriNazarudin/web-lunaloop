import { Link } from "react-router";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section>
      <nav className="breadcrumb" aria-label="Jejak navigasi">
        <Link to={routes.admin.products}>Product</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tambah produk</span>
      </nav>
      <div className="admin-page-heading">
        <h1>Tambah produk</h1>
      </div>
      <ProductForm />
    </section>
  );
}
