import { useState } from "react"

import { updateMe, type Me } from "@/lib/api"

interface Props {
  me: Me | null
  onSaved: (me: Me) => void
  onClose: () => void
}

export function SettingsDialog({ me, onSaved, onClose }: Props) {
  const [fullName, setFullName] = useState(me?.full_name ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      onSaved(await updateMe({ full_name: fullName.trim() }))
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Profile and settings"
        onSubmit={save}
        className="w-full max-w-md rounded bg-white p-6 shadow-xl"
      >
        <h2 className="mb-4 text-lg font-semibold text-[#292A2E]">Profile and settings</h2>
        <label className="mb-1 block text-sm font-medium text-[#44546F]" htmlFor="settings-email">Email</label>
        <input id="settings-email" disabled value={me?.email ?? ""} className="mb-3 h-9 w-full rounded border border-[#DCDFE4] bg-[#F1F2F4] px-2 text-sm text-[#626F86]" />
        <label className="mb-1 block text-sm font-medium text-[#44546F]" htmlFor="settings-name">Full name</label>
        <input
          id="settings-name"
          autoFocus
          maxLength={255}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="h-9 w-full rounded border border-[#8590A2] bg-white px-2 text-sm text-[#292A2E] focus:outline-none focus:ring-2 focus:ring-[#1868DB]"
        />
        {error && <p role="alert" className="mt-2 text-sm text-[#AE2E24]">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-8 rounded px-3 text-sm hover:bg-[#091E420F]">Cancel</button>
          <button type="submit" disabled={saving} className="h-8 rounded bg-[#1868DB] px-3 text-sm font-semibold text-white hover:bg-[#1558BC] disabled:opacity-60">
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  )
}
