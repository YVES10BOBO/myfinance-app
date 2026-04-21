"use client"

import { useState, useRef, useEffect } from "react"
import { MoreHorizontal, ChevronDown, CheckCircle } from "lucide-react"
// ChevronDown and CheckCircle used in CategoryDropdown below
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { useFinanceData } from "@/hooks/useFinanceData"
import { generateId, formatCurrency, formatDate } from "@/lib/utils"
import { TRANSACTION_CATEGORIES, type TransactionCategory, type Budget } from "@/lib/types"
import Modal from "@/components/ui/Modal"
import ThemeDropdown from "@/components/ui/ThemeDropdown"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

// ── Toast Component ────────────────────────────────────────────────────────────
function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // slide in
    const t1 = setTimeout(() => setVisible(true), 10)
    // slide out after 2.5s
    const t2 = setTimeout(() => setVisible(false), 2500)
    // unmount after slide-out animation
    const t3 = setTimeout(onDone, 3000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-start gap-3 bg-white border border-[#E0DADA] rounded-2xl shadow-xl p-5 min-w-[260px] transition-all duration-500 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      <CheckCircle size={22} className="text-[#277C78] shrink-0 mt-0.5" />
      <div>
        <p className="font-bold text-[#201F24] text-sm">Success</p>
        <p className="text-xs text-[#696868] mt-0.5">{message}</p>
      </div>
    </div>
  )
}

// ── Category Dropdown ──────────────────────────────────────────────────────────
function CategoryDropdown({
  value,
  onChange,
  categories,
  error,
}: {
  value: string
  onChange: (v: TransactionCategory) => void
  categories: TransactionCategory[]
  error?: string
}) {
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
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between border rounded-lg px-4 py-3 text-sm bg-white focus:outline-none ${
          error ? "border-[#C94736]" : "border-[#98908B] focus:border-[#201F24]"
        }`}
      >
        <span className={value ? "text-[#201F24]" : "text-[#98908B]"}>
          {value || "Select a category"}
        </span>
        <ChevronDown size={16} className="text-[#696868]" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#E0DADA] rounded-xl shadow-xl z-30 py-2 max-h-56 overflow-y-auto">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { onChange(c); setOpen(false) }}
              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[#F8F4F0] transition-colors ${
                value === c ? "font-semibold text-[#201F24] bg-[#F8F4F0]" : "text-[#201F24]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {error && <p className="text-xs text-[#C94736] mt-1">{error}</p>}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function BudgetsPage() {
  const { data, addBudget, updateBudget, deleteBudget } = useFinanceData()
  const [showAdd, setShowAdd] = useState(false)
  const [editBudget, setEditBudget] = useState<Budget | null>(null)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const [form, setForm] = useState({
    category: "" as TransactionCategory | "",
    maximum: "",
    color: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const totalLimit = data.budgets.reduce((s, b) => s + b.maximum, 0)
  const totalSpent = data.budgets.reduce((s, b) => {
    return s + data.transactions
      .filter((t) => t.category === b.category && t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  }, 0)

  const chartData = data.budgets.map((b) => {
    const spent = data.transactions
      .filter((t) => t.category === b.category && t.amount < 0)
      .reduce((s, t) => s + Math.abs(t.amount), 0)
    return { name: b.category, value: spent || 0.01, color: b.color }
  })

  const usedColors = data.budgets.map((b) => b.color)

  function validate(f: typeof form) {
    const errs: Record<string, string> = {}
    if (!f.category) errs.category = "Select a category"
    if (!f.maximum || isNaN(Number(f.maximum)) || Number(f.maximum) <= 0) errs.maximum = "Enter valid amount"
    if (!f.color) errs.color = "Select a theme"
    return errs
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    addBudget({ id: generateId(), category: form.category as TransactionCategory, maximum: Number(form.maximum), color: form.color })
    setForm({ category: "", maximum: "", color: "" })
    setErrors({})
    setShowAdd(false)
    setToast("Budget is created successfully")
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editBudget) return
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    updateBudget({ ...editBudget, category: form.category as TransactionCategory, maximum: Number(form.maximum), color: form.color })
    setEditBudget(null)
    setErrors({})
    setToast("Budget updated successfully")
  }

  function openEdit(b: Budget) {
    setForm({ category: b.category, maximum: String(b.maximum), color: b.color })
    setEditBudget(b)
    setMenuOpen(null)
  }

  const usedCategories = data.budgets.map((b) => b.category)
  const availableCategories = TRANSACTION_CATEGORIES.filter((c) => !usedCategories.includes(c))

  return (
    <div className="p-8 max-w-[1100px] mx-auto">
      {/* Success Toast */}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Budgets</h1>
        <button
          onClick={() => { setForm({ category: "", maximum: "", color: "" }); setErrors({}); setShowAdd(true) }}
          className="bg-[#201F24] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#333] transition-colors"
        >
          +Add New Budget
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart + Summary */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex justify-center mb-6">
            <div className="relative w-52 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.length ? chartData : [{ name: "empty", value: 1, color: "#E0DADA" }]}
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={95}
                    dataKey="value" strokeWidth={0}
                    isAnimationActive={true}
                    animationBegin={0}
                    animationDuration={900}
                    animationEasing="ease-out"
                  >
                    {(chartData.length ? chartData : [{ name: "empty", value: 1, color: "#E0DADA" }]).map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-2xl font-bold text-[#201F24]">{formatCurrency(totalSpent)}</p>
                <p className="text-xs text-[#696868]">of {formatCurrency(totalLimit)} limit</p>
              </div>
            </div>
          </div>
          <h3 className="font-bold text-[#201F24] mb-4">Spending Summary</h3>
          <div className="divide-y divide-[#F2EDEB]">
            {data.budgets.map((b) => {
              const spent = data.transactions
                .filter((t) => t.category === b.category && t.amount < 0)
                .reduce((s, t) => s + Math.abs(t.amount), 0)
              return (
                <div key={b.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="w-1 h-5 rounded-full" style={{ backgroundColor: b.color }} />
                    <span className="text-sm text-[#696868]">{b.category}</span>
                  </div>
                  <span className="text-sm font-semibold">
                    <span className="text-[#201F24]">{formatCurrency(spent)}</span>
                    <span className="text-[#696868] font-normal"> of {formatCurrency(b.maximum)}</span>
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Budget Cards */}
        <div className="flex flex-col gap-5">
          {data.budgets.length === 0 && (
            <div className="bg-white rounded-2xl p-8 text-center text-[#696868] text-sm">
              No budgets yet. Add one to get started.
            </div>
          )}
          {data.budgets.map((b) => {
            const spent = data.transactions
              .filter((t) => t.category === b.category && t.amount < 0)
              .reduce((s, t) => s + Math.abs(t.amount), 0)
            const pct = Math.min(100, (spent / b.maximum) * 100)
            const latestSpending = data.transactions
              .filter((t) => t.category === b.category && t.amount < 0)
              .sort((a, x) => new Date(x.date).getTime() - new Date(a.date).getTime())
              .slice(0, 3)
            return (
              <div key={b.id} className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: b.color }} />
                    <h3 className="font-bold text-[#201F24]">{b.category}</h3>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === b.id ? null : b.id)}
                      className="p-1 text-[#696868] hover:text-[#201F24]"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                    {menuOpen === b.id && (
                      <div className="absolute right-0 top-7 bg-white border border-[#E0DADA] rounded-lg shadow-lg z-10 min-w-[140px] py-1">
                        <button onClick={() => openEdit(b)} className="block w-full text-left px-4 py-2 text-sm hover:bg-[#F8F4F0]">Edit Budget</button>
                        <button onClick={() => { deleteBudget(b.id); setMenuOpen(null); setToast("Budget deleted") }} className="block w-full text-left px-4 py-2 text-sm text-[#C94736] hover:bg-[#F8F4F0]">Delete Budget</button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#696868] mb-3">Maximum of {formatCurrency(b.maximum)}</p>
                <div className="h-2 bg-[#F2EDEB] rounded-full mb-4 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${pct}%`, backgroundColor: b.color }}
                  />
                </div>
                <div className="flex gap-6 mb-5">
                  <div className="flex items-start gap-2">
                    <span className="w-1 h-8 rounded-full mt-1" style={{ backgroundColor: b.color }} />
                    <div>
                      <p className="text-xs text-[#696868]">Spent</p>
                      <p className="text-sm font-semibold">{formatCurrency(spent)}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-[#696868]">Free</p>
                    <p className="text-sm font-semibold">{formatCurrency(Math.max(0, b.maximum - spent))}</p>
                  </div>
                </div>
                <div className="bg-[#F8F4F0] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[#201F24]">Latest Spending</span>
                    <Link href="/transactions" className="flex items-center gap-1 text-xs text-[#696868] hover:text-[#201F24]">
                      See All <ChevronRight size={12} />
                    </Link>
                  </div>
                  {latestSpending.length === 0 ? (
                    <p className="text-xs text-[#696868]">You haven&apos;t made any spendings yet.</p>
                  ) : (
                    <div className="divide-y divide-[#E0DADA]">
                      {latestSpending.map((t) => (
                        <div key={t.id} className="flex items-center justify-between py-2">
                          <span className="text-xs text-[#201F24]">{t.name}</span>
                          <div className="text-right">
                            <p className="text-xs font-semibold text-[#C94736]">-{formatCurrency(t.amount)}</p>
                            <p className="text-[10px] text-[#696868]">{formatDate(t.date)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Add New Budget" onClose={() => setShowAdd(false)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Choose a category to set a spending budget. These categories can help you monitor spending.
          </p>
          <form onSubmit={handleAdd} className="flex flex-col gap-5">
            <BudgetFormFields
              form={form} setForm={setForm} errors={errors}
              categories={availableCategories} usedColors={usedColors}
            />
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Submit
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {editBudget && (
        <Modal title="Edit Budget" onClose={() => setEditBudget(null)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Update your budget category, maximum spend, or theme color.
          </p>
          <form onSubmit={handleEdit} className="flex flex-col gap-5">
            <BudgetFormFields
              form={form} setForm={setForm} errors={errors}
              categories={[editBudget.category, ...TRANSACTION_CATEGORIES.filter((c) => !usedCategories.includes(c))]}
              usedColors={usedColors.filter((c) => c !== editBudget.color)}
            />
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Save Changes
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

// ── Form Fields ────────────────────────────────────────────────────────────────
function BudgetFormFields({
  form, setForm, errors, categories, usedColors,
}: {
  form: { category: TransactionCategory | ""; maximum: string; color: string }
  setForm: (f: { category: TransactionCategory | ""; maximum: string; color: string }) => void
  errors: Record<string, string>
  categories: TransactionCategory[]
  usedColors: string[]
}) {
  return (
    <>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Category</label>
        <CategoryDropdown
          value={form.category}
          onChange={(v) => setForm({ ...form, category: v })}
          categories={categories}
          error={errors.category}
        />
      </div>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Maximum Spend</label>
        <input
          type="number" min="1" step="0.01" placeholder="e.g. $2000"
          value={form.maximum}
          onChange={(e) => setForm({ ...form, maximum: e.target.value })}
          className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] ${errors.maximum ? "border-[#C94736]" : "border-[#98908B]"}`}
        />
        {errors.maximum && <p className="text-xs text-[#C94736] mt-1">{errors.maximum}</p>}
      </div>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Theme</label>
        <ThemeDropdown
          value={form.color}
          onChange={(hex) => setForm({ ...form, color: hex })}
          usedColors={usedColors}
          error={errors.color}
          openUpward={true}
        />
      </div>
    </>
  )
}
