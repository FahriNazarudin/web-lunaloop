import productAPI from "../../api-backend/product-backend";
import ProductDetailContent from "../../shared/product/detail-content";

export async function loadProduct({ params, request }) {
  const [product, categoryData] = await Promise.all([
    productAPI.getProductById(params.id, request.signal),
    productAPI.getCategories(request.signal).catch(() => null),
  ]);
  return { product, categories: categoryData?.categories ?? [] };
}

export default function ProductDetailPage() {
  return <ProductDetailContent />;
}
