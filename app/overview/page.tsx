"use client"

import Link from "next/link"
import { ChevronRight, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { useFinanceData } from "@/hooks/useFinanceData"
import { setCurrentUser } from "@/lib/storage"
import { formatCurrency, formatDate, getAvatarColor } from "@/lib/utils"
import Avatar from "@/components/ui/Avatar"

export default function OverviewPage() {
  const router = useRouter()
  const { data, balance, income, expenses, potsTotal } = useFinanceData()

  function handleLogout() {
    setCurrentUser(null)
    router.push("/login")
  }

  const totalBudgetLimit = data.budgets.reduce((s, b) => s + b.maximum, 0)
  const totalBudgetSpent = data.budgets.reduce((s, b) => {
    const spent = data.transactions
      .filter((t) => t.category === b.category && t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    return s + spent
  }, 0)

  const budgetChartData = data.budgets.map((b) => {
    const spent = data.transactions
      .filter((t) => t.category === b.category && t.amount < 0)
      .reduce((s, t) => s + Math.abs(t.amount), 0)
    return { name: b.category, value: spent || 1, color: b.color }
  })

  const recentTransactions = [...data.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#201F24]">Overview</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-[#201F24] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#333] transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#201F24] text-white rounded-2xl p-6">
          <p className="text-sm text-[#B3B3B3] mb-2">Current Balance</p>
          <p className="text-4xl font-bold">{formatCurrency(balance)}</p>
        </div>
        <div className="bg-white rounded-2xl p-6">
          <p className="text-sm text-[#696868] mb-2">Income</p>
          <p className="text-4xl font-bold text-[#201F24]">{formatCurrency(income)}</p>
        </div>
        <div className="bg-white rounded-2xl p-6">
          <p className="text-sm text-[#696868] mb-2">Expenses</p>
          <p className="text-4xl font-bold text-[#201F24]">{formatCurrency(expenses)}</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pots */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#201F24]">Pots</h2>
            <Link href="/pots" className="flex items-center gap-1 text-sm text-[#696868] hover:text-[#201F24]">
              See Details <ChevronRight size={14} />
            </Link>
          </div>
          <div className="bg-[#F8F4F0] rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
            <div>
              <p className="text-sm text-[#696868]">Pots</p>
              <p className="text-2xl font-bold text-[#201F24]">{formatCurrency(potsTotal)}</p>
            </div>
          </div>
          {data.pots.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mt-4">
              {data.pots.slice(0, 4).map((pot) => (
                <div key={pot.id} className="flex items-center gap-3">
                  <span className="w-1 h-8 rounded-full" style={{ backgroundColor: pot.color }} />
                  <div>
                    <p className="text-xs text-[#696868]">{pot.name}</p>
                    <p className="text-sm font-semibold">{formatCurrency(pot.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budgets */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#201F24]">Budgets</h2>
            <Link href="/budgets" className="flex items-center gap-1 text-sm text-[#696868] hover:text-[#201F24]">
              See Details <ChevronRight size={14} />
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative w-40 h-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetChartData.length ? budgetChartData : [{ name: "empty", value: 1, color: "#E0DADA" }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {(budgetChartData.length ? budgetChartData : [{ name: "empty", value: 1, color: "#E0DADA" }]).map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v))}
                    contentStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-lg font-bold text-[#201F24]">{formatCurrency(totalBudgetSpent)}</p>
                <p className="text-[10px] text-[#696868]">of {formatCurrency(totalBudgetLimit)} limit</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {data.budgets.slice(0, 4).map((b) => (
                <div key={b.id} className="flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full" style={{ backgroundColor: b.color }} />
                  <div>
                    <p className="text-xs text-[#696868]">{b.category}</p>
                    <p className="text-sm font-semibold">
                      {formatCurrency(
                        data.transactions
                          .filter((t) => t.category === b.category && t.amount < 0)
                          .reduce((s, t) => s + Math.abs(t.amount), 0)
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#201F24]">Transactions</h2>
            <Link href="/transactions" className="flex items-center gap-1 text-sm text-[#696868] hover:text-[#201F24]">
              See Details <ChevronRight size={14} />
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-[#696868] text-center py-6">No transactions yet.</p>
          ) : (
            <div className="flex flex-col divide-y divide-[#F2EDEB]">
              {recentTransactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={t.name} size={36} />
                    <span className="text-sm font-medium text-[#201F24]">{t.name}</span>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${t.amount > 0 ? "text-[#277C78]" : "text-[#201F24]"}`}>
                      {t.amount > 0 ? "+" : "-"}{formatCurrency(t.amount)}
                    </p>
                    <p className="text-xs text-[#696868]">{formatDate(t.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recurring Bills */}
        <div className="bg-white rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#201F24]">Recurring Bills</h2>
            <Link href="/recurring-bills" className="flex items-center gap-1 text-sm text-[#696868] hover:text-[#201F24]">
              See Details <ChevronRight size={14} />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { label: "Paid Bills", color: "#277C78" },
              { label: "Total Upcoming", color: "#F2CDAC" },
              { label: "Due Soon", color: "#82C9D7" },
            ].map(({ label, color }) => {
              const amount =
                label === "Paid Bills"
                  ? data.recurringBills.filter((b) => b.lastPaid).reduce((s, b) => s + b.amount, 0)
                  : label === "Due Soon"
                  ? data.recurringBills
                      .filter((b) => {
                        const d = b.dueDay - new Date().getDate()
                        return d >= 0 && d <= 5
                      })
                      .reduce((s, b) => s + b.amount, 0)
                  : data.recurringBills.filter((b) => !b.lastPaid).reduce((s, b) => s + b.amount, 0)
              return (
                <div
                  key={label}
                  className="flex items-center justify-between px-4 py-3 bg-[#F8F4F0] rounded-xl border-l-4"
                  style={{ borderLeftColor: color }}
                >
                  <span className="text-sm text-[#696868]">{label}</span>
                  <span className="text-sm font-semibold text-[#201F24]">{formatCurrency(amount)}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
