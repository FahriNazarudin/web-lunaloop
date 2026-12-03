import {
  createBrowserRouter,
  replace,
  RouterProvider,
  useLocation,
} from "react-router";
import { Provider } from "react-redux";
import StorefrontLayout from "./components/layout/storefront-layout";
import Home, { loadHome } from "./pages/home";
import Catalog, { loadProducts } from "./pages/product";
import ProductDetail, { loadProduct } from "./pages/product/detail";
import RouteError from "./pages/not-found";
import { store } from "./store";
import { routes } from "./utils/routes";

function lazyPage(load, name = "default") {
  return async () => ({ Component: (await load())[name] });
}

function InitialPage() {
  const { pathname } = useLocation();
  return (
    <p className="shell content-page" role="status">
      {pathname === routes.home ? "Memuat LunaLoop…" : "Memuat halaman…"}
    </p>
  );
}

const router = createBrowserRouter([
  {
    path: routes.admin.index,
    lazy: lazyPage(() => import("./pages/admin")),
    HydrateFallback: InitialPage,
    children: [
      { index: true, lazy: lazyPage(() => import("./shared/admin/dashboard")) },
      {
        path: routes.admin.products,
        lazy: lazyPage(() => import("./shared/admin/list-content")),
      },
      {
        path: routes.admin.addProduct,
        lazy: lazyPage(() => import("./pages/product/add")),
      },
      {
        path: routes.admin.payment,
        lazy: lazyPage(() => import("./pages/orders"), "AdminOrders"),
      },
      { path: routes.admin.customer, element: <h1>Customer</h1> },
    ],
  },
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
        path: routes.product.index,
        loader: loadProducts,
        Component: Catalog,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: routes.product.detail,
        loader: loadProduct,
        Component: ProductDetail,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: routes.cart,
        lazy: lazyPage(() => import("./pages/cart")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.order.index,
        lazy: lazyPage(() => import("./pages/orders")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.order.detail,
        lazy: lazyPage(() => import("./pages/orders"), "OrderDetail"),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.auth.login,
        lazy: lazyPage(() => import("./pages/auth/login")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.auth.register,
        lazy: lazyPage(() => import("./pages/auth/register")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.auth.forgotPassword,
        lazy: lazyPage(() => import("./pages/auth/forgot-password")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.auth.resetPassword,
        lazy: lazyPage(() => import("./pages/auth/reset-password")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.profile,
        lazy: lazyPage(() => import("./pages/profile")),
        HydrateFallback: InitialPage,
      },
      {
        path: "/dashboard",
        loader: () => replace(routes.profile),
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
