import { getAvatarInitials, getAvatarColor } from "@/lib/utils"

interface AvatarProps {
  name: string
  size?: number
}

export default function Avatar({ name, size = 40 }: AvatarProps) {
  const bg = getAvatarColor(name)
  const initials = getAvatarInitials(name)
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold shrink-0"
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.35 }}
    >
      {initials}
    </div>
  )
}
