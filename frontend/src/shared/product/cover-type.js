export function coverType(name) {
  const padel = /\bpadel\b/i.test(name);
  const tennis = /\btennis\b|\btenis\b/i.test(name);

  if (padel && tennis) return "Cover padel & tenis";
  if (padel) return "Cover padel";
  if (tennis) return "Cover tenis";
  return null;
}
