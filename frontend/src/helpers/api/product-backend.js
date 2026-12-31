import api from "../../utils/api-utils.js";
import * as url from "../url-backend/product-backend-url.js";

const authenticated = { requiresAuth: true };
const productPath = (id) => `${url.URL_PRODUCT}/${encodeURIComponent(id)}`;

export const apiGetProductList = ({
  page,
  pageSize,
  sortBy,
  sortOrder,
  keyword,
  isActive,
  signal,
}) =>
  api.get(url.URL_PRODUCT, {
    params: {
      page,
      page_size: pageSize,
      sort_by: sortBy,
      sort_order: sortOrder,
      keyword,
      is_active: isActive,
    },
    signal,
    optionalAuth: true,
  });

export const apiGetCategories = ({ signal }) =>
  api.get(url.URL_CATEGORY, { signal });
export const apiGetProductById = ({ id, signal }) =>
  api.get(productPath(id), { signal, optionalAuth: true });
export const apiAddProduct = ({ data }) =>
  api.post(url.URL_PRODUCT, data, authenticated);
export const apiUpdateProduct = ({ id, data }) =>
  api.put(productPath(id), data, authenticated);
export const apiReactivateProduct = ({ id }) =>
  api.patch(`${productPath(id)}/reactivate`, undefined, authenticated);
export const apiDeleteProduct = ({ id }) =>
  api.delete(productPath(id), authenticated);

export async function apiGetProductCatalog() {
  const catalog = [];
  for (let page = 1; ; page++) {
    const { products, hasMore } = await apiGetProductList({
      page,
      pageSize: 100,
    });
    catalog.push(...products.map(({ imageUri, ...product }) => product));
    if (!hasMore) return catalog;
  }
}

export const apiImportProducts = (data) =>
  api.post(`${url.URL_PRODUCT}/bulk`, data, authenticated);
