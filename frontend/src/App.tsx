import { useEffect } from "react"

import { hasSession } from "@/lib/auth"
import { navigate, useRoute } from "@/lib/router"
import CantLoginPage from "@/pages/CantLoginPage"
import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"
import WelcomePage from "@/pages/WelcomePage"

export default function App() {
  const route = useRoute()
  const blocked = route === "/home" && !hasSession()

  useEffect(() => {
    // Guard: /home needs a stored token (presence only; expiry is not checked yet).
    if (blocked) navigate("/login", { replace: true })
  }, [blocked])

  if (blocked) return null
  if (route === "/home") return <WelcomePage />
  if (route === "/signup") return <SignupPage />
  if (route === "/cant-login") return <CantLoginPage />
  return <LoginPage />
}
