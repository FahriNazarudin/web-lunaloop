import { matchPath, Outlet, useLocation, useNavigation } from "react-router";
import { routes } from "../../utils/routes";
import Footer from "./footer";
import Navbar from "./navbar";

export default function StorefrontLayout() {
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const orderDetail = Boolean(
    matchPath(routes.order.detail, pathname) ||
    matchPath(routes.order.thankYou, pathname),
  );
  const showFooter = !(
    matchPath(routes.product.detail, pathname) || orderDetail
  );
  return (
    <>
      <a
        className="skip-link fixed left-3 top-1 z-40 bg-paper p-3"
        href="#main-content"
      >
        Langsung ke konten
      </a>
      <div className="shop-theme flex min-h-dvh flex-1 flex-col">
        <Navbar orderDetail={orderDetail} />
        <main
          id="main-content"
          tabIndex={-1}
          className={
            orderDetail || matchPath(routes.order.index, pathname)
              ? "order-page flex-1"
              : "flex-1"
          }
          aria-busy={navigation.state === "loading"}
        >
          <Outlet />
        </main>
        {showFooter && <Footer />}
      </div>
    </>
  );
}
