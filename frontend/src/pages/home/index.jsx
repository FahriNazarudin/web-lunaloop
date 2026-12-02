import productAPI from "../../api-backend/product-backend";
import HomeContent from "../../shared/home";

export async function loadHome({ request }) {
  return productAPI
    .getProductList({ page_size: 4, is_active: true }, request.signal)
    .catch((error) => {
      if (request.signal.aborted) throw error;
      return { products: [], error: error.message };
    });
}

export default function HomePage() {
  return <HomeContent />;
}
