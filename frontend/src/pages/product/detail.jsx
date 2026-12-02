import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLoaderData } from "react-router";
import {
  getCategories,
  getProduct,
  productImage,
} from "../../api-backend/product-backend";
import { findCartItem, itemAdded } from "../../store/cart";
import { formatPrice } from "../../utils/format-idr";

export async function loadProduct({ params, request }) {
  const [product, categoryData] = await Promise.all([
    getProduct(params.id, request.signal),
    getCategories(request.signal).catch(() => null),
  ]);
  return { product, categories: categoryData?.categories ?? [] };
}

function AddToCartForm({ product, categories }) {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart);
  const [result, setResult] = useState(null);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = categories.find(({ id }) => id === data.get("category"));
    const quantity = Number(data.get("quantity"));
    const existing = findCartItem(items, product.id, category?.id);

    if (
      !category ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      !Number.isSafeInteger(quantity + (existing?.quantity ?? 0))
    ) {
      setResult("error");
      return;
    }

    dispatch(
      itemAdded({
        productId: product.id,
        name: product.name,
        price: product.price,
        categoryId: category.id,
        categoryName: category.name,
        quantity,
      }),
    );
    form.reset();
    setResult("success");
  }

  if (!categories.length) {
    return <p className="message message-error">Kategori belum tersedia.</p>;
  }

  return (
    <form
      className="stack-form mb-4 grid gap-4"
      onSubmit={submit}
      onChange={() => setResult(null)}
    >
      <div className="cart-fields">
        <label>
          Kategori
          <select name="category" defaultValue="" required>
            <option value="" disabled>
              Pilih kategori
            </option>
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Jumlah
          <input name="quantity" type="number" min="1" step="1" required />
        </label>
      </div>
      <button className="button" type="submit">
        <ShoppingCart size={18} aria-hidden="true" />
        Masukkan ke keranjang
      </button>
      {result === "error" ? (
        <p className="message message-error" role="alert">
          Pilih kategori dan masukkan jumlah yang valid.
        </p>
      ) : null}
      {result === "success" ? (
        <p className="message message-success" role="status">
          Produk ditambahkan.{" "}
          <Link className="text-link" to="/cart">
            Lihat keranjang
          </Link>
        </p>
      ) : null}
    </form>
  );
}

export default function ProductDetail() {
  const { product, categories } = useLoaderData();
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
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="description">{product.description}</p>
          <AddToCartForm
            key={product.id}
            product={product}
            categories={categories}
          />
          <Link to="/products" className="button button-outline">
            Kembali ke koleksi
          </Link>
        </div>
      </div>
    </section>
  );
}
