"use client"

import { useState, useMemo } from "react"
import { Search } from "lucide-react"
import { useFinanceData } from "@/hooks/useFinanceData"
import { generateId, formatCurrency, sortBills, getBillStatus } from "@/lib/utils"
import type { SortOption } from "@/lib/types"
import Modal from "@/components/ui/Modal"
import SortDropdown from "@/components/ui/SortDropdown"
import Pagination from "@/components/ui/Pagination"
import Avatar from "@/components/ui/Avatar"

const PER_PAGE = 10

export default function RecurringBillsPage() {
  const { data, addBill, deleteBill } = useFinanceData()
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortOption>("Latest")
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: "", amount: "", dueDay: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const filtered = useMemo(() => {
    let list = [...data.recurringBills]
    if (search) list = list.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()))
    return sortBills(list, sort)
  }, [data.recurringBills, search, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const paidTotal = data.recurringBills
    .filter((b) => getBillStatus(b) === "paid")
    .reduce((s, b) => s + b.amount, 0)
  const upcomingTotal = data.recurringBills
    .filter((b) => getBillStatus(b) === "upcoming")
    .reduce((s, b) => s + b.amount, 0)
  const dueSoonTotal = data.recurringBills
    .filter((b) => getBillStatus(b) === "due-soon")
    .reduce((s, b) => s + b.amount, 0)
  const totalBills = data.recurringBills.reduce((s, b) => s + b.amount, 0)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Name is required"
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) errs.amount = "Enter a valid amount"
    const day = Number(form.dueDay)
    if (!form.dueDay || isNaN(day) || day < 1 || day > 31) errs.dueDay = "Enter a day between 1-31"
    if (Object.keys(errs).length) { setErrors(errs); return }
    addBill({ id: generateId(), name: form.name.trim(), amount: Number(form.amount), dueDay: day })
    setForm({ name: "", amount: "", dueDay: "" })
    setErrors({})
    setShowModal(false)
  }

  const statusColors = { paid: "#277C78", "due-soon": "#C94736", upcoming: "#F2CDAC" }
  const statusLabels = { paid: "Paid", "due-soon": "Due Soon", upcoming: "Upcoming" }

  return (
    <div className="p-8 max-w-[1000px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Recurring Bills</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#201F24] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#333] transition-colors"
        >
          +Add New Bill
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        {/* Summary */}
        <div className="flex flex-col gap-4">
          <div className="bg-[#201F24] rounded-2xl p-6 text-white">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4">
              <span className="text-2xl">🧾</span>
            </div>
            <p className="text-sm text-[#B3B3B3] mb-1">Total bills</p>
            <p className="text-3xl font-bold">{formatCurrency(totalBills)}</p>
          </div>
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-bold text-[#201F24] mb-4">Summary</h3>
            <div className="flex flex-col gap-3">
              {[
                { label: "Paid bills", value: paidTotal, color: "#277C78" },
                { label: "Total Upcoming", value: upcomingTotal, color: "#F2CDAC" },
                { label: "Due Soon", value: dueSoonTotal, color: "#C94736" },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="flex justify-between items-center py-3 border-b border-[#F2EDEB] last:border-0"
                >
                  <span className="text-sm text-[#696868]" style={label === "Due Soon" ? { color: "#C94736" } : {}}>
                    {label}
                  </span>
                  <span className="text-sm font-semibold" style={label === "Due Soon" ? { color: "#C94736" } : {}}>
                    {formatCurrency(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bills Table */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98908B]" />
              <input
                type="text"
                placeholder="Search bills"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-9 pr-4 py-2.5 border border-[#98908B] rounded-lg text-sm focus:outline-none focus:border-[#201F24]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#696868]">Sort by</span>
              <SortDropdown value={sort} onChange={(v) => { setSort(v); setPage(1) }} />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-2 mb-3">
            <span className="text-xs text-[#696868]">Bill Title</span>
            <span className="text-xs text-[#696868]">Due Date</span>
            <span className="text-xs text-[#696868] text-right">Amount</span>
          </div>

          {paged.length === 0 ? (
            <p className="text-center text-[#696868] py-12">No results.</p>
          ) : (
            <div className="divide-y divide-[#F2EDEB]">
              {paged.map((b) => {
                const status = getBillStatus(b)
                const color = statusColors[status]
                return (
                  <div key={b.id} className="grid grid-cols-[1fr_auto_auto] gap-4 items-center py-4 px-2 group">
                    <div className="flex items-center gap-3">
                      <Avatar name={b.name} size={36} />
                      <div>
                        <p className="text-sm font-medium text-[#201F24]">{b.name}</p>
                        <p className="text-xs" style={{ color }}>
                          {statusLabels[status]}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-[#696868]">
                      Monthly – {b.dueDay}
                      {b.dueDay === 1 ? "st" : b.dueDay === 2 ? "nd" : b.dueDay === 3 ? "rd" : "th"}
                    </span>
                    <div className="flex items-center gap-3 justify-end">
                      <span className="text-sm font-semibold text-[#201F24]">{formatCurrency(b.amount)}</span>
                      <button
                        onClick={() => deleteBill(b.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#C94736] text-xs transition-opacity"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </div>
      </div>

      {showModal && (
        <Modal title="Add New Recurring Bill" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Bill Name</label>
              <input
                type="text" maxLength={30} placeholder="e.g. Netflix"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none"
              />
              {errors.name && <p className="text-xs text-[#C94736] mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Monthly Amount</label>
              <input
                type="number" min="0.01" step="0.01" placeholder="e.g. $14.99"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none"
              />
              {errors.amount && <p className="text-xs text-[#C94736] mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Due Day of Month</label>
              <input
                type="number" min="1" max="31" placeholder="e.g. 15"
                value={form.dueDay}
                onChange={(e) => setForm({ ...form, dueDay: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none"
              />
              {errors.dueDay && <p className="text-xs text-[#C94736] mt-1">{errors.dueDay}</p>}
            </div>
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold">
              Add Bill
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
