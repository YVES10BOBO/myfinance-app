import { clsx, type ClassValue } from "clsx"
import { format, parseISO, isAfter, isBefore, addDays } from "date-fns"
import type { SortOption, Transaction, RecurringBill } from "./types"

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Math.abs(amount))
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "d MMM yyyy")
}

export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), "M/d/yyyy")
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function sortTransactions(transactions: Transaction[], sort: SortOption): Transaction[] {
  const copy = [...transactions]
  switch (sort) {
    case "Latest":
      return copy.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    case "Oldest":
      return copy.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    case "A to Z":
      return copy.sort((a, b) => a.name.localeCompare(b.name))
    case "Z to A":
      return copy.sort((a, b) => b.name.localeCompare(a.name))
    case "Highest":
      return copy.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    case "Lowest":
      return copy.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount))
    default:
      return copy
  }
}

export function sortBills(bills: RecurringBill[], sort: SortOption): RecurringBill[] {
  const copy = [...bills]
  switch (sort) {
    case "Latest":
      return copy.sort((a, b) => b.dueDay - a.dueDay)
    case "Oldest":
      return copy.sort((a, b) => a.dueDay - b.dueDay)
    case "A to Z":
      return copy.sort((a, b) => a.name.localeCompare(b.name))
    case "Z to A":
      return copy.sort((a, b) => b.name.localeCompare(a.name))
    case "Highest":
      return copy.sort((a, b) => b.amount - a.amount)
    case "Lowest":
      return copy.sort((a, b) => a.amount - b.amount)
    default:
      return copy
  }
}

export function getBillStatus(bill: RecurringBill): "paid" | "due-soon" | "upcoming" {
  const today = new Date()
  const currentDay = today.getDate()
  if (bill.lastPaid) {
    const lastPaidDate = parseISO(bill.lastPaid)
    const sameMonth =
      lastPaidDate.getMonth() === today.getMonth() &&
      lastPaidDate.getFullYear() === today.getFullYear()
    if (sameMonth) return "paid"
  }
  const daysUntilDue = bill.dueDay - currentDay
  if (daysUntilDue >= 0 && daysUntilDue <= 5) return "due-soon"
  return "upcoming"
}

export function getAvatarInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function getAvatarColor(name: string): string {
  const colors = [
    "#277C78", "#C94736", "#3F82B2", "#626070",
    "#93674F", "#934F6F", "#7F9161", "#AF81BA",
    "#82C9D7", "#F2CDAC", "#BE6C49", "#97A0AC",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}
