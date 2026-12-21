import { useCallback, useEffect, useState } from "react"

export type ThemeChoice = "light" | "dark" | "system"

const KEY = "taskflow.theme"
const DARK_CLASS = "tf-dark"

export function getStoredTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === "light" || v === "dark" || v === "system" ? v : "light"
  } catch {
    return "light"
  }
}

export function isDark(choice: ThemeChoice): boolean {
  if (choice === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches
  return choice === "dark"
}

/** Persist the choice. The dark class is applied by the home layout (see useTheme). */
export function storeTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    /* storage unavailable: choice lasts for this session only */
  }
  window.dispatchEvent(new Event("taskflow:theme"))
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(getStoredTheme)
  const [dark, setDark] = useState(() => isDark(getStoredTheme()))

  useEffect(() => {
    const sync = () => {
      const c = getStoredTheme()
      setChoice(c)
      setDark(isDark(c))
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    window.addEventListener("taskflow:theme", sync)
    mq.addEventListener("change", sync)
    return () => {
      window.removeEventListener("taskflow:theme", sync)
      mq.removeEventListener("change", sync)
    }
  }, [])

  const set = useCallback((c: ThemeChoice) => storeTheme(c), [])
  return { choice, dark, setChoice: set, darkClass: dark ? DARK_CLASS : "" }
}
