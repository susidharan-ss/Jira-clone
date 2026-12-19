import { useEffect, useState } from "react"

import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"

export default function App() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  return path === "/signup" ? <SignupPage /> : <LoginPage />
}
