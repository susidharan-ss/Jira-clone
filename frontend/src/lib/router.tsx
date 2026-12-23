import {
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react"

export const ROUTES = ["/login", "/signup", "/cant-login", "/home"] as const
export type RoutePath = (typeof ROUTES)[number] | `/issues/${string}`

const NAV_EVENT = "app:navigate"

const ISSUE_PATH = /^\/issues\/([a-z][a-z0-9]*-\d+)$/i

/** The issue key of an /issues/:issueKey route, or null for any other route. */
export function issueKeyFromRoute(route: string): string | null {
  return ISSUE_PATH.exec(route)?.[1].toUpperCase() ?? null
}

/** Maps any pathname to a known route; "/" and unknown paths fall back to /login. */
export function resolveRoute(pathname: string): RoutePath {
  const trimmed = pathname.replace(/\/+$/, "")
  const issueKey = issueKeyFromRoute(trimmed)
  if (issueKey) return `/issues/${issueKey}`
  const clean = trimmed.toLowerCase()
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
