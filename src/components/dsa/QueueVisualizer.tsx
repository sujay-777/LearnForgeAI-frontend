import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, ChevronRight, Plus, Minus } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import {
  simpleQueueSteps, circularQueueSteps, dequeSteps, minHeapSteps,
  QueueStep, DequeStep, HeapStep
} from '@/utils/dsaAlgorithms';

// ── Code snippets ──────────────────────────────────────────────────────────

const QUEUE_CODE = {
  python: `from collections import deque

class Queue:
    def __init__(self):
        self.q = deque()

    def enqueue(self, val):
        self.q.append(val)      # Add to REAR — O(1)

    def dequeue(self):
        if not self.q:
            raise IndexError("Empty queue!")
        return self.q.popleft()  # Remove from FRONT — O(1)

    def peek(self):
        return self.q[0]  # FRONT element`,
  java: `class Queue<T> {
    private Deque<T> q = new ArrayDeque<>();

    public void enqueue(T val) {
        q.addLast(val);   // Add to REAR — O(1)
    }
    public T dequeue() {
        if (q.isEmpty()) throw new RuntimeException("Empty!");
        return q.pollFirst();  // Remove from FRONT — O(1)
    }
    public T peek() { return q.peekFirst(); }
}`,
  cpp: `template<typename T>
class Queue {
    deque<T> q;
public:
    void enqueue(T val) { q.push_back(val); }  // O(1)
    T dequeue() {
        if (q.empty()) throw runtime_error("Empty!");
        T val = q.front();
        q.pop_front();  // O(1)
        return val;
    }
    T peek() { return q.front(); }
};`
};

const CIRCULAR_CODE = {
  python: `class CircularQueue:
    def __init__(self, capacity):
        self.cap = capacity
        self.buf = [None] * capacity
        self.front = self.rear = -1
        self.size = 0

    def enqueue(self, val):
        if self.size == self.cap: raise Exception("Full!")
        self.rear = (self.rear + 1) % self.cap
        self.buf[self.rear] = val
        if self.front == -1: self.front = 0
        self.size += 1

    def dequeue(self):
        if self.size == 0: raise Exception("Empty!")
        val = self.buf[self.front]
        self.buf[self.front] = None
        if self.front == self.rear: self.front = self.rear = -1
        else: self.front = (self.front + 1) % self.cap
        self.size -= 1
        return val`,
  java: `class CircularQueue {
    int[] buf; int front, rear, size, cap;
    CircularQueue(int cap) {
        this.cap = cap; buf = new int[cap];
        front = rear = -1; size = 0;
    }
    void enqueue(int val) {
        if (size == cap) throw new RuntimeException("Full!");
        rear = (rear + 1) % cap;
        buf[rear] = val;
        if (front == -1) front = 0;
        size++;
    }
    int dequeue() {
        if (size == 0) throw new RuntimeException("Empty!");
        int val = buf[front];
        if (front == rear) { front = rear = -1; }
        else front = (front + 1) % cap;
        size--;
        return val;
    }
}`,
  cpp: `class CircularQueue {
    vector<int> buf; int front=-1, rear=-1, sz=0, cap;
public:
    CircularQueue(int c) : cap(c), buf(c) {}
    void enqueue(int val) {
        if (sz == cap) throw runtime_error("Full!");
        rear = (rear + 1) % cap;
        buf[rear] = val;
        if (front == -1) front = 0;
        sz++;
    }
    int dequeue() {
        if (sz == 0) throw runtime_error("Empty!");
        int val = buf[front];
        if (front == rear) front = rear = -1;
        else front = (front + 1) % cap;
        sz--;
        return val;
    }
};`
};

const DEQUE_CODE = {
  python: `from collections import deque

d = deque()
d.appendleft(1)   # pushFront — O(1)
d.append(2)       # pushBack — O(1)
d.popleft()       # popFront — O(1)
d.pop()           # popBack — O(1)
# Useful for: sliding window, palindrome check, undo-redo`,
  java: `Deque<Integer> d = new ArrayDeque<>();
d.addFirst(1);    // pushFront — O(1)
d.addLast(2);     // pushBack — O(1)
d.pollFirst();    // popFront — O(1)
d.pollLast();     // popBack — O(1)
// Java's ArrayDeque is fastest for both stack & queue`,
  cpp: `deque<int> d;
d.push_front(1);  // O(1) amortized
d.push_back(2);   // O(1) amortized
d.pop_front();    // O(1)
d.pop_back();     // O(1)
// std::deque is O(1) at both ends, unlike vector`
};

const HEAP_CODE = {
  python: `import heapq

# Python's heapq is a min-heap
heap = []
heapq.heappush(heap, 5)   # insert — O(log N)
heapq.heappush(heap, 1)
heapq.heappush(heap, 3)

min_val = heapq.heappop(heap)    # 1 — O(log N)
top = heap[0]                    # peek — O(1)

# For max-heap: push negatives
heapq.heappush(heap, -val)`,
  java: `PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(5);    // insert — O(log N)
pq.offer(1);
pq.offer(3);

int min = pq.poll();   // 1 — extract min O(log N)
int top = pq.peek();   // peek — O(1)

// Max-heap: new PriorityQueue<>(Comparator.reverseOrder())`,
  cpp: `priority_queue<int, vector<int>, greater<int>> pq; // min-heap
pq.push(5);     // insert — O(log N)
pq.push(1);
pq.push(3);

int min = pq.top(); pq.pop();  // extract min O(log N)
// Max-heap: priority_queue<int> (default)`
};

type VariantId = 'simple' | 'circular' | 'deque' | 'heap';
type AnyStep = QueueStep | DequeStep | HeapStep;

const VARIANTS = [
  { id: 'simple'   as VariantId, label: 'Simple Queue',   desc: 'FIFO — First In First Out' },
  { id: 'circular' as VariantId, label: 'Circular Queue', desc: 'Fixed-capacity wrap-around ring buffer' },
  { id: 'deque'    as VariantId, label: 'Deque',          desc: 'Double-ended insert/remove from both ends' },
  { id: 'heap'     as VariantId, label: 'Priority Queue', desc: 'Min-Heap: smallest element always at root' },
];

const CAPACITY = 7;

export function QueueVisualizer() {
  const [variant, setVariant] = useState<VariantId>('simple');
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  // ── Simple Queue state ────────────────────────────────────────────────
  const [simpleInitial, setSimpleInitial] = useState('10, 20, 30');
  const [simpleToEnqueue, setSimpleToEnqueue] = useState('40, 50');
  const [simpleSteps, setSimpleSteps] = useState<QueueStep[]>([]);
  const [simpleIdx, setSimpleIdx] = useState(0);
  const [simplePlaying, setSimplePlaying] = useState(false);

  // ── Circular Queue state ──────────────────────────────────────────────
  const [circularOpsInput, setCircularOpsInput] = useState('E:10, E:20, E:30, E:40, D, D, E:50, E:60, E:70, E:80');
  const [circularSteps, setCircularSteps] = useState<QueueStep[]>([]);
  const [circularIdx, setCircularIdx] = useState(0);
  const [circularPlaying, setCircularPlaying] = useState(false);

  // ── Deque state ───────────────────────────────────────────────────────
  const [dequeInitial, setDequeInitial] = useState('20, 30');
  const [dequeOpsInput, setDequeOpsInput] = useState('PF:10, PB:40, popFront, PF:5, PB:60, popBack');
  const [dequeStepsState, setDequeStepsState] = useState<DequeStep[]>([]);
  const [dequeIdx, setDequeIdx] = useState(0);
  const [dequePlaying, setDequePlaying] = useState(false);

  // ── Heap state ────────────────────────────────────────────────────────
  const [heapInput, setHeapInput] = useState('15, 10, 5, 20, 8, 3, 12');
  const [heapStepsState, setHeapStepsState] = useState<HeapStep[]>([]);
  const [heapIdx, setHeapIdx] = useState(0);
  const [heapPlaying, setHeapPlaying] = useState(false);

  const [speed, setSpeed] = useState(700);

  // ── Parse helpers ─────────────────────────────────────────────────────

  const parseNums = (s: string) =>
    s.split(',').map(x => parseInt(x.trim())).filter(n => !isNaN(n));

  const parseCircularOps = (s: string): { op: 'enqueue' | 'dequeue'; val?: number }[] =>
    s.split(',').map(x => {
      const t = x.trim().toUpperCase();
      if (t.startsWith('E:')) { const v = parseInt(t.slice(2)); return isNaN(v) ? null : { op: 'enqueue' as const, val: v }; }
      if (t === 'D' || t === 'DEQUEUE') return { op: 'dequeue' as const };
      return null;
    }).filter(Boolean) as { op: 'enqueue' | 'dequeue'; val?: number }[];

  const parseDequeOps = (s: string): { op: 'pushFront' | 'pushBack' | 'popFront' | 'popBack'; val?: number }[] =>
    s.split(',').map(x => {
      const t = x.trim().toUpperCase();
      if (t.startsWith('PF:')) { const v = parseInt(t.slice(3)); return isNaN(v) ? null : { op: 'pushFront' as const, val: v }; }
      if (t.startsWith('PB:')) { const v = parseInt(t.slice(3)); return isNaN(v) ? null : { op: 'pushBack' as const, val: v }; }
      if (t === 'POPFRONT' || t === 'POPF') return { op: 'popFront' as const };
      if (t === 'POPBACK'  || t === 'POPB') return { op: 'popBack' as const };
      return null;
    }).filter(Boolean) as { op: 'pushFront' | 'pushBack' | 'popFront' | 'popBack'; val?: number }[];

  // ── Recompute on input change ─────────────────────────────────────────

  const rebuildSimple = useCallback(() => {
    const init = parseNums(simpleInitial);
    const enq = parseNums(simpleToEnqueue);
    const s = simpleQueueSteps(init, enq);
    setSimpleSteps(s); setSimpleIdx(0); setSimplePlaying(false);
  }, [simpleInitial, simpleToEnqueue]);

  const rebuildCircular = useCallback(() => {
    const ops = parseCircularOps(circularOpsInput);
    if (ops.length === 0) return;
    const s = circularQueueSteps(CAPACITY, ops);
    setCircularSteps(s); setCircularIdx(0); setCircularPlaying(false);
  }, [circularOpsInput]);

  const rebuildDeque = useCallback(() => {
    const init = parseNums(dequeInitial);
    const ops = parseDequeOps(dequeOpsInput);
    const s = dequeSteps(init, ops);
    setDequeStepsState(s); setDequeIdx(0); setDequePlaying(false);
  }, [dequeInitial, dequeOpsInput]);

  const rebuildHeap = useCallback(() => {
    const vals = parseNums(heapInput);
    if (vals.length === 0) return;
    const s = minHeapSteps(vals);
    setHeapStepsState(s); setHeapIdx(0); setHeapPlaying(false);
  }, [heapInput]);

  useEffect(() => { rebuildSimple(); }, [simpleInitial, simpleToEnqueue]);
  useEffect(() => { rebuildCircular(); }, [circularOpsInput]);
  useEffect(() => { rebuildDeque(); }, [dequeInitial, dequeOpsInput]);
  useEffect(() => { rebuildHeap(); }, [heapInput]);

  // ── Auto-play timers ──────────────────────────────────────────────────
  useEffect(() => {
    if (!simplePlaying) return;
    if (simpleIdx >= simpleSteps.length - 1) { setSimplePlaying(false); return; }
    const t = setTimeout(() => setSimpleIdx(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [simplePlaying, simpleIdx, simpleSteps.length, speed]);

  useEffect(() => {
    if (!circularPlaying) return;
    if (circularIdx >= circularSteps.length - 1) { setCircularPlaying(false); return; }
    const t = setTimeout(() => setCircularIdx(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [circularPlaying, circularIdx, circularSteps.length, speed]);

  useEffect(() => {
    if (!dequePlaying) return;
    if (dequeIdx >= dequeStepsState.length - 1) { setDequePlaying(false); return; }
    const t = setTimeout(() => setDequeIdx(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [dequePlaying, dequeIdx, dequeStepsState.length, speed]);

  useEffect(() => {
    if (!heapPlaying) return;
    if (heapIdx >= heapStepsState.length - 1) { setHeapPlaying(false); return; }
    const t = setTimeout(() => setHeapIdx(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [heapPlaying, heapIdx, heapStepsState.length, speed]);

  // ── Shared play controls component ───────────────────────────────────

  const PlayControls = ({
    idx, setIdx, steps, playing, setPlaying
  }: { idx: number; setIdx: (fn: (s: number) => number) => void; steps: AnyStep[]; playing: boolean; setPlaying: (b: boolean) => void }) => (
    <div className="flex items-center gap-2 flex-wrap">
      <button onClick={() => setIdx(s => Math.max(0, s - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipBack className="w-4 h-4" /></button>
      <button onClick={() => { if (idx >= steps.length - 1) { setIdx(() => 0); setTimeout(() => setPlaying(true), 50); } else setPlaying(!playing); }}
        className={cn('p-2 rounded-lg transition-all', playing ? 'bg-accent-rose text-white' : 'bg-accent-rose/20 text-accent-rose hover:bg-accent-rose/30')}>
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </button>
      <button onClick={() => setIdx(s => Math.min(s + 1, steps.length - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipForward className="w-4 h-4" /></button>
      <input type="range" min="100" max="1500" value={1700 - speed} onChange={e => setSpeed(1700 - parseInt(e.target.value))} className="w-20 accent-accent-rose" />
      <span className="text-xs text-text-muted font-mono">{idx + 1}/{steps.length}</span>
    </div>
  );

  // ── RENDERS ───────────────────────────────────────────────────────────

  const renderSimple = () => {
    const step = simpleSteps[simpleIdx] as QueueStep | undefined;
    const items = step?.items ?? parseNums(simpleInitial);
    return (
      <div className="flex flex-col gap-4">
        {/* Inputs */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-muted">Initial queue values</label>
            <input value={simpleInitial} onChange={e => setSimpleInitial(e.target.value)}
              className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-48"
              placeholder="10, 20, 30" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-muted">Values to enqueue</label>
            <input value={simpleToEnqueue} onChange={e => setSimpleToEnqueue(e.target.value)}
              className="bg-bg-elevated border border-accent-rose/40 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-40"
              placeholder="40, 50" />
          </div>
          <button onClick={rebuildSimple} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white flex items-center gap-1 self-end">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <div className="self-end">
            <PlayControls idx={simpleIdx} setIdx={setSimpleIdx as any} steps={simpleSteps as AnyStep[]} playing={simplePlaying} setPlaying={setSimplePlaying} />
          </div>
        </div>
        {/* Progress */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-rose to-accent-violet rounded-full transition-all" style={{ width: `${simpleSteps.length > 1 ? (simpleIdx / (simpleSteps.length - 1)) * 100 : 0}%` }} />
        </div>
        {/* Visual */}
        <div className="flex items-center gap-2 bg-bg-elevated rounded-xl p-4 overflow-x-auto min-h-[100px]">
          <div className="text-accent-cyan text-xs font-semibold mr-2 flex-shrink-0">FRONT →</div>
          {items.length === 0
            ? <div className="text-text-muted text-sm italic px-8 py-6">Queue is empty</div>
            : items.map((val, i) => (
              <div key={i} className="flex-shrink-0 w-16 h-16 flex items-center justify-center rounded-xl border-2 font-mono font-bold text-lg transition-all duration-300"
                style={{
                  backgroundColor: i === (step?.activeIndex ?? -1) ? 'rgba(244,63,94,0.2)' : i === 0 ? 'rgba(16,185,129,0.1)' : 'rgba(79,142,247,0.08)',
                  borderColor: i === (step?.activeIndex ?? -1) ? '#F43F5E' : i === 0 ? '#10B981' : '#4F8EF740',
                  color: i === (step?.activeIndex ?? -1) ? '#F43F5E' : i === 0 ? '#10B981' : '#8892B0',
                  boxShadow: i === (step?.activeIndex ?? -1) ? '0 0 12px #F43F5E40' : 'none',
                }}>
                {val}
              </div>
            ))}
          <div className="text-accent-violet text-xs font-semibold ml-2 flex-shrink-0">← REAR</div>
        </div>
        {step && <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
          <ChevronRight className="w-4 h-4 text-accent-rose flex-shrink-0" />
          <span className="text-white text-sm">{step.message}</span>
        </div>}
      </div>
    );
  };

  const renderCircular = () => {
    const step = circularSteps[circularIdx] as QueueStep | undefined;
    const buf = step?.items ?? new Array(CAPACITY).fill(0);
    const front = step?.front ?? -1;
    const rear = step?.rear ?? -1;
    const CX = 160, CY = 155, R = 110, N = CAPACITY;
    return (
      <div className="flex flex-col gap-4">
        {/* Inputs */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1 flex-1 min-w-[260px]">
            <label className="text-xs text-text-muted">Operations (E:val = enqueue, D = dequeue)</label>
            <input value={circularOpsInput} onChange={e => setCircularOpsInput(e.target.value)}
              className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-full"
              placeholder="E:10, E:20, D, E:30..." />
          </div>
          <button onClick={rebuildCircular} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white flex items-center gap-1 self-end">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <div className="self-end">
            <PlayControls idx={circularIdx} setIdx={setCircularIdx as any} steps={circularSteps as AnyStep[]} playing={circularPlaying} setPlaying={setCircularPlaying} />
          </div>
        </div>
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-rose to-accent-violet rounded-full transition-all" style={{ width: `${circularSteps.length > 1 ? (circularIdx / (circularSteps.length - 1)) * 100 : 0}%` }} />
        </div>
        <div className="flex justify-center bg-bg-elevated rounded-xl p-4">
          <svg width={320} height={310}>
            {buf.map((_val, i) => {
              const val = buf[i];
              const angle = (i / N) * 2 * Math.PI - Math.PI / 2;
              const x = CX + R * Math.cos(angle), y = CY + R * Math.sin(angle);
              const isEmpty = val === 0;
              const isActive = i === step?.activeIndex;
              const isFront = i === front, isRear = i === rear;
              const stroke = isActive ? '#F43F5E' : isFront ? '#10B981' : isRear ? '#F59E0B' : isEmpty ? '#1E2240' : '#4F8EF7';
              const fill = isEmpty ? '#0D1117' : isActive ? '#F43F5E20' : isFront ? '#10B98115' : '#4F8EF710';
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={30} fill={fill} stroke={stroke} strokeWidth={2.5}
                    style={{ filter: isActive ? `drop-shadow(0 0 8px ${stroke})` : 'none', transition: 'all 0.3s' }} />
                  <text x={x} y={y + 5} textAnchor="middle" fill={stroke} fontSize={13} fontWeight="bold" fontFamily="JetBrains Mono">
                    {isEmpty ? '—' : val}
                  </text>
                  <text x={x} y={y + 22} textAnchor="middle" fill={isFront ? '#10B981' : isRear ? '#F59E0B' : '#3A4060'} fontSize={8} fontFamily="JetBrains Mono">
                    {isFront && isRear ? 'F/R' : isFront ? 'F' : isRear ? 'R' : `[${i}]`}
                  </text>
                </g>
              );
            })}
            <text x={CX} y={CY - 10} textAnchor="middle" fill="#4F8EF7" fontSize={11} fontFamily="JetBrains Mono">Circular</text>
            <text x={CX} y={CY + 8} textAnchor="middle" fill="#4F8EF7" fontSize={11} fontFamily="JetBrains Mono">Queue</text>
            <text x={CX} y={CY + 25} textAnchor="middle" fill="#8892B0" fontSize={9} fontFamily="JetBrains Mono">cap={CAPACITY}</text>
          </svg>
          <div className="flex flex-col gap-2 justify-center ml-4 text-sm">
            <div className="flex gap-2 items-center"><div className="w-3 h-3 rounded-full bg-emerald-500" /><span className="text-text-secondary text-xs">Front</span></div>
            <div className="flex gap-2 items-center"><div className="w-3 h-3 rounded-full bg-amber-500" /><span className="text-text-secondary text-xs">Rear</span></div>
            <div className="flex gap-2 items-center"><div className="w-3 h-3 rounded-full bg-rose-500" /><span className="text-text-secondary text-xs">Active</span></div>
            <div className="text-text-muted text-xs mt-2">— = empty slot</div>
          </div>
        </div>
        {step && <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
          <ChevronRight className="w-4 h-4 text-accent-rose flex-shrink-0" />
          <span className="text-white text-sm">{step.message}</span>
        </div>}
      </div>
    );
  };

  const renderDeque = () => {
    const step = dequeStepsState[dequeIdx] as DequeStep | undefined;
    const items = step?.items ?? parseNums(dequeInitial);
    return (
      <div className="flex flex-col gap-4">
        {/* Inputs */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-muted">Initial values</label>
            <input value={dequeInitial} onChange={e => setDequeInitial(e.target.value)}
              className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-36"
              placeholder="20, 30" />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-[240px]">
            <label className="text-xs text-text-muted">Operations (PF:val = pushFront, PB:val = pushBack, popFront, popBack)</label>
            <input value={dequeOpsInput} onChange={e => setDequeOpsInput(e.target.value)}
              className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-full"
              placeholder="PF:10, PB:40, popFront..." />
          </div>
          <button onClick={rebuildDeque} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white flex items-center gap-1 self-end">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <div className="self-end">
            <PlayControls idx={dequeIdx} setIdx={setDequeIdx as any} steps={dequeStepsState as AnyStep[]} playing={dequePlaying} setPlaying={setDequePlaying} />
          </div>
        </div>
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-rose to-accent-violet rounded-full transition-all" style={{ width: `${dequeStepsState.length > 1 ? (dequeIdx / (dequeStepsState.length - 1)) * 100 : 0}%` }} />
        </div>
        {/* Labels */}
        <div className="flex justify-between px-2 text-xs font-semibold">
          <span className="text-accent-cyan">← FRONT (pushFront / popFront)</span>
          <span className="text-accent-violet">BACK (pushBack / popBack) →</span>
        </div>
        <div className="flex items-center gap-2 bg-bg-elevated rounded-xl p-4 overflow-x-auto min-h-[100px]">
          {items.length === 0
            ? <div className="text-text-muted text-sm italic px-8 py-6 w-full text-center">Deque is empty</div>
            : items.map((val, i) => (
              <div key={i} className="flex-shrink-0 w-16 h-16 flex items-center justify-center rounded-xl border-2 font-mono font-bold text-lg transition-all duration-300"
                style={{
                  backgroundColor: i === (step?.activeIndex ?? -1) ? 'rgba(139,92,246,0.2)' : i === 0 ? 'rgba(6,182,212,0.12)' : i === items.length - 1 ? 'rgba(139,92,246,0.12)' : 'rgba(79,142,247,0.06)',
                  borderColor: i === (step?.activeIndex ?? -1) ? '#8B5CF6' : i === 0 ? '#06B6D4' : i === items.length - 1 ? '#8B5CF6' : '#4F8EF740',
                  color: i === (step?.activeIndex ?? -1) ? '#8B5CF6' : i === 0 ? '#06B6D4' : i === items.length - 1 ? '#8B5CF6' : '#8892B0',
                }}>
                {val}
              </div>
            ))}
        </div>
        {step && <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
          <ChevronRight className="w-4 h-4 text-accent-rose flex-shrink-0" />
          <span className="text-white text-sm">{step.message}</span>
        </div>}
      </div>
    );
  };

  const renderHeap = () => {
    const step = heapStepsState[heapIdx] as HeapStep | undefined;
    const heap = step?.heap ?? parseNums(heapInput).slice(0, 1);
    const swapIndices = step?.swapIndices;
    const positions: { x: number; y: number }[] = [];
    const W = 500;
    const levels = Math.max(1, Math.ceil(Math.log2(heap.length + 1)));
    for (let i = 0; i < heap.length; i++) {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - (Math.pow(2, level) - 1);
      const totalInLevel = Math.pow(2, level);
      const x = W * (posInLevel + 0.5) / totalInLevel;
      const y = 44 + level * 72;
      positions.push({ x, y });
    }
    return (
      <div className="flex flex-col gap-4">
        {/* Inputs */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-text-muted">Values to insert into heap (in order)</label>
            <input value={heapInput} onChange={e => setHeapInput(e.target.value)}
              className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-rose outline-none w-56"
              placeholder="15, 10, 5, 20, 8, 3, 12" />
          </div>
          <button onClick={rebuildHeap} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white flex items-center gap-1 self-end">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <div className="self-end">
            <PlayControls idx={heapIdx} setIdx={setHeapIdx as any} steps={heapStepsState as AnyStep[]} playing={heapPlaying} setPlaying={setHeapPlaying} />
          </div>
        </div>
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-rose to-accent-violet rounded-full transition-all" style={{ width: `${heapStepsState.length > 1 ? (heapIdx / (heapStepsState.length - 1)) * 100 : 0}%` }} />
        </div>
        <div className="bg-bg-elevated rounded-xl overflow-auto" style={{ minHeight: 240 }}>
          <svg width={Math.max(500, W)} height={Math.max(240, (levels + 1) * 72)} className="block mx-auto">
            {heap.map((_, i) => {
              const left = 2 * i + 1, right = 2 * i + 2;
              return [left, right].map(c => c < heap.length ? (
                <line key={`${i}-${c}`} x1={positions[i]?.x} y1={positions[i]?.y} x2={positions[c]?.x} y2={positions[c]?.y} stroke="#1E2240" strokeWidth={2} />
              ) : null);
            })}
            {heap.map((val, i) => {
              const isActive = i === step?.activeIndex;
              const isSwap = swapIndices && (swapIndices[0] === i || swapIndices[1] === i);
              const isRoot = i === 0;
              const stroke = isSwap ? '#F43F5E' : isActive ? '#F59E0B' : isRoot ? '#10B981' : '#4F8EF7';
              const fill = isSwap ? '#F43F5E20' : isActive ? '#F59E0B20' : isRoot ? '#10B98115' : '#4F8EF710';
              return positions[i] ? (
                <g key={i} style={{ transition: 'all 0.3s' }}>
                  <circle cx={positions[i].x} cy={positions[i].y} r={24} fill={fill} stroke={stroke} strokeWidth={2.5}
                    style={{ filter: isActive || isSwap ? `drop-shadow(0 0 8px ${stroke})` : 'none' }} />
                  <text x={positions[i].x} y={positions[i].y + 5} textAnchor="middle" fill={stroke}
                    fontSize={13} fontWeight="bold" fontFamily="JetBrains Mono">{val}</text>
                  <text x={positions[i].x} y={positions[i].y + 40} textAnchor="middle" fill="#3A4060"
                    fontSize={9} fontFamily="JetBrains Mono">[{i}]</text>
                </g>
              ) : null;
            })}
            {heap.length === 0 && (
              <text x={250} y={120} textAnchor="middle" fill="#3A4060" fontSize={13} fontFamily="JetBrains Mono">Heap is empty — enter values above</text>
            )}
          </svg>
        </div>
        {step && <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
          <ChevronRight className="w-4 h-4 text-accent-rose flex-shrink-0" />
          <span className="text-white text-sm">{step.message}</span>
        </div>}
      </div>
    );
  };

  const getCode = () => {
    if (variant === 'simple')   return QUEUE_CODE[codeTab];
    if (variant === 'circular') return CIRCULAR_CODE[codeTab];
    if (variant === 'deque')    return DEQUE_CODE[codeTab];
    return HEAP_CODE[codeTab];
  };

  const getDesc = () => {
    if (variant === 'simple')   return 'enqueue to REAR, dequeue from FRONT — FIFO. O(1) both ends.';
    if (variant === 'circular') return 'Fixed-capacity ring buffer — rear wraps from end back to front, reusing slots.';
    if (variant === 'deque')    return 'Insert/remove from BOTH ends — acts as both a stack and a queue.';
    return 'Min-Heap: parent ≤ children always. Root is the minimum. insert/extractMin = O(log N). peek = O(1)';
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Variant tabs */}
      <div className="flex gap-2 flex-wrap">
        {VARIANTS.map(v => (
          <button key={v.id} onClick={() => setVariant(v.id)}
            className={cn('px-4 py-1.5 rounded-lg text-sm font-medium border transition-all',
              variant === v.id
                ? 'bg-accent-rose/20 border-accent-rose text-white'
                : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white')}>
            {v.label}
          </button>
        ))}
      </div>

      {/* Info */}
      <div className="bg-bg-elevated border border-bg-border rounded-xl p-3 flex items-center gap-4 text-sm">
        <div>
          <div className="text-white font-semibold">{VARIANTS.find(v => v.id === variant)?.label}</div>
          <div className="text-text-secondary text-xs">{getDesc()}</div>
        </div>
        <div className="ml-auto flex gap-3 text-xs">
          <span className="text-accent-emerald font-mono">O(1)</span><span className="text-text-muted">enqueue/dequeue</span>
          <span className="text-accent-amber font-mono">O(log N)</span><span className="text-text-muted">heap ops</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4">
        {variant === 'simple'   && renderSimple()}
        {variant === 'circular' && renderCircular()}
        {variant === 'deque'    && renderDeque()}
        {variant === 'heap'     && renderHeap()}
      </div>

      {/* Code panel */}
      <div className="bg-bg-surface border border-bg-border rounded-xl overflow-hidden">
        <div className="flex border-b border-bg-border">
          {(['python', 'java', 'cpp'] as const).map(lang => (
            <button key={lang} onClick={() => setCodeTab(lang)}
              className={cn('px-5 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
                codeTab === lang ? 'border-accent-rose text-white bg-accent-rose/5' : 'border-transparent text-text-secondary hover:text-white')}>
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            {VARIANTS.find(v => v.id === variant)?.label}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{getCode()}</code>
        </pre>
      </div>
    </div>
  );
}
