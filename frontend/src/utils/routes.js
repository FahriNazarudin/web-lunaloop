import { generatePath } from "react-router";

export const routes = {
  home: "/",
  about: "/about-us",
  contact: "/contact-us",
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
  order: {
    index: "/orders",
    detail: "/orders/:id",
    thankYou: "/orders/:id/thank-you",
  },
  profile: "/profile",
  admin: {
    index: "/admin",
    products: "/admin/products",
    orders: "/admin/payment",
    customer: "/admin/customer",
    addProduct: "/admin/products/new",
  },
};

export function productDetailPath(id) {
  return generatePath(routes.product.detail, { id: encodeURIComponent(id) });
}

export function orderDetailPath(id) {
  return generatePath(routes.order.detail, { id: encodeURIComponent(id) });
}
