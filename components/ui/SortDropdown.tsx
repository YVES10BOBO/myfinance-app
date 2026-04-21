"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import type { SortOption } from "@/lib/types"

const OPTIONS: SortOption[] = ["Latest", "Oldest", "A to Z", "Z to A", "Highest", "Lowest"]

interface SortDropdownProps {
  value: SortOption
  onChange: (v: SortOption) => void
}

export default function SortDropdown({ value, onChange }: SortDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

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
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 border border-[#98908B] rounded-lg px-4 py-2.5 text-sm bg-white min-w-[120px] justify-between"
      >
        <span>{value}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <ul className="absolute right-0 top-full mt-1 bg-white border border-[#E0DADA] rounded-lg shadow-lg z-20 min-w-[140px] py-1">
          {OPTIONS.map((opt) => (
            <li
              key={opt}
              onClick={() => { onChange(opt); setOpen(false) }}
              className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-[#F8F4F0] ${value === opt ? "font-semibold text-[#201F24] bg-[#F8F4F0]" : "text-[#696868]"}`}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
