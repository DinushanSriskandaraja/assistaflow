"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Loader2, Sparkles, Target, Users } from "lucide-react";

export default function IdeasReview() {
  const router = useRouter();
  const [ideas, setIdeas] = useState<string[]>([]);
  const [strategy, setStrategy] = useState<any>(null);
  const [inputs, setInputs] = useState<any>(null);
  const [selectedIdeas, setSelectedIdeas] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Generating state
  const [generating, setGenerating] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [progressValue, setProgressValue] = useState(0);

  useEffect(() => {
    const savedResult = localStorage.getItem("campaign_ideas_result");
    const savedInputs = localStorage.getItem("campaign_inputs");
    
    if (savedResult && savedInputs) {
      const parsedResult = JSON.parse(savedResult);
      setIdeas(parsedResult.ideas || []);
      setStrategy(parsedResult.strategy || {});
      setInputs(JSON.parse(savedInputs));
      setSelectedIdeas(parsedResult.ideas?.map((_: any, i: number) => i) || []);
    } else {
      router.push("/campaign");
    }
    setLoading(false);
  }, [router]);

  const toggleIdea = (index: number) => {
    setSelectedIdeas(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index) 
        : [...prev, index]
    );
  };

  const handleDevelopContent = async () => {
    if (selectedIdeas.length === 0) {
      alert("Please select at least one idea to develop.");
      return;
    }

    setGenerating(true);
    const approvedIdeas = selectedIdeas.map(i => ideas[i]);
    
    try {
      setProgressText("Initializing Campaign...");
      
      // 1. Create the Shell Campaign in Database
      const shellRes = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inputs.name,
          platforms: inputs.platforms,
          pillars: inputs.pillars,
          instructions: inputs.instructions,
          strategy: strategy,
          posts: [], // Empty initially
        }),
      });

      if (!shellRes.ok) {
        const errorData = await shellRes.json();
        if (errorData.error === 'User does not belong to a business') {
          alert("You need to set up your Business Profile before generating campaigns!");
          router.push("/business-setup");
          return;
        }
        throw new Error(errorData.error || "Failed to create campaign shell");
      }
      const { campaign } = await shellRes.json();

      // 2. Loop through each approved idea and generate it
      for (let i = 0; i < approvedIdeas.length; i++) {
        setProgressText(`Developing post ${i + 1} of ${approvedIdeas.length}...`);
        setProgressValue(Math.round(((i) / approvedIdeas.length) * 100));

        const idea = approvedIdeas[i];
        
        await fetch("/api/generate/single-post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idea,
            campaignId: campaign.id,
            campaignName: inputs.name,
            strategy,
            platforms: inputs.platforms,
            pillars: inputs.pillars,
            startDate: inputs.startDate,
          }),
        });
      }

      setProgressText("Wrapping up!");
      setProgressValue(100);

      // Clean up localStorage
      localStorage.removeItem("campaign_ideas_result");
      localStorage.removeItem("campaign_inputs");
      
      // Redirect straight to admin panel to see the kanban queue
      setTimeout(() => {
        router.push("/admin");
      }, 1000);

    } catch (error) {
      console.error(error);
      alert("Error generating content. Some posts may not have completed.");
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  if (generating) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-8 animate-in fade-in duration-500 max-w-md mx-auto w-full">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
          <Loader2 className="w-10 h-10 text-accent absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="text-center w-full space-y-4">
          <h2 className="text-2xl font-bold text-white">{progressText}</h2>
          
          <div className="w-full bg-background border border-border-subtle rounded-full h-3 overflow-hidden">
            <div 
              className="bg-accent h-full transition-all duration-500 ease-out"
              style={{ width: `${progressValue}%` }}
            />
          </div>
          <p className="text-gray-400 text-sm">
            AI Copywriter is drafting content and assigning tasks to the Kanban board...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-accent" />
          Review Strategist Ideas
        </h1>
        <p className="text-gray-400 mt-1">The Strategist Agent has proposed the following concepts. Select the ones you want to develop into full posts.</p>
      </div>

      {/* Strategy Summary */}
      {strategy && (
        <div className="bg-accent/5 border border-accent/20 rounded-xl p-6 space-y-4">
          <h3 className="text-accent font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4" /> Proposed Strategy
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1 flex items-center gap-1">
                <Users className="w-3 h-3" /> Target Audience
              </p>
              <p className="text-sm text-gray-300">{strategy.audience || "General Audience"}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Tone & Voice</p>
              <p className="text-sm text-gray-300">{strategy.tone || "Professional"}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Core Message</p>
              <p className="text-sm text-gray-300">{strategy.coreMessage || "Value proposition"}</p>
            </div>
          </div>
        </div>
      )}

      {/* Ideas Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white">1-Line Concepts</h3>
        {ideas.map((idea, index) => {
          const isSelected = selectedIdeas.includes(index);
          return (
            <div 
              key={index}
              onClick={() => toggleIdea(index)}
              className={`p-5 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${
                isSelected 
                  ? "bg-card border-accent shadow-[0_0_15px_rgba(250,204,21,0.1)]" 
                  : "bg-background border-border-subtle opacity-70 hover:opacity-100"
              }`}
            >
              <div className={`mt-0.5 w-6 h-6 rounded flex-shrink-0 flex items-center justify-center border transition-colors ${
                isSelected ? "bg-accent border-accent text-black" : "border-gray-500"
              }`}>
                {isSelected && <Check className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className={`text-base ${isSelected ? "text-white" : "text-gray-300"}`}>{idea}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-border-subtle">
        <button 
          onClick={() => router.push("/campaign")}
          className="px-6 py-2.5 rounded-lg text-gray-400 hover:text-white transition-colors font-medium"
        >
          Back
        </button>
        
        <button 
          onClick={handleDevelopContent}
          disabled={selectedIdeas.length === 0}
          className="bg-accent text-black font-medium px-8 py-3 rounded-lg flex items-center gap-2 hover:bg-yellow-400 disabled:opacity-50 transition-colors shadow-lg shadow-accent/20"
        >
          <span>Generate & Schedule ({selectedIdeas.length})</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
