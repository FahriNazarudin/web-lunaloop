const storageKey = "lunaloop.cart.v1";

function isCartItem(item) {
  return (
    item &&
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    Number.isSafeInteger(item.price) &&
    item.price > 0 &&
    typeof item.categoryId === "string" &&
    typeof item.categoryName === "string" &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );
}

export function loadCart() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(items) ? items.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // The cart remains available for the current session if storage is blocked.
  }
}
