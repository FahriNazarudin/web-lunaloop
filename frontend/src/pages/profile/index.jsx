import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { LogOut, PackageOpen, UserRound } from "lucide-react";
import { authRequested } from "../../store/auth/actions";
import RequireSession from "../../components/layout/require-session";
import { routes } from "../../utils/routes";

function ProfileContent() {
  const {
    session: { user },
    request,
  } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const id = useId();
  const error = request.id === id && request.error;
  const admin = user.role === "admin";
  const shippingId = useId();
  const [edited, setEdited] = useState(false);
  const saving = request.id === shippingId && request.pending;
  const shippingError = request.id === shippingId && request.error;
  const saved = request.id === shippingId && !edited && request.message;

  function saveShipping(event) {
    event.preventDefault();
    if (request.pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setEdited(false);
    dispatch(
      authRequested({ id: shippingId, mode: "shipping-profile", fields }),
    );
  }

  function logout() {
    dispatch(authRequested({ id, mode: "logout" }));
  }

  return (
    <section className="shell content-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Profil</span>
          <h1>Halo, {user.name}.</h1>
        </div>
        <button
          className="button button-outline"
          onClick={logout}
          disabled={request.pending}
        >
          <LogOut size={17} aria-hidden="true" />{" "}
          {request.pending ? "Memproses…" : "Keluar"}
        </button>
      </div>
      {error ? (
        <p className="message message-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="profile-grid">
        <div className="panel">
          <UserRound size={25} aria-hidden="true" />
          <h2>Profil akun</h2>
          <dl className="profile">
            <div>
              <dt>Nama</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Peran</dt>
              <dd>{admin ? "Admin" : "Pengguna"}</dd>
            </div>
          </dl>
        </div>
        <div className="panel">
          <PackageOpen size={25} aria-hidden="true" />
          <h2>{admin ? "Kelola katalog" : "Koleksi LunaLoop"}</h2>
          <p>
            {admin
              ? "Tambahkan produk beserta foto, harga, dan deskripsi."
              : "Jelajahi perlengkapan rumah dan lihat detail setiap produk."}
          </p>
          <Link
            className="button"
            to={admin ? routes.admin.index : routes.product.index}
          >
            {admin ? "Kelola produk" : "Jelajahi koleksi"}
          </Link>
          <Link className="button button-outline ml-2" to={routes.order.index}>
            Pesanan saya
          </Link>
        </div>
      </div>
      <div className="panel mt-5">
        <h2>Data pengiriman</h2>
        <form
          key={user.id}
          className="stack-form mt-4 grid max-w-xl gap-4"
          onSubmit={saveShipping}
          onChange={() => setEdited(true)}
        >
          <label>
            Nomor telepon
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={24}
              defaultValue={user.phone ?? ""}
            />
          </label>
          <label>
            Alamat lengkap
            <textarea
              name="address"
              autoComplete="street-address"
              required
              maxLength={1000}
              rows={3}
              defaultValue={user.address ?? ""}
            />
          </label>
          {shippingError ? (
            <p className="message message-error" role="alert">
              {shippingError}
            </p>
          ) : null}
          {saved ? (
            <p className="message message-success" role="status">
              {saved}
            </p>
          ) : null}
          <button type="submit" className="button" disabled={request.pending}>
            {saving ? "Menyimpan…" : "Simpan data pengiriman"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  return (
    <RequireSession>
      <ProfileContent />
    </RequireSession>
  );
}
