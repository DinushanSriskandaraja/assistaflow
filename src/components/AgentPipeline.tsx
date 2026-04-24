import { Check, Loader2, Circle, ArrowRight } from "lucide-react";

export type AgentStage = "Pending" | "Processing" | "Completed";

export interface PipelineStage {
  id: string;
  name: string;
  agent: string;
  status: AgentStage;
}

export default function AgentPipeline({ stages }: { stages: PipelineStage[] }) {
  return (
    <div className="flex items-center w-full overflow-x-auto pb-4 hide-scrollbar">
      {stages.map((stage, i) => (
        <div key={stage.id} className="flex items-center min-w-max">
          <div className={`flex flex-col items-center p-4 rounded-xl border ${
            stage.status === 'Processing' ? 'border-accent bg-accent/5' : 
            stage.status === 'Completed' ? 'border-green-500/30 bg-green-500/5' : 
            'border-border-subtle bg-background'
          } min-w-[140px]`}>
            <div className="mb-2">
              {stage.status === 'Completed' && <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center"><Check className="w-5 h-5" /></div>}
              {stage.status === 'Processing' && <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin" /></div>}
              {stage.status === 'Pending' && <div className="w-8 h-8 rounded-full bg-white/5 text-gray-500 flex items-center justify-center"><Circle className="w-5 h-5" /></div>}
            </div>
            <p className={`font-semibold text-sm ${stage.status === 'Processing' ? 'text-accent' : stage.status === 'Completed' ? 'text-white' : 'text-gray-400'}`}>
              {stage.name}
            </p>
            <p className="text-xs text-gray-500 mt-1">{stage.agent}</p>
          </div>
          
          {i < stages.length - 1 && (
            <div className="px-4 text-gray-600">
              <ArrowRight className="w-5 h-5" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
