"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Video, Camera, MessageSquare, Loader2, CalendarDays } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const TYPE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  Reel:       { bg:"rgba(139,92,246,0.15)", border:"rgba(139,92,246,0.4)", text:"#c4b5fd", dot:"#8b5cf6" },
  "Long Video":{ bg:"rgba(139,92,246,0.15)", border:"rgba(139,92,246,0.4)", text:"#c4b5fd", dot:"#8b5cf6" },
  Carousel:   { bg:"rgba(59,130,246,0.15)", border:"rgba(59,130,246,0.4)", text:"#93c5fd", dot:"#3b82f6" },
  Photo:      { bg:"rgba(16,185,129,0.15)", border:"rgba(16,185,129,0.4)", text:"#6ee7b7", dot:"#10b981" },
  Post:       { bg:"rgba(252,211,77,0.12)", border:"rgba(252,211,77,0.35)", text:"#fcd34d", dot:"#fcd34d" },
  Blog:       { bg:"rgba(249,115,22,0.12)", border:"rgba(249,115,22,0.35)", text:"#fdba74", dot:"#f97316" },
};

const DEFAULT_COLOR = { bg:"rgba(75,85,99,0.2)", border:"rgba(75,85,99,0.4)", text:"#9ca3af", dot:"#6b7280" };

export default function CalendarPage() {
  const { user } = useAuth();
  const [tasks,   setTasks]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; });

  useEffect(() => {
    fetch("/api/tasks")
      .then(r => r.json())
      .then(d => setTasks(d.tasks || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const today  = new Date();
  const { year, month } = current;
  const monthName  = new Date(year, month, 1).toLocaleString("default", { month: "long" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay    = new Date(year, month, 1).getDay();
  const totalCells  = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const cells       = Array.from({ length: totalCells }, (_, i) => { const d = i - firstDay + 1; return (d > 0 && d <= daysInMonth) ? d : null; });

  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  const prevMonth = () => setCurrent(c => c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 });
  const nextMonth = () => setCurrent(c => c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 });
  const goToday   = () => setCurrent({ year: today.getFullYear(), month: today.getMonth() });

  const tasksByDay: Record<number, any[]> = {};
  tasks.forEach(t => {
    if (!t.postingDate) return;
    const parsed = new Date(t.postingDate);
    if (!isNaN(parsed.getTime()) && parsed.getMonth() === month && parsed.getFullYear() === year) {
      const d = parsed.getDate();
      if (!tasksByDay[d]) tasksByDay[d] = [];
      tasksByDay[d].push(t);
    }
  });

  const getIcon = (type: string) => {
    if (type?.toLowerCase().includes("reel") || type?.toLowerCase().includes("video")) return <Video className="w-3 h-3" />;
    if (type?.toLowerCase().includes("carousel") || type?.toLowerCase().includes("photo")) return <Camera className="w-3 h-3" />;
    return <MessageSquare className="w-3 h-3" />;
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--accent)" }} />
      <p className="text-sm text-gray-500">Loading calendar…</p>
    </div>
  );

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Calendar</h1>
          <p className="text-gray-400 mt-1 text-sm">Your entire content pipeline across the team.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl overflow-hidden"
            style={{ background: "rgba(22,29,43,0.8)", border: "1px solid rgba(30,45,64,0.8)" }}>
            <button onClick={prevMonth} className="p-2.5 text-gray-400 hover:text-white transition-colors hover:bg-white/5">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-4 py-2 text-sm font-semibold text-white min-w-[140px] text-center">
              {monthName} {year}
            </span>
            <button onClick={nextMonth} className="p-2.5 text-gray-400 hover:text-white transition-colors hover:bg-white/5">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button onClick={goToday}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-black transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#fcd34d,#f59e0b)" }}>
            <CalendarDays className="w-4 h-4" /> Today
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {Object.entries(TYPE_COLORS).map(([type, col]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: col.dot }} />
            <span className="text-[11px] text-gray-500">{type}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 rounded-2xl overflow-hidden flex flex-col"
        style={{ border: "1px solid rgba(30,45,64,0.8)", background: "rgba(13,17,23,0.5)" }}>

        {/* Day headers */}
        <div className="grid grid-cols-7" style={{ background: "rgba(22,29,43,0.9)", borderBottom: "1px solid rgba(30,45,64,0.8)" }}>
          {DAYS.map(d => (
            <div key={d} className="py-3 text-center text-[11px] font-bold uppercase tracking-widest"
              style={{ color: d === "Sun" || d === "Sat" ? "rgba(156,163,175,0.5)" : "#6b7280" }}>
              {d}
            </div>
          ))}
        </div>

        {/* Cells */}
        <div className="grid grid-cols-7 flex-1" style={{ gridAutoRows: "1fr" }}>
          {cells.map((day, i) => {
            const dayTasks = day ? (tasksByDay[day] || []) : [];
            const _isToday = day ? isToday(day) : false;
            const isWeekend = i % 7 === 0 || i % 7 === 6;
            return (
              <div key={i}
                className="relative p-2 overflow-hidden transition-colors"
                style={{
                  borderRight:  i % 7 < 6 ? "1px solid rgba(30,45,64,0.6)" : "none",
                  borderBottom: i < cells.length - 7 ? "1px solid rgba(30,45,64,0.6)" : "none",
                  background:   !day ? "rgba(17,24,39,0.4)" :
                                _isToday ? "rgba(252,211,77,0.04)" :
                                isWeekend ? "rgba(17,24,39,0.3)" : "transparent",
                }}>
                {day && (
                  <>
                    {/* Day number */}
                    <div className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold mb-1.5 ${
                      _isToday ? "text-black" : isWeekend ? "text-gray-600" : "text-gray-400"
                    }`} style={_isToday ? { background: "linear-gradient(135deg,#fcd34d,#f59e0b)" } : {}}>
                      {day}
                    </div>

                    {/* Tasks */}
                    <div className="space-y-1 overflow-y-auto max-h-[80px] hide-scrollbar">
                      {dayTasks.slice(0, 3).map((t, idx) => {
                        const col = TYPE_COLORS[t.contentType] ?? DEFAULT_COLOR;
                        return (
                          <div key={idx}
                            className="rounded-md px-1.5 py-1 text-[10px] flex items-center gap-1 cursor-pointer truncate"
                            style={{ background: col.bg, border: `1px solid ${col.border}`, color: col.text }}>
                            <span className="flex-shrink-0">{getIcon(t.contentType)}</span>
                            <span className="truncate font-medium">{t.platform || t.title}</span>
                          </div>
                        );
                      })}
                      {dayTasks.length > 3 && (
                        <div className="text-[10px] text-gray-500 px-1">+{dayTasks.length - 3} more</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
