"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Camera, Video, MessageSquare, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function CalendarPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch("/api/tasks");
        if (res.ok) {
          const data = await res.json();
          setTasks(data.tasks || []);
        }
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const getIcon = (type: string) => {
    if (type === "Reel" || type === "Long Video") return <Video className="w-3 h-3" />;
    if (type === "Carousel" || type === "Photo") return <Camera className="w-3 h-3" />;
    return <MessageSquare className="w-3 h-3" />;
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  // Generate calendar grid
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  
  // 35 or 42 grid cells
  const gridCells = Array.from({ length: 35 }, (_, i) => {
    const dayNum = i - firstDay + 1;
    if (dayNum > 0 && dayNum <= daysInMonth) return dayNum;
    return null; // empty cell
  });

  // Map tasks to dates
  const mapTaskToDay = (dateStr: string) => {
    if (!dateStr) return null;
    try {
      // Very naive date parsing, assumes AI returns recognizable dates
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime()) && parsed.getMonth() === today.getMonth()) {
        return parsed.getDate();
      }
      
      // Fallback: if it contains a number that might be the date, use it
      const match = dateStr.match(/\b([1-9]|[12][0-9]|3[01])\b/);
      if (match) return parseInt(match[1]);
      
      return null;
    } catch {
      return null;
    }
  };

  const tasksByDay: Record<number, any[]> = {};
  tasks.forEach(t => {
    const d = mapTaskToDay(t.postingDate);
    if (d) {
      if (!tasksByDay[d]) tasksByDay[d] = [];
      tasksByDay[d].push(t);
    }
  });

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Calendar</h1>
          <p className="text-gray-400 mt-1">Your entire content pipeline across the team.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-card border border-border-subtle rounded-lg overflow-hidden">
            <button className="px-3 py-2 hover:bg-white/5 transition-colors text-white"><ChevronLeft className="w-5 h-5" /></button>
            <div className="px-4 py-2 font-medium border-x border-border-subtle text-white text-sm">
              {today.toLocaleString('default', { month: 'long' })} {today.getFullYear()}
            </div>
            <button className="px-3 py-2 hover:bg-white/5 transition-colors text-white"><ChevronRight className="w-5 h-5" /></button>
          </div>
          <button className="bg-accent text-black font-medium px-5 py-2.5 rounded-lg hover:bg-yellow-400 transition-colors text-sm">
            Today
          </button>
        </div>
      </div>

      <div className="flex-1 bg-card border border-border-subtle rounded-xl overflow-hidden flex flex-col">
        <div className="grid grid-cols-7 border-b border-border-subtle bg-background">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-400 uppercase tracking-wider border-r border-border-subtle last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 flex-1">
          {gridCells.map((day, i) => (
            <div key={i} className={`min-h-[100px] p-2 border-r border-b border-border-subtle last:border-r-0 ${day === null ? 'bg-background/50' : 'hover:bg-white/5 transition-colors'} ${day === today.getDate() ? 'bg-accent/5' : ''}`}>
              {day && (
                <>
                  <span className={`text-sm font-medium ${day === today.getDate() ? 'text-accent' : 'text-gray-300'}`}>
                    {day}
                  </span>
                  
                  <div className="mt-2 space-y-1 overflow-y-auto max-h-[80px] hide-scrollbar">
                    {(tasksByDay[day] || []).map((t, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 hover:border-accent transition-colors rounded p-1.5 text-xs flex flex-col gap-1 cursor-pointer">
                        <div className="flex items-center gap-1 text-white">
                          {getIcon(t.contentType)}
                          <span className="truncate font-medium">{t.platform}</span>
                        </div>
                        {user?.role === "Admin" && (
                           <div className="text-[9px] text-gray-400 truncate">
                             {t.assignedTo}
                           </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
