import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct } from "../../store/product/actions";
import { Link } from "react-router";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { routes } from "../../utils/routes";

export default function HomePage() {
  const dispatch = useDispatch();
  const key = useId();
  const { productList } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(getProduct({ key, filter: { page_size: 4, is_active: true } }));
  }, [dispatch, key]);

  const loading = productList.key !== key || productList.isLoading;
  const { products = [] } = productList.data ?? {};
  const error = productList.error;
  return (
    <div className="shell home">
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">Koleksi LunaLoop</span>
          <h1>
            Benda kecil,
            <br />
            <em>rasa pulang.</em>
          </h1>
          <p>
            Keramik, tekstil, dan detail sederhana untuk membuat rumah terasa
            lebih hangat.
          </p>
          <Link className="button" to={routes.product.index}>
            Jelajahi koleksi
          </Link>
        </div>
        <div className="hero-picture">
          <img
            src="/images/lunaloop-home.webp"
            width="1400"
            height="934"
            fetchPriority="high"
            alt="Vas keramik hijau dan mangkuk putih di atas meja batu yang diterangi matahari sore"
          />
        </div>
      </section>

      <section className="home-collection" aria-labelledby="new-collection">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Baru di katalog</span>
            <h2 id="new-collection">Pilihan untuk rumahmu</h2>
          </div>
          <Link className="button button-outline" to={routes.product.index}>
            Lihat semua produk
          </Link>
        </div>
        {loading ? (
          <p role="status">Memuat produk…</p>
        ) : error ? (
          <p className="message message-error" role="alert">
            {error.message}
          </p>
        ) : products.length ? (
          <ProductGrid products={products} />
        ) : (
          <EmptyCatalog />
        )}
      </section>
    </div>
  );
}
