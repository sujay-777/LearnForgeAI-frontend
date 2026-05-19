import { useState } from 'react';
import { SortingVisualizer } from '@/components/dsa/SortingVisualizer';
import { BSTVisualizer } from '@/components/dsa/BSTVisualizer';
import { GraphVisualizer } from '@/components/dsa/GraphVisualizer';
import { LinkedListVisualizer } from '@/components/dsa/LinkedListVisualizer';
import { StackVisualizer } from '@/components/dsa/StackVisualizer';
import { QueueVisualizer } from '@/components/dsa/QueueVisualizer';
import { BarChart2, GitBranch, Share2, Link, Cpu, Layers, AlignJustify } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';

const CATEGORIES = [
  {
    id: 'sorting',
    label: 'Sorting',
    icon: BarChart2,
    color: 'text-accent-cyan',
    border: 'border-accent-cyan',
    desc: '5 algorithms',
  },
  {
    id: 'trees',
    label: 'Trees (BST)',
    icon: GitBranch,
    color: 'text-accent-blue',
    border: 'border-accent-blue',
    desc: '6 operations',
  },
  {
    id: 'graphs',
    label: 'Graphs',
    icon: Share2,
    color: 'text-accent-emerald',
    border: 'border-accent-emerald',
    desc: '5 algorithms',
  },
  {
    id: 'linkedlist',
    label: 'Linked List',
    icon: Link,
    color: 'text-accent-violet',
    border: 'border-accent-violet',
    desc: '6 operations',
  },
  {
    id: 'stack',
    label: 'Stack',
    icon: Layers,
    color: 'text-accent-amber',
    border: 'border-accent-amber',
    desc: 'Push · Pop · Peek',
  },
  {
    id: 'queue',
    label: 'Queue',
    icon: AlignJustify,
    color: 'text-accent-rose',
    border: 'border-accent-rose',
    desc: '4 variants',
  },
];

export default function DSAPage() {
  const [activeCategory, setActiveCategory] = useState('sorting');

  return (
    <div className="flex flex-col h-full max-w-full px-4 sm:px-6 lg:px-8 py-6">
      {/* Page header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-accent-cyan/20 rounded-xl flex-shrink-0">
          <Cpu className="w-6 h-6 text-accent-cyan" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-white">DSA Visualizer</h1>
          <p className="text-text-secondary text-sm">See algorithms execute step by step with animated visuals and code.</p>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'flex items-center gap-2.5 px-4 py-2.5 rounded-xl border transition-all duration-200',
                isActive
                  ? `bg-white/5 ${cat.border} ${cat.color}`
                  : 'bg-bg-surface border-bg-border text-text-secondary hover:border-slate-600 hover:text-white'
              )}
            >
              <Icon className={cn('w-4 h-4', isActive ? cat.color : '')} />
              <span className="font-medium text-sm">{cat.label}</span>
              <span className={cn('text-xs px-1.5 py-0.5 rounded font-mono', isActive ? 'bg-white/10' : 'bg-bg-elevated text-text-muted')}>
                {cat.desc}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active visualizer — scrollable content area */}
      <div className="flex-1 overflow-y-auto pb-8 min-h-0">
        {activeCategory === 'sorting'    && <SortingVisualizer />}
        {activeCategory === 'trees'      && <BSTVisualizer />}
        {activeCategory === 'graphs'     && <GraphVisualizer />}
        {activeCategory === 'linkedlist' && <LinkedListVisualizer />}
        {activeCategory === 'stack'      && <StackVisualizer />}
        {activeCategory === 'queue'      && <QueueVisualizer />}
      </div>
    </div>
  );
}
