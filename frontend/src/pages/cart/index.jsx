import { buttonClasses } from "../../components/common/button";
import { statusClasses } from "../../components/common/status";
import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import RequireSession from "../../components/layout/require-session";
import Status from "../../components/common/status";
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
  const button =
    "grid size-11 shrink-0 place-items-center enabled:hover:bg-subtle disabled:cursor-default disabled:opacity-40";

  return (
    <div
      className="mt-2 inline-flex max-w-full items-center border border-outline text-center text-sm tabular-nums"
      role="group"
      aria-label={`Jumlah ${label}`}
    >
      <button
        type="button"
        className={button}
        aria-label={`Kurangi jumlah ${label}`}
        disabled={saving || item.quantity === 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className="min-w-6 break-anywhere" aria-live="polite">
        {item.quantity}
      </span>
      <button
        type="button"
        className={button}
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
    <section
      className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16"
      aria-busy={busy}
    >
      <div className="mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-outline pb-2">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          Keranjang
        </h1>
        <div className="flex flex-wrap gap-3">
          <Link className={buttonClasses("outline")} to={routes.order.index}>
            Pesanan saya
          </Link>
          <Link className={buttonClasses("outline")} to={routes.product.index}>
            Lihat koleksi
          </Link>
        </div>
      </div>
      {error ? (
        <p className={statusClasses("error")} role="alert">
          {error}
        </p>
      ) : null}
      {isLoading ? (
        <Status>Memuat keranjang…</Status>
      ) : loadError ? (
        <div>
          <p className={statusClasses("error")} role="alert">
            {loadError}
          </p>
          <button
            type="button"
            className={buttonClasses("outline")}
            onClick={() => dispatch(getCart())}
          >
            Coba lagi
          </button>
        </div>
      ) : items.length ? (
        <div className="grid items-start gap-4 tablet:grid-cols-5 tablet:gap-8 lg:gap-12">
          <ul className="m-0 list-none p-0 tablet:col-span-3" role="list">
            {items.map((item) => (
              <li
                className="cart-item grid items-start gap-3 border-b border-outline py-4"
                key={`${item.productId}:${item.categoryId}`}
              >
                <img
                  className="aspect-square w-full rounded-control bg-photo-surface object-contain"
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
                <div className="col-start-2 grid justify-items-start gap-1 break-anywhere mobile:col-start-auto mobile:max-w-32 mobile:justify-items-end mobile:text-right">
                  <strong>{formatPrice(subtotal(item))}</strong>
                  <button
                    type="button"
                    className="font-semibold underline underline-offset-4 min-h-11 text-sm mobile:min-h-0"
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
          <section
            className="rounded-panel border border-outline bg-surface p-5 tablet:p-8 grid gap-4 tablet:col-span-2"
            aria-labelledby="cart-shipping"
          >
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-outline pb-4 text-lg font-bold break-anywhere">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <h2 id="cart-shipping">Pengiriman</h2>
            {phone && address ? (
              <div className="break-words">
                <div>
                  {name} · {phone}
                </div>
                <div className="whitespace-pre-wrap">{address}</div>
                <Link
                  className="font-semibold underline underline-offset-4"
                  to={routes.profile}
                >
                  Ubah alamat di profil
                </Link>
              </div>
            ) : (
              <Link
                className="font-semibold underline underline-offset-4"
                to={routes.profile}
              >
                Lengkapi nomor telepon dan alamat di profil
              </Link>
            )}
            {checkoutError ? (
              <p className={statusClasses("error")} role="alert">
                {checkoutError}
              </p>
            ) : null}
            <button
              className={`${buttonClasses("primary")} !w-full`}
              type="button"
              disabled={busy || !phone || !address}
              onClick={checkout}
            >
              {checkingOut ? "Membuka Midtrans…" : "Bayar dengan Midtrans"}
            </button>
          </section>
        </div>
      ) : (
        <div className="grid justify-items-center gap-3 rounded-panel border border-outline bg-subtle px-5 py-10 text-center">
          <p>Keranjang masih kosong.</p>
          <Link
            className="font-semibold underline underline-offset-4 mt-2 inline-flex min-h-11 items-center text-ink hover:decoration-primary"
            to={routes.product.index}
          >
            Lihat koleksi
          </Link>
        </div>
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
