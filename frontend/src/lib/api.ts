import { clearSession, getAccessToken, getRefreshToken, storeTokens } from "@/lib/auth"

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

// ---------------------------------------------------------------- authenticated API

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message)
  }
}

let refreshing: Promise<boolean> | null = null

/** Exchange the refresh token for a new access token. False when it can't. */
function refreshAccessToken(): Promise<boolean> {
  refreshing ??= (async () => {
    const refresh = getRefreshToken()
    if (!refresh) return false
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
      })
      if (!res.ok) return false
      const data = (await res.json()) as { access_token: string; refresh_token?: string }
      storeTokens(data.access_token, data.refresh_token)
      return true
    } catch {
      return false
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

/** Fired when the session is unrecoverable (401 after a refresh attempt). */
export const SESSION_EXPIRED_EVENT = "app:session-expired"

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
        Authorization: `Bearer ${getAccessToken() ?? ""}`,
      },
    })
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0)
  }
  if (res.status === 401 && retry && (await refreshAccessToken())) {
    return request<T>(path, init, false)
  }
  if (res.status === 401) {
    clearSession()
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    throw new ApiError("Your session has expired. Please log in again.", 401)
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { detail?: unknown } | null
    const detail = typeof body?.detail === "string" ? body.detail : "Something went wrong."
    throw new ApiError(detail, res.status)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export interface Me {
  id: string
  email: string
  username: string
  full_name: string | null
}

export interface Project {
  id: string
  name: string
  key: string
  project_type: string
  category: string | null
  is_archived: boolean
}

export type HomeTab = "recommended" | "assigned" | "starred" | "worked_on" | "viewed"

export interface IssueListItem {
  id: string
  issue_key: string
  summary: string
  issue_type: string | null
  project_id: string
  project_name: string
  status: string | null
  assignee_id: string | null
  assignee_name: string | null
  participants: string[]
  is_starred: boolean
  activity_at: string
}

export interface LookupItem {
  id: string
  name: string
}

export const getMe = () => request<Me>("/users/me")
export const getProjects = () => request<Project[]>("/projects")
export const getIssues = (tab: HomeTab, q?: string) =>
  request<IssueListItem[]>(
    `/issues?tab=${tab}${q ? `&q=${encodeURIComponent(q)}` : ""}&limit=50`
  )
export const getAssignedCount = () => request<{ count: number }>("/issues/assigned-count")
export const starIssue = (key: string) => request<void>(`/issues/${key}/star`, { method: "PUT" })
export const unstarIssue = (key: string) => request<void>(`/issues/${key}/star`, { method: "DELETE" })
export const recordView = (key: string) => request<void>(`/issues/${key}/view`, { method: "POST" })
export const getIssueTypes = () => request<LookupItem[]>("/issue-types")
export const createIssue = (
  projectId: string,
  body: {
    summary: string
    description?: string
    issue_type_id?: string
    priority_id?: string
    due_date?: string
    assignee_id?: string
  }
) =>
  request<{ issue_key: string }>(`/projects/${projectId}/issues`, {
    method: "POST",
    body: JSON.stringify(body),
  })
export const logout = () =>
  request<void>("/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refresh_token: getRefreshToken() }),
  }).catch(() => undefined)
export const updateMe = (body: { full_name: string }) =>
  request<Me>("/users/me", { method: "PATCH", body: JSON.stringify(body) })

// ---------------------------------------------------------------- issue detail

export interface Issue {
  id: string
  project_id: string
  issue_key: string
  summary: string
  description: string | null
  status_id: string | null
  priority_id: string | null
  assignee_id: string | null
  reporter_id: string | null
  start_date: string | null
  due_date: string | null
  time_spent_minutes: number
  created_at: string
  updated_at: string
}

export interface IssueComment {
  id: string
  author_id: string | null
  body: string
  created_at: string
}

export interface IssueWorklog {
  id: string
  user_id: string | null
  time_spent_minutes: number
  comment: string | null
  started_at: string
}

export interface IssueHistoryEntry {
  id: string
  user_id: string | null
  field: string
  old_value: string | null
  new_value: string | null
  changed_at: string
}

export interface ProjectMember {
  user_id: string
  user_username: string
}

export const getIssue = (key: string) => request<Issue>(`/issues/${key}`)
/** The home-list row for one issue: it carries the star flag and names that getIssue lacks. */
export const getIssueListItem = (key: string) =>
  request<IssueListItem[]>(`/issues?q=${encodeURIComponent(key)}&limit=100`).then(
    (items) => items.find((i) => i.issue_key === key) ?? null
  )
export const getIssueStatuses = () => request<LookupItem[]>("/issue-statuses")
export const getPriorities = () => request<LookupItem[]>("/priorities")
export const getProjectMembers = (projectId: string) =>
  request<ProjectMember[]>(`/projects/${projectId}/members`)
export const getComments = (key: string) => request<IssueComment[]>(`/issues/${key}/comments`)
export const addComment = (key: string, body: string) =>
  request<IssueComment>(`/issues/${key}/comments`, { method: "POST", body: JSON.stringify({ body }) })
export const getWorklogs = (key: string) => request<IssueWorklog[]>(`/issues/${key}/worklogs`)
export const addWorklog = (key: string, body: { time_spent_minutes: number; comment?: string }) =>
  request<IssueWorklog>(`/issues/${key}/worklogs`, { method: "POST", body: JSON.stringify(body) })
export const getHistory = (key: string) => request<IssueHistoryEntry[]>(`/issues/${key}/history`)
export const transitionIssue = (key: string, statusId: string) =>
  request<Issue>(`/issues/${key}/transition`, {
    method: "POST",
    body: JSON.stringify({ status_id: statusId }),
  })
