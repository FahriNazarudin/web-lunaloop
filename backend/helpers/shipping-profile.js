export function validPhone(value) {
  return (
    /^\+?[0-9][0-9 ()-]{6,23}$/.test(value) &&
    value.replace(/\D/g, "").length >= 7
  );
}

export function validAddress(value) {
  return Boolean(value && value.length <= 1000 && !value.includes("\0"));
}
