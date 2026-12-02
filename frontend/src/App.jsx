import { createBrowserRouter, RouterProvider, useLocation } from "react-router";
import { Provider } from "react-redux";
import StorefrontLayout from "./components/layout/storefront-layout";
import Home, { loadHome } from "./pages/home";
import Catalog, { loadProducts } from "./pages/product";
import ProductDetail, { loadProduct } from "./pages/product/detail";
import RouteError from "./pages/not-found";
import { store } from "./store";

function lazyPage(load) {
  return async () => ({ Component: (await load()).default });
}

function InitialPage() {
  const { pathname } = useLocation();
  return (
    <p className="shell content-page" role="status">
      {pathname === "/" ? "Memuat LunaLoop…" : "Memuat halaman…"}
    </p>
  );
}

const router = createBrowserRouter([
  {
    Component: StorefrontLayout,
    children: [
      {
        index: true,
        loader: loadHome,
        Component: Home,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: "products",
        loader: loadProducts,
        Component: Catalog,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: "products/:id",
        loader: loadProduct,
        Component: ProductDetail,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: "cart",
        lazy: lazyPage(() => import("./pages/cart")),
        HydrateFallback: InitialPage,
      },
      {
        path: "login",
        lazy: lazyPage(() => import("./pages/auth/login")),
        HydrateFallback: InitialPage,
      },
      {
        path: "register",
        lazy: lazyPage(() => import("./pages/auth/register")),
        HydrateFallback: InitialPage,
      },
      {
        path: "forgot-password",
        lazy: lazyPage(() => import("./pages/auth/forgot-password")),
        HydrateFallback: InitialPage,
      },
      {
        path: "reset-password",
        lazy: lazyPage(() => import("./pages/auth/reset-password")),
        HydrateFallback: InitialPage,
      },
      {
        path: "dashboard",
        lazy: lazyPage(() => import("./pages/dashboard")),
        HydrateFallback: InitialPage,
      },
      {
        path: "admin",
        lazy: lazyPage(() => import("./pages/product/add")),
        HydrateFallback: InitialPage,
      },
      {
        path: "*",
        loader: () => {
          throw new Response(null, { status: 404 });
        },
        errorElement: <RouteError />,
      },
    ],
  },
]);

export default function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}
