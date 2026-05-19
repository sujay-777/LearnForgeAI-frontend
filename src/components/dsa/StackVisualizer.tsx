import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import { stackPushSteps, stackPopSteps, stackPeekSteps, StackStep } from '@/utils/dsaAlgorithms';

const OPERATIONS = [
  {
    id: 'push',
    label: 'Push',
    description: 'Add element to the top of the stack — O(1)',
    code: {
      python: `class Stack:
    def __init__(self): self.data = []

    def push(self, val):
        self.data.append(val)  # O(1)

    def peek(self):
        return self.data[-1] if self.data else None

    def is_empty(self):
        return len(self.data) == 0`,
      java: `class Stack<T> {
    private List<T> data = new ArrayList<>();

    public void push(T val) {
        data.add(val);  // O(1) amortized
    }
    public T peek() {
        return data.get(data.size() - 1);
    }
    public boolean isEmpty() { return data.isEmpty(); }
}`,
      cpp: `template<typename T>
class Stack {
    vector<T> data;
public:
    void push(T val) { data.push_back(val); }  // O(1)
    T peek() { return data.back(); }
    bool isEmpty() { return data.empty(); }
    void pop() { data.pop_back(); }
};`
    }
  },
  {
    id: 'pop',
    label: 'Pop',
    description: 'Remove and return element from top — O(1)',
    code: {
      python: `def pop(self):
    if self.is_empty():
        raise IndexError("Stack underflow!")
    return self.data.pop()   # O(1)

# Common use-cases:
# - Undo/Redo in editors
# - Call stack in recursion
# - Balanced parentheses check
# - Browser back button`,
      java: `public T pop() {
    if (isEmpty()) throw new RuntimeException("Underflow!");
    return data.remove(data.size() - 1);  // O(1)
}

// Java has built-in Stack<T> and Deque for this`,
      cpp: `T pop() {
    if (isEmpty()) throw runtime_error("Underflow!");
    T top = data.back();
    data.pop_back();   // O(1)
    return top;
}
// std::stack<T> wraps deque by default`
    }
  },
  {
    id: 'peek',
    label: 'Peek',
    description: 'View top element without removing it — O(1)',
    code: {
      python: `def peek(self):
    if self.is_empty():
        return None     # or raise exception
    return self.data[-1]   # Last inserted = TOP
# LIFO: Last In, First Out
# TOP index = len(stack) - 1`,
      java: `public T peek() {
    if (isEmpty()) throw new RuntimeException("Empty!");
    return data.get(data.size() - 1);  // O(1)
}
// Equivalent: java.util.Stack.peek()`,
      cpp: `T peek() {
    if (isEmpty()) throw runtime_error("Empty!");
    return data.back();   // O(1) reference to last
}`
    }
  },
];

const VARIANTS = [
  { id: 'array', label: 'Array Stack', desc: 'Dynamic array backed' },
  { id: 'linked', label: 'Linked-List Stack', desc: 'Node-pointer backed' },
];

const LINKED_CODE = {
  python: `class Node:
    def __init__(self, val):
        self.val = val
        self.next = None

class LinkedStack:
    def __init__(self): self.top = None

    def push(self, val):
        node = Node(val)
        node.next = self.top   # Point to old top
        self.top = node        # New top
        # O(1) — no array resize

    def pop(self):
        if not self.top: raise IndexError("Empty!")
        val = self.top.val
        self.top = self.top.next
        return val`,
  java: `class Node<T> {
    T val; Node<T> next;
    Node(T val) { this.val = val; }
}
class LinkedStack<T> {
    Node<T> top;
    void push(T val) {
        Node<T> n = new Node<>(val);
        n.next = top;
        top = n;         // O(1), no resize
    }
    T pop() {
        if (top == null) throw new RuntimeException("Empty!");
        T val = top.val;
        top = top.next;
        return val;
    }
}`,
  cpp: `template<typename T>
struct Node { T val; Node* next; };

template<typename T>
class LinkedStack {
    Node<T>* top = nullptr;
public:
    void push(T val) {
        auto n = new Node<T>{val, top};
        top = n;         // O(1)
    }
    T pop() {
        if (!top) throw runtime_error("Empty!");
        T val = top->val;
        auto old = top;
        top = top->next;
        delete old;
        return val;
    }
};`
};

const DEFAULT_STACK = [3, 7, 1];
const DEFAULT_PUSH = [12, 5];

export function StackVisualizer() {
  const [operation, setOperation] = useState(OPERATIONS[0]);
  const [variant, setVariant] = useState(VARIANTS[0]);
  const [pushInput, setPushInput] = useState(DEFAULT_PUSH.join(', '));
  const [initialInput, setInitialInput] = useState(DEFAULT_STACK.join(', '));
  const [steps, setSteps] = useState<StackStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(600);
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  const recompute = useCallback((op: typeof OPERATIONS[0], initStr: string, pushStr: string) => {
    setIsPlaying(false);
    setCurrentStep(0);
    const initial = initStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    const push = pushStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (op.id === 'push')  setSteps(stackPushSteps(initial, push));
    if (op.id === 'pop')   setSteps(stackPopSteps(initial));
    if (op.id === 'peek')  setSteps(stackPeekSteps(initial));
  }, []);

  useEffect(() => { recompute(operation, initialInput, pushInput); }, [operation, initialInput, pushInput]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) { setIsPlaying(false); return; }
    const t = setTimeout(() => setCurrentStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [isPlaying, currentStep, steps.length, speed]);

  const handleRandom = () => {
    const arr = Array.from({ length: 4 }, () => Math.floor(Math.random() * 90) + 5);
    setInitialInput(arr.slice(0, 3).join(', '));
    setPushInput(arr.slice(3).join(', '));
  };

  const step = steps[currentStep];
  const items = step?.items || DEFAULT_STACK;
  const activeIndex = step?.activeIndex;

  const getColor = (i: number) => {
    if (i === activeIndex) return { bg: 'rgba(245,158,11,0.2)', border: '#F59E0B', text: '#F59E0B' };
    if (i === items.length - 1) return { bg: 'rgba(16,185,129,0.1)', border: '#10B981', text: '#10B981' };
    return { bg: 'rgba(79,142,247,0.08)', border: '#4F8EF740', text: '#8892B0' };
  };

  const currentCode = variant.id === 'linked' ? LINKED_CODE[codeTab] : operation.code[codeTab];

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Main tabs */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex gap-2">
          {OPERATIONS.map(op => (
            <button key={op.id} onClick={() => setOperation(op)}
              className={cn('px-4 py-1.5 rounded-lg text-sm font-medium border transition-all',
                operation.id === op.id
                  ? 'bg-accent-amber/20 border-accent-amber text-white'
                  : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white')}>
              {op.label}
            </button>
          ))}
        </div>
        <div className="h-6 w-px bg-bg-border self-center" />
        <div className="flex gap-2">
          {VARIANTS.map(v => (
            <button key={v.id} onClick={() => setVariant(v)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                variant.id === v.id
                  ? 'bg-accent-rose/20 border-accent-rose text-accent-rose'
                  : 'bg-bg-elevated border-bg-border text-text-muted hover:text-white')}>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="bg-bg-elevated border border-bg-border rounded-xl p-3 flex items-center gap-4 text-sm">
        <div>
          <div className="text-white font-semibold">Stack ({variant.label})</div>
          <div className="text-text-secondary text-xs">{operation.description} | LIFO — Last In, First Out</div>
        </div>
        <div className="ml-auto flex gap-3">
          <span className="text-accent-emerald font-mono">O(1)</span><span className="text-text-muted text-xs">push/pop/peek</span>
          <span className="text-accent-amber font-mono">O(N)</span><span className="text-text-muted text-xs">search</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4 flex flex-col gap-3">
        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <input value={initialInput} onChange={e => setInitialInput(e.target.value)}
            className="w-36 bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-amber outline-none"
            placeholder="Initial stack..." />
          {operation.id === 'push' && (
            <input value={pushInput} onChange={e => setPushInput(e.target.value)}
              className="w-32 bg-bg-elevated border border-accent-amber/40 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-amber outline-none"
              placeholder="Push values..." />
          )}
          <button onClick={handleRandom} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white transition-colors flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> Random
          </button>
          <div className="h-6 w-px bg-bg-border" />
          <button onClick={() => setCurrentStep(s => Math.max(0, s - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white"><SkipBack className="w-4 h-4" /></button>
          <button onClick={() => { if (currentStep >= steps.length - 1) { setCurrentStep(0); setTimeout(() => setIsPlaying(true), 50); } else setIsPlaying(!isPlaying); }}
            className={cn('p-2 rounded-lg transition-all', isPlaying ? 'bg-accent-amber text-white' : 'bg-accent-amber/20 text-accent-amber hover:bg-accent-amber/30')}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => setCurrentStep(s => Math.min(s + 1, steps.length - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white"><SkipForward className="w-4 h-4" /></button>
          <input type="range" min="100" max="1500" value={1700 - speed} onChange={e => setSpeed(1700 - parseInt(e.target.value))} className="w-20 accent-accent-amber" />
          <span className="text-xs text-text-muted font-mono">{currentStep + 1}/{steps.length}</span>
        </div>

        {/* Progress */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-amber to-accent-rose transition-all rounded-full" style={{ width: `${steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }} />
        </div>

        {/* Stack visual — vertical, growing upward */}
        <div className="flex flex-col items-center gap-2 py-4">
          {/* TOP label */}
          <div className="flex items-center gap-3 mb-2">
            <div className="text-accent-amber text-xs font-semibold uppercase tracking-widest">↑ TOP</div>
          </div>
          <div className="flex flex-col-reverse gap-2 min-h-[200px] justify-end">
            {items.length === 0 ? (
              <div className="text-text-muted text-sm italic text-center py-8 px-12 border border-dashed border-bg-border rounded-xl">
                Stack is empty
              </div>
            ) : (
              items.map((val, i) => {
                const c = getColor(i);
                const isTop = i === items.length - 1;
                return (
                  <div key={i}
                    className="w-56 flex items-center gap-3 px-5 py-3 rounded-xl border-2 transition-all duration-300"
                    style={{ backgroundColor: c.bg, borderColor: c.border, boxShadow: i === activeIndex ? `0 0 12px ${c.border}60` : 'none' }}>
                    <span className="font-mono font-bold text-lg" style={{ color: c.text }}>{val}</span>
                    {isTop && <span className="ml-auto text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${c.border}30`, color: c.border }}>TOP</span>}
                    <span className="text-text-muted text-xs font-mono">[{i}]</span>
                  </div>
                );
              })
            )}
          </div>
          {/* BOTTOM label */}
          <div className="flex items-center gap-3 mt-2">
            <div className="text-text-muted text-xs font-semibold uppercase tracking-widest">↓ BOTTOM</div>
          </div>
        </div>

        {/* Step message */}
        {step && (
          <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
            <ChevronRight className="w-4 h-4 text-accent-amber flex-shrink-0" />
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
                codeTab === lang ? 'border-accent-amber text-white bg-accent-amber/5' : 'border-transparent text-text-secondary hover:text-white')}>
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            {variant.label} • {operation.label}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{currentCode}</code>
        </pre>
      </div>
    </div>
  );
}
