import { useEffect, useId, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import { addCartItem } from "../../store/cart/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import LoginDialog from "../../shared/auth/login-dialog";
import { getProductById } from "../../store/product/actions";
import { PageError } from "../not-found";

const maxQuantity = 2_147_483_647;

function AddToCartForm({ product, categories }) {
  const dispatch = useDispatch();
  const {
    session: { user, loading },
  } = useSelector((state) => state.auth);
  const accountId = user?.id;
  const admin = user?.role === "admin";
  const { userId, isLoading, saving, loadError, error } = useSelector(
    (state) => state.cart,
  );
  const pendingAdd = useRef(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [result, setResult] = useState(null);
  const disabled =
    loading ||
    Boolean(
      accountId && (userId !== accountId || isLoading || saving || loadError),
    );

  useEffect(() => {
    if (!loginOpen || admin || !accountId || userId !== accountId) return;
    const action = pendingAdd.current;
    pendingAdd.current = null;
    setLoginOpen(false);
    setResult(action ? "submitted" : "error");
    if (action) dispatch(action);
  }, [accountId, admin, dispatch, loginOpen, userId]);

  function dismissLogin() {
    pendingAdd.current = null;
    setLoginOpen(false);
  }

  function submit(event) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = categories.find(({ id }) => id === data.get("category"));
    const quantity = Number(data.get("quantity"));
    const valid =
      category &&
      Number.isSafeInteger(quantity) &&
      quantity >= 1 &&
      quantity <= maxQuantity;
    const action = valid
      ? addCartItem({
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
        })
      : null;

    if (!accountId) {
      pendingAdd.current = action;
      setResult(null);
      setLoginOpen(true);
      return;
    }

    setResult(action ? "submitted" : "error");
    if (action) dispatch(action);
  }

  if (loginOpen && admin) return <Navigate to={routes.admin.index} replace />;
  if (!categories.length) {
    return <p className="message message-error">Kategori belum tersedia.</p>;
  }

  return (
    <>
      <form
        className="stack-form mb-4 grid gap-4"
        onSubmit={submit}
        onChange={() => setResult(null)}
        noValidate={!accountId}
        aria-busy={loading || isLoading || saving}
      >
        <div className="cart-fields">
          <label>
            Kategori
            <select
              name="category"
              defaultValue=""
              required
              disabled={disabled}
            >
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
        {result === "submitted" && error ? (
          <p className="message message-error" role="alert">
            {error}
          </p>
        ) : loadError && result !== "success" ? (
          <p className="message message-error" role="alert">
            {loadError}{" "}
            <Link className="text-link" to={routes.cart}>
              Buka keranjang
            </Link>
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
      {loginOpen && !accountId ? (
        <LoginDialog onDismiss={dismissLogin} />
      ) : null}
    </>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const viewId = useId();
  const key = JSON.stringify([viewId, id]);
  const dispatch = useDispatch();
  const { productById } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(getProductById({ id, key, includeCategories: true }));
  }, [dispatch, id, key]);

  if (productById.key !== key || productById.isLoading)
    return (
      <p className="shell content-page" role="status">
        Memuat produk…
      </p>
    );
  if (productById.error) return <PageError error={productById.error} />;
  const { product, categories } = productById.data;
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
            src={product.imageUri}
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
          <Link to={routes.product.index} className="button button-outline">
            Kembali ke koleksi
          </Link>
        </div>
      </div>
    </section>
  );
}
