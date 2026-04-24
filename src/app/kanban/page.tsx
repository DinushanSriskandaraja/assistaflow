"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Plus, Loader2, X, Trash2, GripVertical, MoreHorizontal,
  Check, AlertCircle, User, ChevronDown, Filter,
} from "lucide-react";

const COLUMNS = ["Ideas", "Draft", "Review", "Approved", "Scheduled", "Posted"];

const COL = (col: string) => ({
  Ideas:     { border: "#6366f1", badge: "bg-indigo-500/15 text-indigo-300",   dot: "#6366f1", bg: "rgba(99,102,241,0.07)"  },
  Draft:     { border: "#a855f7", badge: "bg-purple-500/15 text-purple-300",   dot: "#a855f7", bg: "rgba(168,85,247,0.07)"  },
  Review:    { border: "#eab308", badge: "bg-yellow-500/15 text-yellow-300",   dot: "#eab308", bg: "rgba(234,179,8,0.07)"   },
  Approved:  { border: "#22c55e", badge: "bg-green-500/15 text-green-300",     dot: "#22c55e", bg: "rgba(34,197,94,0.07)"   },
  Scheduled: { border: "#0ea5e9", badge: "bg-sky-500/15 text-sky-300",         dot: "#0ea5e9", bg: "rgba(14,165,233,0.07)"  },
  Posted:    { border: "#f97316", badge: "bg-orange-500/15 text-orange-300",   dot: "#f97316", bg: "rgba(249,115,22,0.07)"  },
}[col] ?? { border:"#374151", badge:"", dot:"#6b7280", bg:"rgba(31,41,55,0.4)" });

const PLATFORMS    = ["Instagram","Facebook","Twitter","LinkedIn","TikTok","YouTube","General"];
const CONTENT_TYPES = ["Post","Reel","Story","Carousel","Video","Blog","Other"];
const ROLES = ["Content Creator","Designer","Camera Man","Editor","Admin"];

interface Task {
  id: string; column: string; title: string;
  platform?: string; contentType?: string; description?: string;
  assignedTo?: string; postingDate?: string; status?: string; campaignId?: string;
}
interface TeamMember { id: string; name?: string; email: string; role: string; }
const EF: { title:string; platform:string; contentType:string; description:string; postingDate:string } =
  { title:"", platform:"General", contentType:"Post", description:"", postingDate:"" };

export default function KanbanBoard() {
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [team, setTeam]       = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [filterCampaign, setFilterCampaign] = useState("all");

  // drag
  const dragId  = useRef<string|null>(null);
  const overCol = useRef<string|null>(null);
  const [draggingId, setDraggingId] = useState<string|null>(null);
  const [overColUI, setOverColUI]   = useState<string|null>(null);

  // modal / toast
  const [addModal, setAddModal] = useState<{open:boolean;column:string}>({open:false,column:"Ideas"});
  const [form, setForm]         = useState({...EF});
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState<{msg:string;type:"success"|"error"}|null>(null);
  const [menuOpen, setMenuOpen] = useState<string|null>(null);

  const showToast = useCallback((msg:string, type:"success"|"error"="success") => {
    setToast({msg,type});
    setTimeout(()=>setToast(null),3000);
  },[]);

  useEffect(()=>{
    (async()=>{
      try {
        const [tr,mr] = await Promise.all([fetch("/api/tasks"),fetch("/api/team")]);
        if(tr.ok){ const d=await tr.json(); setTasks(d.tasks||[]); } else setError("Failed to load tasks.");
        if(mr.ok){ const d=await mr.json(); setTeam(d.team||[]); }
      } catch { setError("Network error."); }
      finally { setLoading(false); }
    })();
  },[]);

  useEffect(()=>{
    const h=()=>setMenuOpen(null);
    window.addEventListener("click",h);
    return ()=>window.removeEventListener("click",h);
  },[]);

  // unique campaign IDs for filter
  const campaignIds = Array.from(new Set(tasks.map(t=>t.campaignId).filter(Boolean))) as string[];
  const visibleTasks = filterCampaign==="all" ? tasks : tasks.filter(t=>t.campaignId===filterCampaign);

  /* ── Drag & Drop ── */
  const onDragStart=(e:React.DragEvent,id:string)=>{ dragId.current=id; setDraggingId(id); e.dataTransfer.effectAllowed="move"; };
  const onDragEnd  =()=>{ setDraggingId(null); setOverColUI(null); dragId.current=null; overCol.current=null; };
  const onDragOver =(e:React.DragEvent,col:string)=>{ e.preventDefault(); if(overCol.current!==col){overCol.current=col;setOverColUI(col);} };

  const onDrop=async(e:React.DragEvent,col:string)=>{
    e.preventDefault();
    const id=dragId.current; if(!id) return;
    const task=tasks.find(t=>t.id===id);
    if(!task||task.column===col){setDraggingId(null);setOverColUI(null);return;}
    setTasks(p=>p.map(t=>t.id===id?{...t,column:col}:t));
    setDraggingId(null); setOverColUI(null);
    try {
      const r=await fetch(`/api/tasks/${id}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({column:col})});
      if(!r.ok){ setTasks(p=>p.map(t=>t.id===id?{...t,column:task.column}:t)); showToast("Failed to move task.","error"); }
      else showToast(`Moved to "${col}"`);
    } catch { setTasks(p=>p.map(t=>t.id===id?{...t,column:task.column}:t)); showToast("Network error.","error"); }
  };

  /* ── Reassign ── */
  const handleReassign=async(taskId:string,email:string)=>{
    const prev=tasks;
    setTasks(p=>p.map(t=>t.id===taskId?{...t,assignedTo:email}:t));
    try {
      const r=await fetch(`/api/tasks/${taskId}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({assignedTo:email})});
      if(!r.ok){ setTasks(prev); showToast("Failed to reassign.","error"); }
      else showToast("Reassigned ✓");
    } catch { setTasks(prev); showToast("Network error.","error"); }
  };

  /* ── Add task ── */
  const handleAdd=async(e:React.FormEvent)=>{
    e.preventDefault(); if(!form.title.trim()) return;
    setSaving(true);
    try {
      const r=await fetch("/api/tasks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,column:addModal.column})});
      if(r.ok){ const d=await r.json(); setTasks(p=>[d.task,...p]); setAddModal({open:false,column:"Ideas"}); showToast("Task created!"); }
      else showToast("Failed to create.","error");
    } catch { showToast("Network error.","error"); }
    finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete=async(id:string)=>{
    setMenuOpen(null);
    const prev=tasks;
    setTasks(p=>p.filter(t=>t.id!==id));
    try {
      const r=await fetch(`/api/tasks/${id}`,{method:"DELETE"});
      if(!r.ok){ setTasks(prev); showToast("Failed to delete.","error"); }
      else showToast("Deleted.");
    } catch { setTasks(prev); showToast("Network error.","error"); }
  };

  if(loading) return(
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <Loader2 className="w-10 h-10 animate-spin" style={{color:"var(--accent)"}}/>
      <p className="text-gray-400 text-sm">Loading board…</p>
    </div>
  );
  if(error) return(
    <div className="flex items-center gap-3 p-6 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 max-w-md mt-8">
      <AlertCircle className="w-5 h-5 flex-shrink-0"/><p>{error}</p>
    </div>
  );

  return (
    <>
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-3xl font-bold text-white tracking-tight">Kanban Board</h1>
        <p className="text-gray-400 text-sm mt-1">Drag cards to update status — changes persist automatically.</p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
          style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(75,85,99,0.4)"}}>
          <Filter className="w-3.5 h-3.5 text-gray-400"/>
          <select value={filterCampaign} onChange={e=>setFilterCampaign(e.target.value)}
            className="bg-transparent text-gray-300 outline-none text-sm cursor-pointer">
            <option value="all">All campaigns</option>
            {campaignIds.map(id=><option key={id} value={id}>Campaign {id.slice(-6)}</option>)}
          </select>
          <ChevronDown className="w-3 h-3 text-gray-500"/>
        </div>
        {/* Column pills */}
        {COLUMNS.map(col=>{
          const c=COL(col);
          return(
            <span key={col} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border whitespace-nowrap"
              style={{borderColor:c.border,color:c.dot,background:c.bg}}>
              <span className="w-1.5 h-1.5 rounded-full" style={{background:c.dot}}/>
              {col} ({visibleTasks.filter(t=>t.column===col).length})
            </span>
          );
        })}
      </div>

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-6 items-start hide-scrollbar" style={{minHeight:"calc(100vh - 18rem)"}}>
        {COLUMNS.map(col=>{
          const colTasks=visibleTasks.filter(t=>t.column===col);
          const c=COL(col);
          const isOver=overColUI===col;
          return(
            <div key={col}
              onDragOver={e=>onDragOver(e,col)}
              onDrop={e=>onDrop(e,col)}
              onDragLeave={()=>{if(overCol.current===col){overCol.current=null;setOverColUI(null);}}}
              className="flex flex-col rounded-2xl"
              style={{
                minWidth:270,width:270,
                background:isOver?c.bg:"rgba(31,41,55,0.55)",
                border:`1.5px solid ${isOver?c.border:"rgba(55,65,81,0.5)"}`,
                transition:"background .2s,border-color .2s",
              }}>
              {/* Column header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{background:c.dot}}/>
                  <span className="font-semibold text-white text-sm">{col}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                  style={{background:c.bg,color:c.dot,border:`1px solid ${c.border}33`}}>
                  {colTasks.length}
                </span>
              </div>
              <div className="mx-4 mb-3 h-px" style={{background:isOver?c.border:"rgba(55,65,81,0.4)"}}/>

              {/* Cards */}
              <div className="flex flex-col gap-2.5 px-3 pb-3 overflow-y-auto hide-scrollbar flex-1" style={{minHeight:60}}>
                {colTasks.map(task=>(
                  <KanbanCard key={task.id} task={task} isDragging={draggingId===task.id}
                    colColor={c} team={team}
                    menuOpen={menuOpen===task.id}
                    onMenuToggle={e=>{e.stopPropagation();setMenuOpen(menuOpen===task.id?null:task.id);}}
                    onDelete={()=>handleDelete(task.id)}
                    onReassign={handleReassign}
                    onDragStart={onDragStart} onDragEnd={onDragEnd}/>
                ))}
                <button onClick={()=>{setForm({...EF});setAddModal({open:true,column:col});}}
                  className="w-full py-2.5 flex items-center justify-center gap-2 rounded-xl text-[11px] font-medium text-gray-500 hover:text-white transition-all"
                  style={{border:"1.5px dashed rgba(75,85,99,0.5)"}}
                  onMouseEnter={e=>(e.currentTarget.style.borderColor=c.border)}
                  onMouseLeave={e=>(e.currentTarget.style.borderColor="rgba(75,85,99,0.5)")}>
                  <Plus className="w-3.5 h-3.5"/> Add task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {addModal.open&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{background:"rgba(0,0,0,0.72)",backdropFilter:"blur(6px)"}}>
          <div className="w-full max-w-md rounded-2xl border shadow-2xl"
            style={{background:"#161d2b",borderColor:"rgba(75,85,99,0.45)"}}>
            <div className="flex items-center justify-between p-5 pb-3">
              <div>
                <h2 className="text-base font-bold text-white">New Task</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Adding to <span className="font-semibold" style={{color:COL(addModal.column).dot}}>{addModal.column}</span>
                </p>
              </div>
              <button onClick={()=>setAddModal({open:false,column:"Ideas"})}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-4 h-4"/>
              </button>
            </div>
            <form onSubmit={handleAdd} className="px-5 pb-5 flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Title *</label>
                <input autoFocus required value={form.title}
                  onChange={e=>setForm(f=>({...f,title:e.target.value}))}
                  placeholder="e.g. Design Instagram Carousel"
                  className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
                  style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(75,85,99,0.55)"}}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Platform</label>
                  <select value={form.platform} onChange={e=>setForm(f=>({...f,platform:e.target.value}))}
                    className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{background:"#0f1520",border:"1px solid rgba(75,85,99,0.55)"}}>
                    {PLATFORMS.map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Type</label>
                  <select value={form.contentType} onChange={e=>setForm(f=>({...f,contentType:e.target.value}))}
                    className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{background:"#0f1520",border:"1px solid rgba(75,85,99,0.55)"}}>
                    {CONTENT_TYPES.map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Assign To</label>
                <select onChange={e=>setForm(f=>({...f,assignedTo:e.target.value}))}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{background:"#0f1520",border:"1px solid rgba(75,85,99,0.55)"}}>
                  <option value="">— unassigned —</option>
                  {team.map(m=><option key={m.id} value={m.email}>{m.name||m.email} ({m.role})</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Description</label>
                <textarea rows={3} value={form.description}
                  onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                  placeholder="Optional notes…"
                  className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-gray-500 outline-none resize-none"
                  style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(75,85,99,0.55)"}}/>
              </div>
              <div>
                <label className="text-[11px] font-medium text-gray-400 mb-1.5 block">Due Date</label>
                <input type="date" value={form.postingDate}
                  onChange={e=>setForm(f=>({...f,postingDate:e.target.value}))}
                  className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
                  style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(75,85,99,0.55)",colorScheme:"dark"}}/>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={()=>setAddModal({open:false,column:"Ideas"})}
                  className="flex-1 py-2 rounded-xl text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-all"
                  style={{border:"1px solid rgba(75,85,99,0.4)"}}>Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2 rounded-xl text-sm font-bold text-black flex items-center justify-center gap-2 hover:opacity-90"
                  style={{background:"var(--accent)"}}>
                  {saving?<Loader2 className="w-4 h-4 animate-spin"/>:<Check className="w-4 h-4"/>}
                  {saving?"Saving…":"Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast&&(
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium animate-in"
          style={{
            background:toast.type==="success"?"rgba(34,197,94,0.13)":"rgba(239,68,68,0.13)",
            border:`1px solid ${toast.type==="success"?"rgba(34,197,94,0.4)":"rgba(239,68,68,0.4)"}`,
            color:toast.type==="success"?"#4ade80":"#f87171",
            backdropFilter:"blur(12px)",
          }}>
          {toast.type==="success"?<Check className="w-4 h-4"/>:<AlertCircle className="w-4 h-4"/>}
          {toast.msg}
        </div>
      )}
    </>
  );
}

/* ── Card ── */
interface CardProps {
  task: Task; isDragging: boolean;
  colColor: {border:string;badge:string;dot:string;bg:string};
  team: TeamMember[];
  menuOpen: boolean;
  onMenuToggle: (e:React.MouseEvent)=>void;
  onDelete: ()=>void;
  onReassign: (id:string,email:string)=>void;
  onDragStart: (e:React.DragEvent,id:string)=>void;
  onDragEnd: ()=>void;
}

function KanbanCard({task,isDragging,colColor,team,menuOpen,onMenuToggle,onDelete,onReassign,onDragStart,onDragEnd}:CardProps){
  const assignee = team.find(m=>m.email===task.assignedTo);
  const initials = assignee ? (assignee.name?.[0]||assignee.email[0]).toUpperCase() : "?";

  // Detect production sub-task by emoji prefix
  const isSubTask = /^[✍🎨📝🎬✂️✅]/.test(task.title);

  return(
    <div draggable onDragStart={e=>onDragStart(e,task.id)} onDragEnd={onDragEnd}
      className="relative group rounded-xl p-3 cursor-grab active:cursor-grabbing select-none transition-all duration-150"
      style={{
        background:isDragging?"rgba(31,41,55,0.25)":"rgba(31,41,55,0.88)",
        border:`1px solid ${isDragging?colColor.border:"rgba(55,65,81,0.65)"}`,
        opacity:isDragging?0.4:1,
        transform:isDragging?"scale(1.02)":"scale(1)",
        boxShadow:isDragging?`0 0 18px ${colColor.dot}35`:"none",
        marginLeft: isSubTask ? 8 : 0,
        borderLeft: isSubTask ? `2px solid ${colColor.border}` : undefined,
      }}>

      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <GripVertical className="w-3 h-3 text-gray-600 group-hover:text-gray-400 flex-shrink-0"/>
          {task.platform&&(
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0 ${colColor.badge}`}>
              {task.platform}
            </span>
          )}
        </div>
        <div className="relative flex-shrink-0">
          <button onClick={onMenuToggle}
            className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all">
            <MoreHorizontal className="w-3.5 h-3.5"/>
          </button>
          {menuOpen&&(
            <div className="absolute right-0 top-7 z-30 rounded-xl shadow-2xl overflow-hidden"
              style={{background:"#1a2030",border:"1px solid rgba(75,85,99,0.5)",minWidth:130}}>
              <button onClick={onDelete}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10">
                <Trash2 className="w-3 h-3"/> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Title */}
      <p className="text-[13px] font-medium text-white leading-snug mb-2">{task.title}</p>

      {/* Description */}
      {task.description&&(
        <p className="text-[11px] text-gray-500 leading-relaxed mb-2.5 line-clamp-2">{task.description}</p>
      )}

      {/* Assign row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Avatar */}
          <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
            style={{background:assignee?"rgba(252,211,77,0.2)":"rgba(75,85,99,0.4)",color:assignee?"#fcd34d":"#9ca3af"}}>
            {assignee?initials:<User className="w-3 h-3"/>}
          </div>
          {/* Dropdown */}
          <select
            value={task.assignedTo||""}
            onChange={e=>onReassign(task.id,e.target.value)}
            onClick={e=>e.stopPropagation()}
            className="bg-transparent text-[11px] text-gray-400 outline-none cursor-pointer hover:text-white truncate max-w-[120px]"
            style={{appearance:"none"}}>
            <option value="">Unassigned</option>
            {team.map(m=>(
              <option key={m.id} value={m.email} className="bg-gray-900">
                {m.name||m.email} ({m.role})
              </option>
            ))}
          </select>
        </div>
        {task.postingDate&&(
          <span className="text-[10px] text-gray-500 flex-shrink-0">
            {new Date(task.postingDate).toLocaleDateString("en-GB",{day:"2-digit",month:"short"})}
          </span>
        )}
      </div>
    </div>
  );
}
