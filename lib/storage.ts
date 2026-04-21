"use client"

import type { AppData, User } from "./types"

const DATA_KEY = "financeapp_data"
const USERS_KEY = "financeapp_users"
const SESSION_KEY = "financeapp_session"

export function getUsers(): User[] {
  if (typeof window === "undefined") return []
  const raw = localStorage.getItem(USERS_KEY)
  return raw ? JSON.parse(raw) : []
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const raw = sessionStorage.getItem(SESSION_KEY)
  return raw ? JSON.parse(raw) : null
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    sessionStorage.removeItem(SESSION_KEY)
  }
}

function getDataKey(userId: string): string {
  return `${DATA_KEY}_${userId}`
}

export function getUserData(userId: string): AppData {
  if (typeof window === "undefined") return emptyData()
  const raw = localStorage.getItem(getDataKey(userId))
  return raw ? JSON.parse(raw) : emptyData()
}

export function saveUserData(userId: string, data: AppData): void {
  localStorage.setItem(getDataKey(userId), JSON.stringify(data))
}

function emptyData(): AppData {
  return {
    transactions: [],
    budgets: [],
    pots: [],
    recurringBills: [],
  }
}
