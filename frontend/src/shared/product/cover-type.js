export function coverType(name, t) {
  if (/\bnon[ -]?thermal\b/i.test(name)) return "Non-Thermal";
  if (/\bthermal\b/i.test(name)) return "Thermal";
  const padel = /\bpadel\b/i.test(name);
  const tennis = /\btennis\b|\btenis\b/i.test(name);

  if (padel && tennis) return t("products.both");
  if (padel) return t("products.padel");
  if (tennis) return t("products.tennis");
  return null;
}
