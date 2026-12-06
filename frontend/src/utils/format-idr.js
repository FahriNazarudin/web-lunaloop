const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
export const formatPrice = (value) => rupiah.format(value);

export function formatProductPrice({ price, variantPrices }) {
  const amount = formatPrice(price);
  return variantPrices &&
    Object.values(variantPrices).some((value) => value !== price)
    ? `Mulai ${amount}`
    : amount;
}
