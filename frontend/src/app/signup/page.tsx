"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth, setToken } from "@/lib/api";
import Logo from "@/components/Logo";
import BlurText from "@/components/reactbits/BlurText";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await auth.signup({ email, name, password });
      setToken(res.access_token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#06060f] p-4 overflow-hidden">
      {/* Animated bg */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-1/2 -left-1/2 h-[200%] w-[200%] animate-spin" style={{ background: "conic-gradient(from 180deg, transparent, rgba(139,92,246,0.12), transparent, rgba(99,102,241,0.08), transparent)", animationDuration: "20s", filter: "blur(80px)" }} />
      </div>
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="w-full max-w-md relative z-10 animate-fade-in-up px-1">
        <div className="mb-8 text-center">
          <a href="/" className="inline-flex justify-center mb-2">
            <Logo size="lg" dark />
          </a>
          <p className="mt-3 text-gray-500">
            <BlurText text="Create your account" delay={30} />
          </p>
        </div>
        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-5 backdrop-blur-sm shadow-2xl shadow-black/20 sm:p-7">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400 animate-scale-in">{error}</div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">Full Name</label>
            <input type="text" className="block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Jane Doe" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">Email</label>
            <input type="email" className="block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">Password</label>
            <input type="password" className="block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0">
            {loading ? "Creating account..." : "Create Account"}
          </button>
          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-brand-400 hover:text-brand-300 transition-colors">Sign in</a>
          </p>
        </form>
      </div>
    </div>
  );
}
