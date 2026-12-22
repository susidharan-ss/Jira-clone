import { useCallback, useEffect, useState } from "react"

/**
 * Load data with `fetcher` (keep it referentially stable). `reload` refetches while
 * the previous data stays on screen; responses from superseded requests are ignored.
 */
export function useLoad<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let stale = false
    setError(null)
    fetcher()
      .then((r) => !stale && setData(r))
      .catch((e: Error) => !stale && setError(e))
    return () => {
      stale = true
    }
  }, [fetcher, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data, error, reload, setData }
}
