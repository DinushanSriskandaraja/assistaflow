import { BarChart3, TrendingUp, Users, ArrowUpRight } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Analytics</h1>
        <p className="text-gray-400 mt-1">Measure the performance of your AI-generated content.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border-subtle rounded-xl p-6">
          <p className="text-sm font-medium text-gray-400 mb-1">Total Reach</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-white">2.4M</h3>
            <span className="text-green-500 text-sm flex items-center mb-1"><ArrowUpRight className="w-4 h-4" /> 12%</span>
          </div>
        </div>
        <div className="bg-card border border-border-subtle rounded-xl p-6">
          <p className="text-sm font-medium text-gray-400 mb-1">Engagement Rate</p>
          <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-white">4.8%</h3>
            <span className="text-green-500 text-sm flex items-center mb-1"><ArrowUpRight className="w-4 h-4" /> 2.1%</span>
          </div>
        </div>
        <div className="bg-card border border-border-subtle rounded-xl p-6">
          <p className="text-sm font-medium text-gray-400 mb-1">Posts Published</p>
          <h3 className="text-3xl font-bold text-white">142</h3>
        </div>
        <div className="bg-card border border-border-subtle rounded-xl p-6">
          <p className="text-sm font-medium text-gray-400 mb-1">Avg. Agent Rating</p>
          <h3 className="text-3xl font-bold text-accent">4.9/5</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border-subtle rounded-xl p-6 h-[400px] flex flex-col">
          <h2 className="text-xl font-semibold text-white mb-6">Content Performance</h2>
          <div className="flex-1 border-b border-l border-border-subtle flex items-end justify-between px-6 pt-10 pb-0 gap-4">
            {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
              <div key={i} className="w-full bg-accent/80 hover:bg-accent transition-colors rounded-t-sm" style={{ height: `${h}%` }}></div>
            ))}
          </div>
          <div className="flex justify-between px-6 mt-4 text-xs text-gray-400">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        <div className="bg-card border border-border-subtle rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Top Performing Posts</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-background border border-border-subtle rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm mb-1">Summer Collection Drop #{i}</p>
                    <p className="text-xs text-gray-400">Instagram • 2 days ago</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{12000 - i * 2000}</p>
                  <p className="text-xs text-gray-400">Likes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
