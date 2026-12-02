import productAPI from "../../api-backend/product-backend";
import ProductListContent from "../../shared/product/list-content";

export function loadProducts({ request }) {
  const { searchParams } = new URL(request.url);
  return productAPI.getProductList(
    {
      page: searchParams.get("page") ?? undefined,
      keyword: searchParams.get("q") ?? undefined,
      is_active: true,
    },
    request.signal,
  );
}

export default function ProductListPage() {
  return <ProductListContent />;
}
