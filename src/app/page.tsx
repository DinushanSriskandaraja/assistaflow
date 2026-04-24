import { PlusCircle, TrendingUp, Users, Target } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Overview of your AI agent activities.</p>
        </div>
        <Link href="/campaign" className="bg-accent text-black font-medium px-5 py-2.5 rounded-lg flex items-center space-x-2 hover:bg-yellow-400 transition-colors">
          <PlusCircle className="w-5 h-5" />
          <span>Create Campaign</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border-subtle rounded-xl p-6 hover:border-gray-600 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-400">Total Campaigns</h3>
            <div className="p-2 bg-white/5 rounded-lg text-accent">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">12</p>
        </div>
        
        <div className="bg-card border border-border-subtle rounded-xl p-6 hover:border-gray-600 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-400">Active Campaigns</h3>
            <div className="p-2 bg-white/5 rounded-lg text-accent">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">3</p>
        </div>

        <div className="bg-card border border-border-subtle rounded-xl p-6 hover:border-gray-600 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-400">Posts Generated</h3>
            <div className="p-2 bg-white/5 rounded-lg text-accent">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">84</p>
        </div>
      </div>

      <div className="bg-card border border-border-subtle rounded-xl overflow-hidden">
        <div className="p-6 border-b border-border-subtle">
          <h2 className="text-xl font-semibold text-white">Recent Campaigns</h2>
        </div>
        <div className="divide-y divide-border-subtle">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div>
                <h4 className="font-medium text-white mb-1">Spring Collection Launch {i}</h4>
                <p className="text-sm text-gray-400">Strategy • 4 Agents Active</p>
              </div>
              <div className="flex items-center space-x-4">
                <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full text-xs font-medium border border-yellow-500/20">
                  In Progress
                </span>
                <Link href="/campaign/results" className="text-sm text-gray-400 hover:text-white transition-colors">
                  View →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
