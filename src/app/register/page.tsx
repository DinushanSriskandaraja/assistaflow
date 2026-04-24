"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Mail, Lock, User, Zap, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const PERKS = ["Free to start","Multi-agent AI pipeline","Team collaboration tools","No credit card required"];

export default function RegisterPage() {
  const [name, setName]         = useState("");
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
      const res  = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, name }) });
      const data = await res.json();
      if (res.ok) { setUser(data.user); router.push("/"); }
      else setError(data.error || "Registration failed");
    } catch { setError("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all";
  const inputStyle = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(55,65,81,0.6)" };

  return (
    <div className="min-h-screen flex bg-background" style={{ background: "linear-gradient(135deg,#0d1117 0%,#111827 50%,#0d1117 100%)" }}>

      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(150deg,#111827,#0d1117)" }}>
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(252,211,77,0.1),transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(99,102,241,0.08),transparent 70%)" }} />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)" }}>
            <Zap className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AssistaFlow</span>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-4xl font-bold text-white leading-snug mb-3">
              Start creating<br /><span style={{ color: "#fcd34d" }}>smarter content</span>
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              Join teams using AssistaFlow to run full content pipelines with AI agents handling strategy, copywriting, and scheduling.
            </p>
          </div>
          <div className="space-y-3">
            {PERKS.map(p => (
              <div key={p} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(34,197,94,0.15)" }}>
                  <Check className="w-3 h-3" style={{ color: "#4ade80" }} />
                </div>
                <span className="text-sm text-gray-300">{p}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-600 relative z-10">© 2026 AssistaFlow · AI Agent Platform</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)" }}>
              <Zap className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-bold text-white">AssistaFlow</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Create your account</h1>
            <p className="text-gray-400 mt-1 text-sm">Set up your workspace in seconds</p>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-2 p-3 rounded-xl text-sm text-red-400"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={name} onChange={e => setName(e.target.value)} required autoFocus
                  placeholder="Jane Doe" className={inputClass} style={inputStyle}
                  onFocus={e => e.target.style.borderColor="#fcd34d"}
                  onBlur={e => e.target.style.borderColor="rgba(55,65,81,0.6)"} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="you@company.com" className={inputClass} style={inputStyle}
                  onFocus={e => e.target.style.borderColor="#fcd34d"}
                  onBlur={e => e.target.style.borderColor="rgba(55,65,81,0.6)"} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
                  placeholder="Min. 6 characters" className={inputClass} style={inputStyle}
                  onFocus={e => e.target.style.borderColor="#fcd34d"}
                  onBlur={e => e.target.style.borderColor="rgba(55,65,81,0.6)"} />
              </div>
              {password.length > 0 && (
                <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: "rgba(55,65,81,0.4)" }}>
                  <div className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, password.length * 14)}%`, background: password.length < 6 ? "#ef4444" : password.length < 10 ? "#f59e0b" : "#22c55e" }} />
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full mt-2 py-3 rounded-xl text-sm font-bold text-black flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:scale-[1.01] disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)", boxShadow: "0 4px 20px rgba(252,211,77,0.25)" }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold hover:underline" style={{ color: "#fcd34d" }}>
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
