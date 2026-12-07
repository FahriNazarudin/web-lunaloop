import { Outlet, useMatch, useNavigation } from "react-router";
import { routes } from "../../utils/routes";
import Footer from "./footer";
import Navbar from "./navbar";

export default function StorefrontLayout() {
  const navigation = useNavigation();
  const home = useMatch(routes.home);
  const catalog = useMatch(routes.product.index);
  return (
    <>
      <a
        className="skip-link fixed left-3 top-1 z-40 bg-paper p-3"
        href="#main-content"
      >
        Langsung ke konten
      </a>
      <div className="flex flex-1 flex-col">
        <Navbar />
        <main
          id="main-content"
          tabIndex={-1}
          className={
            home || catalog ? "shop-theme flex-1 bg-paper text-ink" : "flex-1"
          }
          aria-busy={navigation.state === "loading"}
        >
          <Outlet />
        </main>
        <Footer />
      </div>
    </>
  );
}
