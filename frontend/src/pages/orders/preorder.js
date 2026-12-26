export const productionDays = 3;

const dayMs = 24 * 60 * 60 * 1000;
const wibOffset = 7 * 60 * 60 * 1000;

export function productionEnd(paidAt) {
  // Count from the day after payment, using the Jakarta calendar on every device.
  const local = new Date(new Date(paidAt).getTime() + wibOffset);
  let remaining = productionDays;
  while (remaining > 0) {
    local.setUTCDate(local.getUTCDate() + 1);
    const weekday = local.getUTCDay();
    if (weekday !== 0 && weekday !== 6) remaining--;
  }
  return new Date(local.getTime() - wibOffset);
}

export function arrivalEstimate(estimate, paidAt) {
  if (!paidAt || !estimate) return null;
  const elapsed = (productionEnd(paidAt) - new Date(paidAt)) / dayMs;
  if (estimate === "Hari yang sama") return elapsed + " hari";
  const range = estimate?.match(/^(\d+)(?:–(\d+))? hari$/);
  if (!range) return null;
  const first = Number(range[1]) + elapsed;
  return range[2]
    ? `${first}–${Number(range[2]) + elapsed} hari`
    : `${first} hari`;
}

// Courier estimates are returned in Indonesian regardless of the UI language.
export function formatEstimate(estimate, t) {
  if (estimate === "Hari yang sama") return t("orders.sameDay");
  if (estimate === "1 hari") return t("orders.oneDay");
  const match = estimate.match(/^(\d+(?:–\d+)?) hari$/);
  return match ? t("orders.days", { range: match[1] }) : estimate;
}
