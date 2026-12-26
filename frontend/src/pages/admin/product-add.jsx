import AdminHeading from "./admin-heading";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  return (
    <section className="w-full max-w-[50rem]">
      <AdminHeading
        to={routes.admin.products}
        parent="Produk"
        title="Tambah produk"
      />
      <ProductForm />
    </section>
  );
}
