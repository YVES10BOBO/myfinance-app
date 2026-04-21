"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  ArrowLeftRight,
  Target,
  PiggyBank,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { setCurrentUser } from "@/lib/storage"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", icon: Target },
  { href: "/pots", label: "Pots", icon: PiggyBank },
  { href: "/recurring-bills", label: "Recurring bills", icon: ReceiptText },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  function handleLogout() {
    setCurrentUser(null)
    router.push("/login")
  }

  return (
    <aside
      className={cn(
        "flex flex-col bg-[#201F24] text-white transition-all duration-300 min-h-screen",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="px-6 py-8 mb-2">
        {collapsed ? (
          <span className="text-[#277C78] font-bold text-xl">f</span>
        ) : (
          <span className="font-bold text-xl tracking-tight">finance</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-4 px-6 py-4 rounded-r-xl transition-colors relative",
                active
                  ? "bg-[#F8F4F0] text-[#201F24] font-semibold"
                  : "text-[#B3B3B3] hover:text-white"
              )}
            >
              {active && (
                <span className="absolute left-0 top-0 h-full w-1 bg-[#277C78] rounded-r-sm" />
              )}
              <Icon
                size={20}
                className={active ? "text-[#277C78]" : "text-[#B3B3B3]"}
              />
              {!collapsed && <span className="text-sm">{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Minimize / Expand */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-3 px-6 py-5 text-[#B3B3B3] hover:text-white transition-colors"
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        {!collapsed && <span className="text-sm">Minimize Menu</span>}
      </button>
    </aside>
  )
}
