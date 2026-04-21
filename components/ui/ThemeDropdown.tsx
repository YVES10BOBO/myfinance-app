"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown, CheckCircle } from "lucide-react"

export const THEME_COLORS = [
  { name: "Green",     hex: "#277C78" },
  { name: "Grey",      hex: "#626070" },
  { name: "Cyan",      hex: "#82C9D7" },
  { name: "Orange",    hex: "#BE6C49" },
  { name: "Purple",    hex: "#AF81BA" },
  { name: "Red",       hex: "#C94736" },
  { name: "Yellow",    hex: "#F2CDAC" },
  { name: "Navy",      hex: "#3F82B2" },
  { name: "Turquoise", hex: "#59A2A0" },
  { name: "Brown",     hex: "#93674F" },
  { name: "Magenta",   hex: "#934F6F" },
  { name: "Blue",      hex: "#7F9161" },
]

interface ThemeDropdownProps {
  value: string
  onChange: (hex: string) => void
  usedColors?: string[]
  error?: string
  openUpward?: boolean
}

export default function ThemeDropdown({
  value,
  onChange,
  usedColors = [],
  error,
  openUpward = true,
}: ThemeDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = THEME_COLORS.find((c) => c.hex === value)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between border rounded-lg px-4 py-3 text-sm bg-white focus:outline-none ${
          error ? "border-[#C94736]" : "border-[#98908B] focus:border-[#201F24]"
        }`}
      >
        {selected ? (
          <span className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: selected.hex }} />
            <span className="text-[#201F24]">{selected.name}</span>
          </span>
        ) : (
          <span className="text-[#98908B]">Select a theme</span>
        )}
        <ChevronDown size={16} className="text-[#696868]" />
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 bg-white border border-[#E0DADA] rounded-xl shadow-xl z-30 py-2 max-h-64 overflow-y-auto ${
            openUpward ? "bottom-full mb-1" : "top-full mt-1"
          }`}
        >
          {THEME_COLORS.map((c) => {
            const isUsed = usedColors.includes(c.hex) && c.hex !== value
            return (
              <button
                key={c.name}
                type="button"
                disabled={isUsed}
                onClick={() => { onChange(c.hex); setOpen(false) }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                  isUsed ? "opacity-40 cursor-not-allowed" : "hover:bg-[#F8F4F0] cursor-pointer"
                } ${value === c.hex ? "bg-[#F8F4F0]" : ""}`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: c.hex }} />
                  <span className={value === c.hex ? "font-semibold text-[#201F24]" : "text-[#201F24]"}>
                    {c.name}
                  </span>
                </span>
                {value === c.hex && <CheckCircle size={14} className="text-[#277C78]" />}
                {isUsed && <span className="text-[10px] text-[#98908B]">Already used</span>}
              </button>
            )
          })}
        </div>
      )}

      {error && <p className="text-xs text-[#C94736] mt-1">{error}</p>}
    </div>
  )
}
