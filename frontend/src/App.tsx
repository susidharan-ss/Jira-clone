import { useRoute } from "@/lib/router"
import CantLoginPage from "@/pages/CantLoginPage"
import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"

export default function App() {
  const route = useRoute()
  if (route === "/signup") return <SignupPage />
  if (route === "/cant-login") return <CantLoginPage />
  return <LoginPage />
}
