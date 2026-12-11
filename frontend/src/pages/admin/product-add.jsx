import { ArrowLeft } from "lucide-react";
import PageBanner from "../../components/common/page-banner";
import { Link } from "react-router";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section className="w-full max-w-[50rem]">
      <Link
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:underline"
        to={routes.admin.products}
      >
        <ArrowLeft size={18} aria-hidden="true" /> Kembali ke daftar produk
      </Link>
      <PageBanner title="Tambah produk baru" />
      <ProductForm />
    </section>
  );
}
