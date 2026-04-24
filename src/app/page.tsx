import { PlusCircle, TrendingUp, Target, Zap, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const stats = [
  {
    label: "Total Campaigns",
    value: "12",
    change: "+3 this month",
    icon: Target,
    gradient: "linear-gradient(135deg,rgba(99,102,241,0.25),rgba(99,102,241,0.05))",
    iconColor: "#818cf8",
    border: "rgba(99,102,241,0.25)",
  },
  {
    label: "Active Campaigns",
    value: "3",
    change: "2 in review",
    icon: TrendingUp,
    gradient: "linear-gradient(135deg,rgba(34,197,94,0.2),rgba(34,197,94,0.04))",
    iconColor: "#4ade80",
    border: "rgba(34,197,94,0.2)",
  },
  {
    label: "Posts Generated",
    value: "84",
    change: "AI-crafted content",
    icon: Zap,
    gradient: "linear-gradient(135deg,rgba(252,211,77,0.2),rgba(252,211,77,0.03))",
    iconColor: "#fcd34d",
    border: "rgba(252,211,77,0.2)",
  },
];

const recentCampaigns = [
  { id: 1, name: "Spring Collection Launch", platform: "Instagram · TikTok", status: "In Progress", statusColor: "#fcd34d", statusBg: "rgba(252,211,77,0.1)" },
  { id: 2, name: "Summer Sale 2026",          platform: "LinkedIn · Twitter",  status: "In Review",   statusColor: "#60a5fa", statusBg: "rgba(96,165,250,0.1)" },
  { id: 3, name: "Brand Awareness Q2",        platform: "Instagram",           status: "Scheduled",   statusColor: "#34d399", statusBg: "rgba(52,211,153,0.1)" },
];

const quickActions = [
  { label: "New Campaign",   href: "/campaign", icon: PlusCircle,  desc: "Generate AI content",    color: "#fcd34d" },
  { label: "Kanban Board",   href: "/kanban",   icon: CheckCircle2,desc: "Track task progress",    color: "#818cf8" },
  { label: "Admin Panel",    href: "/admin",    icon: Target,      desc: "Manage team & business", color: "#4ade80" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8 max-w-6xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1 text-sm">Welcome back — here's what's happening.</p>
        </div>
        <Link href="/campaign"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-black transition-all hover:opacity-90 hover:scale-105"
          style={{ background: 'linear-gradient(135deg,#fcd34d,#f59e0b)', boxShadow: '0 4px 20px rgba(252,211,77,0.3)' }}>
          <PlusCircle className="w-4 h-4" />
          Create Campaign
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl p-5 flex items-start gap-4 transition-all duration-200 hover:scale-[1.02]"
            style={{ background: s.gradient, border: `1px solid ${s.border}` }}>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${s.iconColor}18`, border: `1px solid ${s.iconColor}30` }}>
              <s.icon className="w-5 h-5" style={{ color: s.iconColor }} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium mb-1">{s.label}</p>
              <p className="text-3xl font-bold text-white leading-none">{s.value}</p>
              <p className="text-[11px] text-gray-500 mt-1.5">{s.change}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickActions.map((q) => (
            <Link key={q.label} href={q.href}
              className="group flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 hover:scale-[1.02] hover:border-white/20"
              style={{ background: 'rgba(31,41,55,0.7)', border: '1px solid rgba(55,65,81,0.5)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${q.color}15` }}>
                <q.icon className="w-5 h-5" style={{ color: q.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{q.label}</p>
                <p className="text-[11px] text-gray-500">{q.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-gray-300 group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(55,65,81,0.5)', background: 'rgba(31,41,55,0.5)' }}>
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(55,65,81,0.5)', background: 'rgba(17,24,39,0.4)' }}>
          <h2 className="text-sm font-bold text-white">Recent Campaigns</h2>
          <Link href="/campaign/results" className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="divide-y" style={{ borderColor: 'rgba(55,65,81,0.4)' }}>
          {recentCampaigns.map((c) => (
            <div key={c.id}
              className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.03] transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(252,211,77,0.08)', border: '1px solid rgba(252,211,77,0.15)' }}>
                  <Clock className="w-4 h-4 text-yellow-400/60" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">{c.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{c.platform}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold"
                  style={{ background: c.statusBg, color: c.statusColor, border: `1px solid ${c.statusColor}30` }}>
                  {c.status}
                </span>
                <Link href="/campaign/results"
                  className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors opacity-0 group-hover:opacity-100">
                  View <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
