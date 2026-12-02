import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLoaderData } from "react-router";
import { productImage } from "../../api-backend/product-backend";
import { addCartItem } from "../../store/cart/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

function AddToCartForm({ product, categories, maxQuantity }) {
  const dispatch = useDispatch();
  const { isLoading, saving, loadError, error } = useSelector(
    (state) => state.cart,
  );
  const [result, setResult] = useState(null);
  const disabled = isLoading || saving || Boolean(loadError);

  function submit(event) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = categories.find(({ id }) => id === data.get("category"));
    const quantity = Number(data.get("quantity"));

    if (
      !category ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > maxQuantity
    ) {
      setResult("error");
      return;
    }

    setResult("submitted");
    dispatch(
      addCartItem({
        data: {
          productId: product.id,
          name: product.name,
          price: product.price,
          categoryId: category.id,
          categoryName: category.name,
          quantity,
        },
        onSuccess: () => {
          form.reset();
          setResult("success");
        },
      }),
    );
  }

  if (!categories.length) {
    return <p className="message message-error">Kategori belum tersedia.</p>;
  }

  return (
    <form
      className="stack-form mb-4 grid gap-4"
      onSubmit={submit}
      onChange={() => setResult(null)}
      aria-busy={isLoading || saving}
    >
      <div className="cart-fields">
        <label>
          Kategori
          <select name="category" defaultValue="" required disabled={disabled}>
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
          <input
            name="quantity"
            type="number"
            min="1"
            max={maxQuantity}
            step="1"
            required
            disabled={disabled}
          />
        </label>
      </div>
      <button className="button" type="submit" disabled={disabled}>
        <ShoppingCart size={18} aria-hidden="true" />
        Masukkan ke keranjang
      </button>
      {loadError ? (
        <p className="message message-error" role="alert">
          {loadError}{" "}
          <Link className="text-link" to={routes.cart}>
            Buka keranjang
          </Link>
        </p>
      ) : result === "submitted" && error ? (
        <p className="message message-error" role="alert">
          {error}
        </p>
      ) : null}
      {result === "error" ? (
        <p className="message message-error" role="alert">
          Pilih kategori dan masukkan jumlah yang valid.
        </p>
      ) : null}
      {result === "success" ? (
        <p className="message message-success" role="status">
          Produk ditambahkan.{" "}
          <Link className="text-link" to={routes.cart}>
            Lihat keranjang
          </Link>
        </p>
      ) : null}
    </form>
  );
}

export default function ProductDetailContent() {
  const { product, categories } = useLoaderData();
  const userId = useSelector((state) => state.cart.userId);
  return (
    <section className="shell content-page">
      <nav aria-label="Jejak navigasi" className="breadcrumb">
        <Link to={routes.product.index}>Koleksi</Link>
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
            key={`${product.id}:${userId ?? "guest"}`}
            product={product}
            categories={categories}
            maxQuantity={userId ? 2_147_483_647 : Number.MAX_SAFE_INTEGER}
          />
          <Link to={routes.product.index} className="button button-outline">
            Kembali ke koleksi
          </Link>
        </div>
      </div>
    </section>
  );
}
