import {
  createBrowserRouter,
  replace,
  RouterProvider,
  useLocation,
} from "react-router";
import { Provider } from "react-redux";
import StorefrontLayout from "./components/layout/storefront-layout";
import Home from "./pages/home";
import Catalog from "./pages/product";
import ProductDetail from "./pages/product/detail";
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
      { index: true, lazy: lazyPage(() => import("./pages/admin/dashboard")) },
      {
        path: routes.admin.products,
        lazy: lazyPage(() => import("./pages/admin/products")),
      },
      {
        path: routes.admin.addProduct,
        lazy: lazyPage(() => import("./pages/admin/product-add")),
      },
      {
        path: routes.admin.orders,
        lazy: lazyPage(() => import("./pages/orders/list"), "AdminOrders"),
      },
      { path: routes.admin.customer, element: <h1>Customer</h1> },
    ],
  },
  {
    Component: StorefrontLayout,
    children: [
      {
        index: true,
        Component: Home,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: routes.product.index,
        Component: Catalog,
        HydrateFallback: InitialPage,
        errorElement: <RouteError />,
      },
      {
        path: routes.product.detail,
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
        lazy: lazyPage(() => import("./pages/orders/list")),
        HydrateFallback: InitialPage,
      },
      {
        path: routes.order.detail,
        lazy: lazyPage(() => import("./pages/orders/detail")),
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
