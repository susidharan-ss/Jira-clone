const KEYS = ["access_token", "refresh_token"] as const

/**
 * True when an access token is stored (either storage, depending on
 * "Remember me"). Presence only: expiry is not validated yet.
 */
export function hasSession(): boolean {
  return !!(localStorage.getItem("access_token") || sessionStorage.getItem("access_token"))
}

export function clearSession() {
  for (const key of KEYS) {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  }
}

/** Storage that currently holds the session ("Remember me" picks local vs session). */
function activeStore(): Storage {
  return localStorage.getItem("access_token") ? localStorage : sessionStorage
}

export function getAccessToken(): string | null {
  return localStorage.getItem("access_token") ?? sessionStorage.getItem("access_token")
}

export function getRefreshToken(): string | null {
  return localStorage.getItem("refresh_token") ?? sessionStorage.getItem("refresh_token")
}

export function storeTokens(access: string, refresh?: string) {
  const store = activeStore()
  store.setItem("access_token", access)
  if (refresh) store.setItem("refresh_token", refresh)
}
