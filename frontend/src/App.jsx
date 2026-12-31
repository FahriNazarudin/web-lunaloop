import { useTranslation } from "react-i18next";
import {
  createBrowserRouter,
  data,
  replace,
  RouterProvider,
  useLocation,
} from "react-router";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import Status from "./components/common/status";
import StorefrontLayout from "./components/layout/storefront-layout";
import Home from "./pages/home";
import ProductDetail from "./pages/product/detail";
import RouteError, { NotFoundPage } from "./pages/not-found";
import { store } from "./store";
import { routes } from "./utils/routes";

function lazyPage(load, name = "default") {
  return async () => ({ Component: (await load())[name] });
}

function InitialPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <div className="px-6 pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <Status>
        {pathname === routes.home
          ? t("common.loadingBrand")
          : t("common.loadingPage")}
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
      {
        index: true,
        handle: { title: "admin.dashboard" },
        lazy: lazyPage(() => import("./pages/admin/dashboard")),
      },
      {
        path: `${routes.admin.products}/:id?`,
        handle: {
          title: "admin.products",
          detail: "products.details",
          to: routes.admin.products,
        },
        lazy: lazyPage(() => import("./pages/admin/products")),
      },
      {
        path: routes.admin.addProduct,
        handle: {
          title: "admin.products",
          child: "products.add",
          to: routes.admin.products,
        },
        lazy: lazyPage(() => import("./pages/admin/product-add")),
      },
      {
        path: `${routes.admin.orders}/:id?`,
        handle: {
          title: "orders.title",
          detail: "orders.details",
          to: routes.admin.orders,
        },
        lazy: lazyPage(() => import("./pages/admin/payment")),
      },
      {
        path: `${routes.admin.customer}/:id?`,
        handle: {
          title: "admin.customers",
          detail: "customers.details",
          to: routes.admin.customer,
        },
        lazy: lazyPage(() => import("./pages/admin/customer")),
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
        path: routes.about,
        lazy: lazyPage(() => import("./pages/about")),
      },
      {
        path: routes.contact,
        lazy: lazyPage(() => import("./pages/contact")),
      },
      {
        path: routes.product.index,
        lazy: lazyPage(() => import("./pages/product")),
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
        path: routes.order.thankYou,
        lazy: lazyPage(() => import("./pages/orders/thank-you")),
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
    ],
  },
  {
    path: "*",
    loader: () => data(null, { status: 404 }),
    Component: NotFoundPage,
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
