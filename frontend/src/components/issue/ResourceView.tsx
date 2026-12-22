import type { ReactNode } from "react"

import type { Resource } from "@/components/issue/useResource"

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="text-sm text-[#AE2E24]">
      {message}{" "}
      {onRetry && (
        <button type="button" className="underline" onClick={onRetry}>Retry</button>
      )}
    </div>
  )
}

/** Loading, error and empty states for a loaded list. */
export function ResourceList<T>({
  resource,
  empty,
  children,
}: {
  resource: Resource<T[]>
  empty: string
  children: (item: T) => ReactNode
}) {
  const { data, error, reload } = resource
  return (
    <>
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {data === null ? (
        !error && <p className="text-sm text-[#626F86]">Loading…</p>
      ) : data.length === 0 ? (
        <p className="text-sm text-[#626F86]">{empty}</p>
      ) : (
        <ul className="space-y-4">{data.map(children)}</ul>
      )}
    </>
  )
}
