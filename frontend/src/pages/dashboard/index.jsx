import { useId } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { LogOut, PackageOpen, UserRound } from "lucide-react";
import RequireSession from "../../components/layout/require-session";
import { authRequested } from "../../store/auth/reducers";
import { useAuthRequest, useSession } from "../../store/auth/session";

export default function DashboardPage() {
  return (
    <RequireSession>
      <Dashboard />
    </RequireSession>
  );
}

function Dashboard() {
  const { user } = useSession();
  const request = useAuthRequest();
  const dispatch = useDispatch();
  const id = useId();
  const error = request.id === id && request.error;
  const admin = user.role === "admin";

  function logout() {
    dispatch(authRequested({ id, mode: "logout" }));
  }

  return (
    <section className="shell content-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Dashboard</span>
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
      <div className="dashboard-grid">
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
          <Link className="button" to={admin ? "/admin" : "/products"}>
            {admin ? "Tambah produk" : "Jelajahi koleksi"}
          </Link>
        </div>
      </div>
    </section>
  );
}
