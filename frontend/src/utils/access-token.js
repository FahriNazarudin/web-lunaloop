const storageKey = "lunaloop.access-token.v1";
let memoryCredentials = null;
let memoryOnly = false;

function readCredentials() {
  if (memoryOnly) return memoryCredentials;
  try {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return memoryCredentials;
  }
}

export function getAccessToken() {
  const { accessToken } = readCredentials() ?? {};
  return typeof accessToken === "string" ? accessToken : null;
}

export function accessTokenTimeLeft() {
  const { expiresAt } = readCredentials() ?? {};
  return Number.isFinite(expiresAt) ? Math.max(0, expiresAt - Date.now()) : 0;
}

export function refreshTimeLeft() {
  const { refreshUntil } = readCredentials() ?? {};
  return Number.isFinite(refreshUntil)
    ? Math.max(0, refreshUntil - Date.now())
    : 0;
}

export function saveAccessToken({
  accessToken,
  expiresIn,
  refreshIdleSeconds,
}) {
  if (!accessToken || !Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new Error("Respons access token tidak valid.");
  }
  const now = Date.now();
  memoryCredentials = {
    accessToken,
    expiresAt: now + expiresIn * 1000,
    refreshUntil: now + refreshIdleSeconds * 1000,
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(memoryCredentials));
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
}

export function removeAccessToken() {
  memoryCredentials = null;
  try {
    localStorage.removeItem(storageKey);
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
}
