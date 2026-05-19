import { Handle, Position } from '@xyflow/react';
import { CheckCircle2, CircleDashed, PlayCircle } from 'lucide-react';

export const RoadmapNode = ({ data }: { data: any }) => {
  const progress = Math.min(100, typeof data.progress === 'number' ? data.progress : 0);

  let bgClass = '';
  let progressColor = '';
  let statusIcon = null;

  if (progress === 100) {
    bgClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
    progressColor = 'bg-emerald-500';
    statusIcon = <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
  } else if (progress >= 30) {
    bgClass = 'border-amber-500/50 bg-amber-500/10 text-amber-400';
    progressColor = 'bg-amber-500';
    statusIcon = <PlayCircle className="w-4 h-4 text-amber-500" />;
  } else {
    bgClass = 'border-red-500/50 bg-red-500/10 text-red-400';
    progressColor = 'bg-red-500';
    statusIcon = <CircleDashed className="w-4 h-4 text-red-500" />;
  }

  return (
    <div 
      className={`px-4 py-3 rounded-lg border backdrop-blur-md min-w-[200px] cursor-pointer transition-transform hover:scale-105 shadow-xl ${bgClass}`}
      onClick={data.onNodeClick}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-slate-400 border-0" />
      
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="text-[10px] uppercase tracking-wider font-semibold opacity-80 mb-0.5">
              {data.phase}
            </div>
            <span className="font-medium text-sm text-white">{data.label}</span>
          </div>
          {statusIcon}
        </div>

        <div className="mt-1">
          <div className="flex justify-between items-center text-[10px] font-medium mb-1 opacity-80">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
            <div 
              className={`h-full ${progressColor} transition-all duration-500`} 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-slate-400 border-0" />
    </div>
  );
};

