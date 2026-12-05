import { useState } from "react";
import { Menu } from "lucide-react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router";
import { routes } from "../../../utils/routes";
import AccountButton from "./account-button";
import CartButton from "./cart-button";
import LanguageButton from "./language-button";
import LoginButton from "./login-button";

const navCopy = {
  id: {
    home: "Beranda",
    collection: "Koleksi",
    navigation: "Navigasi utama",
    language: "Bahasa",
    search: "Cari produk",
    cart: "Keranjang",
    cartFull: "Keranjang berisi produk",
    orders: "Pesanan saya",
    account: {
      menu: "Menu akun",
      profile: "Profil",
      dashboard: "Dashboard Admin",
      logout: "Keluar",
      pending: "Memproses…",
    },
  },
  en: {
    home: "Home",
    collection: "Collection",
    navigation: "Main navigation",
    language: "Language",
    search: "Search products",
    cart: "Cart",
    cartFull: "Cart contains products",
    orders: "My orders",
    account: {
      menu: "Account menu",
      profile: "Profile",
      dashboard: "Admin Dashboard",
      logout: "Logout",
      pending: "Signing out…",
    },
  },
};

function Brand({ label }) {
  return (
    <Link to={routes.home} className="inline-flex min-h-11 w-fit items-center">
      <img
        src="/images/lunaloop-wordmark.webp"
        width={480}
        height={67}
        alt={`LunaLoop, ${label}`}
        className="store-nav-brand h-auto w-16 mobile:w-32 tablet:w-40"
      />
    </Link>
  );
}

function NavigationLinks({ className, copy, onClick }) {
  return (
    <>
      <NavLink to={routes.home} end className={className} onClick={onClick}>
        {copy.home}
      </NavLink>
      <NavLink
        to={routes.product.index}
        className={className}
        onClick={onClick}
      >
        {copy.collection}
      </NavLink>
    </>
  );
}

export default function Navbar() {
  const [language, setLanguage] = useState(() => {
    try {
      if (localStorage.getItem("lunaloop.nav-language") === "en") return "en";
    } catch {
      return "id";
    }
    return "id";
  });
  const copy = navCopy[language];
  const user = useSelector((state) => state.auth.session.user);

  function selectLanguage(code) {
    setLanguage(code);
    try {
      localStorage.setItem("lunaloop.nav-language", code);
    } catch {
      // The selection still works when storage is unavailable.
    }
  }

  function closePanel(event) {
    event.currentTarget.closest("[popover]").hidePopover();
  }

  return (
    <header className="store-nav bg-transparent text-ink" lang={language}>
      <div className="page-shell store-nav-content relative flex items-center gap-2 tablet:gap-6 lg:gap-10">
        <Brand label={copy.home} />
        <nav
          aria-label={copy.navigation}
          className="hidden gap-5 tablet:flex lg:gap-8"
        >
          <NavigationLinks
            copy={copy}
            className="store-nav-link inline-flex min-h-11 items-center whitespace-nowrap text-base font-medium underline-offset-8"
          />
        </nav>
        <div className="ml-auto flex items-center gap-0.5 compact:gap-1 tablet:gap-2  ">
          <LanguageButton
            language={language}
            label={copy.language}
            onSelect={selectLanguage}
          />
          <CartButton
            label={copy.cart}
            filledLabel={copy.cartFull}
            ordersLabel={copy.orders}
            language={language}
          />
          {user ? (
            <AccountButton role={user.role} labels={copy.account} />
          ) : (
            <LoginButton />
          )}
          <button
            type="button"
            className="store-nav-control store-nav-icon tablet:hidden"
            popoverTarget="nav-menu"
            aria-label="Menu"
          >
            <Menu aria-hidden="true" size={20} />
          </button>
          <nav
            id="nav-menu"
            aria-label={copy.navigation}
            className="store-nav-panel shop-theme w-72 tablet:hidden"
            popover="auto"
          >
            <NavigationLinks
              copy={copy}
              className="store-nav-item"
              onClick={closePanel}
            />
          </nav>
        </div>
      </div>
    </header>
  );
}
