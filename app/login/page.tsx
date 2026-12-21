"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { signInWithServer } from "@/lib/auth";

export default function SignInPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await signInWithServer(username, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.assign("/dashboard");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden bg-[#FFFAF6] px-4 py-8 text-slate-900">
      <div className="w-full max-w-md min-w-0">
        {/* Brand Header */}
        <Link href="/" className="mb-6 flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DF6111] text-white shadow-sm shadow-orange-600/25">
            <span className="font-serif text-lg font-extrabold leading-none">B</span>
          </div>
          <span className="min-w-0 font-serif text-base font-bold leading-tight tracking-tight text-[#DF6111] sm:text-lg">
            BuildOps OS
          </span>
        </Link>

        {/* Sign-In Card */}
        <div className="rounded-3xl border border-orange-100 bg-white p-7 shadow-xl shadow-orange-900/5 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-black">Sign in</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Private system for BuildOps OS staff and subcontractors.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-bold text-slate-700">
                Username <span className="text-[#DF6111]">*</span>
              </span>
              <input
                type="email"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="name@buildops.example"
                className="mt-1.5 w-full rounded-xl border border-orange-100 bg-[#FFFAF6] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#DF6111] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700">
                Password <span className="text-[#DF6111]">*</span>
              </span>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-orange-100 bg-[#FFFAF6] py-2.5 pl-3.5 pr-10 text-sm text-slate-900 focus:border-[#DF6111] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-xl bg-[#DF6111] py-3 font-serif text-base font-bold tracking-wide text-white shadow-md shadow-orange-600/20 transition hover:bg-[#c8550e] disabled:opacity-50"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-xs text-slate-500">
            Forgot your password? Ask an administrator to reset it.
          </p>
        </div>
      </div>
    </div>
  );
}
