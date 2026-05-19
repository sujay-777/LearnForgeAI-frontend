import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, Settings2, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/GlowButton';
import {
  AlgorithmStep,
  bubbleSortSteps, selectionSortSteps, insertionSortSteps, mergeSortSteps, quickSortSteps
} from '@/utils/dsaAlgorithms';

const ALGORITHMS = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    timeO: 'O(N²)',
    spaceO: 'O(1)',
    stable: true,
    description: 'Compares adjacent pairs and swaps them if out of order. The largest "bubbles" to the end each pass.',
    fn: bubbleSortSteps,
    code: {
      python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):          # n passes
        for j in range(n-i-1): # shrinks each pass
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
    return arr`,
      java: `void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int tmp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = tmp;
            }
        }
    }
}`,
      cpp: `void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1])
                swap(arr[j], arr[j + 1]);
        }
    }
}`
    }
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    timeO: 'O(N²)',
    spaceO: 'O(1)',
    stable: false,
    description: 'Finds the minimum element repeatedly and places it at the beginning. In-place, not stable.',
    fn: selectionSortSteps,
    code: {
      python: `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        min_idx = i
        for j in range(i+1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`,
      java: `void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++)
            if (arr[j] < arr[minIdx]) minIdx = j;
        int tmp = arr[minIdx];
        arr[minIdx] = arr[i];
        arr[i] = tmp;
    }
}`,
      cpp: `void selectionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++)
            if (arr[j] < arr[minIdx]) minIdx = j;
        swap(arr[i], arr[minIdx]);
    }
}`
    }
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    timeO: 'O(N²)',
    spaceO: 'O(1)',
    stable: true,
    description: 'Builds a sorted array one element at a time, like sorting playing cards in your hands.',
    fn: insertionSortSteps,
    code: {
      python: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]  # shift right
            j -= 1
        arr[j + 1] = key         # insert
    return arr`,
      java: `void insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      cpp: `void insertionSort(vector<int>& arr) {
    for (int i = 1; i < arr.size(); i++) {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`
    }
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    timeO: 'O(N log N)',
    spaceO: 'O(N)',
    stable: true,
    description: 'Divide & Conquer. Splits array in half recursively, then merges sorted halves together.',
    fn: mergeSortSteps,
    code: {
      python: `def merge_sort(arr):
    if len(arr) <= 1: return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(l, r):
    result, i, j = [], 0, 0
    while i < len(l) and j < len(r):
        if l[i] <= r[j]: result.append(l[i]); i += 1
        else: result.append(r[j]); j += 1
    return result + l[i:] + r[j:]`,
      java: `void mergeSort(int[] arr, int l, int r) {
    if (l < r) {
        int m = (l + r) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        merge(arr, l, m, r);
    }
}
void merge(int[] arr, int l, int m, int r) {
    // copy to temp arrays, merge back
}`,
      cpp: `void mergeSort(vector<int>& arr, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    // merge arr[l..m] and arr[m+1..r]
}`
    }
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    timeO: 'O(N log N) avg',
    spaceO: 'O(log N)',
    stable: false,
    description: 'Picks a pivot, partitions elements around it, then recursively sorts both sides.',
    fn: quickSortSteps,
    code: {
      python: `def quick_sort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)

def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i+1], arr[high] = arr[high], arr[i+1]
    return i + 1`,
      java: `int partition(int[] arr, int lo, int hi) {
    int pivot = arr[hi], i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (arr[j] <= pivot) {
            i++;
            int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
    }
    int tmp = arr[i+1]; arr[i+1] = arr[hi]; arr[hi] = tmp;
    return i + 1;
}`,
      cpp: `int partition(vector<int>& arr, int lo, int hi) {
    int pivot = arr[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (arr[j] <= pivot) swap(arr[++i], arr[j]);
    swap(arr[i + 1], arr[hi]);
    return i + 1;
}`
    }
  }
];

const DEFAULT_ARRAY = [64, 34, 25, 12, 22, 11, 90, 45, 67, 38, 55, 73, 18, 42, 88];

const BAR_COLORS: Record<AlgorithmStep['type'], string> = {
  initial:   '#4F8EF7',
  compare:   '#F59E0B',
  swap:      '#F43F5E',
  update:    '#F43F5E',
  sorted:    '#10B981',
  highlight: '#8B5CF6',
  insert:    '#06B6D4',
  merge:     '#06B6D4',
  pivot:     '#F97316',
  pointer:   '#8B5CF6',
  visit:     '#10B981',
};

export function SortingVisualizer() {
  const [selectedAlgo, setSelectedAlgo] = useState(ALGORITHMS[0]);
  const [customInput, setCustomInput] = useState(DEFAULT_ARRAY.join(', '));
  const [array, setArray] = useState<number[]>(DEFAULT_ARRAY);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(400);
  const [codeTab, setCodeTab] = useState<'python' | 'java' | 'cpp'>('python');

  const recompute = useCallback((algo: typeof ALGORITHMS[0], arr: number[]) => {
    setIsPlaying(false);
    setCurrentStep(0);
    setSteps(algo.fn(arr));
  }, []);

  useEffect(() => { recompute(selectedAlgo, array); }, [array, selectedAlgo]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) { setIsPlaying(false); return; }
    const t = setTimeout(() => setCurrentStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [isPlaying, currentStep, steps.length, speed]);

  const handleCustomInput = () => {
    const parsed = customInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n) && n > 0 && n <= 999);
    if (parsed.length >= 2 && parsed.length <= 30) {
      setArray(parsed);
    }
  };

  const handleRandom = () => {
    const arr = Array.from({ length: 15 }, () => Math.floor(Math.random() * 90) + 10);
    setCustomInput(arr.join(', '));
    setArray(arr);
  };

  const step = steps[currentStep];
  const renderArray = step?.values || array;
  const maxVal = Math.max(...renderArray);

  const getBarColor = (idx: number): string => {
    if (!step) return '#4F8EF7';
    if ((step.sortedIndices || []).includes(idx) && !step.indices.includes(idx)) return '#10B981';
    if (step.indices.includes(idx)) return BAR_COLORS[step.type] || '#4F8EF7';
    return '#1E3A5F';
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Algorithm Selector */}
      <div className="flex gap-2 flex-wrap">
        {ALGORITHMS.map(algo => (
          <button
            key={algo.id}
            onClick={() => { setSelectedAlgo(algo); recompute(algo, array); }}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
              selectedAlgo.id === algo.id
                ? 'bg-accent-cyan/20 border-accent-cyan text-white'
                : 'bg-bg-elevated border-bg-border text-text-secondary hover:border-slate-500 hover:text-white'
            )}
          >
            {algo.name}
          </button>
        ))}
      </div>

      {/* Info Bar */}
      <div className="flex items-center gap-4 bg-bg-elevated border border-bg-border rounded-xl p-4">
        <div>
          <div className="text-white font-bold">{selectedAlgo.name}</div>
          <div className="text-text-secondary text-xs mt-0.5">{selectedAlgo.description}</div>
        </div>
        <div className="ml-auto flex gap-4 text-center">
          <div>
            <div className="text-accent-amber font-mono font-bold">{selectedAlgo.timeO}</div>
            <div className="text-text-muted text-xs">Time</div>
          </div>
          <div>
            <div className="text-accent-violet font-mono font-bold">{selectedAlgo.spaceO}</div>
            <div className="text-text-muted text-xs">Space</div>
          </div>
          <div>
            <div className={cn('font-bold', selectedAlgo.stable ? 'text-accent-emerald' : 'text-accent-rose')}>
              {selectedAlgo.stable ? 'Stable' : 'Unstable'}
            </div>
            <div className="text-text-muted text-xs">Sort</div>
          </div>
        </div>
      </div>

      {/* Visualizer Canvas */}
      <div className="bg-bg-surface border border-bg-border rounded-xl p-4 flex flex-col gap-4">
        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Input */}
          <input
            type="text"
            value={customInput}
            onChange={e => setCustomInput(e.target.value)}
            className="flex-1 min-w-[180px] bg-bg-elevated border border-bg-border rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-accent-blue outline-none"
            placeholder="e.g. 64, 34, 25, 12..."
          />
          <button onClick={handleCustomInput} className="px-3 py-1.5 bg-accent-blue/20 border border-accent-blue/40 text-accent-blue rounded-lg text-sm font-medium hover:bg-accent-blue/30 transition-colors">
            Apply
          </button>
          <button onClick={handleRandom} className="px-3 py-1.5 bg-bg-elevated border border-bg-border text-text-secondary rounded-lg text-sm hover:text-white transition-colors flex items-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" /> Random
          </button>
          <div className="h-6 w-px bg-bg-border" />
          <button onClick={() => { setIsPlaying(false); setCurrentStep(s => Math.max(0, s - 1)); }} className="p-1.5 rounded-lg hover:bg-white/10 text-text-secondary hover:text-white transition-colors">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => { if (currentStep >= steps.length - 1) { setCurrentStep(0); setTimeout(() => setIsPlaying(true), 50); } else setIsPlaying(!isPlaying); }}
            className={cn('p-2 rounded-lg transition-all', isPlaying ? 'bg-accent-cyan text-white' : 'bg-accent-cyan/20 text-accent-cyan hover:bg-accent-cyan/30')}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={() => { setIsPlaying(false); setCurrentStep(s => Math.min(s + 1, steps.length - 1)); }} className="p-1.5 rounded-lg hover:bg-white/10 text-text-secondary hover:text-white transition-colors">
            <SkipForward className="w-4 h-4" />
          </button>
          <div className="h-6 w-px bg-bg-border" />
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Settings2 className="w-3.5 h-3.5" />
            <input type="range" min="50" max="900" step="50" value={1000 - speed} onChange={e => setSpeed(1000 - parseInt(e.target.value))} className="w-20 accent-accent-cyan" />
          </div>
          <div className="text-xs text-text-muted font-mono ml-1">
            {currentStep + 1} / {steps.length}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent-blue to-accent-cyan transition-all duration-200 rounded-full"
            style={{ width: `${steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }}
          />
        </div>

        {/* Bar chart — fixed 220px tall, bars grow from bottom using absolute positioning */}
        <div className="relative px-2 bg-bg-elevated rounded-xl" style={{ height: 220 }}>
          <div className="flex items-end gap-1 h-full px-1 pt-2 pb-0">
            {renderArray.map((val, i) => {
              const BAR_HEIGHT = 196; // usable px (220 - top padding)
              const barPx = Math.max(4, Math.round((val / maxVal) * BAR_HEIGHT));
              const color = getBarColor(i);
              const isActive = step?.indices.includes(i);
              return (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center justify-end min-w-0 h-full"
                >
                  {renderArray.length <= 20 && (
                    <span
                      className="text-[9px] font-mono mb-0.5 block text-center"
                      style={{ color, opacity: 0.85 }}
                    >
                      {val}
                    </span>
                  )}
                  <div
                    className="w-full rounded-t transition-all"
                    style={{
                      height: barPx,
                      backgroundColor: color,
                      boxShadow: isActive ? `0 0 10px ${color}99` : 'none',
                      transitionDuration: '180ms',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 flex-wrap text-xs">
          {[['#4F8EF7','Default'],['#F59E0B','Comparing'],['#F43F5E','Swapping'],['#10B981','Sorted'],['#8B5CF6','Min/Pivot'],['#F97316','Pivot']].map(([c,l]) => (
            <div key={l} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} />
              <span className="text-text-secondary">{l}</span>
            </div>
          ))}
        </div>

        {/* Current step message */}
        {step && (
          <div className="bg-bg-elevated border border-bg-border rounded-lg px-4 py-2.5 flex items-center gap-3">
            <ChevronRight className="w-4 h-4 text-accent-cyan flex-shrink-0" />
            <span className="text-white text-sm font-medium">{step.message}</span>
          </div>
        )}
      </div>

      {/* Code Panel */}
      <div className="bg-bg-surface border border-bg-border rounded-xl overflow-hidden">
        <div className="flex border-b border-bg-border">
          {(['python', 'java', 'cpp'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => setCodeTab(lang)}
              className={cn(
                'px-5 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
                codeTab === lang
                  ? 'border-accent-cyan text-white bg-accent-cyan/5'
                  : 'border-transparent text-text-secondary hover:text-white'
              )}
            >
              {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </button>
          ))}
          <div className="ml-auto px-4 flex items-center text-xs text-text-muted">
            {selectedAlgo.name} • {selectedAlgo.timeO}
          </div>
        </div>
        <pre className="p-5 text-sm font-mono text-text-secondary overflow-x-auto leading-relaxed">
          <code>{selectedAlgo.code[codeTab]}</code>
        </pre>
      </div>
    </div>
  );
}
