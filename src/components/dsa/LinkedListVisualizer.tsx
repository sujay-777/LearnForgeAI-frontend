import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import {
  linkedListInsertSteps, linkedListDeleteSteps, linkedListSearchSteps,
  linkedListReverseSteps, linkedListInsertHeadSteps, linkedListInsertAtIndexSteps,
  LLStep, LLNode
} from '@/utils/dsaAlgorithms';

const OPERATIONS = [
  {
    id: 'insert',
    label: 'Append',
    needsAux: false,
    code: {
      python: `class Node:
    def __init__(self, val):
        self.val = val
        self.next = None

class LinkedList:
    def __init__(self): self.head = None

    def append(self, val):
        new = Node(val)
        if not self.head:      # Empty list
            self.head = new; return
        curr = self.head
        while curr.next:       # Find tail
            curr = curr.next
        curr.next = new        # Link new node
# O(N) — must traverse to tail`,
      java: `void append(int val) {
    ListNode newNode = new ListNode(val);
    if (head == null) { head = newNode; return; }
    ListNode curr = head;
    while (curr.next != null) curr = curr.next;
    curr.next = newNode;  // O(N)
}`,
      cpp: `void append(int val) {
    ListNode* newNode = new ListNode(val);
    if (!head) { head = newNode; return; }
    ListNode* curr = head;
    while (curr->next) curr = curr->next;
    curr->next = newNode;  // O(N)
}`
    }
  },
  {
    id: 'insertHead',
    label: 'Insert Head',
    needsAux: false,
    code: {
      python: `def insert_head(self, val):
    new = Node(val)
    new.next = self.head   # Point to old head
    self.head = new        # Update head
# O(1) — constant time!`,
      java: `void insertHead(int val) {
    ListNode newNode = new ListNode(val);
    newNode.next = head;   // Point to old head
    head = newNode;        // Update head — O(1)
}`,
      cpp: `void insertHead(int val) {
    ListNode* newNode = new ListNode(val);
    newNode->next = head;  // Point to old head
    head = newNode;        // O(1)
}`
    }
  },
  {
    id: 'insertAt',
    label: 'Insert at Index',
    needsAux: true,
    auxLabel: 'Index',
    auxPlaceholder: '2',
    auxDefault: '2',
    code: {
      python: `def insert_at(self, index, val):
    if index == 0:
        return self.insert_head(val)
    curr = self.head
    for i in range(index - 1):
        if not curr: return   # Out of bounds
        curr = curr.next
    new = Node(val)
    new.next = curr.next
    curr.next = new
# O(N) — must traverse to position`,
      java: `void insertAt(int index, int val) {
    if (index == 0) { insertHead(val); return; }
    ListNode curr = head;
    for (int i = 0; i < index - 1; i++) {
        if (curr == null) return;
        curr = curr.next;
    }
    ListNode newNode = new ListNode(val);
    newNode.next = curr.next;
    curr.next = newNode;
}`,
      cpp: `void insertAt(int index, int val) {
    if (index == 0) { insertHead(val); return; }
    auto curr = head;
    for (int i = 0; i < index - 1 && curr; i++)
        curr = curr->next;
    if (!curr) return;
    auto newNode = new ListNode(val);
    newNode->next = curr->next;
    curr->next = newNode;
}`
    }
  },
  {
    id: 'delete',
    label: 'Delete',
    needsAux: true,
    auxLabel: 'Value',
    auxPlaceholder: 'Delete val',
    auxDefault: '30',
    code: {
      python: `def delete(self, val):
    if not self.head: return
    if self.head.val == val:  # Delete head
        self.head = self.head.next; return
    curr = self.head
    while curr.next:
        if curr.next.val == val:
            curr.next = curr.next.next  # skip
            return
        curr = curr.next`,
      java: `void delete(int val) {
    if (head == null) return;
    if (head.val == val) { head = head.next; return; }
    ListNode curr = head;
    while (curr.next != null) {
        if (curr.next.val == val) {
            curr.next = curr.next.next; return;
        }
        curr = curr.next;
    }
}`,
      cpp: `void delete_node(int val) {
    if (!head) return;
    if (head->val == val) { head = head->next; return; }
    auto curr = head;
    while (curr->next) {
        if (curr->next->val == val) {
            curr->next = curr->next->next; return;
        }
        curr = curr->next;
    }
}`
    }
  },
  {
    id: 'search',
    label: 'Search',
    needsAux: true,
    auxLabel: 'Value',
    auxPlaceholder: 'Search val',
    auxDefault: '30',
    code: {
      python: `def search(self, val):
    curr = self.head
    index = 0
    while curr:
        if curr.val == val:
            return index  # Found!
        curr = curr.next
        index += 1
    return -1  # Not found
# O(N) — linear search`,
      java: `int search(int val) {
    ListNode curr = head;
    int idx = 0;
    while (curr != null) {
        if (curr.val == val) return idx;
        curr = curr.next;
        idx++;
    }
    return -1;  // Not found
}`,
      cpp: `int search(int val) {
    auto curr = head;
    int idx = 0;
    while (curr) {
        if (curr->val == val) return idx;
        curr = curr->next;
        idx++;
    }
    return -1;
}`
    }
  },
  {
    id: 'reverse',
    label: 'Reverse',
    needsAux: false,
    code: {
      python: `def reverse(self):
    prev, curr = None, self.head
    while curr:
        next_node = curr.next  # Save next
        curr.next = prev       # Reverse pointer
        prev = curr            # Advance prev
        curr = next_node       # Advance curr
    self.head = prev
# O(N) time, O(1) space`,
      java: `void reverse() {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode next = curr.next;
        curr.next = prev;       // Reverse pointer
        prev = curr;
        curr = next;
    }
    head = prev;  // O(N)
}`,
      cpp: `void reverse() {
    ListNode *prev = nullptr, *curr = head;
    while (curr) {
        auto next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    head = prev;  // O(N), O(1) space
}`
    }
  }
];

const DEFAULT_VALUES = [10, 20, 30, 40, 50];

export function LinkedListVisualizer() {
  const [operation, setOperation] = useState(OPERATIONS[0]);
  const [inputValues, setInputValues] = useState(DEFAULT_VALUES.join(', '));
  const [auxValue, setAuxValue] = useState('30');
  const [steps, setSteps] = useState<LLStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  const buildBase = useCallback((vals: number[]) => {
    const insertSteps = linkedListInsertSteps(vals);
    const lastStep = insertSteps[insertSteps.length - 1];
    return lastStep?.nodes || [];
  }, []);

  const recompute = useCallback((op: typeof OPERATIONS[0], vals: number[], aux: string) => {
    setIsPlaying(false);
    setCurrentStep(0);
    const base = buildBase(vals);
    const numAux = parseInt(aux);
    switch (op.id) {
      case 'insert':     setSteps(linkedListInsertSteps(vals)); break;
      case 'insertHead': setSteps(linkedListInsertHeadSteps(base, isNaN(numAux) ? 99 : numAux)); break;
      case 'insertAt':   setSteps(linkedListInsertAtIndexSteps(base, isNaN(numAux) ? 2 : numAux, 99)); break;
      case 'delete':     setSteps(linkedListDeleteSteps(base, isNaN(numAux) ? vals[Math.floor(vals.length / 2)] : numAux)); break;
      case 'search':     setSteps(linkedListSearchSteps(base, isNaN(numAux) ? vals[Math.floor(vals.length / 2)] : numAux)); break;
      case 'reverse':    setSteps(linkedListReverseSteps(base)); break;
    }
  }, [buildBase]);

  useEffect(() => {
    const parsed = inputValues.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (parsed.length >= 1) recompute(operation, parsed, auxValue);
  }, [inputValues, auxValue, operation]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) { setIsPlaying(false); return; }
    const t = setTimeout(() => setCurrentStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [isPlaying, currentStep, steps.length, speed]);

  const handleRandom = () => {
    const arr = Array.from({length: 5}, () => Math.floor(Math.random() * 80) + 10);
    setInputValues(arr.join(', '));
  };

  const step = steps[currentStep];
  const nodes: LLNode[] = step?.nodes || [];
  const activeId = step?.activeId;
  const highlightIds = step?.highlightIds || [];

  const nodeColor = (id: string) => {
    if (highlightIds.includes(id)) return { bg: 'rgba(16,185,129,0.15)', border: '#10B981', text: '#10B981' };
    if (id === activeId) return { bg: 'rgba(245,158,11,0.15)', border: '#F59E0B', text: '#F59E0B' };
    return { bg: 'rgba(79,142,247,0.1)', border: '#4F8EF7', text: '#EEF0FF' };
  };

  const NODE_W = 72, NODE_H = 52, GAP = 50;
  const TOTAL_W = nodes.length * (NODE_W + GAP) + 40;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Operation tabs */}
      <div className="flex gap-2 flex-wrap">
        {OPERATIONS.map(op => (
          <button key={op.id} onClick={() => setOperation(op)}
            className={cn('px-4 py-1.5 rounded-lg text-sm font-medium border transition-all',
              operation.id === op.id
                ? 'bg-accent-violet/20 border-accent-violet text-white'
                : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white')}>
            {op.label}
          </button>
        ))}
      </div>

      {/* Info */}
      <div className="bg-bg-elevated border border-bg-border rounded-xl p-3 flex items-center gap-4 text-sm">
        <div>
          <div className="text-white font-semibold">Singly Linked List</div>
          <div className="text-text-secondary text-xs">
            {operation.id === 'insert'     && 'Append: traverse to tail, link new node — O(N)'}
            {operation.id === 'insertHead' && 'Insert at head: update head pointer — O(1) constant time'}
            {operation.id === 'insertAt'   && 'Insert at index: traverse to position, re-link — O(N)'}
            {operation.id === 'delete'     && 'Delete: traverse to predecessor, bypass the node — O(N)'}
            {operation.id === 'search'     && 'Linear search: traverse from head until found — O(N)'}
            {operation.id === 'reverse'    && 'Reverse: 3-pointer technique (prev/curr/next) — O(N), O(1) space'}
          </div>
        </div>
        <div className="ml-auto flex gap-3 text-xs">
          <span className="text-accent-emerald font-mono">O(1)</span><span className="text-text-muted">head insert</span>
          <span className="text-accent-amber font-mono">O(N)</span><span className="text-text-muted">search/tail</span>
        </div>
      </div>

      {/* Main canvas */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4 flex flex-col gap-3">
        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <input value={inputValues} onChange={e => setInputValues(e.target.value)}
            className="flex-1 min-w-[140px] bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-violet outline-none"
            placeholder="10, 20, 30, 40, 50" />
          {operation.needsAux && (
            <input value={auxValue} onChange={e => setAuxValue(e.target.value)}
              className="w-28 bg-bg-elevated border border-accent-amber/40 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-amber outline-none"
              placeholder={(operation as any).auxPlaceholder || 'Value'} />
          )}
          <button onClick={handleRandom} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white transition-colors flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> Random
          </button>
          <div className="h-6 w-px bg-bg-border" />
          <button onClick={() => setCurrentStep(s => Math.max(0, s - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipBack className="w-4 h-4" /></button>
          <button onClick={() => { if (currentStep >= steps.length - 1) { setCurrentStep(0); setTimeout(() => setIsPlaying(true), 50); } else setIsPlaying(!isPlaying); }}
            className={cn('p-2 rounded-lg transition-all', isPlaying ? 'bg-accent-violet text-white' : 'bg-accent-violet/20 text-accent-violet hover:bg-accent-violet/30')}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => setCurrentStep(s => Math.min(s + 1, steps.length - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipForward className="w-4 h-4" /></button>
          <input type="range" min="100" max="1500" value={1700 - speed} onChange={e => setSpeed(1700 - parseInt(e.target.value))} className="w-20 accent-accent-violet ml-1" />
          <span className="text-xs text-text-muted font-mono">{currentStep + 1}/{steps.length}</span>
        </div>

        {/* Progress */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-violet to-accent-blue transition-all rounded-full" style={{ width: `${steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }} />
        </div>

        {/* SVG Linked List */}
        <div className="bg-bg-elevated rounded-xl overflow-x-auto p-4" style={{ minHeight: 160 }}>
          <svg width={Math.max(400, TOTAL_W)} height={140} className="block">
            {nodes.length > 0 && (
              <>
                <text x={20 + NODE_W / 2} y={20} textAnchor="middle" fill="#8892B0" fontSize={11} fontFamily="JetBrains Mono">HEAD</text>
                <line x1={20 + NODE_W / 2} y1={24} x2={20 + NODE_W / 2} y2={36} stroke="#8892B0" strokeWidth={1.5} markerEnd="url(#arrow)" />
              </>
            )}
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#4F8EF7" />
              </marker>
            </defs>
            {nodes.map((node, i) => {
              const x = 20 + i * (NODE_W + GAP);
              const y = 36;
              const colors = nodeColor(node.id);
              const hasNext = node.next !== null;
              const nextX = x + NODE_W + GAP;
              return (
                <g key={node.id} className="transition-all duration-300">
                  <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={8}
                    fill={colors.bg} stroke={colors.border} strokeWidth={node.id === activeId || highlightIds.includes(node.id) ? 2.5 : 1.5}
                    className="transition-all duration-300"
                    style={{ filter: node.id === activeId || highlightIds.includes(node.id) ? `drop-shadow(0 0 6px ${colors.border})` : 'none' }} />
                  <text x={x + NODE_W * 0.35} y={y + 22} textAnchor="middle" fill={colors.text}
                    fontSize={14} fontWeight="bold" fontFamily="JetBrains Mono, monospace">
                    {node.value}
                  </text>
                  <line x1={x + NODE_W * 0.6} y1={y + 6} x2={x + NODE_W * 0.6} y2={y + NODE_H - 6} stroke={colors.border} strokeWidth={1} opacity={0.4} />
                  <text x={x + NODE_W * 0.8} y={y + 22} textAnchor="middle" fill="#4A5280" fontSize={9} fontFamily="JetBrains Mono">
                    {hasNext ? 'next' : 'NULL'}
                  </text>
                  {hasNext && (
                    <line x1={x + NODE_W} y1={y + NODE_H / 2} x2={nextX} y2={y + NODE_H / 2}
                      stroke={colors.border} strokeWidth={1.5} markerEnd="url(#arrow)"
                      className="transition-all duration-300" />
                  )}
                  <text x={x + NODE_W / 2} y={y + NODE_H + 16} textAnchor="middle" fill="#4A5280" fontSize={10} fontFamily="JetBrains Mono">
                    [{i}]
                  </text>
                </g>
              );
            })}
            {nodes.length > 0 && (
              <text x={20 + nodes.length * (NODE_W + GAP)} y={36 + NODE_H / 2 + 5} fill="#4A5280" fontSize={12} fontFamily="JetBrains Mono">
                NULL
              </text>
            )}
          </svg>
        </div>

        {/* Step message */}
        {step && (
          <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
            <ChevronRight className="w-4 h-4 text-accent-violet flex-shrink-0" />
            <span className="text-white text-sm">{step.message}</span>
          </div>
        )}
      </div>

      {/* Code panel */}
      <div className="bg-bg-surface border border-bg-border rounded-xl overflow-hidden">
        <div className="flex border-b border-bg-border">
          {(['python', 'java', 'cpp'] as const).map(lang => (
            <button key={lang} onClick={() => setCodeTab(lang)}
              className={cn('px-5 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
                codeTab === lang ? 'border-accent-violet text-white bg-accent-violet/5' : 'border-transparent text-text-secondary hover:text-white')}>
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            Linked List • {operation.label}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{operation.code[codeTab]}</code>
        </pre>
      </div>
    </div>
  );
}
