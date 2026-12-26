const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
export const formatPrice = (value) => rupiah.format(value);

export function formatProductPrice({ price, variantPrices }, t) {
  const amount = formatPrice(price);
  return variantPrices &&
    Object.values(variantPrices).some((value) => value !== price)
    ? t("products.from", { amount })
    : amount;
}
