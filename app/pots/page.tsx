"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { useFinanceData } from "@/hooks/useFinanceData"
import { generateId, formatCurrency } from "@/lib/utils"
import type { Pot } from "@/lib/types"
import Modal from "@/components/ui/Modal"
import ThemeDropdown from "@/components/ui/ThemeDropdown"

export default function PotsPage() {
  const { data, addPot, updatePot, deletePot } = useFinanceData()
  const [showAdd, setShowAdd] = useState(false)
  const [editPot, setEditPot] = useState<Pot | null>(null)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const [depositPot, setDepositPot] = useState<Pot | null>(null)
  const [withdrawPot, setWithdrawPot] = useState<Pot | null>(null)
  const [moneyAmount, setMoneyAmount] = useState("")
  const [moneyError, setMoneyError] = useState("")

  const [form, setForm] = useState({ name: "", target: "", color: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const usedColors = data.pots.map((p) => p.color)

  function validateForm() {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Name is required"
    if (!form.target || isNaN(Number(form.target)) || Number(form.target) <= 0) errs.target = "Enter a valid target"
    if (!form.color) errs.color = "Select a theme"
    return errs
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const errs = validateForm()
    if (Object.keys(errs).length) { setErrors(errs); return }
    addPot({ id: generateId(), name: form.name.trim(), target: Number(form.target), total: 0, color: form.color })
    setForm({ name: "", target: "", color: "" })
    setErrors({})
    setShowAdd(false)
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editPot) return
    const errs = validateForm()
    if (Object.keys(errs).length) { setErrors(errs); return }
    updatePot({ ...editPot, name: form.name.trim(), target: Number(form.target), color: form.color })
    setEditPot(null)
    setErrors({})
  }

  function handleDeposit(e: React.FormEvent) {
    e.preventDefault()
    if (!depositPot) return
    const amt = Number(moneyAmount)
    if (!moneyAmount || isNaN(amt) || amt <= 0) { setMoneyError("Enter a valid amount"); return }
    updatePot({ ...depositPot, total: depositPot.total + amt })
    setDepositPot(null)
    setMoneyAmount("")
    setMoneyError("")
  }

  function handleWithdraw(e: React.FormEvent) {
    e.preventDefault()
    if (!withdrawPot) return
    const amt = Number(moneyAmount)
    if (!moneyAmount || isNaN(amt) || amt <= 0) { setMoneyError("Enter a valid amount"); return }
    if (amt > withdrawPot.total) { setMoneyError("Not enough funds"); return }
    updatePot({ ...withdrawPot, total: withdrawPot.total - amt })
    setWithdrawPot(null)
    setMoneyAmount("")
    setMoneyError("")
  }

  function openEdit(p: Pot) {
    setForm({ name: p.name, target: String(p.target), color: p.color })
    setEditPot(p)
    setMenuOpen(null)
  }

  return (
    <div className="p-8 max-w-[900px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Pots</h1>
        <button
          onClick={() => { setForm({ name: "", target: "", color: "" }); setErrors({}); setShowAdd(true) }}
          className="bg-[#201F24] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#333] transition-colors"
        >
          +Add New Pot
        </button>
      </div>

      {data.pots.length === 0 ? (
        <p className="text-[#696868] text-center py-16">You don&apos;t have a pot account yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.pots.map((p) => {
            const pct = p.target > 0 ? Math.min(100, (p.total / p.target) * 100) : 0
            return (
              <div key={p.id} className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.color }} />
                    <h3 className="font-bold text-[#201F24]">{p.name}</h3>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === p.id ? null : p.id)}
                      className="p-1 text-[#696868] hover:text-[#201F24]"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                    {menuOpen === p.id && (
                      <div className="absolute right-0 top-7 bg-white border border-[#E0DADA] rounded-lg shadow-lg z-10 min-w-[140px] py-1">
                        <button onClick={() => openEdit(p)} className="block w-full text-left px-4 py-2 text-sm hover:bg-[#F8F4F0]">Edit Pot</button>
                        <button onClick={() => { deletePot(p.id); setMenuOpen(null) }} className="block w-full text-left px-4 py-2 text-sm text-[#C94736] hover:bg-[#F8F4F0]">Delete Pot</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className="text-xs text-[#696868]">Total Saved</p>
                    <p className="text-3xl font-bold text-[#201F24]">{formatCurrency(p.total)}</p>
                  </div>
                  <p className="text-sm text-[#696868]">Target of {formatCurrency(p.target)}</p>
                </div>

                <div className="h-2 bg-[#F2EDEB] rounded-full mb-1 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${pct}%`, backgroundColor: p.color }}
                  />
                </div>
                <p className="text-xs text-[#696868] text-right mb-5">{pct.toFixed(1)}%</p>

                <div className="flex gap-3">
                  <button
                    onClick={() => { setDepositPot(p); setMoneyAmount(""); setMoneyError("") }}
                    className="flex-1 py-2.5 border border-[#201F24] rounded-lg text-sm font-medium text-[#201F24] hover:bg-[#F8F4F0] transition-colors"
                  >
                    + Add Money
                  </button>
                  <button
                    onClick={() => { setWithdrawPot(p); setMoneyAmount(""); setMoneyError("") }}
                    className="flex-1 py-2.5 border border-[#201F24] rounded-lg text-sm font-medium text-[#201F24] hover:bg-[#F8F4F0] transition-colors"
                  >
                    Withdraw
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Pot Modal */}
      {showAdd && (
        <Modal title="Add New Pot" onClose={() => setShowAdd(false)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Choose a pot name and set a savings target. Track your progress towards your goal.
          </p>
          <form onSubmit={handleAdd} className="flex flex-col gap-5">
            <PotFormFields
              form={form} setForm={setForm} errors={errors}
              usedColors={usedColors}
            />
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Submit
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Pot Modal */}
      {editPot && (
        <Modal title="Edit Pot" onClose={() => setEditPot(null)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Update your pot name, target amount, or theme color.
          </p>
          <form onSubmit={handleEdit} className="flex flex-col gap-5">
            <PotFormFields
              form={form} setForm={setForm} errors={errors}
              usedColors={usedColors.filter((c) => c !== editPot.color)}
            />
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Save Changes
            </button>
          </form>
        </Modal>
      )}

      {/* Deposit Modal */}
      {depositPot && (
        <Modal title={`Add to "${depositPot.name}"`} onClose={() => setDepositPot(null)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Add money to your pot to keep it separate from your main balance. As soon as you add this money, it will be deducted from your current balance.
          </p>
          <form onSubmit={handleDeposit} className="flex flex-col gap-5">
            <PotMoneyPreview
              pot={depositPot}
              amount={moneyAmount}
              mode="deposit"
            />
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Amount to Add</label>
              <input
                type="number" min="0.01" step="0.01"
                value={moneyAmount}
                onChange={(e) => { setMoneyAmount(e.target.value); setMoneyError("") }}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
              />
              {moneyError && <p className="text-xs text-[#C94736] mt-1">{moneyError}</p>}
            </div>
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Confirm Addition
            </button>
          </form>
        </Modal>
      )}

      {/* Withdraw Modal */}
      {withdrawPot && (
        <Modal title={`Withdraw from "${withdrawPot.name}"`} onClose={() => setWithdrawPot(null)}>
          <p className="text-sm text-[#696868] -mt-3 mb-5">
            Withdraw from your pot to put money back in your main balance. This will reduce the amount you have in this pot.
          </p>
          <form onSubmit={handleWithdraw} className="flex flex-col gap-5">
            <PotMoneyPreview
              pot={withdrawPot}
              amount={moneyAmount}
              mode="withdraw"
            />
            <div>
              <label className="text-sm font-medium text-[#201F24] block mb-1.5">Amount to Withdraw</label>
              <input
                type="number" min="0.01" step="0.01"
                value={moneyAmount}
                onChange={(e) => { setMoneyAmount(e.target.value); setMoneyError("") }}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24]"
              />
              {moneyError && <p className="text-xs text-[#C94736] mt-1">{moneyError}</p>}
            </div>
            <button type="submit" className="w-full bg-[#201F24] text-white py-3.5 rounded-lg font-semibold hover:bg-[#333] transition-colors">
              Confirm Withdrawal
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

function PotMoneyPreview({
  pot,
  amount,
  mode,
}: {
  pot: Pot
  amount: string
  mode: "deposit" | "withdraw"
}) {
  const parsed = parseFloat(amount) || 0
  const newTotal = mode === "deposit"
    ? pot.total + parsed
    : Math.max(0, pot.total - parsed)
  const pct = pot.target > 0 ? Math.min(100, (newTotal / pot.target) * 100) : 0
  const isOver = pct >= 100

  return (
    <div className="mb-1">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-[#696868]">New Amount</span>
        <span className="text-2xl font-bold text-[#201F24]">{formatCurrency(newTotal)}</span>
      </div>
      <div className="h-2 bg-[#F2EDEB] rounded-full overflow-hidden mb-2">
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${pct}%`, backgroundColor: pot.color }}
        />
      </div>
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-semibold"
          style={{ color: isOver ? "#C94736" : pot.color }}
        >
          {pct.toFixed(2)}%
        </span>
        <span className="text-xs text-[#696868]">Target of {pot.target.toLocaleString()}</span>
      </div>
    </div>
  )
}

function PotFormFields({
  form, setForm, errors, usedColors,
}: {
  form: { name: string; target: string; color: string }
  setForm: (f: { name: string; target: string; color: string }) => void
  errors: Record<string, string>
  usedColors: string[]
}) {
  return (
    <>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Pot Name</label>
        <input
          type="text" maxLength={30} placeholder="e.g. Rainy Days"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] ${errors.name ? "border-[#C94736]" : "border-[#98908B]"}`}
        />
        <div className="flex justify-between mt-1">
          {errors.name && <p className="text-xs text-[#C94736]">{errors.name}</p>}
          <p className="text-xs text-[#696868] ml-auto">{30 - form.name.length} characters left</p>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-[#201F24] block mb-1.5">Target Amount</label>
        <div className={`flex items-center border rounded-lg px-4 py-3 text-sm focus-within:border-[#201F24] ${errors.target ? "border-[#C94736]" : "border-[#98908B]"}`}>
          <span className="text-[#98908B] mr-2">$</span>
          <input
            type="number" min="1" step="0.01" placeholder="e.g. 2000"
            value={form.target}
            onChange={(e) => setForm({ ...form, target: e.target.value })}
            className="flex-1 focus:outline-none text-sm"
          />
        </div>
        {errors.target && <p className="text-xs text-[#C94736] mt-1">{errors.target}</p>}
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
