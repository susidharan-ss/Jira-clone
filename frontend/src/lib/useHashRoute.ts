import { useEffect, useState } from "react"

export type Route = "home" | "login" | "signup"

function parse(hash: string): Route {
  const path = hash.replace(/^#\/?/, "")
  if (path === "signup") return "signup"
  if (path === "login") return "login"
  return "home"
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash))
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  return route
}
