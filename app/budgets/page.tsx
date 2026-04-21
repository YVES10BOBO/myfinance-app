"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { useFinanceData } from "@/hooks/useFinanceData"
import { generateId, formatCurrency, formatDate } from "@/lib/utils"
import { BUDGET_COLORS, TRANSACTION_CATEGORIES, type TransactionCategory, type Budget } from "@/lib/types"
import Modal from "@/components/ui/Modal"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

export default function BudgetsPage() {
  const { data, addBudget, updateBudget, deleteBudget } = useFinanceData()
  const [showAdd, setShowAdd] = useState(false)
  const [editBudget, setEditBudget] = useState<Budget | null>(null)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)

  const [form, setForm] = useState({ category: "" as TransactionCategory | "", maximum: "", color: BUDGET_COLORS[0] })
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

  function validate(f: typeof form) {
    const errs: Record<string, string> = {}
    if (!f.category) errs.category = "Select a category"
    if (!f.maximum || isNaN(Number(f.maximum)) || Number(f.maximum) <= 0) errs.maximum = "Enter valid amount"
    return errs
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    addBudget({ id: generateId(), category: form.category as TransactionCategory, maximum: Number(form.maximum), color: form.color })
    setForm({ category: "", maximum: "", color: BUDGET_COLORS[0] })
    setErrors({})
    setShowAdd(false)
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editBudget) return
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    updateBudget({ ...editBudget, category: form.category as TransactionCategory, maximum: Number(form.maximum), color: form.color })
    setEditBudget(null)
    setErrors({})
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
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Budgets</h1>
        <button
          onClick={() => { setForm({ category: "", maximum: "", color: BUDGET_COLORS[0] }); setShowAdd(true) }}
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
                        <button onClick={() => { deleteBudget(b.id); setMenuOpen(null) }} className="block w-full text-left px-4 py-2 text-sm text-[#C94736] hover:bg-[#F8F4F0]">Delete Budget</button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#696868] mb-3">Maximum of {formatCurrency(b.maximum)}</p>
                {/* Progress bar */}
                <div className="h-2 bg-[#F2EDEB] rounded-full mb-4">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: b.color }}
                  />
                </div>
                <div className="flex gap-6 mb-5">
                  <div>
                    <div className="w-1 h-full rounded-full" style={{ backgroundColor: b.color }} />
                    <p className="text-xs text-[#696868]">Spent</p>
                    <p className="text-sm font-semibold">{formatCurrency(spent)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#696868]">Free</p>
                    <p className="text-sm font-semibold">{formatCurrency(Math.max(0, b.maximum - spent))}</p>
                  </div>
                </div>
                {/* Latest Spending */}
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
          <form onSubmit={handleAdd} className="flex flex-col gap-5">
            <BudgetFormFields form={form} setForm={setForm} errors={errors} categories={availableCategories} />
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Add Budget
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {editBudget && (
        <Modal title="Edit Budget" onClose={() => setEditBudget(null)}>
          <form onSubmit={handleEdit} className="flex flex-col gap-5">
            <BudgetFormFields
              form={form}
              setForm={setForm}
              errors={errors}
              categories={[editBudget.category, ...TRANSACTION_CATEGORIES.filter((c) => !usedCategories.includes(c))]}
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

function BudgetFormFields({
  form,
  setForm,
  errors,
  categories,
}: {
  form: { category: TransactionCategory | ""; maximum: string; color: string }
  setForm: (f: { category: TransactionCategory | ""; maximum: string; color: string }) => void
  errors: Record<string, string>
  categories: TransactionCategory[]
}) {
  return (
    <>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Budget Category</label>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value as TransactionCategory })}
          className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
        >
          <option value="">Select a category</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {errors.category && <p className="text-xs text-[#C94736] mt-1">{errors.category}</p>}
      </div>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Maximum Spend</label>
        <input
          type="number" min="1" step="0.01" placeholder="e.g. $2000"
          value={form.maximum}
          onChange={(e) => setForm({ ...form, maximum: e.target.value })}
          className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
        />
        {errors.maximum && <p className="text-xs text-[#C94736] mt-1">{errors.maximum}</p>}
      </div>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Color Tag</label>
        <div className="flex flex-wrap gap-2">
          {BUDGET_COLORS.map((c) => (
            <button
              key={c} type="button"
              onClick={() => setForm({ ...form, color: c })}
              className={`w-7 h-7 rounded-full border-2 transition-all ${form.color === c ? "border-[#201F24] scale-110" : "border-transparent"}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </>
  )
}
