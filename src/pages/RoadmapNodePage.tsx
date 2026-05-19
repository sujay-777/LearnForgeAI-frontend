import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, CircleDashed, Loader2, BookOpen, ChevronRight, Copy, Terminal } from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { cn } from '@/components/ui/GlowButton';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

SyntaxHighlighter.registerLanguage('tsx', tsx);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('sql', sql);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('css', css);

import { MermaidDiagram } from '../components/ui/MermaidDiagram';
import { AnimatedVisualizer } from '../components/ui/AnimatedVisualizer';
import { SubtopicData, SubtopicStep, roadmapData } from '../data/roadmapData';

export default function RoadmapNodePage() {
  const { nodeId } = useParams<{ nodeId: string }>();
  const navigate = useNavigate();
  
  // Normalized ID for consistent caching
  const normalizedId = nodeId?.toLowerCase().replace(/\s+/g, '-') || 'unknown';

  const [loadingTree, setLoadingTree] = useState(true);
  const [treeData, setTreeData] = useState<SubtopicData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Split-pane state
  const [activeStepId, setActiveStepId] = useState<string | null>(null);

  // Helper to recursively find node and its ancestry path
  const findNodeWithPath = (steps: SubtopicStep[], id: string, path: SubtopicStep[] = []): { node: SubtopicStep, path: SubtopicStep[] } | null => {
    for (const step of steps) {
      if (step.id === id) return { node: step, path };
      if (step.subtopics) {
        const found = findNodeWithPath(step.subtopics, id, [...path, step]);
        if (found) return found;
      }
    }
    return null;
  };

  const activeContext = treeData && activeStepId ? findNodeWithPath(treeData.steps, activeStepId) : null;
  const activeNode = activeContext?.node;
  const parentNode = activeContext?.path && activeContext.path.length > 0 
    ? activeContext.path[activeContext.path.length - 1] 
    : null;

  const [theoryContent, setTheoryContent] = useState<string>('');
  const [loadingTheory, setLoadingTheory] = useState(false);
  const [typingInterval, setTypingInterval] = useState<NodeJS.Timeout | null>(null);
  const [copiedCodeCode, setCopiedCodeCode] = useState<string | null>(null);

  // Progress state stored locally
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Load local progress for this specific node
    const savedProgress = localStorage.getItem(`roadmap_progress_${normalizedId}`);
    if (savedProgress) {
      try {
        setCompletedSteps(JSON.parse(savedProgress));
      } catch (e) {
        console.error("Failed to parse local progress", e);
      }
    }

    fetchSubtopicTree();
  }, [normalizedId]);

  const fetchSubtopicTree = async () => {
    setLoadingTree(true);
    setError(null);
    
    setTimeout(() => {
      // Map '1' (from ReactFlow mock) or 'full-stack-developer' to our static data
      const key = normalizedId === '1' ? 'full-stack-developer' : 
                  normalizedId.includes('full') ? 'full-stack-developer' : normalizedId;
      
      const data = roadmapData[key] || roadmapData['full-stack-developer']; // Fallback for demo
      
      if (data) {
        setTreeData(data);
        if (data.steps?.length > 0) {
          handleStepClick(data.steps[0]);
        }
      } else {
        setError('Roadmap data not found for this node.');
      }
      setLoadingTree(false);
    }, 600); // Small delay for nice UX loading animation
  };

  const handleStepClick = async (step: SubtopicStep) => {
    if (activeStepId === step.id) return;
    
    if (typingInterval) clearInterval(typingInterval);

    setActiveStepId(step.id);
    setTheoryContent(step.theory || "Theory content parsing error.");
    setLoadingTheory(false);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeCode(code);
    setTimeout(() => setCopiedCodeCode(null), 2000);
  };

  const toggleStepCompletion = (stepId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening the step if just checking the box
    
    setCompletedSteps(prev => {
      const newState = { ...prev, [stepId]: !prev[stepId] };
      // Save specific node progress
      localStorage.setItem(`roadmap_progress_${normalizedId}`, JSON.stringify(newState));
      
      // Update the master Roadmap graph progress
      updateMasterProgress(newState);
      
      return newState;
    });
  };

  const updateMasterProgress = (currentCompleted: Record<string, boolean>) => {
    if (!treeData || !treeData.steps) return;
    
    // Recursively count ALL checkable leaf nodes in the entire tree
    const countAllNodes = (steps: SubtopicStep[]): number => {
      let count = 0;
      for (const step of steps) {
        if (step.subtopics && step.subtopics.length > 0) {
          count += countAllNodes(step.subtopics);
        }
        count += 1; // Count this node too
      }
      return count;
    };

    const total = countAllNodes(treeData.steps);
    const completed = Object.values(currentCompleted).filter(Boolean).length;
    let percentage = Math.min(100, total > 0 ? Math.round((completed / total) * 100) : 0);
    
    // Load existing global progress
    const globalProgressRaw = localStorage.getItem('global_roadmap_progress') || '{}';
    let globalProgress: Record<string, number> = {};
    try { globalProgress = JSON.parse(globalProgressRaw); } catch(e){}
    
    // Save under MULTIPLE keys so RoadmapPage always finds it
    // normalizedId could be 'full-stack-developer', but RoadmapPage maps role to 'fullstack' etc.
    const keyVariants = [normalizedId];
    if (normalizedId.includes('full-stack') || normalizedId.includes('fullstack')) {
      keyVariants.push('fullstack', 'full-stack-developer', 'full-stack');
    }
    if (normalizedId.includes('system-design') || normalizedId.includes('systemdesign')) {
      keyVariants.push('system-design');
    }
    
    for (const key of keyVariants) {
      globalProgress[key] = percentage;
    }
    
    localStorage.setItem('global_roadmap_progress', JSON.stringify(globalProgress));
  };


  // Compute overall progress for the header bar
  const countAllNodes = (steps: SubtopicStep[]): number => {
    let count = 0;
    for (const s of steps) {
      count += 1;
      if (s.subtopics && s.subtopics.length > 0) count += countAllNodes(s.subtopics);
    }
    return count;
  };
  const totalNodes = treeData ? countAllNodes(treeData.steps) : 1;
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const overallProgress = Math.min(100, totalNodes > 0 ? Math.round((completedCount / totalNodes) * 100) : 0);

  return (
    <div className="h-screen bg-bg-primary text-text-primary flex flex-col overflow-hidden">
      {/* Top Header Navigation */}
      <div className="flex-none border-b border-bg-border bg-bg-surface/50 backdrop-blur-md px-6 py-4 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2.5 bg-bg-elevated/80 hover:bg-bg-elevated border border-bg-border rounded-xl transition-colors text-text-secondary hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              {loadingTree ? 'Generating Blueprint...' : treeData?.title || `Mastering ${nodeId}`}
              {loadingTree && <Loader2 className="w-5 h-5 animate-spin text-accent-blue" />}
            </h1>
            <p className="text-text-secondary text-sm">
              {treeData?.description || 'AI is dynamically structuring your optimal learning path'}
            </p>
          </div>
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="flex-1">
              <div className="flex justify-between items-center text-xs font-medium mb-1">
                <span className="text-text-muted">Overall Progress</span>
                <span className={overallProgress === 100 ? 'text-emerald-400' : overallProgress >= 30 ? 'text-amber-400' : 'text-red-400'}>{overallProgress}%</span>
              </div>
              <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    overallProgress === 100 ? 'bg-emerald-500' : overallProgress >= 30 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
            <span className="text-xs text-text-muted whitespace-nowrap">{completedCount}/{totalNodes}</span>
          </div>
        </div>
      </div>

      {loadingTree ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="w-16 h-16 rounded-full border-4 border-bg-border border-t-accent-blue animate-spin mb-6" />
          <h3 className="text-xl text-white font-medium">Architecting Knowledge Tree...</h3>
          <p className="text-text-secondary mt-2">Synthesizing the best learning sequence for this topic.</p>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="text-red-400 text-lg mb-4">{error}</div>
          <button 
            onClick={fetchSubtopicTree}
            className="px-6 py-3 bg-bg-elevated hover:bg-bg-border border border-bg-border rounded-xl text-white transition-colors"
          >
            Retry Generation
          </button>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Pane: Tree Visualizer */}
          <div className="w-1/3 lg:w-[400px] border-r border-bg-border bg-bg-surface/30 flex flex-col overflow-y-auto relative p-6">
            
            <div className="absolute left-[44px] top-10 bottom-10 w-0.5 bg-gradient-to-b from-accent-blue/50 via-accent-cyan/20 to-transparent drop-shadow-[0_0_8px_rgba(79,142,247,0.5)] z-0" />

            <div className="space-y-6 relative z-10">
              {treeData?.steps?.map((step, index) => {
                const isCompleted = completedSteps[step.id];
                const isActive = activeStepId === step.id;

                return (
                  <div key={step.id} className="relative">
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative flex items-center group cursor-pointer"
                      onClick={() => handleStepClick(step)}
                    >
                    {/* Interactive Checkbox / Node */}
                    <div 
                      className="flex-shrink-0 mr-4 z-10"
                      onClick={(e) => toggleStepCompletion(step.id, e)}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer hover:scale-110",
                        isCompleted ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]" :
                        isActive ? "bg-accent-blue/20 border-accent-blue text-accent-blue ring-4 ring-accent-blue/10" :
                        "bg-bg-elevated border-bg-border text-text-muted hover:border-text-secondary"
                      )}>
                        {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : 
                         <span className="text-sm font-semibold">{index + 1}</span>}
                      </div>
                    </div>

                    {/* Compact Card */}
                    <GlowCard 
                      className={cn(
                        "flex-1 transition-all duration-300",
                        isActive ? "bg-bg-elevated border-accent-blue/50 scale-[1.02]" : "bg-bg-surface/80 border-bg-border",
                        !isActive && "hover:bg-bg-elevated"
                      )}
                      glowColor={isActive ? 'blue' : 'none'}
                      active={isActive}
                    >
                      <div className="p-3">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className={cn("font-medium leading-tight", isActive ? "text-white" : "text-text-secondary")}>
                            {step.title}
                          </h4>
                          <ChevronRight className={cn("w-4 h-4 transition-transform", isActive ? "text-accent-blue translate-x-1" : "text-bg-border")} />
                        </div>
                        <p className="text-[11px] text-text-muted line-clamp-2 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </GlowCard>
                  </motion.div>

                  {/* Render nested Subtopics if they exist */}
                  {step.subtopics && step.subtopics.length > 0 && (
                    <div className="ml-10 mt-3 space-y-3 relative before:absolute before:left-[-19px] before:top-[-10px] before:bottom-6 before:w-[2px] before:bg-bg-border/50">
                      {step.subtopics.map((sub, subIndex) => {
                        const isSubCompleted = completedSteps[sub.id];
                        const isSubActive = activeStepId === sub.id;

                        return (
                          <motion.div 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (index * 0.1) + (subIndex * 0.05) }}
                            key={sub.id} 
                            className="relative flex items-center group cursor-pointer"
                            onClick={() => handleStepClick(sub)}
                          >
                            {/* Connector Line Horizontal */}
                            <div className="absolute left-[-19px] top-1/2 w-4 h-[2px] bg-bg-border/50" />

                            <div 
                              className="flex-shrink-0 mr-3 z-10"
                              onClick={(e) => toggleStepCompletion(sub.id, e)}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-md border flex items-center justify-center transition-all duration-300 shadow-sm cursor-pointer hover:scale-110",
                                isSubCompleted ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" :
                                isSubActive ? "bg-accent-cyan/20 border-accent-cyan text-accent-cyan ring-2 ring-accent-cyan/10" :
                                "bg-bg-surface border-bg-border text-text-muted hover:border-text-secondary"
                              )}>
                                {isSubCompleted ? <CheckCircle2 className="w-3 h-3" /> : 
                                 <span className="text-[10px] font-semibold">{index + 1}.{subIndex + 1}</span>}
                              </div>
                            </div>

                            <GlowCard 
                              className={cn(
                                "flex-1 transition-all duration-300",
                                isSubActive ? "bg-bg-elevated border-accent-cyan/50" : "bg-bg-surface border-bg-border/50 hover:bg-bg-elevated/70"
                              )}
                              glowColor={isSubActive ? 'cyan' : 'none'}
                              active={isSubActive}
                            >
                              <div className="px-2.5 py-2">
                                <div className="flex justify-between items-center">
                                  <h5 className={cn("text-xs font-semibold leading-tight", isSubActive ? "text-white" : "text-text-secondary")}>
                                    {sub.title}
                                  </h5>
                                  <ChevronRight className={cn("w-3 h-3 transition-transform", isSubActive ? "text-accent-cyan translate-x-1" : "text-bg-border")} />
                                </div>
                              </div>
                            </GlowCard>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Pane: Theory Deep Dive */}
          <div className="flex-1 bg-bg-primary overflow-y-auto relative">
            <div className="max-w-4xl mx-auto p-8 lg:p-12">
              
              {!activeNode ? (
                <div className="h-full flex flex-col items-center justify-center text-text-muted min-h-[50vh]">
                  <BookOpen className="w-16 h-16 mb-4 opacity-20" />
                  <p>Select a node from the execution tree to dive deep.</p>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {parentNode && (
                    <button 
                      onClick={() => handleStepClick(parentNode)}
                      className="group flex items-center gap-2 text-sm text-text-muted hover:text-white mb-2 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                      Back to {parentNode.title}
                    </button>
                  )}
                  {/* Active Step Header Context */}
                  <div className="flex items-start justify-between border-b border-bg-border pb-6 mb-8">
                    <div>
                      <h2 className="text-3xl font-display font-bold text-white mb-2">
                        {activeNode.title}
                      </h2>
                      <div className="flex items-center gap-3 text-sm text-emerald-400 font-medium tracking-wide">
                        <BookOpen className="w-4 h-4" />
                        Curriculum Unlocked
                      </div>
                    </div>
                    {/* Top Checkbox sync */}
                    <button
                      onClick={(e) => toggleStepCompletion(activeNode.id, e)}
                      className={cn(
                        "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border",
                        completedSteps[activeNode.id] 
                          ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20" 
                          : "bg-bg-elevated border-bg-border text-text-secondary hover:text-white"
                      )}
                    >
                      {completedSteps[activeNode.id] ? (
                        <><CheckCircle2 className="w-4 h-4" /> Marked as Mastered</>
                      ) : (
                        <><CircleDashed className="w-4 h-4" /> Mark as Mastered</>
                      )}
                    </button>
                  </div>

                  {/* Mini-Roadmap for Nested Curriculum */}
                  {activeNode.subtopics && activeNode.subtopics.length > 0 && (
                    <div className="mb-10 bg-bg-surface/30 p-6 border border-bg-border rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl -z-10" />
                      <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-5 flex items-center gap-2">
                        <ChevronRight className="w-4 h-4 text-accent-blue" />
                        Explore Nested Knowledge Tree
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                        {activeNode.subtopics.map((child, idx) => {
                          const isChildCompleted = completedSteps[child.id];
                          return (
                            <GlowCard 
                              key={child.id}
                              className="bg-bg-elevated/50 border-bg-border/50 cursor-pointer hover:bg-bg-elevated transition-colors"
                              glowColor={isChildCompleted ? 'none' : 'cyan'}
                              onClick={() => handleStepClick(child)}
                            >
                              <div className="p-4 flex items-start gap-4">
                                <div className={cn(
                                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors",
                                  isChildCompleted ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-bg-surface border-text-muted text-text-muted"
                                )}>
                                  {isChildCompleted ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-white font-medium text-sm mb-1">{child.title}</h4>
                                  <p className="text-xs text-text-muted line-clamp-2">{child.desc}</p>
                                </div>
                              </div>
                            </GlowCard>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Markdown Rendering area */}
                  <div className="prose prose-invert prose-blue max-w-none 
                    prose-headings:font-display prose-headings:font-semibold
                    prose-h1:text-4xl prose-h1:mb-8 prose-h1:bg-gradient-to-r prose-h1:from-white prose-h1:to-white/60 prose-h1:bg-clip-text prose-h1:text-transparent
                    prose-h2:text-2xl prose-h2:border-b prose-h2:border-bg-border/50 prose-h2:pb-3 prose-h2:mt-12
                    prose-h3:text-xl prose-h3:text-white/90
                    prose-h4:text-lg prose-h4:text-text-secondary
                    prose-p:text-text-secondary prose-p:leading-relaxed prose-p:text-[16px]
                    prose-a:text-accent-blue prose-a:no-underline hover:prose-a:underline hover:prose-a:text-accent-cyan transition-colors
                    prose-strong:text-white prose-strong:font-bold
                    prose-li:text-text-secondary prose-li:marker:text-accent-blue/50
                    prose-ul:list-disc prose-ol:list-decimal
                    prose-img:rounded-2xl prose-img:border prose-img:border-bg-border/50 prose-img:shadow-2xl hover:prose-img:scale-[1.02] prose-img:transition-transform prose-img:duration-500"
                  >
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        // Custom Code Block Renderer (Syntax Highlighting + Copy Button)
                        code({node, inline, className, children, ...props}: any) {
                          const match = /language-(\w+)/.exec(className || '');
                          const language = match ? match[1] : 'javascript';
                          const rawCode = String(children).replace(/\n$/, '');
                          
                          if (!inline && language === 'mermaid') {
                            return <MermaidDiagram chart={rawCode} />;
                          }
                          
                          if (!inline && language === 'animation') {
                            return <AnimatedVisualizer type={rawCode.trim()} />;
                          }

                          if (!inline) {
                            return (
                              <div className="relative group rounded-xl overflow-hidden my-6 border border-bg-border/50 shadow-2xl bg-[#1E1E1E]">
                                <div className="flex items-center justify-between px-4 py-2 bg-[#2D2D2D] border-b border-white/5">
                                  <div className="flex items-center gap-2">
                                    <Terminal className="w-4 h-4 text-text-muted" />
                                    <span className="text-xs font-mono text-text-muted">{language}</span>
                                  </div>
                                  <button
                                    onClick={() => handleCopyCode(rawCode)}
                                    className="p-1.5 rounded-md hover:bg-white/10 text-text-muted hover:text-white transition-colors flex items-center gap-1.5"
                                  >
                                    {copiedCodeCode === rawCode ? (
                                      <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /><span className="text-[10px] text-emerald-400 font-medium">Copied!</span></>
                                    ) : (
                                      <><Copy className="w-3.5 h-3.5" /><span className="text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">Copy</span></>
                                    )}
                                  </button>
                                </div>
                                <SyntaxHighlighter
                                  style={vscDarkPlus as any}
                                  language={language}
                                  PreTag="div"
                                  customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.9rem', lineHeight: '1.5' }}
                                  {...props}
                                >
                                  {rawCode}
                                </SyntaxHighlighter>
                              </div>
                            );
                          }
                          
                          // Inline code styling
                          return (
                            <code className="px-1.5 py-0.5 rounded-md bg-accent-blue/10 text-accent-cyan font-mono text-[0.9em] border border-accent-blue/20" {...props}>
                              {children}
                            </code>
                          );
                        },
                        
                        // Custom Blockquote Renderer (for Alerts and deep notes)
                        blockquote({node, children, ...props}) {
                          return (
                            <blockquote className="relative my-8 px-6 py-4 border-l-4 border-accent-blue bg-accent-blue/5 rounded-r-xl not-italic shadow-[inset_0_0_20px_rgba(79,142,247,0.02)]" {...props}>
                              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-accent-blue/10 to-transparent pointer-events-none" />
                              <div className="relative z-10 text-white/90 font-medium leading-relaxed">
                                {children}
                              </div>
                            </blockquote>
                          );
                        }
                      }}
                    >
                      {theoryContent}
                    </ReactMarkdown>
                    
                    {loadingTheory && (
                      <div className="flex items-center gap-4 text-text-muted mt-8 font-medium border border-bg-border/50 bg-bg-surface/50 p-4 rounded-xl">
                        <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                        Parsing structured theory nodes...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
