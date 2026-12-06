import { PackagePlus } from "lucide-react";
import PageBanner from "../../components/common/page-banner";
import { Link } from "react-router";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section className="w-full">
      <nav
        className="breadcrumb mb-6 flex flex-wrap items-center gap-2 break-anywhere text-sm text-muted"
        aria-label="Jejak navigasi"
      >
        <Link to={routes.admin.products}>Produk</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tambah produk</span>
      </nav>
      <PageBanner title="Tambah produk" icon={PackagePlus} />
      <ProductForm />
    </section>
  );
}
