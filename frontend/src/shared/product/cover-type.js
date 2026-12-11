export function coverType(name) {
  if (/\bnon[ -]?thermal\b/i.test(name)) return "Non-Thermal";
  if (/\bthermal\b/i.test(name)) return "Thermal";
  const padel = /\bpadel\b/i.test(name);
  const tennis = /\btennis\b|\btenis\b/i.test(name);

  if (padel && tennis) return "Cover padel & tenis";
  if (padel) return "Cover padel";
  if (tennis) return "Cover tenis";
  return null;
}
