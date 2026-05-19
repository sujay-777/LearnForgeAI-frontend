import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import {
  bstInsertSteps, bstInorderSteps, bstPreorderSteps, bstPostorderSteps,
  bstSearchSteps, bstDeleteSteps, BSTStep, BSTNode
} from '@/utils/dsaAlgorithms';

const BST_OPERATIONS = [
  {
    id: 'insert',
    label: 'Insert',
    needsSearch: false,
    needsDelete: false,
    code: {
      python: `class Node:
    def __init__(self, val):
        self.val = val
        self.left = self.right = None

def insert(root, val):
    if not root:
        return Node(val)      # Base case: empty, create
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root`,
      java: `TreeNode insert(TreeNode root, int val) {
    if (root == null)
        return new TreeNode(val);
    if (val < root.val)
        root.left = insert(root.left, val);
    else
        root.right = insert(root.right, val);
    return root;
}`,
      cpp: `TreeNode* insert(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);
    if (val < root->val)
        root->left = insert(root->left, val);
    else
        root->right = insert(root->right, val);
    return root;
}`
    }
  },
  {
    id: 'inorder',
    label: 'Inorder',
    needsSearch: false,
    needsDelete: false,
    code: {
      python: `def inorder(root, result=[]):
    if not root: return
    inorder(root.left)       # Go left
    result.append(root.val)  # Visit
    inorder(root.right)      # Go right
    return result
# Result is always SORTED for BST!`,
      java: `void inorder(TreeNode root, List<Integer> res) {
    if (root == null) return;
    inorder(root.left, res);   // Left
    res.add(root.val);         // Visit
    inorder(root.right, res);  // Right
}`,
      cpp: `void inorder(TreeNode* root, vector<int>& res) {
    if (!root) return;
    inorder(root->left, res);
    res.push_back(root->val);
    inorder(root->right, res);
}`
    }
  },
  {
    id: 'preorder',
    label: 'Preorder',
    needsSearch: false,
    needsDelete: false,
    code: {
      python: `def preorder(root, result=[]):
    if not root: return
    result.append(root.val)  # Visit ROOT first
    preorder(root.left)      # Then Left
    preorder(root.right)     # Then Right
    return result
# Used to clone/serialize a tree`,
      java: `void preorder(TreeNode root, List<Integer> res) {
    if (root == null) return;
    res.add(root.val);          // Root first
    preorder(root.left, res);
    preorder(root.right, res);
}`,
      cpp: `void preorder(TreeNode* root, vector<int>& res) {
    if (!root) return;
    res.push_back(root->val);   // Root first
    preorder(root->left, res);
    preorder(root->right, res);
}`
    }
  },
  {
    id: 'postorder',
    label: 'Postorder',
    needsSearch: false,
    needsDelete: false,
    code: {
      python: `def postorder(root, result=[]):
    if not root: return
    postorder(root.left)     # Left first
    postorder(root.right)    # Then Right
    result.append(root.val)  # Visit ROOT last
    return result
# Used to delete tree / eval expressions`,
      java: `void postorder(TreeNode root, List<Integer> res) {
    if (root == null) return;
    postorder(root.left, res);
    postorder(root.right, res);
    res.add(root.val);          // Root last
}`,
      cpp: `void postorder(TreeNode* root, vector<int>& res) {
    if (!root) return;
    postorder(root->left, res);
    postorder(root->right, res);
    res.push_back(root->val);   // Root last
}`
    }
  },
  {
    id: 'search',
    label: 'Search',
    needsSearch: true,
    needsDelete: false,
    code: {
      python: `def search(root, val):
    if not root or root.val == val:
        return root          # Found or null
    if val < root.val:
        return search(root.left, val)
    return search(root.right, val)
# O(log N) average, O(N) worst case`,
      java: `TreeNode search(TreeNode root, int val) {
    if (root == null || root.val == val)
        return root;
    if (val < root.val)
        return search(root.left, val);
    return search(root.right, val);
}`,
      cpp: `TreeNode* search(TreeNode* root, int val) {
    if (!root || root->val == val) return root;
    if (val < root->val) return search(root->left, val);
    return search(root->right, val);
}`
    }
  },
  {
    id: 'delete',
    label: 'Delete',
    needsSearch: false,
    needsDelete: true,
    code: {
      python: `def delete(root, val):
    if not root: return None
    if val < root.val:
        root.left = delete(root.left, val)
    elif val > root.val:
        root.right = delete(root.right, val)
    else:                    # Node found
        if not root.left: return root.right
        if not root.right: return root.left
        # Two children: replace with inorder successor
        succ = findMin(root.right)
        root.val = succ.val
        root.right = delete(root.right, succ.val)
    return root`,
      java: `TreeNode delete(TreeNode root, int val) {
    if (root == null) return null;
    if (val < root.val) root.left = delete(root.left, val);
    else if (val > root.val) root.right = delete(root.right, val);
    else {
        if (root.left == null) return root.right;
        if (root.right == null) return root.left;
        TreeNode succ = findMin(root.right);
        root.val = succ.val;
        root.right = delete(root.right, succ.val);
    }
    return root;
}`,
      cpp: `TreeNode* deleteNode(TreeNode* root, int val) {
    if (!root) return nullptr;
    if (val < root->val) root->left = deleteNode(root->left, val);
    else if (val > root->val) root->right = deleteNode(root->right, val);
    else {
        if (!root->left) return root->right;
        if (!root->right) return root->left;
        auto succ = findMin(root->right);
        root->val = succ->val;
        root->right = deleteNode(root->right, succ->val);
    }
    return root;
}`
    }
  }
];

const DEFAULT_VALUES = [50, 30, 70, 20, 40, 60, 80];

export function BSTVisualizer() {
  const [operation, setOperation] = useState(BST_OPERATIONS[0]);
  const [inputValues, setInputValues] = useState(DEFAULT_VALUES.join(', '));
  const [parsedValues, setParsedValues] = useState<number[]>(DEFAULT_VALUES);
  const [searchValue, setSearchValue] = useState('40');
  const [deleteValue, setDeleteValue] = useState('30');
  const [steps, setSteps] = useState<BSTStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  /** Build the final BST node list from insert steps */
  const buildFinalNodes = useCallback((vals: number[]): BSTNode[] => {
    const ins = bstInsertSteps(vals);
    return ins[ins.length - 1]?.nodes || [];
  }, []);

  const recompute = useCallback((op: typeof BST_OPERATIONS[0], vals: number[], sv: string, dv: string) => {
    setIsPlaying(false);
    setCurrentStep(0);
    const finalNodes = buildFinalNodes(vals);
    switch (op.id) {
      case 'insert':   setSteps(bstInsertSteps(vals)); break;
      case 'inorder':  setSteps(bstInorderSteps(finalNodes)); break;
      case 'preorder': setSteps(bstPreorderSteps(finalNodes)); break;
      case 'postorder':setSteps(bstPostorderSteps(finalNodes)); break;
      case 'search':   setSteps(bstSearchSteps(finalNodes, parseInt(sv) || 40)); break;
      case 'delete':   setSteps(bstDeleteSteps(finalNodes, parseInt(dv) || 30)); break;
    }
  }, [buildFinalNodes]);

  useEffect(() => { recompute(operation, parsedValues, searchValue, deleteValue); }, [parsedValues, operation, searchValue, deleteValue]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) { setIsPlaying(false); return; }
    const t = setTimeout(() => setCurrentStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [isPlaying, currentStep, steps.length, speed]);

  const handleApply = () => {
    const parsed = inputValues.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (parsed.length >= 1 && parsed.length <= 15) setParsedValues(parsed);
  };

  const handleRandom = () => {
    const set = new Set<number>();
    while (set.size < 7) set.add(Math.floor(Math.random() * 90) + 10);
    const arr = [...set];
    setInputValues(arr.join(', '));
    setParsedValues(arr);
  };

  const step = steps[currentStep];
  const nodes: BSTNode[] = step?.nodes || [];
  const activeId = step?.activeNodeId;
  const highlightIds = step?.highlightIds || [];
  const traversalOrder = step?.traversalOrder || [];

  const maxX = nodes.length ? Math.max(...nodes.map(n => n.x)) + 80 : 400;
  const maxY = nodes.length ? Math.max(...nodes.map(n => n.y)) + 60 : 300;

  const nodeColor = (id: string) => {
    if (id === activeId) return '#F59E0B';
    if (highlightIds.includes(id)) return '#10B981';
    return '#4F8EF7';
  };

  const edges: { x1: number; y1: number; x2: number; y2: number; highlighted: boolean }[] = [];
  nodes.forEach(n => {
    if (n.left) {
      const child = nodes.find(c => c.id === n.left);
      if (child) edges.push({ x1: n.x, y1: n.y, x2: child.x, y2: child.y, highlighted: highlightIds.includes(n.id) && highlightIds.includes(child.id) });
    }
    if (n.right) {
      const child = nodes.find(c => c.id === n.right);
      if (child) edges.push({ x1: n.x, y1: n.y, x2: child.x, y2: child.y, highlighted: highlightIds.includes(n.id) && highlightIds.includes(child.id) });
    }
  });

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Operation tabs */}
      <div className="flex gap-2 flex-wrap">
        {BST_OPERATIONS.map(op => (
          <button
            key={op.id}
            onClick={() => { setOperation(op); recompute(op, parsedValues, searchValue, deleteValue); }}
            className={cn('px-4 py-1.5 rounded-lg text-sm font-medium border transition-all',
              operation.id === op.id
                ? 'bg-accent-blue/20 border-accent-blue text-white'
                : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white'
            )}
          >
            {op.label}
          </button>
        ))}
      </div>

      {/* Info */}
      <div className="bg-bg-elevated border border-bg-border rounded-xl p-3 flex items-center gap-4 text-sm">
        <div>
          <div className="text-white font-semibold">Binary Search Tree</div>
          <div className="text-text-secondary text-xs">
            {operation.id === 'inorder'   && 'Inorder: Left → Root → Right — always yields sorted output for BST'}
            {operation.id === 'preorder'  && 'Preorder: Root → Left → Right — used to clone/serialize a tree'}
            {operation.id === 'postorder' && 'Postorder: Left → Right → Root — used to delete tree or evaluate expressions'}
            {operation.id === 'insert'    && 'Left < Root < Right. Compare at each node and traverse down.'}
            {operation.id === 'search'    && 'Binary search: eliminate half the tree at each step — O(log N) average'}
            {operation.id === 'delete'    && '3 cases: leaf, one child, two children (replace with inorder successor)'}
          </div>
        </div>
        <div className="ml-auto flex gap-3">
          <span className="text-accent-amber font-mono">O(log N)</span><span className="text-text-muted text-xs">avg</span>
          <span className="text-accent-rose font-mono">O(N)</span><span className="text-text-muted text-xs">worst</span>
        </div>
      </div>

      {/* Canvas + controls */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4 flex flex-col gap-3">
        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            value={inputValues}
            onChange={e => setInputValues(e.target.value)}
            className="flex-1 min-w-[160px] bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-blue outline-none"
            placeholder="50, 30, 70, 20, 40..."
          />
          <button onClick={handleApply} className="px-3 py-1.5 bg-accent-blue/20 border border-accent-blue/40 text-accent-blue rounded-lg text-sm hover:bg-accent-blue/30 transition-colors">Apply</button>
          <button onClick={handleRandom} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white transition-colors flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> Random
          </button>
          {operation.needsSearch && (
            <input value={searchValue} onChange={e => setSearchValue(e.target.value)}
              className="w-28 bg-bg-elevated border border-accent-amber/40 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-amber outline-none"
              placeholder="Search val" />
          )}
          {operation.needsDelete && (
            <input value={deleteValue} onChange={e => setDeleteValue(e.target.value)}
              className="w-28 bg-bg-elevated border border-accent-rose/40 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none"
              placeholder="Delete val" />
          )}
          <div className="h-6 w-px bg-bg-border" />
          <button onClick={() => setCurrentStep(s => Math.max(0, s - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipBack className="w-4 h-4" /></button>
          <button onClick={() => { if (currentStep >= steps.length - 1) { setCurrentStep(0); setTimeout(() => setIsPlaying(true), 50); } else setIsPlaying(!isPlaying); }}
            className={cn('p-2 rounded-lg transition-all', isPlaying ? 'bg-accent-blue text-white' : 'bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30')}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => setCurrentStep(s => Math.min(s + 1, steps.length - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipForward className="w-4 h-4" /></button>
          <div className="h-6 w-px bg-bg-border" />
          <input type="range" min="100" max="1500" value={1700 - speed} onChange={e => setSpeed(1700 - parseInt(e.target.value))} className="w-20 accent-accent-blue" />
          <span className="text-xs text-text-muted font-mono">{currentStep + 1}/{steps.length}</span>
        </div>

        {/* Progress */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-blue to-accent-violet transition-all rounded-full" style={{ width: `${steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }} />
        </div>

        {/* SVG Tree Canvas */}
        <div className="bg-bg-elevated rounded-xl overflow-auto" style={{ minHeight: 280 }}>
          <svg width={Math.max(400, maxX + 40)} height={Math.max(280, maxY + 40)} className="mx-auto block">
            {edges.map((e, i) => (
              <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                stroke={e.highlighted ? '#10B981' : '#1E2240'} strokeWidth={e.highlighted ? 2.5 : 1.5}
                className="transition-all duration-300" />
            ))}
            {nodes.map(n => (
              <g key={n.id} className="transition-all duration-300">
                <circle cx={n.x} cy={n.y} r={22}
                  fill={n.id === activeId ? '#F59E0B22' : highlightIds.includes(n.id) ? '#10B98122' : '#4F8EF722'}
                  stroke={nodeColor(n.id)} strokeWidth={2.5}
                  style={{ filter: n.id === activeId ? `drop-shadow(0 0 10px ${nodeColor(n.id)})` : 'none' }}
                  className="transition-all duration-300" />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fill={nodeColor(n.id)}
                  fontSize={13} fontWeight="bold" fontFamily="JetBrains Mono, monospace">
                  {n.value}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Traversal result */}
        {traversalOrder.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-text-secondary text-xs font-semibold uppercase">
              {operation.id === 'inorder' ? 'Inorder' : operation.id === 'preorder' ? 'Preorder' : 'Postorder'}:
            </span>
            {traversalOrder.map((id, i) => {
              const node = nodes.find(n => n.id === id);
              return node ? (
                <span key={id} className="flex items-center gap-1">
                  <span className="px-2 py-0.5 bg-accent-emerald/20 text-accent-emerald font-mono text-sm rounded">{node.value}</span>
                  {i < traversalOrder.length - 1 && <span className="text-text-muted">→</span>}
                </span>
              ) : null;
            })}
          </div>
        )}

        {/* Step message */}
        {step && (
          <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
            <ChevronRight className="w-4 h-4 text-accent-blue flex-shrink-0" />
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
                codeTab === lang ? 'border-accent-blue text-white bg-accent-blue/5' : 'border-transparent text-text-secondary hover:text-white')}>
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            BST • {operation.label}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{operation.code[codeTab]}</code>
        </pre>
      </div>
    </div>
  );
}
