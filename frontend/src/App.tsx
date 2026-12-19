import HomePage from "@/pages/HomePage"
import LoginPage from "@/pages/LoginPage"
import SignUpPage from "@/pages/SignUpPage"
import { useHashRoute } from "@/lib/useHashRoute"

export default function App() {
  const route = useHashRoute()
  if (route === "signup") return <SignUpPage />
  if (route === "login") return <LoginPage />
  return <HomePage />
}
