import { useCallback, useEffect, useRef, useState } from "react"

/** Loads data and allows reloading it; old data stays visible while a reload runs. */
export function useResource<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data: T | null; error: Error | null }>({
    data: null,
    error: null,
  })
  const latest = useRef(0)

  const reload = useCallback(() => {
    const id = ++latest.current
    return load().then(
      (data) => {
        if (id === latest.current) setState({ data, error: null })
      },
      (error: Error) => {
        if (id === latest.current) setState((s) => ({ data: s.data, error }))
      }
    )
  }, [load])

  useEffect(() => {
    void reload()
  }, [reload])

  return { ...state, reload }
}

export type Resource<T> = ReturnType<typeof useResource<T>>
