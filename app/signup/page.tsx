"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { getUsers, saveUsers, setCurrentUser } from "@/lib/storage"
import { generateId } from "@/lib/utils"

export default function SignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Name is required"
    if (!form.email) errs.email = "Email is required"
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters"

    const users = getUsers()
    if (users.find((u) => u.email.toLowerCase() === form.email.toLowerCase())) {
      errs.email = "Email already registered"
    }
    if (Object.keys(errs).length) { setErrors(errs); return }

    const newUser = { id: generateId(), name: form.name.trim(), email: form.email.trim(), password: form.password }
    saveUsers([...users, newUser])
    setCurrentUser(newUser)
    router.push("/overview")
  }

  return (
    <div className="min-h-screen flex bg-[#F8F4F0]">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#201F24] text-white w-[560px] p-12 rounded-r-3xl">
        <span className="font-bold text-2xl tracking-tight">finance</span>
        <div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Keep track of your money<br />and save for your future
          </h2>
          <p className="text-[#B3B3B3] text-sm leading-relaxed">
            Personal finance app puts you in control of your spending. Track transactions, set budgets, and add to savings pots easily.
          </p>
        </div>
        <div />
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl p-10 w-full max-w-md shadow-sm">
          <h1 className="text-3xl font-bold text-[#201F24] mb-8">Sign Up</h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-xs font-semibold text-[#696868] block mb-1.5">Name</label>
              <input
                type="text" required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] bg-[#F8F4F0]"
              />
              {errors.name && <p className="text-xs text-[#C94736] mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-[#696868] block mb-1.5">Email</label>
              <input
                type="email" required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] bg-[#F8F4F0]"
              />
              {errors.email && <p className="text-xs text-[#C94736] mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-[#696868] block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"} required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-[#98908B] rounded-lg px-4 py-3 pr-12 text-sm focus:outline-none focus:border-[#201F24] bg-[#F8F4F0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#696868]"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#C94736] mt-1">{errors.password}</p>}
            </div>
            <button
              type="submit"
              className="w-full bg-[#201F24] text-white py-4 rounded-lg font-semibold hover:bg-[#333] transition-colors mt-1"
            >
              Create Account
            </button>
          </form>
          <p className="text-center text-sm text-[#696868] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#201F24] underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
