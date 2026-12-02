import { Link } from "react-router";
import { PackageOpen } from "lucide-react";
import { productImage } from "../../api-backend/product-backend";
import { formatPrice } from "../../utils/format-idr";

export function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((product) => (
        <article className="product-card" key={product.id}>
          <Link to={`/products/${product.id}`}>
            <div className="product-picture">
              <img
                src={productImage(product.id)}
                alt={product.name}
                width="850"
                height="850"
                loading="lazy"
              />
            </div>
            <h3>{product.name}</h3>
            <p className="product-category">{product.category.name}</p>
            <p>{formatPrice(product.price)}</p>
          </Link>
        </article>
      ))}
    </div>
  );
}

export function EmptyCatalog({ searching }) {
  return (
    <div className="empty-state">
      <PackageOpen aria-hidden="true" size={31} strokeWidth={1.3} />
      <p>
        {searching
          ? "Produk yang kamu cari belum ditemukan."
          : "Belum ada produk di koleksi."}
      </p>
      {searching ? (
        <Link to="/products" className="text-link">
          Lihat semua produk
        </Link>
      ) : null}
    </div>
  );
}
