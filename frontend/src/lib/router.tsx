import {
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react"

export const ROUTES = ["/login", "/signup", "/cant-login", "/home"] as const
export type IssuePath = `/issues/${string}`
export type RoutePath = (typeof ROUTES)[number] | IssuePath

const NAV_EVENT = "app:navigate"

const ISSUE_PATH = /^\/issues\/([A-Za-z0-9]+-\d+)$/i

export const issuePath = (key: string): IssuePath => `/issues/${key}`

/** The :issueKey of an /issues/:issueKey path (case preserved), or null. */
export function issueKeyOf(pathname: string): string | null {
  return pathname.replace(/\/+$/, "").match(ISSUE_PATH)?.[1] ?? null
}

/** Maps any pathname to a known route; "/" and unknown paths fall back to /login. */
export function resolveRoute(pathname: string): RoutePath {
  const key = issueKeyOf(pathname)
  if (key) return issuePath(key)
  const clean = pathname.replace(/\/+$/, "").toLowerCase()
  return (ROUTES as readonly string[]).includes(clean) ? (clean as RoutePath) : "/login"
}

/** Change the URL with the History API and notify subscribers. */
export function navigate(path: string, { replace = false } = {}) {
  if (replace) window.history.replaceState(null, "", path)
  else window.history.pushState(null, "", path)
  window.dispatchEvent(new Event(NAV_EVENT))
}

/** Current route; re-renders on link clicks and browser back/forward. */
export function useRoute(): RoutePath {
  const [pathname, setPathname] = useState(window.location.pathname)

  useEffect(() => {
    const sync = () => setPathname(window.location.pathname)
    window.addEventListener("popstate", sync)
    window.addEventListener(NAV_EVENT, sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener(NAV_EVENT, sync)
    }
  }, [])

  const route = resolveRoute(pathname)
  useEffect(() => {
    // Canonicalise "/", unknown paths and variants like "/login/" in place.
    if (window.location.pathname !== route) navigate(route, { replace: true })
  }, [route, pathname])
  return route
}

/** Anchor with a real href that navigates client-side on plain left clicks. */
export function Link({
  href,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: RoutePath }) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e)
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    )
      return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handleClick} {...rest} />
}
