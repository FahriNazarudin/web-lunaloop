import {
  createBrowserRouter,
  replace,
  RouterProvider,
  useLocation,
} from "react-router";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import Status from "./components/common/status";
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
    <div className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <Status>
        {pathname === routes.home ? "Memuat LunaLoop…" : "Memuat halaman…"}
      </Status>
    </div>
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
      {
        path: routes.admin.customer,
        element: (
          <section>
            <div className="admin-heading mb-6 flex flex-wrap items-center justify-between gap-4  pb-4">
              <h1>Pelanggan</h1>
            </div>
            <p className="grid justify-items-center gap-3 rounded-panel border border-outline bg-subtle px-5 py-10 text-center">
              Daftar pelanggan belum tersedia.
            </p>
          </section>
        ),
      },
    ],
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
      <Toaster position="top-center" />
    </Provider>
  );
}
