export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="text-sm text-[#AE2E24]">
      {message}{" "}
      <button type="button" className="underline" onClick={onRetry}>Retry</button>
    </div>
  )
}
