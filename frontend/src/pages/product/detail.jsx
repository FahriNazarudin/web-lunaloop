import { Link, useLoaderData } from "react-router";
import { getProduct, productImage } from "../../api-backend/product-backend";
import { formatPrice } from "../../utils/format-idr";

export function loadProduct({ params, request }) {
  return getProduct(params.id, request.signal);
}

export default function ProductDetail() {
  const product = useLoaderData();
  return (
    <section className="shell content-page">
      <nav aria-label="Jejak navigasi" className="breadcrumb">
        <Link to="/products">Koleksi</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-picture">
          <img
            src={productImage(product.id)}
            alt={product.name}
            width="850"
            height="850"
          />
        </div>
        <div className="detail-info">
          <Link
            className="eyebrow text-link"
            to={`/products?categoryId=${product.category.id}`}
          >
            {product.category.name}
          </Link>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="description">{product.description}</p>
          <Link to="/products" className="button button-outline">
            Kembali ke koleksi
          </Link>
        </div>
      </div>
    </section>
  );
}
