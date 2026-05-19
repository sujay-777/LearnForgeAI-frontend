export interface AlgorithmStep {
  type: 'compare' | 'swap' | 'highlight' | 'sorted' | 'visit' | 'update' | 'initial' | 'pivot' | 'merge' | 'insert' | 'pointer';
  indices: number[];
  values?: number[];
  message: string;
  sortedIndices?: number[];
  metadata?: Record<string, any>;
}

// ─── SORTING ALGORITHMS ───────────────────────────────────────────────

export function bubbleSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const a = [...arr];
  const sorted: number[] = [];
  steps.push({ type: 'initial', indices: [], values: [...a], sortedIndices: [], message: 'Starting Bubble Sort — scanning from left, bubbling the largest to the right.' });
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      steps.push({ type: 'compare', indices: [j, j + 1], values: [...a], sortedIndices: [...sorted], message: `Comparing a[${j}]=${a[j]} and a[${j+1}]=${a[j+1]}` });
      if (a[j] > a[j + 1]) {
        steps.push({ type: 'swap', indices: [j, j + 1], values: [...a], sortedIndices: [...sorted], message: `${a[j]} > ${a[j+1]}, swapping!` });
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push({ type: 'update', indices: [j, j + 1], values: [...a], sortedIndices: [...sorted], message: `Swapped — now a[${j}]=${a[j]}, a[${j+1}]=${a[j+1]}` });
      }
    }
    sorted.push(a.length - 1 - i);
    steps.push({ type: 'sorted', indices: [a.length - 1 - i], values: [...a], sortedIndices: [...sorted], message: `Index ${a.length - 1 - i} is in final position ✓` });
  }
  return steps;
}

export function selectionSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const a = [...arr];
  const sorted: number[] = [];
  steps.push({ type: 'initial', indices: [], values: [...a], sortedIndices: [], message: 'Starting Selection Sort — find min element, place at beginning.' });
  for (let i = 0; i < a.length - 1; i++) {
    let minIdx = i;
    steps.push({ type: 'highlight', indices: [i], values: [...a], sortedIndices: [...sorted], message: `Round ${i + 1}: Looking for minimum in a[${i}..${a.length - 1}]` });
    for (let j = i + 1; j < a.length; j++) {
      steps.push({ type: 'compare', indices: [minIdx, j], values: [...a], sortedIndices: [...sorted], message: `Is a[${j}]=${a[j]} < current min a[${minIdx}]=${a[minIdx]}?` });
      if (a[j] < a[minIdx]) {
        minIdx = j;
        steps.push({ type: 'highlight', indices: [minIdx], values: [...a], sortedIndices: [...sorted], message: `New minimum found: ${a[minIdx]} at index ${minIdx}` });
      }
    }
    if (minIdx !== i) {
      steps.push({ type: 'swap', indices: [i, minIdx], values: [...a], sortedIndices: [...sorted], message: `Placing minimum ${a[minIdx]} at index ${i}` });
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push({ type: 'update', indices: [i, minIdx], values: [...a], sortedIndices: [...sorted], message: `Swapped! a[${i}]=${a[i]}` });
    }
    sorted.push(i);
    steps.push({ type: 'sorted', indices: [i], values: [...a], sortedIndices: [...sorted], message: `Index ${i} is in final position ✓` });
  }
  sorted.push(a.length - 1);
  steps.push({ type: 'sorted', indices: [a.length - 1], values: [...a], sortedIndices: [...sorted], message: 'Array is fully sorted! ✓' });
  return steps;
}

export function insertionSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const a = [...arr];
  steps.push({ type: 'initial', indices: [], values: [...a], sortedIndices: [0], message: 'Starting Insertion Sort — build sorted portion from left.' });
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    steps.push({ type: 'highlight', indices: [i], values: [...a], sortedIndices: Array.from({length: i}, (_, k) => k), message: `Picking a[${i}]=${key} to insert into sorted portion` });
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      steps.push({ type: 'compare', indices: [j, j + 1], values: [...a], sortedIndices: Array.from({length: i}, (_, k) => k), message: `a[${j}]=${a[j]} > ${key}, shifting right` });
      a[j + 1] = a[j];
      steps.push({ type: 'update', indices: [j, j + 1], values: [...a], sortedIndices: Array.from({length: i}, (_, k) => k), message: `Shifted ${a[j]} right` });
      j--;
    }
    a[j + 1] = key;
    steps.push({ type: 'insert', indices: [j + 1], values: [...a], sortedIndices: Array.from({length: i + 1}, (_, k) => k), message: `Inserted ${key} at index ${j + 1} ✓` });
  }
  return steps;
}

export function mergeSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const a = [...arr];
  steps.push({ type: 'initial', indices: [], values: [...a], sortedIndices: [], message: 'Starting Merge Sort — divide and conquer.' });

  function mergeSort(arr: number[], left: number, right: number): number[] {
    if (left >= right) return [arr[left]];
    const mid = Math.floor((left + right) / 2);
    steps.push({ type: 'highlight', indices: Array.from({length: right - left + 1}, (_, i) => left + i), values: [...a], sortedIndices: [], message: `Dividing a[${left}..${right}] at mid=${mid}` });
    const leftArr = mergeSort(arr, left, mid);
    const rightArr = mergeSort(arr, mid + 1, right);
    // Merge
    const merged: number[] = [];
    let i = 0, j = 0;
    while (i < leftArr.length && j < rightArr.length) {
      steps.push({ type: 'compare', indices: [left + i, mid + 1 + j], values: [...a], sortedIndices: [], message: `Merging: comparing ${leftArr[i]} and ${rightArr[j]}` });
      if (leftArr[i] <= rightArr[j]) merged.push(leftArr[i++]);
      else merged.push(rightArr[j++]);
    }
    while (i < leftArr.length) merged.push(leftArr[i++]);
    while (j < rightArr.length) merged.push(rightArr[j++]);
    for (let k = 0; k < merged.length; k++) a[left + k] = merged[k];
    steps.push({ type: 'merge', indices: Array.from({length: right - left + 1}, (_, i) => left + i), values: [...a], sortedIndices: [], message: `Merged a[${left}..${right}] → [${merged.join(', ')}]` });
    return merged;
  }

  mergeSort(a, 0, a.length - 1);
  steps.push({ type: 'sorted', indices: a.map((_, i) => i), values: [...a], sortedIndices: a.map((_, i) => i), message: 'Array fully sorted! ✓' });
  return steps;
}

export function quickSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const a = [...arr];
  const sorted: number[] = [];
  steps.push({ type: 'initial', indices: [], values: [...a], sortedIndices: [], message: 'Starting Quick Sort — choose pivot, partition around it.' });

  function quickSort(arr: number[], low: number, high: number) {
    if (low >= high) {
      sorted.push(low);
      return;
    }
    const pivot = arr[high];
    steps.push({ type: 'pivot', indices: [high], values: [...a], sortedIndices: [...sorted], message: `Pivot = ${pivot} (last element at index ${high})` });
    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push({ type: 'compare', indices: [j, high], values: [...a], sortedIndices: [...sorted], message: `Is a[${j}]=${arr[j]} ≤ pivot ${pivot}?` });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          steps.push({ type: 'swap', indices: [i, j], values: [...a], sortedIndices: [...sorted], message: `Yes! Swapping a[${i}]=${arr[i]} and a[${j}]=${arr[j]}` });
          [arr[i], arr[j]] = [arr[j], arr[i]];
          for (let k = 0; k < a.length; k++) a[k] = arr[k];
          steps.push({ type: 'update', indices: [i, j], values: [...a], sortedIndices: [...sorted], message: `Swapped` });
        }
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    for (let k = 0; k < a.length; k++) a[k] = arr[k];
    const pi = i + 1;
    sorted.push(pi);
    steps.push({ type: 'sorted', indices: [pi], values: [...a], sortedIndices: [...sorted], message: `Pivot ${pivot} is now at its final index ${pi} ✓` });
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }

  quickSort(a, 0, a.length - 1);
  return steps;
}

// ─── BST ───────────────────────────────────────────────────────────────

export interface BSTNode {
  id: string;
  value: number;
  left: string | null;
  right: string | null;
  x: number;
  y: number;
  depth: number;
}

export interface BSTStep {
  type: 'visit' | 'insert' | 'compare' | 'found' | 'notfound' | 'initial';
  activeNodeId: string | null;
  nodes: BSTNode[];
  message: string;
  highlightIds?: string[];
  traversalOrder?: string[];
}

function buildBSTLayout(nodes: BSTNode[]): BSTNode[] {
  const root = nodes.find(n => !nodes.some(p => p.left === n.id || p.right === n.id));
  if (!root) return nodes;

  const layoutMap = new Map<string, {x: number, y: number}>();
  let counter = 0;

  function assign(id: string | null, depth: number): void {
    if (!id) return;
    const node = nodes.find(n => n.id === id)!;
    assign(node.left, depth + 1);
    layoutMap.set(id, { x: counter++ * 80 + 40, y: depth * 90 + 40 });
    assign(node.right, depth + 1);
  }

  assign(root.id, 0);
  return nodes.map(n => {
    const pos = layoutMap.get(n.id) || { x: n.x, y: n.y };
    return { ...n, x: pos.x, y: pos.y, depth: Math.round(pos.y / 90) };
  });
}

export function bstInsertSteps(values: number[]): BSTStep[] {
  const steps: BSTStep[] = [];
  const nodes: BSTNode[] = [];
  let idCounter = 0;

  steps.push({ type: 'initial', activeNodeId: null, nodes: [], message: `Inserting values: [${values.join(', ')}] into a Binary Search Tree`, traversalOrder: [] });

  function findRootId(ns: BSTNode[]): string | null {
    const childIds = new Set<string>();
    ns.forEach(n => { if (n.left) childIds.add(n.left); if (n.right) childIds.add(n.right); });
    return ns.find(n => !childIds.has(n.id))?.id || null;
  }

  function insert(value: number) {
    const newId = `n${idCounter++}`;
    if (nodes.length === 0) {
      nodes.push({ id: newId, value, left: null, right: null, x: 0, y: 0, depth: 0 });
      const laid = buildBSTLayout([...nodes]);
      steps.push({ type: 'insert', activeNodeId: newId, nodes: [...laid], message: `Inserted ${value} as root`, traversalOrder: [] });
      return;
    }

    let currId: string | null = findRootId(nodes);

    while (currId) {
      const currNode = nodes.find(n => n.id === currId)!;
      const laid = buildBSTLayout([...nodes]);
      steps.push({ type: 'compare', activeNodeId: currId, nodes: [...laid], message: `Compare ${value} with node ${currNode.value}: go ${value < currNode.value ? 'LEFT' : 'RIGHT'}` });
      if (value < currNode.value) {
        if (!currNode.left) {
          const newNode: BSTNode = { id: newId, value, left: null, right: null, x: 0, y: 0, depth: 0 };
          nodes.push(newNode);
          currNode.left = newId;
          const laid2 = buildBSTLayout([...nodes]);
          steps.push({ type: 'insert', activeNodeId: newId, nodes: [...laid2], message: `Inserted ${value} as LEFT child of ${currNode.value} ✓` });
          break;
        }
        currId = currNode.left;
      } else {
        if (!currNode.right) {
          const newNode: BSTNode = { id: newId, value, left: null, right: null, x: 0, y: 0, depth: 0 };
          nodes.push(newNode);
          currNode.right = newId;
          const laid2 = buildBSTLayout([...nodes]);
          steps.push({ type: 'insert', activeNodeId: newId, nodes: [...laid2], message: `Inserted ${value} as RIGHT child of ${currNode.value} ✓` });
          break;
        }
        currId = currNode.right;
      }
    }
  }



  for (const v of values) insert(v);
  return steps;
}

export function bstInorderSteps(nodes: BSTNode[]): BSTStep[] {
  const steps: BSTStep[] = [];
  const traversalOrder: string[] = [];

  function findRoot(nodes: BSTNode[]): string | null {
    const childIds = new Set<string>();
    nodes.forEach(n => {
      if (n.left) childIds.add(n.left);
      if (n.right) childIds.add(n.right);
    });
    return nodes.find(n => !childIds.has(n.id))?.id || null;
  }

  const laid = buildBSTLayout([...nodes]);
  steps.push({ type: 'initial', activeNodeId: null, nodes: laid, message: 'Inorder Traversal: Left → Root → Right', traversalOrder: [] });

  function inorder(id: string | null) {
    if (!id) return;
    const node = nodes.find(n => n.id === id)!;
    steps.push({ type: 'visit', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Going LEFT from ${node.value}`, traversalOrder: [...traversalOrder] });
    inorder(node.left);
    traversalOrder.push(id);
    steps.push({ type: 'found', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Visiting ${node.value} (inorder)`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
    inorder(node.right);
  }

  const root = findRoot(nodes);
  if (root) inorder(root);
  steps.push({ type: 'found', activeNodeId: null, nodes: buildBSTLayout([...nodes]), message: `Inorder complete: [${traversalOrder.map(id => nodes.find(n => n.id === id)?.value).join(' → ')}]`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
  return steps;
}

// ─── GRAPH ─────────────────────────────────────────────────────────────

export interface GraphNode { id: string; label: string; x: number; y: number; }
export interface GraphEdge { source: string; target: string; }

export interface GraphStep {
  type: 'visit' | 'explore' | 'backtrack' | 'queue' | 'initial' | 'complete';
  visitedIds: string[];
  activeId: string | null;
  queueOrStack: string[];
  message: string;
  edgeHighlight?: [string, string][];
}

export function dfsSteps(nodes: GraphNode[], edges: GraphEdge[], startId: string): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>();
  const edgeHigh: [string, string][] = [];
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    adj.get(e.source)?.push(e.target);
    adj.get(e.target)?.push(e.source);
  });

  steps.push({ type: 'initial', visitedIds: [], activeId: startId, queueOrStack: [startId], message: `DFS starting at node ${startId}. Stack: [${startId}]`, edgeHighlight: [] });

  const stack = [startId];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    steps.push({ type: 'visit', visitedIds: [...visited], activeId: curr, queueOrStack: [...stack], message: `Visited node ${curr}. Stack: [${stack.join(', ')}]`, edgeHighlight: [...edgeHigh] });
    const neighbors = (adj.get(curr) || []).filter(n => !visited.has(n)).reverse();
    neighbors.forEach(n => {
      stack.push(n);
      edgeHigh.push([curr, n]);
      steps.push({ type: 'explore', visitedIds: [...visited], activeId: curr, queueOrStack: [...stack], message: `Pushing neighbor ${n} onto stack. Stack: [${stack.join(', ')}]`, edgeHighlight: [...edgeHigh] });
    });
  }
  steps.push({ type: 'complete', visitedIds: [...visited], activeId: null, queueOrStack: [], message: `DFS complete! Order: [${[...visited].join(' → ')}]`, edgeHighlight: [...edgeHigh] });
  return steps;
}

export function bfsSteps(nodes: GraphNode[], edges: GraphEdge[], startId: string): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>();
  const edgeHigh: [string, string][] = [];
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    adj.get(e.source)?.push(e.target);
    adj.get(e.target)?.push(e.source);
  });

  steps.push({ type: 'initial', visitedIds: [], activeId: startId, queueOrStack: [startId], message: `BFS starting at node ${startId}. Queue: [${startId}]`, edgeHighlight: [] });

  const queue = [startId];
  visited.add(startId);
  while (queue.length > 0) {
    const curr = queue.shift()!;
    steps.push({ type: 'visit', visitedIds: [...visited], activeId: curr, queueOrStack: [...queue], message: `Processing node ${curr}. Queue: [${queue.join(', ')}]`, edgeHighlight: [...edgeHigh] });
    for (const neighbor of (adj.get(curr) || [])) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        edgeHigh.push([curr, neighbor]);
        steps.push({ type: 'queue', visitedIds: [...visited], activeId: curr, queueOrStack: [...queue], message: `Enqueuing ${neighbor}. Queue: [${queue.join(', ')}]`, edgeHighlight: [...edgeHigh] });
      }
    }
  }
  steps.push({ type: 'complete', visitedIds: [...visited], activeId: null, queueOrStack: [], message: `BFS complete! Order: [${[...visited].join(' → ')}]`, edgeHighlight: [...edgeHigh] });
  return steps;
}

// ─── LINKED LIST ────────────────────────────────────────────────────────

export interface LLNode { id: string; value: number; next: string | null; }
export interface LLStep {
  type: 'initial' | 'pointer' | 'insert' | 'delete' | 'found' | 'compare';
  nodes: LLNode[];
  activeId: string | null;
  message: string;
  highlightIds?: string[];
}

export function linkedListInsertSteps(values: number[]): LLStep[] {
  const steps: LLStep[] = [];
  const nodes: LLNode[] = [];
  let idCounter = 0;

  steps.push({ type: 'initial', nodes: [], activeId: null, message: `Building Linked List by inserting: [${values.join(', ')}]` });

  for (const value of values) {
    const newId = `ll${idCounter++}`;
    const newNode: LLNode = { id: newId, value, next: null };
    if (nodes.length === 0) {
      nodes.push(newNode);
      steps.push({ type: 'insert', nodes: [...nodes.map(n => ({...n}))], activeId: newId, message: `Inserted ${value} as HEAD` });
    } else {
      // Find tail
      let tailIdx = nodes.findIndex(n => n.next === null);
      steps.push({ type: 'pointer', nodes: [...nodes.map(n => ({...n}))], activeId: nodes[tailIdx].id, message: `Traversed to TAIL node (${nodes[tailIdx].value}), inserting ${value}` });
      nodes.push(newNode);
      nodes[tailIdx].next = newId;
      steps.push({ type: 'insert', nodes: [...nodes.map(n => ({...n}))], activeId: newId, message: `Linked ${nodes[tailIdx].value} → ${value} ✓` });
    }
  }
  return steps;
}

export function linkedListDeleteSteps(nodes: LLNode[], deleteValue: number): LLStep[] {
  const steps: LLStep[] = [];
  const ns = nodes.map(n => ({...n}));
  steps.push({ type: 'initial', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Deleting node with value ${deleteValue}` });

  let prevId: string | null = null;
  let currId: string | null = ns[0]?.id || null;

  while (currId) {
    const curr = ns.find(n => n.id === currId)!;
    steps.push({ type: 'compare', nodes: [...ns.map(n => ({...n}))], activeId: currId, message: `Checking node ${curr.value}: is it ${deleteValue}?` });
    if (curr.value === deleteValue) {
      if (!prevId) {
        ns.shift();
        steps.push({ type: 'delete', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Deleted HEAD node ${deleteValue} ✓` });
      } else {
        const prev = ns.find(n => n.id === prevId)!;
        prev.next = curr.next;
        const idx = ns.findIndex(n => n.id === currId);
        ns.splice(idx, 1);
        steps.push({ type: 'delete', nodes: [...ns.map(n => ({...n}))], activeId: prevId, message: `Deleted node ${deleteValue}, linked ${prev.value} → ${curr.next ? ns.find(n => n.id === curr.next)?.value : 'NULL'} ✓` });
      }
      return steps;
    }
    prevId = currId;
    currId = curr.next;
  }
  steps.push({ type: 'found', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Node ${deleteValue} not found in list` });
  return steps;
}

export function linkedListSearchSteps(nodes: LLNode[], searchValue: number): LLStep[] {
  const steps: LLStep[] = [];
  const ns = nodes.map(n => ({...n}));
  steps.push({ type: 'initial', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Searching for value ${searchValue} in the list` });
  let idx = 0;
  for (const node of ns) {
    steps.push({ type: 'compare', nodes: [...ns.map(n => ({...n}))], activeId: node.id, message: `[index ${idx}] Checking node ${node.value} — is it ${searchValue}?` });
    if (node.value === searchValue) {
      steps.push({ type: 'found', nodes: [...ns.map(n => ({...n}))], activeId: node.id, highlightIds: [node.id], message: `Found ${searchValue} at index ${idx} ✓` });
      return steps;
    }
    idx++;
  }
  steps.push({ type: 'found', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `${searchValue} not found in the list` });
  return steps;
}

export function linkedListReverseSteps(nodes: LLNode[]): LLStep[] {
  const steps: LLStep[] = [];
  const ns = nodes.map(n => ({...n}));
  steps.push({ type: 'initial', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Reversing the linked list — pointer-reversal technique` });
  let prevId: string | null = null;
  let currId: string | null = ns[0]?.id || null;
  while (currId) {
    const curr = ns.find(n => n.id === currId)!;
    const nextId = curr.next;
    steps.push({ type: 'pointer', nodes: [...ns.map(n => ({...n}))], activeId: currId, message: `At node ${curr.value}: reversing pointer → ${prevId ? ns.find(n => n.id === prevId)?.value : 'NULL'}` });
    curr.next = prevId;
    prevId = currId;
    currId = nextId;
    // Rebuild a display version with updated pointers
    const display = ns.map(n => ({...n}));
    steps.push({ type: 'insert', nodes: [...display.map(n => ({...n}))], activeId: prevId, message: `Pointer reversed. prev=${ns.find(n => n.id === prevId)?.value}, curr=${currId ? ns.find(n => n.id === currId)?.value : 'NULL'}` });
  }
  // Rebuild forward order based on reversed next pointers
  const reversed: LLNode[] = [];
  let rid: string | null = prevId;
  while (rid) {
    const n = ns.find(x => x.id === rid)!;
    reversed.push({...n});
    rid = n.next;
  }
  steps.push({ type: 'insert', nodes: reversed.map(n => ({...n})), activeId: null, message: `List fully reversed ✓ — new order: [${reversed.map(n => n.value).join(' → ')}]` });
  return steps;
}

export function linkedListInsertHeadSteps(nodes: LLNode[], newValue: number): LLStep[] {
  const steps: LLStep[] = [];
  const ns = nodes.map(n => ({...n}));
  steps.push({ type: 'initial', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Inserting ${newValue} at HEAD — O(1) operation` });
  const newId = `llh0`;
  const newNode: LLNode = { id: newId, value: newValue, next: ns[0]?.id || null };
  ns.unshift(newNode);
  steps.push({ type: 'insert', nodes: [...ns.map(n => ({...n}))], activeId: newId, message: `Created new node ${newValue}` });
  steps.push({ type: 'pointer', nodes: [...ns.map(n => ({...n}))], activeId: newId, message: `Set new node's next → old HEAD (${ns[1]?.value ?? 'NULL'})` });
  steps.push({ type: 'insert', nodes: [...ns.map(n => ({...n}))], activeId: newId, message: `HEAD = ${newValue} ✓ — Insert at head is O(1)` });
  return steps;
}

export function linkedListInsertAtIndexSteps(nodes: LLNode[], index: number, newValue: number): LLStep[] {
  const steps: LLStep[] = [];
  const ns = nodes.map(n => ({...n}));
  steps.push({ type: 'initial', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Inserting ${newValue} at index ${index}` });
  if (index === 0) return linkedListInsertHeadSteps(nodes, newValue);
  const newId = `lli0`;
  let currId: string | null = ns[0]?.id || null;
  for (let i = 0; i < index - 1 && currId; i++) {
    const curr = ns.find(n => n.id === currId)!;
    steps.push({ type: 'pointer', nodes: [...ns.map(n => ({...n}))], activeId: currId, message: `Traversing — at index ${i} (node ${curr.value}), need to reach index ${index - 1}` });
    currId = curr.next;
  }
  if (!currId) {
    steps.push({ type: 'found', nodes: [...ns.map(n => ({...n}))], activeId: null, message: `Index ${index} out of bounds` });
    return steps;
  }
  const prev = ns.find(n => n.id === currId)!;
  steps.push({ type: 'compare', nodes: [...ns.map(n => ({...n}))], activeId: currId, message: `Found insertion point after node ${prev.value}` });
  const newNode: LLNode = { id: newId, value: newValue, next: prev.next };
  const insertIdx = ns.findIndex(n => n.id === currId) + 1;
  ns.splice(insertIdx, 0, newNode);
  prev.next = newId;
  steps.push({ type: 'insert', nodes: [...ns.map(n => ({...n}))], activeId: newId, message: `Inserted ${newValue} at index ${index} ✓ — linked ${prev.value} → ${newValue} → ${newNode.next ? ns.find(n => n.id === newNode.next)?.value : 'NULL'}` });
  return steps;
}

// ─── BST EXTRA TRAVERSALS ─────────────────────────────────────────────────

export function bstPreorderSteps(nodes: BSTNode[]): BSTStep[] {
  const steps: BSTStep[] = [];
  const traversalOrder: string[] = [];
  const laid = buildBSTLayout([...nodes]);
  steps.push({ type: 'initial', activeNodeId: null, nodes: laid, message: 'Preorder Traversal: Root → Left → Right', traversalOrder: [] });
  function findRoot(ns: BSTNode[]): string | null {
    const childIds = new Set<string>();
    ns.forEach(n => { if (n.left) childIds.add(n.left); if (n.right) childIds.add(n.right); });
    return ns.find(n => !childIds.has(n.id))?.id || null;
  }
  function preorder(id: string | null) {
    if (!id) return;
    const node = nodes.find(n => n.id === id)!;
    traversalOrder.push(id);
    steps.push({ type: 'found', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Visiting ${node.value} (preorder — Root first)`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
    steps.push({ type: 'visit', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Going LEFT from ${node.value}`, traversalOrder: [...traversalOrder] });
    preorder(node.left);
    steps.push({ type: 'visit', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Going RIGHT from ${node.value}`, traversalOrder: [...traversalOrder] });
    preorder(node.right);
  }
  const root = findRoot(nodes);
  if (root) preorder(root);
  steps.push({ type: 'found', activeNodeId: null, nodes: buildBSTLayout([...nodes]), message: `Preorder complete: [${traversalOrder.map(id => nodes.find(n => n.id === id)?.value).join(' → ')}]`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
  return steps;
}

export function bstPostorderSteps(nodes: BSTNode[]): BSTStep[] {
  const steps: BSTStep[] = [];
  const traversalOrder: string[] = [];
  const laid = buildBSTLayout([...nodes]);
  steps.push({ type: 'initial', activeNodeId: null, nodes: laid, message: 'Postorder Traversal: Left → Right → Root', traversalOrder: [] });
  function findRoot(ns: BSTNode[]): string | null {
    const childIds = new Set<string>();
    ns.forEach(n => { if (n.left) childIds.add(n.left); if (n.right) childIds.add(n.right); });
    return ns.find(n => !childIds.has(n.id))?.id || null;
  }
  function postorder(id: string | null) {
    if (!id) return;
    const node = nodes.find(n => n.id === id)!;
    steps.push({ type: 'visit', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Going LEFT from ${node.value}`, traversalOrder: [...traversalOrder] });
    postorder(node.left);
    steps.push({ type: 'visit', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Going RIGHT from ${node.value}`, traversalOrder: [...traversalOrder] });
    postorder(node.right);
    traversalOrder.push(id);
    steps.push({ type: 'found', activeNodeId: id, nodes: buildBSTLayout([...nodes]), message: `Visiting ${node.value} (postorder — Root last)`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
  }
  const root = findRoot(nodes);
  if (root) postorder(root);
  steps.push({ type: 'found', activeNodeId: null, nodes: buildBSTLayout([...nodes]), message: `Postorder complete: [${traversalOrder.map(id => nodes.find(n => n.id === id)?.value).join(' → ')}]`, traversalOrder: [...traversalOrder], highlightIds: [...traversalOrder] });
  return steps;
}

export function bstSearchSteps(nodes: BSTNode[], searchValue: number): BSTStep[] {
  const steps: BSTStep[] = [];
  const laid = buildBSTLayout([...nodes]);
  steps.push({ type: 'initial', activeNodeId: null, nodes: laid, message: `Searching for ${searchValue} in BST`, traversalOrder: [] });
  function findRoot(ns: BSTNode[]): string | null {
    const childIds = new Set<string>();
    ns.forEach(n => { if (n.left) childIds.add(n.left); if (n.right) childIds.add(n.right); });
    return ns.find(n => !childIds.has(n.id))?.id || null;
  }
  let currId: string | null = findRoot(nodes);
  while (currId) {
    const node = nodes.find(n => n.id === currId)!;
    steps.push({ type: 'compare', activeNodeId: currId, nodes: buildBSTLayout([...nodes]), message: `Compare ${searchValue} with ${node.value}: ${searchValue === node.value ? 'FOUND!' : searchValue < node.value ? 'go LEFT' : 'go RIGHT'}` });
    if (searchValue === node.value) {
      steps.push({ type: 'found', activeNodeId: currId, nodes: buildBSTLayout([...nodes]), message: `Found ${searchValue} ✓ — O(log N) average search time`, traversalOrder: [], highlightIds: [currId] });
      return steps;
    }
    currId = searchValue < node.value ? node.left : node.right;
  }
  steps.push({ type: 'notfound', activeNodeId: null, nodes: buildBSTLayout([...nodes]), message: `${searchValue} not found in the BST` });
  return steps;
}

export function bstDeleteSteps(nodes: BSTNode[], deleteValue: number): BSTStep[] {
  const steps: BSTStep[] = [];
  const ns = nodes.map(n => ({...n}));
  const laid = buildBSTLayout([...ns]);
  steps.push({ type: 'initial', activeNodeId: null, nodes: laid, message: `Deleting ${deleteValue} from BST` });

  function findRoot(nds: BSTNode[]): string | null {
    const childIds = new Set<string>();
    nds.forEach(n => { if (n.left) childIds.add(n.left); if (n.right) childIds.add(n.right); });
    return nds.find(n => !childIds.has(n.id))?.id || null;
  }
  function findMin(nds: BSTNode[], id: string | null): BSTNode | null {
    let curr = nds.find(n => n.id === id) || null;
    while (curr?.left) curr = nds.find(n => n.id === curr!.left) || null;
    return curr;
  }
  function deleteNode(nds: BSTNode[], targetValue: number, currId: string | null): string | null {
    if (!currId) return null;
    const curr = nds.find(n => n.id === currId)!;
    steps.push({ type: 'compare', activeNodeId: currId, nodes: buildBSTLayout([...nds]), message: `Compare: ${targetValue} vs node ${curr.value} — go ${targetValue < curr.value ? 'LEFT' : targetValue > curr.value ? 'RIGHT' : 'DELETE here'}` });
    if (targetValue < curr.value) {
      curr.left = deleteNode(nds, targetValue, curr.left);
    } else if (targetValue > curr.value) {
      curr.right = deleteNode(nds, targetValue, curr.right);
    } else {
      if (!curr.left && !curr.right) {
        steps.push({ type: 'insert', activeNodeId: null, nodes: buildBSTLayout(nds.filter(n => n.id !== currId)), message: `Deleted leaf node ${curr.value} ✓` });
        const idx = nds.findIndex(n => n.id === currId);
        nds.splice(idx, 1);
        return null;
      } else if (!curr.left) {
        steps.push({ type: 'insert', activeNodeId: curr.right, nodes: buildBSTLayout([...nds]), message: `Node ${curr.value} has only right child — replace with right subtree` });
        const rightId = curr.right;
        const idx = nds.findIndex(n => n.id === currId);
        nds.splice(idx, 1);
        return rightId;
      } else if (!curr.right) {
        steps.push({ type: 'insert', activeNodeId: curr.left, nodes: buildBSTLayout([...nds]), message: `Node ${curr.value} has only left child — replace with left subtree` });
        const leftId = curr.left;
        const idx = nds.findIndex(n => n.id === currId);
        nds.splice(idx, 1);
        return leftId;
      } else {
        const inorderSucc = findMin(nds, curr.right);
        steps.push({ type: 'visit', activeNodeId: inorderSucc?.id || null, nodes: buildBSTLayout([...nds]), message: `Node ${curr.value} has two children. Inorder successor = ${inorderSucc?.value}` });
        if (inorderSucc) {
          curr.value = inorderSucc.value;
          curr.right = deleteNode(nds, inorderSucc.value, curr.right);
        }
      }
    }
    return currId;
  }

  const rootId = findRoot(ns);
  deleteNode(ns, deleteValue, rootId);
  steps.push({ type: 'found', activeNodeId: null, nodes: buildBSTLayout([...ns]), message: `Deletion of ${deleteValue} complete ✓`, traversalOrder: [], highlightIds: [] });
  return steps;
}

// ─── GRAPH EXTRAS ──────────────────────────────────────────────────────────

export interface WeightedEdge { source: string; target: string; weight: number; }

export function dijkstraSteps(nodes: GraphNode[], edges: WeightedEdge[], startId: string): GraphStep[] {
  const steps: GraphStep[] = [];
  const dist: Record<string, number> = {};
  const visited = new Set<string>();
  const prev: Record<string, string | null> = {};
  const adj = new Map<string, {id: string; weight: number}[]>();
  nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; adj.set(n.id, []); });
  dist[startId] = 0;
  edges.forEach(e => {
    adj.get(e.source)?.push({id: e.target, weight: e.weight});
    adj.get(e.target)?.push({id: e.source, weight: e.weight});
  });

  steps.push({ type: 'initial', visitedIds: [], activeId: startId, queueOrStack: [`${startId}(0)`], message: `Dijkstra from ${startId}. Dist=[${nodes.map(n => `${n.id}:${dist[n.id] === Infinity ? '∞' : dist[n.id]}`).join(', ')}]`, edgeHighlight: [] });

  const edgeHigh: [string, string][] = [];
  while (visited.size < nodes.length) {
    let u: string | null = null;
    let minD = Infinity;
    for (const n of nodes) {
      if (!visited.has(n.id) && dist[n.id] < minD) { minD = dist[n.id]; u = n.id; }
    }
    if (!u || dist[u] === Infinity) break;
    visited.add(u);
    steps.push({ type: 'visit', visitedIds: [...visited], activeId: u, queueOrStack: nodes.filter(n => !visited.has(n.id)).map(n => `${n.id}(${dist[n.id] === Infinity ? '∞' : dist[n.id]})`), message: `Processing ${u} (dist=${dist[u]}). Relaxing neighbors...`, edgeHighlight: [...edgeHigh] });
    for (const {id: v, weight: w} of (adj.get(u) || [])) {
      if (!visited.has(v)) {
        const newDist = dist[u] + w;
        if (newDist < dist[v]) {
          dist[v] = newDist;
          prev[v] = u;
          edgeHigh.push([u, v]);
          steps.push({ type: 'explore', visitedIds: [...visited], activeId: v, queueOrStack: nodes.filter(n => !visited.has(n.id)).map(n => `${n.id}(${dist[n.id] === Infinity ? '∞' : dist[n.id]})`), message: `Relaxed edge ${u}→${v}: dist[${v}] updated to ${newDist}`, edgeHighlight: [...edgeHigh] });
        }
      }
    }
  }
  steps.push({ type: 'complete', visitedIds: [...visited], activeId: null, queueOrStack: [], message: `Dijkstra done! Distances: [${nodes.map(n => `${n.id}:${dist[n.id] === Infinity ? '∞' : dist[n.id]}`).join(', ')}]`, edgeHighlight: [...edgeHigh] });
  return steps;
}

export function topoSortSteps(nodes: GraphNode[], edges: GraphEdge[]): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>();
  const stack: string[] = [];
  const edgeHigh: [string, string][] = [];
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => adj.get(e.source)?.push(e.target));

  steps.push({ type: 'initial', visitedIds: [], activeId: null, queueOrStack: [], message: `Topological Sort (DFS-based) — only valid for Directed Acyclic Graphs (DAG)`, edgeHighlight: [] });

  function dfs(id: string) {
    visited.add(id);
    steps.push({ type: 'visit', visitedIds: [...visited], activeId: id, queueOrStack: [...stack], message: `Visiting ${id}, recursing into neighbors...`, edgeHighlight: [...edgeHigh] });
    for (const nb of (adj.get(id) || [])) {
      if (!visited.has(nb)) {
        edgeHigh.push([id, nb]);
        steps.push({ type: 'explore', visitedIds: [...visited], activeId: nb, queueOrStack: [...stack], message: `Exploring edge ${id} → ${nb}`, edgeHighlight: [...edgeHigh] });
        dfs(nb);
      }
    }
    stack.unshift(id);
    steps.push({ type: 'backtrack', visitedIds: [...visited], activeId: id, queueOrStack: [...stack], message: `Finished ${id} — pushed to topo order. Current: [${stack.join(' → ')}]`, edgeHighlight: [...edgeHigh] });
  }
  for (const n of nodes) { if (!visited.has(n.id)) dfs(n.id); }
  steps.push({ type: 'complete', visitedIds: [...visited], activeId: null, queueOrStack: [...stack], message: `Topological Order: [${stack.join(' → ')}]`, edgeHighlight: [...edgeHigh] });
  return steps;
}

export function detectCycleSteps(nodes: GraphNode[], edges: GraphEdge[]): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();
  const edgeHigh: [string, string][] = [];
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => { adj.get(e.source)?.push(e.target); adj.get(e.target)?.push(e.source); });

  steps.push({ type: 'initial', visitedIds: [], activeId: null, queueOrStack: [], message: `Cycle Detection using DFS — checking for back edges`, edgeHighlight: [] });

  let cycleFound = false;
  function dfs(id: string, parentId: string | null): boolean {
    visited.add(id);
    recStack.add(id);
    steps.push({ type: 'visit', visitedIds: [...visited], activeId: id, queueOrStack: [...recStack], message: `Visiting ${id} — rec-stack: [${[...recStack].join(', ')}]`, edgeHighlight: [...edgeHigh] });
    for (const nb of (adj.get(id) || [])) {
      if (nb === parentId) continue;
      if (!visited.has(nb)) {
        edgeHigh.push([id, nb]);
        if (dfs(nb, id)) return true;
      } else if (recStack.has(nb)) {
        edgeHigh.push([id, nb]);
        steps.push({ type: 'explore', visitedIds: [...visited], activeId: nb, queueOrStack: [...recStack], message: `⚠️ CYCLE DETECTED! Back edge: ${id} → ${nb} (already in rec-stack)`, edgeHighlight: [...edgeHigh] });
        return true;
      }
    }
    recStack.delete(id);
    steps.push({ type: 'backtrack', visitedIds: [...visited], activeId: id, queueOrStack: [...recStack], message: `Backtracking from ${id} — no cycle here`, edgeHighlight: [...edgeHigh] });
    return false;
  }
  for (const n of nodes) {
    if (!visited.has(n.id)) {
      if (dfs(n.id, null)) { cycleFound = true; break; }
    }
  }
  steps.push({ type: 'complete', visitedIds: [...visited], activeId: null, queueOrStack: [], message: cycleFound ? `CYCLE FOUND in the graph!` : `No cycle detected — graph is acyclic ✓`, edgeHighlight: [...edgeHigh] });
  return steps;
}

// ─── STACK ─────────────────────────────────────────────────────────────────

export interface StackStep {
  type: 'initial' | 'push' | 'pop' | 'peek' | 'empty' | 'highlight';
  items: number[];
  activeIndex: number | null;
  message: string;
}

export function stackPushSteps(initial: number[], valuesToPush: number[]): StackStep[] {
  const steps: StackStep[] = [];
  const items = [...initial];
  steps.push({ type: 'initial', items: [...items], activeIndex: null, message: `Stack initialized with [${items.join(', ')}]. TOP is the last element.` });
  for (const v of valuesToPush) {
    steps.push({ type: 'highlight', items: [...items], activeIndex: null, message: `push(${v}): adding ${v} to the TOP of the stack` });
    items.push(v);
    steps.push({ type: 'push', items: [...items], activeIndex: items.length - 1, message: `${v} pushed. Stack size = ${items.length}. TOP = ${items[items.length - 1]}` });
  }
  return steps;
}

export function stackPopSteps(initial: number[]): StackStep[] {
  const steps: StackStep[] = [];
  const items = [...initial];
  steps.push({ type: 'initial', items: [...items], activeIndex: null, message: `Stack: [${items.join(', ')}]. Will pop items from TOP one at a time.` });
  while (items.length > 0) {
    const top = items[items.length - 1];
    steps.push({ type: 'peek', items: [...items], activeIndex: items.length - 1, message: `peek(): TOP element is ${top}` });
    items.pop();
    steps.push({ type: 'pop', items: [...items], activeIndex: null, message: `pop(): removed ${top}. Stack now: [${items.length ? items.join(', ') : 'empty'}]` });
    if (items.length === 0) steps.push({ type: 'empty', items: [], activeIndex: null, message: `Stack is EMPTY — underflow protection needed!` });
  }
  return steps;
}

export function stackPeekSteps(initial: number[]): StackStep[] {
  const steps: StackStep[] = [];
  const items = [...initial];
  steps.push({ type: 'initial', items: [...items], activeIndex: null, message: `Stack: [${items.join(', ')}]` });
  if (items.length === 0) {
    steps.push({ type: 'empty', items: [], activeIndex: null, message: `Cannot peek — stack is empty!` });
  } else {
    steps.push({ type: 'peek', items: [...items], activeIndex: items.length - 1, message: `peek(): TOP = ${items[items.length - 1]} (no removal)` });
    steps.push({ type: 'highlight', items: [...items], activeIndex: items.length - 1, message: `Stack unchanged. peek() is O(1).` });
  }
  return steps;
}

// ─── QUEUE ─────────────────────────────────────────────────────────────────

export interface QueueStep {
  type: 'initial' | 'enqueue' | 'dequeue' | 'peek' | 'highlight' | 'empty' | 'full';
  items: number[];
  front: number;   // index of front
  rear: number;    // index of rear (-1 if empty)
  capacity?: number;
  activeIndex: number | null;
  message: string;
  metadata?: Record<string, any>;
}

export function simpleQueueSteps(initial: number[], toEnqueue: number[]): QueueStep[] {
  const steps: QueueStep[] = [];
  const items = [...initial];
  steps.push({ type: 'initial', items: [...items], front: 0, rear: items.length - 1, activeIndex: null, message: `Queue: FRONT is left, REAR is right. FIFO — First In, First Out.` });
  for (const v of toEnqueue) {
    steps.push({ type: 'highlight', items: [...items], front: 0, rear: items.length - 1, activeIndex: null, message: `enqueue(${v}): add ${v} to REAR` });
    items.push(v);
    steps.push({ type: 'enqueue', items: [...items], front: 0, rear: items.length - 1, activeIndex: items.length - 1, message: `${v} enqueued at REAR. Queue: [${items.join(', ')}]` });
  }
  while (items.length > 0) {
    const f = items[0];
    steps.push({ type: 'peek', items: [...items], front: 0, rear: items.length - 1, activeIndex: 0, message: `dequeue(): FRONT = ${f}` });
    items.shift();
    steps.push({ type: 'dequeue', items: [...items], front: 0, rear: items.length - 1, activeIndex: null, message: `${f} dequeued from FRONT. Queue: [${items.length ? items.join(', ') : 'empty'}]` });
    if (items.length === 0) steps.push({ type: 'empty', items: [], front: 0, rear: -1, activeIndex: null, message: `Queue is EMPTY!` });
  }
  return steps;
}

export function circularQueueSteps(capacity: number, ops: {op: 'enqueue'|'dequeue'; val?: number}[]): QueueStep[] {
  const steps: QueueStep[] = [];
  const buf: (number | null)[] = new Array(capacity).fill(null);
  let front = -1, rear = -1, size = 0;
  steps.push({ type: 'initial', items: buf.map(x => x ?? 0), front, rear, capacity, activeIndex: null, message: `Circular Queue — capacity ${capacity}. Slots wrap around. front=${front}, rear=${rear}` });
  for (const {op, val} of ops) {
    if (op === 'enqueue' && val !== undefined) {
      if (size === capacity) {
        steps.push({ type: 'full', items: buf.map(x => x ?? 0), front, rear, capacity, activeIndex: null, message: `Queue FULL (size=${size}/${capacity}) — cannot enqueue ${val}!` });
      } else {
        rear = (rear + 1) % capacity;
        if (front === -1) front = 0;
        buf[rear] = val;
        size++;
        steps.push({ type: 'enqueue', items: buf.map(x => x ?? 0), front, rear, capacity, activeIndex: rear, message: `enqueue(${val}): rear moved to index ${rear} (wrap-around). size=${size}/${capacity}` });
      }
    } else if (op === 'dequeue') {
      if (size === 0) {
        steps.push({ type: 'empty', items: buf.map(x => x ?? 0), front, rear, capacity, activeIndex: null, message: `Queue EMPTY — cannot dequeue!` });
      } else {
        const removed = buf[front];
        buf[front] = null;
        if (front === rear) { front = -1; rear = -1; }
        else front = (front + 1) % capacity;
        size--;
        steps.push({ type: 'dequeue', items: buf.map(x => x ?? 0), front, rear, capacity, activeIndex: front === -1 ? null : front, message: `dequeue(): removed ${removed} from slot. front now at ${front}. size=${size}/${capacity}` });
      }
    }
  }
  return steps;
}

export interface DequeStep {
  type: 'initial' | 'pushFront' | 'pushBack' | 'popFront' | 'popBack' | 'peek' | 'empty' | 'highlight';
  items: number[];
  activeIndex: number | null;
  message: string;
}

export function dequeSteps(initial: number[], ops: {op: 'pushFront'|'pushBack'|'popFront'|'popBack'; val?: number}[]): DequeStep[] {
  const steps: DequeStep[] = [];
  const items = [...initial];
  steps.push({ type: 'initial', items: [...items], activeIndex: null, message: `Deque (Double-Ended Queue): insert/delete from BOTH ends. Current: [${items.join(', ')}]` });
  for (const {op, val} of ops) {
    if (op === 'pushFront' && val !== undefined) {
      items.unshift(val);
      steps.push({ type: 'pushFront', items: [...items], activeIndex: 0, message: `pushFront(${val}): added to FRONT. Deque: [${items.join(', ')}]` });
    } else if (op === 'pushBack' && val !== undefined) {
      items.push(val);
      steps.push({ type: 'pushBack', items: [...items], activeIndex: items.length - 1, message: `pushBack(${val}): added to BACK. Deque: [${items.join(', ')}]` });
    } else if (op === 'popFront') {
      if (items.length === 0) { steps.push({ type: 'empty', items: [], activeIndex: null, message: `popFront(): Deque is EMPTY!` }); continue; }
      const removed = items.shift()!;
      steps.push({ type: 'popFront', items: [...items], activeIndex: null, message: `popFront(): removed ${removed} from FRONT. Deque: [${items.join(', ')}]` });
    } else if (op === 'popBack') {
      if (items.length === 0) { steps.push({ type: 'empty', items: [], activeIndex: null, message: `popBack(): Deque is EMPTY!` }); continue; }
      const removed = items.pop()!;
      steps.push({ type: 'popBack', items: [...items], activeIndex: null, message: `popBack(): removed ${removed} from BACK. Deque: [${items.join(', ')}]` });
    }
  }
  return steps;
}

export interface HeapStep {
  type: 'initial' | 'insert' | 'heapify' | 'extract' | 'highlight' | 'done';
  heap: number[];
  activeIndex: number | null;
  swapIndices: [number, number] | null;
  message: string;
}

export function minHeapSteps(valuesToInsert: number[]): HeapStep[] {
  const steps: HeapStep[] = [];
  const heap: number[] = [];
  steps.push({ type: 'initial', heap: [], activeIndex: null, swapIndices: null, message: `Priority Queue (Min-Heap): parent ≤ children always. Visualized as a tree.` });
  for (const v of valuesToInsert) {
    heap.push(v);
    let idx = heap.length - 1;
    steps.push({ type: 'insert', heap: [...heap], activeIndex: idx, swapIndices: null, message: `insert(${v}): placed at index ${idx}. Now bubble-up (heapify-up)...` });
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      steps.push({ type: 'heapify', heap: [...heap], activeIndex: idx, swapIndices: null, message: `Compare heap[${idx}]=${heap[idx]} with parent heap[${parent}]=${heap[parent]}` });
      if (heap[idx] < heap[parent]) {
        steps.push({ type: 'heapify', heap: [...heap], activeIndex: idx, swapIndices: [idx, parent], message: `${heap[idx]} < ${heap[parent]}: swap!` });
        [heap[idx], heap[parent]] = [heap[parent], heap[idx]];
        steps.push({ type: 'heapify', heap: [...heap], activeIndex: parent, swapIndices: null, message: `Swapped. heap[${parent}]=${heap[parent]} now. Continuing bubble-up...` });
        idx = parent;
      } else {
        steps.push({ type: 'highlight', heap: [...heap], activeIndex: idx, swapIndices: null, message: `${heap[idx]} ≥ ${heap[parent]}: heap property satisfied ✓` });
        break;
      }
    }
  }
  // Now extract-min once
  if (heap.length > 0) {
    const min = heap[0];
    steps.push({ type: 'extract', heap: [...heap], activeIndex: 0, swapIndices: null, message: `extractMin(): removing root ${min} (minimum element)` });
    heap[0] = heap.pop()!;
    let idx = 0;
    steps.push({ type: 'extract', heap: [...heap], activeIndex: 0, swapIndices: null, message: `Moved last element ${heap[0]} to root. Now heapify-down...` });
    while (true) {
      const left = 2 * idx + 1, right = 2 * idx + 2;
      let smallest = idx;
      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
      if (smallest !== idx) {
        steps.push({ type: 'heapify', heap: [...heap], activeIndex: idx, swapIndices: [idx, smallest], message: `heap[${smallest}]=${heap[smallest]} < heap[${idx}]=${heap[idx]}: swap down` });
        [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
        idx = smallest;
      } else { break; }
    }
    steps.push({ type: 'done', heap: [...heap], activeIndex: null, swapIndices: null, message: `extractMin() done. Extracted: ${min}. Heap restored ✓` });
  }
  return steps;
}
