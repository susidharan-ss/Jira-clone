import { avatarColor, initials } from "@/components/layout/util"

export function Avatar({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <span
      title={name}
      className="tf-keep inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        backgroundColor: avatarColor(name),
      }}
    >
      {initials(name)}
    </span>
  )
}
