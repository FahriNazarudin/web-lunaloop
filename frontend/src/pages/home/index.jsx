import { Link, useLoaderData } from "react-router";
import { getProducts } from "../../api-backend/product-backend";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";

export async function loadHome({ request }) {
  return getProducts("", request.signal).catch((error) => {
    if (request.signal.aborted) throw error;
    return { products: [], error: error.message };
  });
}

export default function Home() {
  const { products, error } = useLoaderData();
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
          <Link className="button" to="/products">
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
          <Link className="button button-outline" to="/products">
            Lihat semua produk
          </Link>
        </div>
        {error ? (
          <p className="message message-error" role="alert">
            {error}
          </p>
        ) : products.length ? (
          <ProductGrid products={products.slice(0, 4)} />
        ) : (
          <EmptyCatalog />
        )}
      </section>
    </div>
  );
}
