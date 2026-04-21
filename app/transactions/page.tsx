"use client"

import { useState, useMemo } from "react"
import { Search } from "lucide-react"
import { useFinanceData } from "@/hooks/useFinanceData"
import { generateId, sortTransactions, formatCurrency, formatDateShort } from "@/lib/utils"
import { TRANSACTION_CATEGORIES, type SortOption, type TransactionCategory } from "@/lib/types"
import Modal from "@/components/ui/Modal"
import SortDropdown from "@/components/ui/SortDropdown"
import Pagination from "@/components/ui/Pagination"
import Avatar from "@/components/ui/Avatar"

const PER_PAGE = 10

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Transactions" },
  ...TRANSACTION_CATEGORIES.map((c) => ({ value: c, label: c })),
]

export default function TransactionsPage() {
  const { data, addTransaction, deleteTransaction } = useFinanceData()
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortOption>("Latest")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)

  // Form state
  const [form, setForm] = useState({
    name: "",
    date: "",
    category: "" as TransactionCategory | "",
    amount: "",
    recurring: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const filtered = useMemo(() => {
    let list = [...data.transactions]
    if (search) list = list.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    if (categoryFilter !== "all") list = list.filter((t) => t.category === categoryFilter)
    return sortTransactions(list, sort)
  }, [data.transactions, search, categoryFilter, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Name is required"
    if (form.name.length > 30) errs.name = "Max 30 characters"
    if (!form.date) errs.date = "Date is required"
    if (!form.category) errs.category = "Category is required"
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) === 0)
      errs.amount = "Enter a valid amount"
    if (Object.keys(errs).length) { setErrors(errs); return }

    addTransaction({
      id: generateId(),
      name: form.name.trim(),
      date: form.date,
      category: form.category as TransactionCategory,
      amount: Number(form.amount),
      recurring: form.recurring,
    })
    setForm({ name: "", date: "", category: "", amount: "", recurring: false })
    setErrors({})
    setShowModal(false)
  }

  return (
    <div className="p-8 max-w-[900px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Transactions</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#201F24] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#333] transition-colors"
        >
          +Add New Transaction
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98908B]" />
            <input
              type="text"
              placeholder="Search transaction"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-9 pr-4 py-2.5 border border-[#98908B] rounded-lg text-sm focus:outline-none focus:border-[#201F24]"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#696868]">Sort by</span>
            <SortDropdown value={sort} onChange={(v) => { setSort(v); setPage(1) }} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#696868]">Filter by Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
              className="border border-[#98908B] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#201F24]"
            >
              {CATEGORY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-2 mb-3">
          <span className="text-xs text-[#696868]">Recipient / Sender</span>
          <span className="text-xs text-[#696868]">Category</span>
          <span className="text-xs text-[#696868]">Transaction Date</span>
          <span className="text-xs text-[#696868] text-right">Amount</span>
        </div>

        {/* Rows */}
        {paged.length === 0 ? (
          <p className="text-center text-[#696868] py-12">No transactions found.</p>
        ) : (
          <div className="divide-y divide-[#F2EDEB]">
            {paged.map((t) => (
              <div key={t.id} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center py-4 px-2 group">
                <div className="flex items-center gap-3">
                  <Avatar name={t.name} size={40} />
                  <span className="text-sm font-medium text-[#201F24]">{t.name}</span>
                </div>
                <span className="text-sm text-[#696868]">{t.category}</span>
                <span className="text-sm text-[#696868]">{formatDateShort(t.date)}</span>
                <div className="flex items-center gap-3 justify-end">
                  <span className={`text-sm font-semibold ${t.amount > 0 ? "text-[#277C78]" : "text-[#201F24]"}`}>
                    {t.amount > 0 ? "+" : "-"}{formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#C94736] text-xs hover:underline transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>

      {/* Modal */}
      {showModal && (
        <Modal title="Add New Transaction" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Transaction Name</label>
              <input
                type="text"
                maxLength={30}
                placeholder="e.g Urban Services Hub"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
              />
              <div className="flex justify-between mt-1">
                {errors.name && <p className="text-xs text-[#C94736]">{errors.name}</p>}
                <p className="text-xs text-[#696868] ml-auto">{30 - form.name.length} characters left</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Transaction Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] bg-[#F8F4F0]"
              />
              {errors.date && <p className="text-xs text-[#C94736] mt-1">{errors.date}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as TransactionCategory })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
              >
                <option value="">Select a category</option>
                {TRANSACTION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-[#C94736] mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Amount</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g $1000 (negative for expense)"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
              />
              {errors.amount && <p className="text-xs text-[#C94736] mt-1">{errors.amount}</p>}
              <p className="text-xs text-[#696868] mt-1">Use positive for income, negative for expense</p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="recurring"
                checked={form.recurring}
                onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
                className="w-4 h-4 accent-[#277C78]"
              />
              <label htmlFor="recurring" className="text-sm font-medium text-[#201F24]">Recurring</label>
            </div>

            <button
              type="submit"
              className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors mt-1"
            >
              Submit
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
