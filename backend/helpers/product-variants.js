const variants = ["Non-Thermal", "Tennis", "Thermal"];

export function rupiah(value) {
  const amount =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return Number.isInteger(amount) && amount >= 1 && amount <= 2_000_000_000
    ? amount
    : null;
}

export function parseVariantPrices(prices) {
  if (!prices || Object.keys(prices).length !== variants.length) return null;
  const entries = variants.map((name) => [name, rupiah(prices[name])]);
  if (entries.some(([, price]) => price === null)) return null;
  return Object.fromEntries(entries);
}

export function priceForVariant({ price, variantPrices }, name) {
  if (!variantPrices) return price;
  return Object.hasOwn(variantPrices, name) ? variantPrices[name] : null;
}
