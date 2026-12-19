import { TriangleAlert } from "lucide-react"

/** Amber error banner used on the auth screens. */
export function AlertBanner({ children }: { children: string }) {
  return (
    <div role="alert" className="mb-4 flex items-start gap-3 rounded-[3px] bg-[#FFF7D6] p-4">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C25100]" aria-hidden="true" />
      <p className="text-sm text-[#172B4D]">{children}</p>
    </div>
  )
}
