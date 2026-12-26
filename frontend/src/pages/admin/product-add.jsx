import { useTranslation } from "react-i18next";
import AdminHeading from "./admin-heading";
import ProductForm from "../../shared/product/product-form";
import { routes } from "../../utils/routes";

export default function ProductAddPage() {
  const { t } = useTranslation();
  return (
    <section className="w-full max-w-[50rem]">
      <AdminHeading
        to={routes.admin.products}
        parent={t("admin.products")}
        title={t("products.add")}
      />
      <ProductForm />
    </section>
  );
}
