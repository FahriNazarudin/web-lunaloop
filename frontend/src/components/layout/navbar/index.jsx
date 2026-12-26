import { useTranslation } from "react-i18next";
import { ArrowLeft, Menu, X } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/auth/selector";
import { Link, NavLink } from "react-router";
import { routes } from "../../../utils/routes";
import AccountButton from "./account-button";
import CartButton from "./cart-button";
import LanguageButton from "./language-button";
import LoginButton from "./login-button";

function Brand({ label }) {
  return (
    <Link
      to={routes.home}
      className="store-nav-brand inline-flex min-h-11 w-fit items-center"
    >
      <picture>
        <source media="(min-width: 721px)" srcSet="/images/wordmark.svg" />
        <img
          src="/images/wordmark-small.svg"
          width={143}
          height={20}
          alt={`LunaLoop, ${label}`}
          className="h-auto w-[143px] max-w-full tablet:w-[172px]"
        />
      </picture>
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

export function AuthNavbar({ floating = false }) {
  const { t } = useTranslation();
  const copy = t("nav", { returnObjects: true });

  return (
    <header
      className={
        floating
          ? "store-nav store-nav-floating sticky top-0 z-30"
          : "store-nav store-nav-main border-b border-outline bg-paper"
      }
    >
      <div className="shop-container store-nav-content flex items-center justify-between gap-2">
        <Brand label={copy.home} />
        <LanguageButton inline />
      </div>
    </header>
  );
}

export default function Navbar({ thankYou = false }) {
  const { t } = useTranslation();
  const copy = t("nav", { returnObjects: true });
  const user = useSelector(selectCurrentUser);
  const [menuOpen, setMenuOpen] = useState(false);

  function closePanel(event) {
    event.currentTarget.closest("[popover]").hidePopover();
  }

  if (thankYou) {
    return (
      <header className="store-nav store-nav-floating sticky top-0 z-30">
        <div className="shop-container store-nav-content relative flex items-center justify-center tablet:justify-between">
          <Link
            className="shop-round absolute left-[var(--gutter)] grid place-items-center tablet:hidden"
            to={routes.order.index}
            aria-label={copy.account.orders}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <span className="py-2 font-semibold tablet:hidden">
            {t("orders.details")}
          </span>
          <div className="hidden tablet:block">
            <Brand label={copy.home} />
          </div>
          <Link
            className="hidden py-2 text-sm font-semibold text-primary underline underline-offset-2 tablet:inline"
            to={routes.order.index}
          >
            {t("nav.viewOrders")}
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="store-nav store-nav-main sticky top-0 z-30 bg-paper text-ink">
      <div className="shop-container store-nav-content relative flex items-center gap-2 bg-paper tablet:gap-8">
        <Brand label={copy.home} />
        <nav aria-label={copy.navigation} className="hidden gap-6 tablet:flex">
          <NavigationLinks
            copy={copy}
            className="store-nav-link inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold underline-offset-8"
          />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden tablet:flex">
            <LanguageButton inline />
          </div>
          {user?.role !== "admin" && <CartButton />}
          <div className="hidden tablet:flex">
            {user ? (
              <AccountButton
                role={user.role}
                labels={copy.account}
                name={user.name?.split(" ")[0] || copy.accountLabel}
              />
            ) : (
              <LoginButton
                label={copy.accountLabel}
                signIn={copy.signIn}
                register={copy.register}
              />
            )}
          </div>
          <button
            type="button"
            className="store-nav-control store-nav-icon tablet:hidden"
            popoverTarget="nav-menu"
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          >
            {menuOpen ? (
              <X aria-hidden="true" size={18} />
            ) : (
              <Menu aria-hidden="true" size={18} />
            )}
          </button>
          <nav
            id="nav-menu"
            aria-label={copy.navigation}
            className="store-nav-panel mobile-store-menu shop-theme tablet:hidden"
            popover="auto"
            onToggle={(event) => setMenuOpen(event.newState === "open")}
          >
            <NavigationLinks
              copy={copy}
              className="store-nav-item"
              onClick={closePanel}
            />
            <NavLink
              to={routes.about}
              className="store-nav-item"
              onClick={closePanel}
            >
              {copy.about}
            </NavLink>
            <NavLink
              to={routes.contact}
              className="store-nav-item"
              onClick={closePanel}
            >
              {copy.contact}
            </NavLink>
            <div className="my-4 border-y border-outline py-4">
              <p className="mb-2 text-sm font-semibold">{copy.language}</p>
              <LanguageButton inline />
            </div>
            {user ? (
              <>
                <NavLink
                  to={
                    user.role === "admin" ? routes.admin.index : routes.profile
                  }
                  className="store-nav-item"
                  onClick={closePanel}
                >
                  {user.role === "admin"
                    ? copy.account.dashboard
                    : copy.account.profile}
                </NavLink>
                {user.role !== "admin" && (
                  <NavLink
                    to={routes.order.index}
                    className="store-nav-item"
                    onClick={closePanel}
                  >
                    {copy.account.orders}
                  </NavLink>
                )}
                <AccountButton
                  role={user.role}
                  labels={copy.account}
                  name={copy.accountLabel}
                  showLinks={false}
                />
              </>
            ) : (
              <>
                <Link
                  to={routes.auth.login}
                  className="store-nav-item"
                  onClick={closePanel}
                >
                  {copy.signIn}
                </Link>
                <Link
                  to={routes.auth.register}
                  className="store-nav-item"
                  onClick={closePanel}
                >
                  {copy.register}
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
