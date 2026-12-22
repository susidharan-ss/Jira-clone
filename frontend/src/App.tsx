import { useEffect } from "react"

import { hasSession } from "@/lib/auth"
import { issueKeyOf, navigate, useRoute } from "@/lib/router"
import CantLoginPage from "@/pages/CantLoginPage"
import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"
import HomePage from "@/pages/HomePage"
import IssuePage from "@/pages/IssuePage"

export default function App() {
  const route = useRoute()
  const issueKey = issueKeyOf(route)
  const blocked = (route === "/home" || issueKey !== null) && !hasSession()

  useEffect(() => {
    // Guard: /home and issue pages need a stored token (presence only; expiry is not checked yet).
    if (blocked) navigate("/login", { replace: true })
  }, [blocked])

  if (blocked) return null
  if (route === "/home") return <HomePage />
  if (issueKey) return <IssuePage key={issueKey} issueKey={issueKey} />
  if (route === "/signup") return <SignupPage />
  if (route === "/cant-login") return <CantLoginPage />
  return <LoginPage />
}
