import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { MoonStar, ShoppingCart, UserRound } from "lucide-react";
import { useSelector } from "react-redux";
import { routes } from "../../utils/routes";

function Brand() {
  return (
    <Link to={routes.home} className="brand" aria-label="LunaLoop, beranda">
      <MoonStar aria-hidden="true" size={24} strokeWidth={1.6} />
      <span>
        lunaloop<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

function Header() {
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const admin = user?.role === "admin";
  const { items } = useSelector((state) => state.cart);
  const hasItems = items.length > 0;
  return (
    <header>
      <div className="announcement">Perlengkapan rumah pilihan</div>
      <div className="nav-border">
        <div className="shell nav-layout">
          <Brand />
          <nav aria-label="Navigasi utama" className="main-nav">
            <NavLink to={routes.home} end>
              Beranda
            </NavLink>
            <NavLink to={routes.product.index}>Koleksi</NavLink>
          </nav>
          <div className="nav-actions">
            <NavLink
              className="cart-link"
              to={routes.cart}
              aria-label={hasItems ? "Keranjang berisi produk" : "Keranjang"}
            >
              <ShoppingCart aria-hidden="true" size={21} strokeWidth={1.6} />
              {hasItems ? (
                <span className="cart-indicator" aria-hidden="true" />
              ) : null}
            </NavLink>
            <Link
              className="account-link"
              to={
                admin
                  ? routes.admin.index
                  : user
                    ? routes.profile
                    : routes.auth.login
              }
            >
              <UserRound aria-hidden="true" size={17} strokeWidth={1.6} />
              <span>{admin ? "Admin" : user ? "Profil" : "Masuk"}</span>
            </Link>
          </div>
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
        <Link to={routes.product.index}>Jelajahi koleksi</Link>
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
