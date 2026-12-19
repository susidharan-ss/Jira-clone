const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8001/api/v1"

export interface LoginResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

/** POST /auth/login. Throws on any non-2xx response or network error. */
export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    throw new Error(`Login failed with status ${res.status}`)
  }
  return (await res.json()) as LoginResponse
}
