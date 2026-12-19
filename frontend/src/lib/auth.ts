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
