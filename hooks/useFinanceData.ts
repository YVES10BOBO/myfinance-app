"use client"

import { useState, useEffect, useCallback } from "react"
import { getCurrentUser, getUserData, saveUserData } from "@/lib/storage"
import type { AppData, Transaction, Budget, Pot, RecurringBill } from "@/lib/types"

export function useFinanceData() {
  const [data, setData] = useState<AppData>({
    transactions: [],
    budgets: [],
    pots: [],
    recurringBills: [],
  })
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      setUserId(user.id)
      setData(getUserData(user.id))
    }
  }, [])

  const persist = useCallback(
    (next: AppData) => {
      if (userId) saveUserData(userId, next)
      setData(next)
    },
    [userId]
  )

  // Transactions
  const addTransaction = useCallback(
    (t: Transaction) => persist({ ...data, transactions: [t, ...data.transactions] }),
    [data, persist]
  )
  const deleteTransaction = useCallback(
    (id: string) =>
      persist({ ...data, transactions: data.transactions.filter((t) => t.id !== id) }),
    [data, persist]
  )

  // Budgets
  const addBudget = useCallback(
    (b: Budget) => persist({ ...data, budgets: [...data.budgets, b] }),
    [data, persist]
  )
  const updateBudget = useCallback(
    (b: Budget) =>
      persist({ ...data, budgets: data.budgets.map((x) => (x.id === b.id ? b : x)) }),
    [data, persist]
  )
  const deleteBudget = useCallback(
    (id: string) => persist({ ...data, budgets: data.budgets.filter((b) => b.id !== id) }),
    [data, persist]
  )

  // Pots
  const addPot = useCallback(
    (p: Pot) => persist({ ...data, pots: [...data.pots, p] }),
    [data, persist]
  )
  const updatePot = useCallback(
    (p: Pot) => persist({ ...data, pots: data.pots.map((x) => (x.id === p.id ? p : x)) }),
    [data, persist]
  )
  const deletePot = useCallback(
    (id: string) => persist({ ...data, pots: data.pots.filter((p) => p.id !== id) }),
    [data, persist]
  )

  // Recurring Bills
  const addBill = useCallback(
    (b: RecurringBill) => persist({ ...data, recurringBills: [...data.recurringBills, b] }),
    [data, persist]
  )
  const deleteBill = useCallback(
    (id: string) =>
      persist({ ...data, recurringBills: data.recurringBills.filter((b) => b.id !== id) }),
    [data, persist]
  )

  // Derived values
  const income = data.transactions
    .filter((t) => t.amount > 0)
    .reduce((s, t) => s + t.amount, 0)
  const expenses = data.transactions
    .filter((t) => t.amount < 0)
    .reduce((s, t) => s + Math.abs(t.amount), 0)
  const balance = income - expenses
  const potsTotal = data.pots.reduce((s, p) => s + p.total, 0)

  return {
    data,
    balance,
    income,
    expenses,
    potsTotal,
    addTransaction,
    deleteTransaction,
    addBudget,
    updateBudget,
    deleteBudget,
    addPot,
    updatePot,
    deletePot,
    addBill,
    deleteBill,
  }
}
