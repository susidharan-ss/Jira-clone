import { useEffect } from "react"

import { hasSession } from "@/lib/auth"
import { SESSION_EXPIRED_EVENT } from "@/lib/api"
import { issueKeyFromRoute, navigate, NOT_FOUND, useRoute } from "@/lib/router"
import CantLoginPage from "@/pages/CantLoginPage"
import LiveChatPage from "@/pages/LiveChatPage"
import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"
import SupportChatPage from "@/pages/SupportChatPage"
import HomePage from "@/pages/HomePage"
import IssuePage from "@/pages/IssuePage"
import NotFoundPage from "@/pages/NotFoundPage"
import SupportPage from "@/pages/SupportPage"

export default function App() {
  const route = useRoute()
  const issueKey = issueKeyFromRoute(route)
  const blocked = (route === "/home" || issueKey !== null) && !hasSession()

  useEffect(() => {
    // Guard: /home and /issues/:issueKey need a stored token (presence only; expiry is not checked yet).
    if (blocked) navigate("/login", { replace: true })
  }, [blocked])

  useEffect(() => {
    const expired = () => navigate("/login", { replace: true })
    window.addEventListener(SESSION_EXPIRED_EVENT, expired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expired)
  }, [])

  if (blocked) return null
  if (issueKey) return <IssuePage key={issueKey} issueKey={issueKey} />
  if (route === "/home") return <HomePage />
  if (route === "/signup") return <SignupPage />
  if (route === "/cant-login") return <CantLoginPage />
  if (route === "/support") return <SupportPage />
  if (route === "/support/live-chat") return <LiveChatPage />
  if (route === "/support/ticket") return <SupportChatPage />
  if (route === NOT_FOUND) return <NotFoundPage />
  return <LoginPage />
}
