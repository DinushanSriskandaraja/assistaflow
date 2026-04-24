"use client";

import { useState } from "react";
import { ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const STEPS = [
  "Basics",
  "Platform",
  "Content",
  "Summary",
  "Generate"
];

export default function CampaignWizard() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "Summer Sale 2026",
    startDate: "",
    endDate: "",
    platforms: [] as string[],
    frequency: 3,
    pillars: [] as string[],
    instructions: ""
  });

  const handleNext = async () => {
    if (step === STEPS.length - 2) {
      // Trigger Generation
      await handleGenerate();
    } else if (step === STEPS.length - 1) {
      router.push("/campaign/results");
    } else {
      setStep(s => s + 1);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setStep(STEPS.length - 1); // Move to the "Generate" step which shows loading

    try {
      const response = await fetch("/api/generate/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate ideas");
      }

      const result = await response.json();
      
      // Save campaign inputs and generated ideas to local storage
      localStorage.setItem("campaign_inputs", JSON.stringify(formData));
      localStorage.setItem("campaign_ideas_result", JSON.stringify(result));
      
      router.push("/campaign/ideas");
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Error generating campaign";
      alert(`${msg}. Please check your HF token and model access.`);
      setStep(STEPS.length - 2); // Go back to summary
    } finally {
      setLoading(false);
    }
  };

  const togglePlatform = (p: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p) 
        ? prev.platforms.filter(x => x !== p)
        : [...prev.platforms, p]
    }));
  };

  const togglePillar = (p: string) => {
    setFormData(prev => ({
      ...prev,
      pillars: prev.pillars.includes(p) 
        ? prev.pillars.filter(x => x !== p)
        : [...prev.pillars, p]
    }));
  };

  const handleBack = () => {
    setStep(s => Math.max(0, s - 1));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Create Campaign</h1>
        <p className="text-gray-400 mt-1 text-sm">Multi-agent AI will guide you through the process.</p>
      </div>

      {/* Progress Bar */}
      <div className="rounded-2xl p-5" style={{background:'rgba(22,29,43,0.8)',border:'1px solid rgba(30,45,64,0.8)'}}>
        <div className="flex items-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  i < step ? 'text-black' : i === step ? 'text-black' : 'text-gray-500'
                }`} style={{
                  background: i < step ? 'linear-gradient(135deg,#fcd34d,#f59e0b)' :
                              i === step ? 'linear-gradient(135deg,#fcd34d,#f59e0b)' :
                              'rgba(55,65,81,0.4)',
                  border: i === step ? '0' : 'none',
                  boxShadow: i === step ? '0 0 16px rgba(252,211,77,0.35)' : 'none',
                }}>
                  {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-[11px] font-medium mt-1.5 ${i <= step ? 'text-white' : 'text-gray-600'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 mx-3 mb-5">
                  <div className="h-0.5 rounded-full transition-all duration-500" style={{background: i < step ? '#fcd34d' : 'rgba(55,65,81,0.5)'}} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="rounded-2xl p-8 min-h-[380px]" style={{background:'rgba(22,29,43,0.8)',border:'1px solid rgba(30,45,64,0.8)'}}>
        {step === 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-semibold text-white">Campaign Basics</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Campaign Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Summer Sale 2026" 
                  className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white focus:border-accent outline-none" 
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white focus:border-accent outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">End Date</label>
                  <input 
                    type="date" 
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white focus:border-accent outline-none" 
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-semibold text-white">Platform & Frequency</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Select Platforms</label>
                <div className="flex flex-wrap gap-3">
                  {['Instagram', 'TikTok', 'LinkedIn', 'Twitter'].map(p => (
                    <button 
                      key={p} 
                      onClick={() => togglePlatform(p)}
                      className={`px-5 py-3 rounded-lg border transition-colors text-sm font-medium ${
                        formData.platforms.includes(p) 
                          ? "border-accent bg-accent/10 text-accent" 
                          : "border-border-subtle bg-background text-gray-400 hover:text-white"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 mt-6">Posts per week</label>
                <input 
                  type="number" 
                  min="1" 
                  max="20" 
                  value={formData.frequency}
                  onChange={(e) => setFormData({...formData, frequency: parseInt(e.target.value) || 1})}
                  placeholder="3" 
                  className="w-full max-w-[200px] bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white focus:border-accent outline-none" 
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-semibold text-white">Content Pillars & Instructions</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Content Pillars</label>
                <div className="flex flex-wrap gap-2">
                  {['Educational', 'Promotional', 'Behind the Scenes', 'User Generated', 'Inspirational'].map(p => (
                    <button 
                      key={p} 
                      onClick={() => togglePillar(p)}
                      className={`px-4 py-2 rounded-full border transition-colors text-sm font-medium ${
                        formData.pillars.includes(p) 
                          ? "border-accent bg-accent/10 text-accent" 
                          : "border-border-subtle bg-background text-gray-400 hover:text-white"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 mt-6">Additional Instructions for AI</label>
                <textarea 
                  rows={4} 
                  value={formData.instructions}
                  onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                  placeholder="e.g. Make sure to emphasize the new eco-friendly materials..." 
                  className="w-full bg-background border border-border-subtle rounded-lg px-4 py-2.5 text-white focus:border-accent outline-none resize-none" 
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-semibold text-white">Campaign Summary</h2>
            <div className="bg-background rounded-lg p-6 border border-border-subtle space-y-4">
               <div className="flex justify-between border-b border-border-subtle pb-4">
                 <span className="text-gray-400">Name</span>
                 <span className="text-white font-medium">{formData.name}</span>
               </div>
               <div className="flex justify-between border-b border-border-subtle pb-4">
                 <span className="text-gray-400">Platforms</span>
                 <span className="text-white font-medium">{formData.platforms.join(", ") || "None selected"}</span>
               </div>
               <div className="flex justify-between border-b border-border-subtle pb-4">
                 <span className="text-gray-400">Pillars</span>
                 <span className="text-white font-medium">{formData.pillars.join(", ") || "None selected"}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-400">Agents Assigned</span>
                 <span className="text-accent font-medium">Strategist, Writer, Reviewer</span>
               </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center justify-center h-[300px] space-y-6 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
              <Loader2 className="w-8 h-8 text-accent absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-white mb-2">AI Agents are working...</h2>
              <p className="text-gray-400">Strategist is finalizing the plan. Writer is drafting content.</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex justify-between items-center pt-2">
        <button
          onClick={handleBack}
          disabled={step === 0 || step === 4}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          style={{border:'1px solid rgba(55,65,81,0.5)'}}>
          ← Back
        </button>
        <button
          onClick={handleNext}
          disabled={step === 4}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-black disabled:opacity-50 transition-all hover:opacity-90 hover:scale-[1.02]"
          style={{background:'linear-gradient(135deg,#fcd34d,#f59e0b)',boxShadow:'0 4px 16px rgba(252,211,77,0.25)'}}>  
          <span>{step === STEPS.length - 2 ? "Generate Content" : step === STEPS.length - 1 ? "View Results" : "Next Step"}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
