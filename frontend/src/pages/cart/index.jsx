import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import RequireSession from "../../components/layout/require-session";
import { checkoutRequested } from "../../store/order";
import {
  deleteCartItem,
  getCart,
  updateCartItem,
} from "../../store/cart/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes, productDetailPath } from "../../utils/routes";

const subtotal = ({ price, quantity }) => BigInt(price) * BigInt(quantity);

function QuantityControl({ item, saving, maxQuantity, onAdjust }) {
  const label = `${item.name} kategori ${item.categoryName}`;

  return (
    <div className="cart-quantity" role="group" aria-label={`Jumlah ${label}`}>
      <button
        type="button"
        aria-label={`Kurangi jumlah ${label}`}
        disabled={saving || item.quantity === 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite">{item.quantity}</span>
      <button
        type="button"
        aria-label={`Tambah jumlah ${label}`}
        disabled={saving || item.quantity >= maxQuantity}
        onClick={() => onAdjust(1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

function CartContent() {
  const { items, userId, isLoading, saving, loadError, error } = useSelector(
    (state) => state.cart,
  );
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const viewId = useId();
  const key = JSON.stringify([viewId, user.id]);
  const { checkout: checkoutState } = useSelector((state) => state.order);
  const { loading: checkingOut, error: checkoutError } =
    checkoutState.key === key ? checkoutState : {};
  const { name, phone, address } = user;
  const busy = saving || checkingOut;
  const total = items.reduce((sum, item) => sum + subtotal(item), 0n);
  const maxQuantity = userId ? 2_147_483_647 : Number.MAX_SAFE_INTEGER;

  function checkout() {
    if (busy || !phone || !address) return;
    dispatch(
      checkoutRequested({
        key,
        onSuccess: (redirectUrl) => window.location.assign(redirectUrl),
      }),
    );
  }

  return (
    <section className="shell content-page" aria-busy={busy}>
      <div className="section-heading catalog-heading">
        <h1>Keranjang</h1>
        <div className="flex flex-wrap gap-3">
          <Link className="button button-outline" to={routes.order.index}>
            Pesanan saya
          </Link>
          <Link className="button button-outline" to={routes.product.index}>
            Lihat koleksi
          </Link>
        </div>
      </div>
      {error ? (
        <p className="message message-error" role="alert">
          {error}
        </p>
      ) : null}
      {isLoading ? (
        <p role="status">Memuat keranjang…</p>
      ) : loadError ? (
        <div>
          <p className="message message-error" role="alert">
            {loadError}
          </p>
          <button
            type="button"
            className="button button-outline"
            onClick={() => dispatch(getCart())}
          >
            Coba lagi
          </button>
        </div>
      ) : items.length ? (
        <div className="narrow">
          <ul className="m-0 list-none p-0" role="list">
            {items.map((item) => (
              <li
                className="cart-item"
                key={`${item.productId}:${item.categoryId}`}
              >
                <img
                  className="aspect-square w-full object-cover"
                  src={item.imageUri}
                  alt=""
                  width="96"
                  height="96"
                />
                <div className="min-w-0 break-words">
                  <h2 className="text-2xl">
                    <Link to={productDetailPath(item.productId)}>
                      {item.name}
                    </Link>
                  </h2>
                  <div className="mt-1 text-sm text-muted">
                    {item.categoryName} · {formatPrice(item.price)} per unit
                  </div>
                  <QuantityControl
                    item={item}
                    saving={busy}
                    maxQuantity={maxQuantity}
                    onAdjust={(delta) =>
                      dispatch(
                        updateCartItem({
                          item,
                          quantity: item.quantity + delta,
                        }),
                      )
                    }
                  />
                </div>
                <div className="cart-item-actions">
                  <strong>{formatPrice(subtotal(item))}</strong>
                  <button
                    type="button"
                    className="text-link text-sm"
                    aria-label={`Hapus ${item.name} kategori ${item.categoryName}`}
                    disabled={busy}
                    onClick={() => dispatch(deleteCartItem(item))}
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap justify-between gap-x-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="mt-8 grid gap-4">
            <h2 className="text-3xl">Pengiriman</h2>
            {phone && address ? (
              <div className="break-words">
                <div>
                  {name} · {phone}
                </div>
                <div className="whitespace-pre-wrap">{address}</div>
                <Link className="text-link" to={routes.profile}>
                  Ubah alamat di profil
                </Link>
              </div>
            ) : (
              <Link className="text-link" to={routes.profile}>
                Lengkapi nomor telepon dan alamat di profil
              </Link>
            )}
            {checkoutError ? (
              <p className="message message-error" role="alert">
                {checkoutError}
              </p>
            ) : null}
            <button
              className="button"
              type="button"
              disabled={busy || !phone || !address}
              onClick={checkout}
            >
              {checkingOut ? "Membuka Midtrans…" : "Bayar dengan Midtrans"}
            </button>
          </div>
        </div>
      ) : (
        <div className="empty-state">Keranjang masih kosong.</div>
      )}
    </section>
  );
}

export default function CartPage() {
  return (
    <RequireSession>
      <CartContent />
    </RequireSession>
  );
}
