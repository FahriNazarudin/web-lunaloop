import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { MoonStar, UserRound } from "lucide-react";
import { useSession } from "../../store/auth/session";

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="LunaLoop, beranda">
      <MoonStar aria-hidden="true" size={24} strokeWidth={1.6} />
      <span>
        lunaloop<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

function Header() {
  const { user } = useSession();
  return (
    <header>
      <div className="announcement">Perlengkapan rumah pilihan</div>
      <div className="nav-border">
        <div className="shell nav-layout">
          <Brand />
          <nav aria-label="Navigasi utama" className="main-nav">
            <NavLink to="/" end>
              Beranda
            </NavLink>
            <NavLink to="/products">Koleksi</NavLink>
          </nav>
          <Link className="account-link" to={user ? "/dashboard" : "/login"}>
            <UserRound aria-hidden="true" size={17} strokeWidth={1.6} />
            <span>{user ? "Dashboard" : "Masuk"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-layout">
        <Brand />
        <small>© {new Date().getFullYear()} LunaLoop</small>
        <Link to="/products">Jelajahi koleksi</Link>
      </div>
    </footer>
  );
}

export default function StorefrontLayout() {
  const navigation = useNavigation();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Langsung ke konten
      </a>
      <Header />
      <main
        id="main-content"
        className="flex-1"
        aria-busy={navigation.state === "loading"}
      >
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
