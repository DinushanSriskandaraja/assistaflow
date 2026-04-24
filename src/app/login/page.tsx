"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Mail, Lock, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const { setUser } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res  = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (res.ok) { setUser(data.user); router.push("/"); }
      else setError(data.error || "Login failed");
    } catch { setError("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-background" style={{ background: "linear-gradient(135deg,#0d1117 0%,#111827 50%,#0d1117 100%)" }}>

      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(150deg,#111827,#0d1117)" }}>
        {/* Glow blobs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(252,211,77,0.12),transparent 70%)" }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(99,102,241,0.1),transparent 70%)" }} />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)" }}>
            <Zap className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AssistaFlow</span>
        </div>

        {/* Middle copy */}
        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-bold text-white leading-snug">
            Your AI-powered<br />
            <span style={{ color: "#fcd34d" }}>content engine</span>
          </h2>
          <p className="text-gray-400 leading-relaxed">
            Generate campaigns, manage production tasks, and collaborate with your team — all in one place.
          </p>
          {/* Feature list */}
          {["Multi-agent AI campaign generation","Drag-and-drop Kanban pipeline","Smart team role assignment"].map(f => (
            <div key={f} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(252,211,77,0.15)" }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#fcd34d" }} />
              </div>
              <span className="text-sm text-gray-300">{f}</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-600 relative z-10">© 2026 AssistaFlow · AI Agent Platform</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)" }}>
              <Zap className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-bold text-white">AssistaFlow</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Welcome back 👋</h1>
            <p className="text-gray-400 mt-1 text-sm">Sign in to your workspace</p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-2 p-3 rounded-xl text-sm text-red-400"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(55,65,81,0.6)" }}
                  onFocus={e => e.target.style.borderColor="#fcd34d"}
                  onBlur={e => e.target.style.borderColor="rgba(55,65,81,0.6)"} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
                <a href="#" className="text-xs text-gray-500 hover:text-white transition-colors">Forgot password?</a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(55,65,81,0.6)" }}
                  onFocus={e => e.target.style.borderColor="#fcd34d"}
                  onBlur={e => e.target.style.borderColor="rgba(55,65,81,0.6)"} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full mt-2 py-3 rounded-xl text-sm font-bold text-black flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:scale-[1.01] disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)", boxShadow: "0 4px 20px rgba(252,211,77,0.25)" }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold hover:underline" style={{ color: "#fcd34d" }}>
              Create one free →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
