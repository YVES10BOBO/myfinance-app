"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { getUsers, setCurrentUser } from "@/lib/storage"

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    const users = getUsers()
    const user = users.find(
      (u) => u.email.toLowerCase() === form.email.toLowerCase() && u.password === form.password
    )
    if (!user) { setError("Invalid email or password"); return }
    setCurrentUser(user)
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
          <h1 className="text-3xl font-bold text-[#201F24] mb-8">Login</h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-xs font-semibold text-[#696868] block mb-1.5">Email</label>
              <input
                type="email" required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-[#98908B] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#201F24] bg-[#F8F4F0]"
              />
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
            </div>
            {error && <p className="text-sm text-[#C94736] -mt-2">{error}</p>}
            <button
              type="submit"
              className="w-full bg-[#201F24] text-white py-4 rounded-lg font-semibold hover:bg-[#333] transition-colors mt-1"
            >
              Login
            </button>
          </form>
          <p className="text-center text-sm text-[#696868] mt-6">
            Need to create an account?{" "}
            <Link href="/signup" className="font-bold text-[#201F24] underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
