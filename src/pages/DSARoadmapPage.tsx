import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeft, ExternalLink, CheckCircle2, Circle, X } from 'lucide-react';
import { dsaNodes, dsaEdges, DSANode } from '../data/dsaData';

// ─── Custom DSA Node for ReactFlow ───
function DSATreeNode({ data }: { data: any }) {
  const progress = Math.min(100, data.progress ?? 0);
  const isSelected = data.isSelected;

  let borderColor = 'border-red-500/60';
  let bgColor = 'bg-red-500/10';
  let progressColor = 'bg-red-500';
  if (progress === 100) {
    borderColor = 'border-emerald-500/60'; bgColor = 'bg-emerald-500/10'; progressColor = 'bg-emerald-500';
  } else if (progress >= 30) {
    borderColor = 'border-amber-500/60'; bgColor = 'bg-amber-500/10'; progressColor = 'bg-amber-500';
  }

  return (
    <div
      className={`px-5 py-3 rounded-xl border-2 backdrop-blur-md min-w-[170px] cursor-pointer transition-all duration-300 shadow-xl hover:scale-105 ${borderColor} ${bgColor} ${isSelected ? 'ring-2 ring-white/30 scale-105' : ''}`}
      onClick={data.onClick}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-slate-400 border-0" />
      <div className="text-center">
        <span className="font-bold text-sm text-white block mb-1.5">{data.label}</span>
        <div className="flex justify-between items-center text-[9px] font-medium mb-1 text-white/60">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
          <div className={`h-full ${progressColor} transition-all duration-500 rounded-full`} style={{ width: `${progress}%` }} />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-slate-400 border-0" />
    </div>
  );
}

const nodeTypes = { dsaNode: DSATreeNode };

// ─── Difficulty color helpers ───
const diffColors: Record<string, string> = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-red-400 bg-red-500/10 border-red-500/30',
};

export default function DSARoadmapPage() {
  const navigate = useNavigate();
  const [selectedNode, setSelectedNode] = useState<DSANode | null>(null);
  const [completedQuestions, setCompletedQuestions] = useState<Record<string, boolean>>({});

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dsa_question_progress');
    if (saved) {
      try { setCompletedQuestions(JSON.parse(saved)); } catch(e) {}
    }
  }, []);

  // Compute per-node progress
  const nodeProgress = useMemo(() => {
    const progress: Record<string, number> = {};
    for (const node of dsaNodes) {
      const completed = node.questions.filter(q => completedQuestions[q.id]).length;
      progress[node.id] = Math.min(100, Math.round((completed / node.questions.length) * 100));
    }
    return progress;
  }, [completedQuestions]);

  // Sync global progress for the main roadmap page
  useEffect(() => {
    const totalQuestions = dsaNodes.reduce((sum, n) => sum + n.questions.length, 0);
    const totalCompleted = Object.values(completedQuestions).filter(Boolean).length;
    const overallPercent = Math.min(100, Math.round((totalCompleted / totalQuestions) * 100));

    const globalRaw = localStorage.getItem('global_roadmap_progress') || '{}';
    let global: Record<string, number> = {};
    try { global = JSON.parse(globalRaw); } catch(e) {}
    global['dsa'] = overallPercent;
    localStorage.setItem('global_roadmap_progress', JSON.stringify(global));
  }, [completedQuestions]);

  // Build ReactFlow nodes
  const positions: Record<string, { x: number; y: number }> = {
    'arrays-hashing': { x: 350, y: 0 },
    'two-pointers': { x: 200, y: 150 },
    'stack': { x: 520, y: 150 },
    'linked-list': { x: 50, y: 310 },
    'sliding-window': { x: 250, y: 310 },
    'binary-search': { x: 470, y: 310 },
    'trees': { x: 350, y: 470 },
    'tries': { x: 120, y: 630 },
    'heap': { x: 350, y: 630 },
    'backtracking': { x: 570, y: 630 },
  };

  const initialNodes = dsaNodes.map(n => ({
    id: n.id,
    type: 'dsaNode',
    position: positions[n.id] || { x: 0, y: 0 },
    data: {
      label: n.title,
      progress: nodeProgress[n.id] || 0,
      isSelected: selectedNode?.id === n.id,
      onClick: () => setSelectedNode(n),
    },
  }));

  const initialEdges = dsaEdges.map((e, i) => ({
    id: `dsa-e-${i}`,
    source: e.source,
    target: e.target,
    animated: true,
    style: { stroke: '#6366f1', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when selection or progress changes
  useEffect(() => {
    setNodes(dsaNodes.map(n => ({
      id: n.id,
      type: 'dsaNode' as const,
      position: positions[n.id] || { x: 0, y: 0 },
      data: {
        label: n.title,
        progress: nodeProgress[n.id] || 0,
        isSelected: selectedNode?.id === n.id,
        onClick: () => setSelectedNode(n),
      },
    })));
  }, [selectedNode, nodeProgress]);

  const toggleQuestion = (qId: string) => {
    setCompletedQuestions(prev => {
      const next = { ...prev, [qId]: !prev[qId] };
      localStorage.setItem('dsa_question_progress', JSON.stringify(next));
      return next;
    });
  };

  // Overall stats
  const totalQuestions = dsaNodes.reduce((s, n) => s + n.questions.length, 0);
  const totalCompleted = Object.values(completedQuestions).filter(Boolean).length;
  const overallProgress = Math.min(100, Math.round((totalCompleted / totalQuestions) * 100));

  return (
    <div className="h-screen bg-bg-primary text-text-primary flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-none border-b border-bg-border bg-bg-surface/50 backdrop-blur-md px-6 py-3 z-20">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/roadmap')}
            className="p-2.5 bg-bg-elevated/80 hover:bg-bg-elevated border border-bg-border rounded-xl transition-colors text-text-secondary hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">DSA Mastery Roadmap</h1>
            <p className="text-text-secondary text-sm">Click any node to view 20 curated LeetCode questions</p>
          </div>
          <div className="flex items-center gap-3 min-w-[220px]">
            <div className="flex-1">
              <div className="flex justify-between items-center text-xs font-medium mb-1">
                <span className="text-text-muted">Overall</span>
                <span className={overallProgress === 100 ? 'text-emerald-400' : overallProgress >= 30 ? 'text-amber-400' : 'text-red-400'}>{overallProgress}%</span>
              </div>
              <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-500 rounded-full ${overallProgress === 100 ? 'bg-emerald-500' : overallProgress >= 30 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${overallProgress}%` }} />
              </div>
            </div>
            <span className="text-xs text-text-muted whitespace-nowrap">{totalCompleted}/{totalQuestions}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* ReactFlow Tree */}
        <div className="flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.3 }}
          >
            <Controls className="bg-bg-elevated border-bg-border fill-white" />
            <Background color="#1E2240" gap={16} />
          </ReactFlow>
        </div>

        {/* Right Panel: Question List */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-[420px] border-l border-bg-border bg-bg-surface/95 backdrop-blur-xl flex flex-col overflow-hidden"
            >
              {/* Panel Header */}
              <div className="p-5 border-b border-bg-border">
                <div className="flex justify-between items-start mb-3">
                  <h2 className="text-xl font-display font-bold text-white">{selectedNode.title}</h2>
                  <button onClick={() => setSelectedNode(null)} className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {/* Node progress */}
                {(() => {
                  const np = nodeProgress[selectedNode.id] || 0;
                  const completed = selectedNode.questions.filter(q => completedQuestions[q.id]).length;
                  return (
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1">
                        <span className="text-text-muted">{completed}/{selectedNode.questions.length} solved</span>
                        <span className={np === 100 ? 'text-emerald-400' : np >= 30 ? 'text-amber-400' : 'text-red-400'}>{np}%</span>
                      </div>
                      <div className="h-2 bg-black/40 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${np === 100 ? 'bg-emerald-500' : np >= 30 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${np}%` }} />
                      </div>
                    </div>
                  );
                })()}
                {/* Legend */}
                <div className="flex gap-3 mt-3">
                  {(['Easy', 'Medium', 'Hard'] as const).map(d => (
                    <span key={d} className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${diffColors[d]}`}>{d}</span>
                  ))}
                </div>
              </div>

              {/* Questions List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {selectedNode.questions.map((q, i) => {
                  const isDone = completedQuestions[q.id];
                  return (
                    <motion.div
                      key={q.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all group cursor-pointer ${isDone ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-bg-elevated/50 border-bg-border hover:border-white/20'}`}
                    >
                      {/* Checkbox */}
                      <button onClick={() => toggleQuestion(q.id)} className="shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-text-muted hover:text-white transition-colors" />
                        )}
                      </button>

                      {/* Title + Link */}
                      <a href={q.url} target="_blank" rel="noopener noreferrer"
                        className={`flex-1 text-sm font-medium transition-colors flex items-center gap-1 ${isDone ? 'text-text-muted line-through' : 'text-white/90 hover:text-white'}`}>
                        <span className="text-text-muted text-xs mr-1">{i + 1}.</span>
                        {q.title}
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
                      </a>

                      {/* Difficulty */}
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${diffColors[q.difficulty]}`}>
                        {q.difficulty}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
