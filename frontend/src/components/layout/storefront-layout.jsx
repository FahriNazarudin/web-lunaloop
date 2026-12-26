import { useTranslation } from "react-i18next";
import { matchPath, Outlet, useLocation, useNavigation } from "react-router";
import { routes } from "../../utils/routes";
import Footer from "./footer";
import Navbar from "./navbar";

export default function StorefrontLayout() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const thankYou = matchPath(routes.order.thankYou, pathname);
  const showFooter = !matchPath(routes.product.detail, pathname) && !thankYou;
  return (
    <>
      <a
        className="skip-link fixed left-3 top-1 z-40 bg-paper p-3"
        href="#main-content"
      >
        {t("common.skip")}
      </a>
      <div className="shop-theme flex min-h-dvh flex-1 flex-col">
        <Navbar thankYou={Boolean(thankYou)} />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1"
          aria-busy={navigation.state === "loading"}
        >
          <Outlet />
        </main>
        {showFooter && <Footer />}
      </div>
    </>
  );
}
