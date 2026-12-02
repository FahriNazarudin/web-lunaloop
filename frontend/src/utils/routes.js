import { generatePath } from "react-router";

export const routes = {
  home: "/",
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
  },
  product: {
    index: "/products",
    detail: "/products/:id",
  },
  cart: "/cart",
  dashboard: "/dashboard",
  admin: {
    index: "/admin",
    addProduct: "/admin/products/new",
  },
};

export function productDetailPath(id) {
  return generatePath(routes.product.detail, { id: encodeURIComponent(id) });
}
