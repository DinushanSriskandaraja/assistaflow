"use client";

import { useEffect, useState } from "react";
import { Users, Clock, CheckCircle2, User, ChevronDown, Video, Camera, RefreshCw, Loader2, Building2, Target, MessageSquare, Plus, Save, X, Check, Lightbulb, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"queue" | "business" | "team">("queue");
  
  // Data States
  const [tasks, setTasks] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Business Setup State
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    industry: "",
    targetAudience: "",
    tone: "",
    brandVision: "",
    brandDescription: "",
    productDetails: "",
    brandingWordings: "",
  });
  const [saving, setSaving] = useState(false);

  // Invite Team State
  const [showInvite, setShowInvite] = useState(false);
  const [inviteData, setInviteData] = useState({ name: "", email: "", role: "Content Creator" });
  const [inviting, setInviting] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskRes, teamRes, bizRes] = await Promise.all([
          fetch("/api/tasks"),
          fetch("/api/team"),
          fetch("/api/business")
        ]);
        
        if (taskRes.ok) {
          const data = await taskRes.json();
          setTasks(data.tasks || []);
        }
        
        if (teamRes.ok) {
          const data = await teamRes.json();
          setTeam(data.team || []);
        }

        if (bizRes.ok) {
          const data = await bizRes.json();
          if (data.business) {
            setFormData({
              name: data.business.name || "",
              tagline: data.business.tagline || "",
              industry: data.business.industry || "",
              targetAudience: data.business.targetAudience || "",
              tone: data.business.tone || "",
              brandVision: data.business.brandVision || "",
              brandDescription: data.business.brandDescription || "",
              productDetails: data.business.productDetails || "",
              brandingWordings: data.business.brandingWordings || "",
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch admin data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Task Handlers ---
  const handleReassign = async (taskId: string, email: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedTo: email }),
      });
      if (res.ok) {
        setTasks(tasks.map(t => t.id === taskId ? { ...t, assignedTo: email } : t));
      } else {
        alert("Failed to reassign task");
      }
    } catch (err) {
      alert("Error reassiging task");
    }
  };

  // --- Business Setup Handlers ---
  const handleSaveBusiness = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) alert("Business Profile saved successfully!");
      else alert("Failed to save Business Profile.");
    } catch (err) {
      alert("An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  // --- Team Handlers ---
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setGeneratedPassword("");
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inviteData),
      });
      const data = await res.json();
      if (res.ok) {
        setTeam([...team, data.user]);
        setGeneratedPassword(data.generatedPassword);
        setInviteData({ name: "", email: "", role: "Content Creator" });
      } else {
        alert(data.error || "Failed to invite member");
      }
    } catch (err) {
      alert("An error occurred while inviting.");
    } finally {
      setInviting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch ((status || "").toLowerCase()) {
      case "pending": return "text-yellow-500 bg-yellow-500/10";
      case "completed": return "text-green-500 bg-green-500/10";
      case "approved": return "text-blue-500 bg-blue-500/10";
      default: return "text-gray-500 bg-gray-500/10";
    }
  };

  const getIcon = (type: string) => {
    if (type === "Reel" || type === "Long Video") return <Video className="w-4 h-4" />;
    if (type === "Carousel" || type === "Photo") return <Camera className="w-4 h-4" />;
    return <RefreshCw className="w-4 h-4" />;
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  if (user?.role !== "Admin") {
    return (
      <div className="flex justify-center py-12 text-gray-400">
        You do not have permission to view the Admin panel.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Admin Control Panel</h1>
        <p className="text-gray-400 mt-1">Manage your business profile, team roster, and AI task assignments.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border-subtle rounded-xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Active Team</p>
            <p className="text-2xl font-bold text-white">{team.length}</p>
          </div>
        </div>
        <div className="bg-card border border-border-subtle rounded-xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Pending Tasks</p>
            <p className="text-2xl font-bold text-white">{tasks.filter(t => t.status === "Pending").length}</p>
          </div>
        </div>
        <div className="bg-card border border-border-subtle rounded-xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center text-green-500">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Completed</p>
            <p className="text-2xl font-bold text-white">{tasks.filter(t => t.status === "Completed").length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border-subtle flex gap-8">
        <button 
          onClick={() => setActiveTab("queue")} 
          className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === "queue" ? "text-accent" : "text-gray-400 hover:text-white"}`}
        >
          Work Queue
          {activeTab === "queue" && <span className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-accent rounded-t-full" />}
        </button>
        <button 
          onClick={() => setActiveTab("business")} 
          className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === "business" ? "text-accent" : "text-gray-400 hover:text-white"}`}
        >
          Business Profile
          {activeTab === "business" && <span className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-accent rounded-t-full" />}
        </button>
        <button 
          onClick={() => setActiveTab("team")} 
          className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === "team" ? "text-accent" : "text-gray-400 hover:text-white"}`}
        >
          Team Management
          {activeTab === "team" && <span className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-accent rounded-t-full" />}
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {/* === WORK QUEUE TAB === */}
        {activeTab === "queue" && (
          <div className="bg-card border border-border-subtle rounded-xl overflow-hidden animate-in fade-in duration-300">
            <div className="p-4 border-b border-border-subtle bg-background/50 flex justify-between items-center">
              <h2 className="text-sm font-semibold text-white">AI Task Pipeline</h2>
            </div>
            
            <div className="overflow-x-auto min-h-[300px]">
              {tasks.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-500">No tasks in the queue yet. Generate a campaign first.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-gray-500 border-b border-border-subtle bg-background/30">
                      <th className="px-6 py-4 font-bold">Campaign & Platform</th>
                      <th className="px-6 py-4 font-bold">Type</th>
                      <th className="px-6 py-4 font-bold">Assigned To</th>
                      <th className="px-6 py-4 font-bold">Deadline</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {tasks.map((task) => (
                      <tr key={task.id} className="text-sm hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-white font-medium">{task.title}</p>
                            <p className="text-xs text-gray-400">{task.platform || "General"}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-gray-300">
                             {getIcon(task.contentType || "")}
                             <span>{task.contentType || "N/A"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                           <div className="relative flex items-center gap-2">
                             <div className="w-6 h-6 rounded-full bg-background border border-border-subtle flex items-center justify-center">
                               <User className="w-3 h-3 text-gray-400" />
                             </div>
                             <select 
                               className="bg-transparent text-gray-300 outline-none appearance-none cursor-pointer hover:text-white"
                               value={task.assignedTo || ""}
                               onChange={(e) => handleReassign(task.id, e.target.value)}
                             >
                               <option value="AI Agent" className="bg-background text-white">AI Agent</option>
                               {team.map(m => (
                                 <option key={m.email} value={m.email} className="bg-background text-white">
                                   {m.name || m.email} ({m.role})
                                 </option>
                               ))}
                             </select>
                             <ChevronDown className="w-3 h-3 text-gray-500 pointer-events-none absolute right-0" />
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <span className="text-gray-400">{task.postingDate || "TBD"}</span>
                        </td>
                        <td className="px-6 py-4">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(task.status)}`}>
                             {task.status || "Pending"}
                           </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* === BUSINESS PROFILE TAB === */}
        {activeTab === "business" && (
          <div className="bg-card border border-border-subtle rounded-xl p-8 space-y-8 animate-in fade-in duration-300 max-w-4xl">
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-accent" /> Brand Core
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Brand Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Tagline</label>
                  <input type="text" value={formData.tagline} onChange={(e) => setFormData({ ...formData, tagline: e.target.value })} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Brand Description</label>
                <textarea rows={3} value={formData.brandDescription} onChange={(e) => setFormData({ ...formData, brandDescription: e.target.value })} placeholder="Comprehensive description of the brand..." className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white resize-none" />
              </div>
            </div>

            <div className="h-px bg-border-subtle" />

            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" /> Audience & Tone
              </h2>

              {/* Age Range */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Age Range</label>
                <div className="grid grid-cols-2 gap-3">
                  {[['13–17','Teens'],['18–24','Young Adults'],['25–34','Millennials'],['35–44','Gen X'],['45–54','Mid-Age'],['55+','Seniors']].map(([val,label]) => {
                    const ranges: string[] = formData.targetAudience
                      ? (()=>{ try{ const p=JSON.parse(formData.targetAudience); return p.ageRanges||[]; }catch{ return []; } })()
                      : [];
                    const active = ranges.includes(val);
                    return (
                      <button key={val} type="button"
                        onClick={() => {
                          let p: any = {};
                          try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                          const current: string[] = p.ageRanges || [];
                          p.ageRanges = active ? current.filter((r:string)=>r!==val) : [...current, val];
                          setFormData({...formData, targetAudience: JSON.stringify(p)});
                        }}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          active ? 'border-accent bg-accent/10 text-accent' : 'border-border-subtle bg-background text-gray-400 hover:text-white hover:border-gray-400'
                        }`}>
                        <span>{val}</span>
                        <span className={`text-[10px] ${active?'text-accent/70':'text-gray-600'}`}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Gender Focus</label>
                <div className="flex gap-3 flex-wrap">
                  {['All Genders','Mostly Male','Mostly Female','Non-binary inclusive'].map(g => {
                    let pg: any = {}; try { pg = JSON.parse(formData.targetAudience||'{}'); } catch {}
                    const active = pg.gender === g;
                    return (
                      <button key={g} type="button"
                        onClick={() => {
                          let p: any = {}; try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                          p.gender = g;
                          setFormData({...formData, targetAudience: JSON.stringify(p)});
                        }}
                        className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                          active ? 'border-accent bg-accent/10 text-accent' : 'border-border-subtle bg-background text-gray-400 hover:text-white'
                        }`}>
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Interests & Behaviours</label>
                <div className="flex flex-wrap gap-2">
                  {['Fashion','Tech','Fitness','Food & Drink','Travel','Gaming','Beauty','Finance','Education','Sports','Music','Art','Parenting','Sustainability','Luxury','Entrepreneurship'].map(interest => {
                    let pi: any = {}; try { pi = JSON.parse(formData.targetAudience||'{}'); } catch {}
                    const list: string[] = pi.interests || [];
                    const active = list.includes(interest);
                    return (
                      <button key={interest} type="button"
                        onClick={() => {
                          let p: any = {}; try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                          const cur: string[] = p.interests || [];
                          p.interests = active ? cur.filter((i:string)=>i!==interest) : [...cur, interest];
                          setFormData({...formData, targetAudience: JSON.stringify(p)});
                        }}
                        className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all ${
                          active ? 'border-accent bg-accent/10 text-accent' : 'border-border-subtle bg-background text-gray-400 hover:text-white'
                        }`}>
                        {active && <span className="mr-1">✓</span>}{interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Income & Location row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Income Level</label>
                  <div className="flex flex-col gap-2">
                    {['Budget-conscious','Middle income','Upper-middle income','High income / Luxury'].map(inc => {
                      let pi: any = {}; try { pi = JSON.parse(formData.targetAudience||'{}'); } catch {}
                      const active = pi.income === inc;
                      return (
                        <button key={inc} type="button"
                          onClick={() => {
                            let p: any = {}; try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                            p.income = inc;
                            setFormData({...formData, targetAudience: JSON.stringify(p)});
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${
                            active ? 'border-accent bg-accent/10 text-accent font-medium' : 'border-border-subtle bg-background text-gray-400 hover:text-white'
                          }`}>
                          {inc}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4"/> Location / Region
                  </label>
                  <div className="flex flex-col gap-2">
                    {['Global','North America','Europe','Asia Pacific','Middle East','South Asia','Latin America','Africa'].map(loc => {
                      let pl: any = {}; try { pl = JSON.parse(formData.targetAudience||'{}'); } catch {}
                      const locs: string[] = pl.locations || [];
                      const active = locs.includes(loc);
                      return (
                        <button key={loc} type="button"
                          onClick={() => {
                            let p: any = {}; try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                            const cur: string[] = p.locations || [];
                            p.locations = active ? cur.filter((l:string)=>l!==loc) : [...cur, loc];
                            setFormData({...formData, targetAudience: JSON.stringify(p)});
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${
                            active ? 'border-accent bg-accent/10 text-accent font-medium' : 'border-border-subtle bg-background text-gray-400 hover:text-white'
                          }`}>
                          {active && '📍 '}{loc}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Summary preview */}
              {(() => {
                let p: any = {}; try { p = JSON.parse(formData.targetAudience||'{}'); } catch {}
                const hasData = (p.ageRanges?.length||p.gender||p.interests?.length||p.income||p.locations?.length);
                if(!hasData) return null;
                return (
                  <div className="rounded-xl p-4 text-sm" style={{background:'rgba(252,211,77,0.05)',border:'1px solid rgba(252,211,77,0.2)'}}>
                    <p className="text-accent font-semibold text-xs uppercase tracking-wider mb-2">📊 Audience Summary</p>
                    <p className="text-gray-300 leading-relaxed">
                      {[p.ageRanges?.join(', '),p.gender,p.income,p.interests?.slice(0,4).join(', '),p.locations?.join(', ')].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                );
              })()}

              {/* Tone of Voice */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Tone of Voice
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[['Professional','💼'],['Casual','😊'],['Playful','🎉'],['Luxury','✨'],['Edgy','⚡'],['Minimalist','○']].map(([tone,emoji]) => (
                    <button key={tone} type="button" onClick={() => setFormData({ ...formData, tone })}
                      className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all text-sm font-medium ${
                        formData.tone === tone ? 'border-accent bg-accent/10 text-accent' : 'border-border-subtle bg-background text-gray-300 hover:text-white'
                      }`}>
                      <span>{emoji}</span>{tone}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="h-px bg-border-subtle" />

            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-accent" /> Additional Context
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Industry</label>
                <input type="text" value={formData.industry} onChange={(e) => setFormData({ ...formData, industry: e.target.value })} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Product Details</label>
                  <textarea rows={3} value={formData.productDetails} onChange={(e) => setFormData({ ...formData, productDetails: e.target.value })} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Branding Wordings</label>
                  <textarea rows={3} value={formData.brandingWordings} onChange={(e) => setFormData({ ...formData, brandingWordings: e.target.value })} placeholder="e.g. Eco-friendly, Sustainable, Premium" className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white resize-none" />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button onClick={handleSaveBusiness} disabled={saving} className="bg-accent text-black font-medium px-6 py-2.5 rounded-lg flex items-center gap-2 hover:bg-yellow-400 transition-colors disabled:opacity-50">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                <span>Save Business Profile</span>
              </button>
            </div>
          </div>
        )}

        {/* === TEAM MANAGEMENT TAB === */}
        {activeTab === "team" && (
          <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl">
            <div className="bg-card border border-border-subtle rounded-xl overflow-hidden">
              <div className="p-6 border-b border-border-subtle flex justify-between items-center bg-background/30">
                <div>
                  <h2 className="text-lg font-semibold text-white">Team Roster</h2>
                  <p className="text-sm text-gray-400 mt-1">Manage your team and assign specific agent roles.</p>
                </div>
                <button 
                  onClick={() => { setGeneratedPassword(""); setShowInvite(true); }}
                  className="bg-accent text-black font-medium px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-yellow-400 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add New User
                </button>
              </div>
              
              <div className="divide-y divide-border-subtle">
                {team.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-gray-400">No team members added yet.</p>
                  </div>
                ) : (
                  team.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-6 bg-background/20 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-lg uppercase">
                          {member.name?.[0] || member.email[0]}
                        </div>
                        <div>
                          <p className="text-white font-medium text-lg">{member.name || "Unnamed"} {member.id === user?.id && <span className="text-xs text-gray-500 ml-2">(You)</span>}</p>
                          <p className="text-sm text-gray-400">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="px-4 py-1.5 bg-accent/10 text-accent border border-accent/20 rounded-full text-xs font-bold uppercase tracking-wider">
                          {member.role}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border-subtle rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-border-subtle bg-background/50">
              <h3 className="font-semibold text-white">Add New User & Assign Role</h3>
              <button onClick={() => setShowInvite(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button>
            </div>
            
            {generatedPassword ? (
              <div className="p-8 space-y-6 text-center">
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2">User Added Successfully!</h4>
                  <p className="text-gray-400 text-sm mb-4">
                    The user has been added to your workspace. Their temporary login password is:
                  </p>
                  <div className="bg-background border border-border-subtle rounded-lg p-4 font-mono text-2xl text-accent tracking-wider">
                    {generatedPassword}
                  </div>
                </div>
                <button 
                  onClick={() => setShowInvite(false)}
                  className="w-full bg-accent text-black font-bold py-3 rounded-lg"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInvite} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                  <input required type="text" value={inviteData.name} onChange={e => setInviteData({...inviteData, name: e.target.value})} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
                  <input required type="email" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Assign Role</label>
                  <select value={inviteData.role} onChange={e => setInviteData({...inviteData, role: e.target.value})} className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white appearance-none cursor-pointer">
                    <option>Content Creator</option>
                    <option>Editor</option>
                    <option>Designer</option>
                    <option>Camera Man</option>
                    <option>Admin</option>
                  </select>
                </div>
                
                <div className="bg-accent/5 border border-accent/20 rounded-lg p-3 text-xs text-gray-300 mt-2">
                  A random secure password will be generated automatically and shown on the next screen.
                </div>

                <button type="submit" disabled={inviting} className="w-full mt-4 bg-accent text-black font-bold py-3 rounded-lg hover:bg-yellow-400 transition-colors">
                  {inviting ? "Adding User..." : "Generate Password & Add User"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
