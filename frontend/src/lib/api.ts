const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1"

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

export class SignupError extends Error {
  constructor(
    message: string,
    public status: number,
    public fieldErrors: { email?: string; password?: string } = {}
  ) {
    super(message)
  }
}

/** POST /auth/signup. Throws SignupError with a user-safe message. */
export async function signup(email: string, password: string): Promise<string> {
  let res: Response
  try {
    res = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new SignupError("Could not reach the server. Check your connection and try again.", 0)
  }
  if (res.ok) {
    const data = (await res.json().catch(() => ({}))) as { message?: string }
    return data.message ?? ""
  }
  const data = (await res.json().catch(() => null)) as {
    detail?: string | { loc?: (string | number)[]; msg?: string }[]
  } | null
  if (res.status === 422 && Array.isArray(data?.detail)) {
    const fieldErrors: { email?: string; password?: string } = {}
    for (const item of data.detail) {
      const field = item.loc?.[item.loc.length - 1]
      const msg = (item.msg ?? "").replace(/^Value error, /, "")
      if ((field === "email" || field === "password") && !fieldErrors[field]) {
        fieldErrors[field] = msg
      }
    }
    throw new SignupError("Please correct the highlighted fields.", 422, fieldErrors)
  }
  if (res.status === 429) {
    throw new SignupError("Too many attempts. Please wait a few minutes and try again.", 429)
  }
  throw new SignupError("We couldn't create your account. Please try again later.", res.status)
}

export class RecoveryError extends Error {}

/** POST /auth/password-recovery. Resolves on the generic 200; throws RecoveryError otherwise. */
export async function requestPasswordRecovery(email: string): Promise<void> {
  let res: Response
  try {
    res = await fetch(`${API_URL}/auth/password-recovery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
  } catch {
    throw new RecoveryError("Could not reach the server. Check your connection and try again.")
  }
  if (res.ok) return
  if (res.status === 429) {
    throw new RecoveryError("Too many attempts. Please wait a few minutes and try again.")
  }
  throw new RecoveryError("Something went wrong while sending the recovery link. Please try again later.")
}
