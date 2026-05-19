import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import {
  dfsSteps, bfsSteps, dijkstraSteps, topoSortSteps, detectCycleSteps,
  GraphNode, GraphEdge, WeightedEdge, GraphStep
} from '@/utils/dsaAlgorithms';

// ── Graph configurations ────────────────────────────────────────────────────

const UNWEIGHTED_NODES: GraphNode[] = [
  { id: 'A', label: 'A', x: 250, y: 60 },
  { id: 'B', label: 'B', x: 130, y: 150 },
  { id: 'C', label: 'C', x: 370, y: 150 },
  { id: 'D', label: 'D', x: 70,  y: 260 },
  { id: 'E', label: 'E', x: 210, y: 260 },
  { id: 'F', label: 'F', x: 330, y: 260 },
  { id: 'G', label: 'G', x: 460, y: 260 },
];
const UNWEIGHTED_EDGES: GraphEdge[] = [
  { source: 'A', target: 'B' }, { source: 'A', target: 'C' },
  { source: 'B', target: 'D' }, { source: 'B', target: 'E' },
  { source: 'C', target: 'F' }, { source: 'C', target: 'G' },
];

const WEIGHTED_NODES: GraphNode[] = [
  { id: 'S', label: 'S', x: 80,  y: 150 },
  { id: 'A', label: 'A', x: 220, y: 60  },
  { id: 'B', label: 'B', x: 220, y: 250 },
  { id: 'C', label: 'C', x: 380, y: 60  },
  { id: 'D', label: 'D', x: 380, y: 250 },
  { id: 'E', label: 'E', x: 500, y: 150 },
];
const WEIGHTED_EDGES: WeightedEdge[] = [
  { source: 'S', target: 'A', weight: 4 },
  { source: 'S', target: 'B', weight: 2 },
  { source: 'A', target: 'C', weight: 5 },
  { source: 'A', target: 'B', weight: 1 },
  { source: 'B', target: 'D', weight: 8 },
  { source: 'C', target: 'E', weight: 2 },
  { source: 'D', target: 'E', weight: 3 },
  { source: 'D', target: 'C', weight: 2 },
];

const TOPO_NODES: GraphNode[] = [
  { id: '5', label: '5', x: 80,  y: 60  },
  { id: '4', label: '4', x: 80,  y: 200 },
  { id: '2', label: '2', x: 250, y: 60  },
  { id: '0', label: '0', x: 250, y: 200 },
  { id: '1', label: '1', x: 420, y: 130 },
  { id: '3', label: '3', x: 540, y: 130 },
];
const TOPO_EDGES: GraphEdge[] = [
  { source: '5', target: '2' }, { source: '5', target: '0' },
  { source: '4', target: '0' }, { source: '4', target: '1' },
  { source: '2', target: '3' }, { source: '1', target: '3' },
];

// ── Traversal definitions ───────────────────────────────────────────────────

const TRAVERSALS = [
  {
    id: 'dfs', label: 'DFS', fullName: 'Depth-First Search',
    description: 'Explores as deep as possible before backtracking. Uses a Stack (LIFO).',
    timeO: 'O(V + E)', spaceO: 'O(V)',
    stackLabel: 'Stack',
    useWeighted: false, useDirected: false, useStart: true,
    nodes: UNWEIGHTED_NODES, edges: UNWEIGHTED_EDGES,
    fn: (nodes: GraphNode[], edges: GraphEdge[] | WeightedEdge[], start: string) =>
      dfsSteps(nodes, edges as GraphEdge[], start),
    code: {
      python: `def dfs(graph, start, visited=set()):
    visited.add(start)
    print(start)          # Process node
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited)

# Iterative version:
def dfs_iter(graph, start):
    stack, visited = [start], set()
    while stack:
        node = stack.pop()
        if node not in visited:
            visited.add(node)
            stack.extend(graph[node])`,
      java: `void dfs(Map<String,List<String>> g, String node, Set<String> vis) {
    vis.add(node);
    System.out.println(node);
    for (String n : g.getOrDefault(node, List.of()))
        if (!vis.contains(n)) dfs(g, n, vis);
}`,
      cpp: `void dfs(unordered_map<string,vector<string>>& g,
        string node, unordered_set<string>& vis) {
    vis.insert(node);
    cout << node << " ";
    for (auto& n : g[node])
        if (!vis.count(n)) dfs(g, n, vis);
}`
    }
  },
  {
    id: 'bfs', label: 'BFS', fullName: 'Breadth-First Search',
    description: 'Explores all neighbors at current depth before going deeper. Uses a Queue. Finds shortest path (unweighted).',
    timeO: 'O(V + E)', spaceO: 'O(V)',
    stackLabel: 'Queue',
    useWeighted: false, useDirected: false, useStart: true,
    nodes: UNWEIGHTED_NODES, edges: UNWEIGHTED_EDGES,
    fn: (nodes: GraphNode[], edges: GraphEdge[] | WeightedEdge[], start: string) =>
      bfsSteps(nodes, edges as GraphEdge[], start),
    code: {
      python: `from collections import deque

def bfs(graph, start):
    queue = deque([start])
    visited = {start}
    while queue:
        node = queue.popleft()
        print(node)          # Process
        for n in graph[node]:
            if n not in visited:
                visited.add(n)
                queue.append(n)`,
      java: `void bfs(Map<String,List<String>> g, String start) {
    Queue<String> q = new LinkedList<>();
    Set<String> vis = new HashSet<>();
    q.add(start); vis.add(start);
    while (!q.isEmpty()) {
        String node = q.poll();
        for (String n : g.getOrDefault(node, List.of()))
            if (vis.add(n)) q.add(n);
    }
}`,
      cpp: `void bfs(unordered_map<string,vector<string>>& g, string start) {
    queue<string> q;
    unordered_set<string> vis;
    q.push(start); vis.insert(start);
    while (!q.empty()) {
        auto node = q.front(); q.pop();
        for (auto& n : g[node])
            if (!vis.count(n)) { vis.insert(n); q.push(n); }
    }
}`
    }
  },
  {
    id: 'dijkstra', label: 'Dijkstra', fullName: "Dijkstra's Shortest Path",
    description: 'Greedily picks the unvisited node with the smallest known distance. Requires non-negative weights.',
    timeO: 'O((V+E) log V)', spaceO: 'O(V)',
    stackLabel: 'Unvisited (dist)',
    useWeighted: true, useDirected: false, useStart: true,
    nodes: WEIGHTED_NODES, edges: WEIGHTED_EDGES,
    fn: (nodes: GraphNode[], edges: GraphEdge[] | WeightedEdge[], start: string) =>
      dijkstraSteps(nodes, edges as WeightedEdge[], start),
    code: {
      python: `import heapq

def dijkstra(graph, start):
    dist = {v: float('inf') for v in graph}
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
      java: `int[] dijkstra(List<int[]>[] graph, int src, int V) {
    int[] dist = new int[V]; Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a,b)->a[0]-b[0]);
    pq.offer(new int[]{0, src});
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];
        if (d > dist[u]) continue;
        for (int[] e : graph[u])
            if (dist[u] + e[1] < dist[e[0]]) {
                dist[e[0]] = dist[u] + e[1];
                pq.offer(new int[]{dist[e[0]], e[0]});
            }
    }
    return dist;
}`,
      cpp: `vector<int> dijkstra(vector<vector<pair<int,int>>>& g, int src) {
    int V = g.size();
    vector<int> dist(V, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : g[u])
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
    }
    return dist;
}`
    }
  },
  {
    id: 'topo', label: 'Topo Sort', fullName: 'Topological Sort',
    description: 'DFS-based ordering of a Directed Acyclic Graph (DAG). Finish time determines order.',
    timeO: 'O(V + E)', spaceO: 'O(V)',
    stackLabel: 'Topo Order',
    useWeighted: false, useDirected: true, useStart: false,
    nodes: TOPO_NODES, edges: TOPO_EDGES,
    fn: (nodes: GraphNode[], edges: GraphEdge[] | WeightedEdge[], _start: string) =>
      topoSortSteps(nodes, edges as GraphEdge[]),
    code: {
      python: `def topo_sort(graph, vertices):
    visited = set()
    stack = []
    def dfs(v):
        visited.add(v)
        for nb in graph.get(v, []):
            if nb not in visited:
                dfs(nb)
        stack.append(v)    # Add after all neighbors done
    for v in vertices:
        if v not in visited:
            dfs(v)
    return stack[::-1]    # Reverse for topo order`,
      java: `void dfs(String v, Map<String,List<String>> g,
        Set<String> vis, Deque<String> stack) {
    vis.add(v);
    for (String nb : g.getOrDefault(v, List.of()))
        if (!vis.contains(nb)) dfs(nb, g, vis, stack);
    stack.push(v);  // Push after all neighbors
}`,
      cpp: `void dfs(string v, unordered_map<string,vector<string>>& g,
     unordered_set<string>& vis, stack<string>& st) {
    vis.insert(v);
    for (auto& nb : g[v])
        if (!vis.count(nb)) dfs(nb, g, vis, st);
    st.push(v);   // Push after finishing subtree
}`
    }
  },
  {
    id: 'cycle', label: 'Cycle Detect', fullName: 'Cycle Detection',
    description: 'DFS with a recursion-stack. A back-edge (to a node in the stack) signals a cycle.',
    timeO: 'O(V + E)', spaceO: 'O(V)',
    stackLabel: 'Rec-Stack',
    useWeighted: false, useDirected: false, useStart: false,
    nodes: UNWEIGHTED_NODES, edges: UNWEIGHTED_EDGES,
    fn: (nodes: GraphNode[], edges: GraphEdge[] | WeightedEdge[], _start: string) =>
      detectCycleSteps(nodes, edges as GraphEdge[]),
    code: {
      python: `def has_cycle(graph, vertices):
    visited, rec_stack = set(), set()
    def dfs(v, parent):
        visited.add(v); rec_stack.add(v)
        for nb in graph.get(v, []):
            if nb == parent: continue
            if nb not in visited:
                if dfs(nb, v): return True
            elif nb in rec_stack:
                return True  # Back edge = cycle!
        rec_stack.discard(v)
        return False
    return any(dfs(v, None) for v in vertices if v not in visited)`,
      java: `boolean hasCycle(Map<String,List<String>> g, String v,
        String parent, Set<String> vis, Set<String> rec) {
    vis.add(v); rec.add(v);
    for (String nb : g.getOrDefault(v, List.of())) {
        if (nb.equals(parent)) continue;
        if (!vis.contains(nb)) {
            if (hasCycle(g, nb, v, vis, rec)) return true;
        } else if (rec.contains(nb)) return true;
    }
    rec.remove(v);
    return false;
}`,
      cpp: `bool dfs(string v, string parent,
     unordered_map<string,vector<string>>& g,
     unordered_set<string>& vis, unordered_set<string>& rec) {
    vis.insert(v); rec.insert(v);
    for (auto& nb : g[v]) {
        if (nb == parent) continue;
        if (!vis.count(nb)) { if (dfs(nb, v, g, vis, rec)) return true; }
        else if (rec.count(nb)) return true;  // Back edge!
    }
    rec.erase(v);
    return false;
}`
    }
  },
];

export function GraphVisualizer() {
  const [traversal, setTraversal] = useState(TRAVERSALS[0]);
  const [startNode, setStartNode] = useState('A');
  const [steps, setSteps] = useState<GraphStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  const recompute = useCallback((trav: typeof TRAVERSALS[0], start: string) => {
    setIsPlaying(false);
    setCurrentStep(0);
    setSteps(trav.fn(trav.nodes as GraphNode[], trav.edges, start));
  }, []);

  useEffect(() => { recompute(traversal, startNode); }, [traversal, startNode]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) { setIsPlaying(false); return; }
    const t = setTimeout(() => setCurrentStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [isPlaying, currentStep, steps.length, speed]);

  const step = steps[currentStep];
  const visitedIds = step?.visitedIds || [];
  const activeId = step?.activeId;
  const queueOrStack = step?.queueOrStack || [];
  const edgeHighlight = step?.edgeHighlight || [];

  const isEdgeHighlighted = (src: string, tgt: string) =>
    edgeHighlight.some(([a, b]) => (a === src && b === tgt) || (a === tgt && b === src));

  const nodeColor = (id: string) => {
    if (id === activeId) return { fill: '#F59E0B20', stroke: '#F59E0B', text: '#F59E0B' };
    if (visitedIds.includes(id)) return { fill: '#10B98120', stroke: '#10B981', text: '#10B981' };
    return { fill: '#1E2240', stroke: '#4F8EF7', text: '#8892B0' };
  };

  const currentNodes = traversal.nodes as GraphNode[];
  const currentEdges = traversal.edges;
  const isWeighted = traversal.useWeighted;
  const startNodes = traversal.useStart ? currentNodes : [];

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Traversal tabs */}
      <div className="flex gap-2 flex-wrap">
        {TRAVERSALS.map(t => (
          <button key={t.id} onClick={() => { setTraversal(t); setStartNode(t.nodes[0].id); recompute(t, t.nodes[0].id); }}
            className={cn('px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
              traversal.id === t.id
                ? 'bg-accent-emerald/20 border-accent-emerald text-white'
                : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Info */}
      <div className="bg-bg-elevated border border-bg-border rounded-xl p-3 flex items-center gap-4 text-sm">
        <div>
          <div className="text-white font-semibold">{traversal.fullName}</div>
          <div className="text-text-secondary text-xs">{traversal.description}</div>
        </div>
        <div className="ml-auto flex gap-3">
          <span className="text-accent-amber font-mono">{traversal.timeO}</span><span className="text-text-muted text-xs">Time</span>
          <span className="text-accent-violet font-mono">{traversal.spaceO}</span><span className="text-text-muted text-xs">Space</span>
        </div>
      </div>

      {/* Main panel */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4 flex flex-col gap-3">
        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {startNodes.length > 0 && (
            <>
              <span className="text-text-secondary text-sm">Start:</span>
              <div className="flex gap-1">
                {startNodes.map(n => (
                  <button key={n.id} onClick={() => setStartNode(n.id)}
                    className={cn('w-8 h-8 rounded-lg text-sm font-bold border transition-all',
                      startNode === n.id ? 'bg-accent-cyan/20 border-accent-cyan text-white' : 'bg-bg-elevated border-bg-border text-text-secondary hover:text-white')}>
                    {n.id}
                  </button>
                ))}
              </div>
              <div className="h-6 w-px bg-bg-border" />
            </>
          )}
          <button onClick={() => setCurrentStep(s => Math.max(0, s - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipBack className="w-4 h-4" /></button>
          <button onClick={() => { if (currentStep >= steps.length - 1) { setCurrentStep(0); setTimeout(() => setIsPlaying(true), 50); } else setIsPlaying(!isPlaying); }}
            className={cn('p-2 rounded-lg transition-all', isPlaying ? 'bg-accent-emerald text-white' : 'bg-accent-emerald/20 text-accent-emerald hover:bg-accent-emerald/30')}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => setCurrentStep(s => Math.min(s + 1, steps.length - 1))} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors"><SkipForward className="w-4 h-4" /></button>
          <input type="range" min="100" max="1500" value={1700 - speed} onChange={e => setSpeed(1700 - parseInt(e.target.value))} className="w-20 accent-accent-emerald ml-2" />
          <span className="text-xs text-text-muted font-mono">{currentStep + 1}/{steps.length}</span>
        </div>

        {/* Progress */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent-emerald to-accent-cyan transition-all rounded-full" style={{ width: `${steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }} />
        </div>

        {/* Graph SVG */}
        <div className="bg-bg-elevated rounded-xl overflow-hidden">
          <svg viewBox="0 0 600 330" className="w-full" style={{ height: 280 }}>
            {/* Edges */}
            {currentEdges.map((e: any, i: number) => {
              const src = currentNodes.find(n => n.id === e.source)!;
              const tgt = currentNodes.find(n => n.id === e.target)!;
              const hl = isEdgeHighlighted(e.source, e.target);
              const mx = (src.x + tgt.x) / 2, my = (src.y + tgt.y) / 2;
              return (
                <g key={i}>
                  <line x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                    stroke={hl ? '#10B981' : '#1E2240'} strokeWidth={hl ? 3 : 1.5}
                    className="transition-all duration-400" />
                  {isWeighted && (
                    <text x={mx} y={my - 5} textAnchor="middle" fill="#F59E0B" fontSize={11} fontFamily="JetBrains Mono" fontWeight="bold">
                      {e.weight}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Nodes */}
            {currentNodes.map(n => {
              const c = nodeColor(n.id);
              return (
                <g key={n.id} className="transition-all duration-300">
                  <circle cx={n.x} cy={n.y} r={26} fill={c.fill} stroke={c.stroke} strokeWidth={2.5}
                    className="transition-all duration-300"
                    style={{ filter: n.id === activeId ? `drop-shadow(0 0 8px ${c.stroke})` : 'none' }} />
                  <text x={n.x} y={n.y + 5} textAnchor="middle" fill={c.text}
                    fontSize={14} fontWeight="bold" fontFamily="JetBrains Mono, monospace">
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Stack/Queue display */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-text-secondary text-xs font-semibold uppercase">{traversal.stackLabel}:</span>
          {queueOrStack.length === 0
            ? <span className="text-text-muted text-sm">[ empty ]</span>
            : queueOrStack.map((id, i) => (
              <span key={i} className="px-2.5 py-1 bg-accent-amber/20 text-accent-amber font-mono font-bold text-sm rounded border border-accent-amber/30">{id}</span>
            ))
          }
        </div>

        {/* Visited */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-text-secondary text-xs font-semibold uppercase">Visited:</span>
          {visitedIds.length === 0
            ? <span className="text-text-muted text-sm">none</span>
            : visitedIds.map((id, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="px-2.5 py-1 bg-accent-emerald/20 text-accent-emerald font-mono text-sm rounded border border-accent-emerald/30">{id}</span>
                {i < visitedIds.length - 1 && <span className="text-text-muted">→</span>}
              </span>
            ))
          }
        </div>

        {/* Step message */}
        {step && (
          <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
            <ChevronRight className="w-4 h-4 text-accent-emerald flex-shrink-0" />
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
                codeTab === lang ? 'border-accent-emerald text-white bg-accent-emerald/5' : 'border-transparent text-text-secondary hover:text-white')}>
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            Graphs • {traversal.fullName}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{traversal.code[codeTab]}</code>
        </pre>
      </div>
    </div>
  );
}
