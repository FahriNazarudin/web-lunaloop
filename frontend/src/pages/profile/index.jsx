import { statusClasses } from "../../components/common/status";
import Button from "../../components/common/button";
import Input from "../../components/common/input";
import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LogOut } from "lucide-react";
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
    <section className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <span className="mb-3 block w-fit text-xs font-bold uppercase tracking-widest text-muted">
            Profil
          </span>
          <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
            Halo, {user.name}.
          </h1>
        </div>
        <Button variant="outline" onClick={logout} disabled={request.pending}>
          <LogOut size={17} aria-hidden="true" />{" "}
          {request.pending ? "Memproses…" : "Keluar"}
        </Button>
      </div>
      {error ? (
        <p className={statusClasses("error")} role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid items-start gap-4 tablet:grid-cols-2 tablet:gap-8">
        <div className="grid gap-4">
          <div className="rounded-panel border border-outline bg-surface p-5 tablet:p-8">
            <h2 className="mb-4 mt-2 text-4xl">Profil akun</h2>
            <dl className="profile-details grid gap-3">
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
          <div className="flex flex-wrap gap-2">
            <Button to={admin ? routes.admin.index : routes.product.index}>
              {admin ? "Kelola produk" : "Jelajahi koleksi"}
            </Button>
            <Button variant="outline" to={routes.order.index}>
              Pesanan saya
            </Button>
          </div>
        </div>
        <div className="rounded-panel border border-outline bg-surface p-5 tablet:p-8">
          <h2 className="mb-4 mt-2 text-4xl">Data pengiriman</h2>
          <form
            key={user.id}
            className="mt-4 grid max-w-xl gap-4"
            onSubmit={saveShipping}
            onChange={() => setEdited(true)}
          >
            <label className="grid gap-1.5 text-sm font-semibold">
              Nomor telepon
              <Input
                type="tel"
                name="phone"
                autoComplete="tel"
                required
                minLength={7}
                maxLength={24}
                defaultValue={user.phone ?? ""}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Alamat lengkap
              <Input
                as="textarea"
                name="address"
                autoComplete="street-address"
                required
                maxLength={1000}
                rows={3}
                defaultValue={user.address ?? ""}
              />
            </label>
            {shippingError ? (
              <p className={`${statusClasses("error")} !m-0`} role="alert">
                {shippingError}
              </p>
            ) : null}
            {saved ? (
              <p className={`${statusClasses("success")} !m-0`} role="status">
                {saved}
              </p>
            ) : null}
            <Button type="submit" disabled={request.pending}>
              {saving ? "Menyimpan…" : "Simpan data pengiriman"}
            </Button>
          </form>
        </div>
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
