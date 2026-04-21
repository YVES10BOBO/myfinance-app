export type TransactionCategory =
  | "General"
  | "Dining Out"
  | "Groceries"
  | "Entertainment"
  | "Transportation"
  | "Lifestyle"
  | "Shopping"
  | "Bills"
  | "Personal Care"
  | "Education"
  | "Health"
  | "Savings"
  | "Income"

export interface Transaction {
  id: string
  name: string
  date: string // ISO date string
  category: TransactionCategory
  amount: number // positive = income, negative = expense
  recurring: boolean
  avatar?: string
}

export interface Budget {
  id: string
  category: TransactionCategory
  maximum: number
  color: string
}

export interface Pot {
  id: string
  name: string
  target: number
  total: number
  color: string
}

export interface RecurringBill {
  id: string
  name: string
  amount: number
  dueDay: number // day of month (1-31)
  lastPaid?: string // ISO date string
  avatar?: string
}

export interface User {
  id: string
  name: string
  email: string
  password: string
}

export interface AppData {
  transactions: Transaction[]
  budgets: Budget[]
  pots: Pot[]
  recurringBills: RecurringBill[]
}

export type SortOption = "Latest" | "Oldest" | "A to Z" | "Z to A" | "Highest" | "Lowest"

export const BUDGET_COLORS: string[] = [
  "#C94736",
  "#277C78",
  "#F2CDAC",
  "#82C9D7",
  "#626070",
  "#93674F",
  "#934F6F",
  "#3F82B2",
  "#97A0AC",
  "#7F9161",
  "#AF81BA",
  "#BE6C49",
]

export const TRANSACTION_CATEGORIES: TransactionCategory[] = [
  "General",
  "Dining Out",
  "Groceries",
  "Entertainment",
  "Transportation",
  "Lifestyle",
  "Shopping",
  "Bills",
  "Personal Care",
  "Education",
  "Health",
  "Savings",
  "Income",
]
