import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Sparkles, Loader2, RefreshCcw, ChevronDown, Terminal, Clock, Copy, Check, Trash2 } from 'lucide-react';
import { useAgentStream } from '@/hooks/useAgentStream';
import { AgentStream } from '@/components/agents/AgentStream';
import { GlowButton } from '@/components/ui/GlowButton';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Language Definitions ───
interface Language {
  key: string;
  name: string;
  monacoId: string;
  icon: string;
  defaultCode: string;
}

const LANGUAGES: Language[] = [
  {
    key: 'python', name: 'Python 3', monacoId: 'python', icon: '🐍',
    defaultCode: `# Python 3\ndef two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n\nn = int(input())\nnums = list(map(int, input().split()))\ntarget = int(input())\nprint(two_sum(nums, target))`
  },
  {
    key: 'java', name: 'Java', monacoId: 'java', icon: '☕',
    defaultCode: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("You entered: " + n);\n    }\n}`
  },
  {
    key: 'cpp', name: 'C++', monacoId: 'cpp', icon: '⚡',
    defaultCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    cout << "You entered: " << n << endl;\n    return 0;\n}`
  },
  {
    key: 'javascript', name: 'JavaScript', monacoId: 'javascript', icon: '🟨',
    defaultCode: `// JavaScript (Node.js)\nconst readline = require('readline');\nconst rl = readline.createInterface({ input: process.stdin });\n\nrl.on('line', (line) => {\n  console.log('You entered:', line);\n  rl.close();\n});`
  },
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000');

export default function IDEPage() {
  const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].defaultCode);
  const [output, setOutput] = useState('');
  const [outputMeta, setOutputMeta] = useState<{ time: string; status: string } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'input' | 'running'>('idle');
  const [stdinInput, setStdinInput] = useState('');
  const langRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Agent 4 Explainer
  const { content: explainerContent, isStreaming: isExplaining, startStream: startExplainer } = useAgentStream('/api/agent4/explain', {
    session_id: 'ide-session',
    code,
    language: language.monacoId,
  });

  // Load injected code from localStorage
  useEffect(() => {
    const passedCode = localStorage.getItem('ideCodeSetup');
    if (passedCode) {
      setCode(passedCode);
      localStorage.removeItem('ideCodeSetup');
    }
  }, []);

  // Close language menu on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setShowLangMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auto-focus input when phase changes to 'input'
  useEffect(() => {
    if (phase === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [phase]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setCode(lang.defaultCode);
    setShowLangMenu(false);
    setOutput('');
    setOutputMeta(null);
    setPhase('idle');
  };

  // Step 1: Click Run → show input prompt
  const handleRun = () => {
    setOutput('');
    setOutputMeta(null);
    setStdinInput('');
    setPhase('input');
  };

  // Step 2: Submit input → execute code
  const handleSubmitInput = async () => {
    setPhase('running');
    setIsRunning(true);

    try {
      const res = await fetch(`${API_BASE}/api/run-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: code,
          language: language.key,
          stdin: stdinInput,
        }),
      });

      if (!res.ok) {
        setOutput(`❌ Server error: ${res.status} ${res.statusText}`);
        setPhase('idle');
        return;
      }

      const result = await res.json();
      let outText = '';
      if (result.stderr) outText += result.stderr;
      if (result.stdout) outText += (outText ? '\n' : '') + result.stdout;
      if (!outText.trim()) outText = `(No output) — Status: ${result.status}`;

      setOutput(outText);
      setOutputMeta({ time: result.time, status: result.status });
    } catch (err: any) {
      setOutput(`❌ Connection error: ${err.message}\nIs the backend running at ${API_BASE}?`);
    } finally {
      setIsRunning(false);
      setPhase('idle');
    }
  };

  // Skip input (run without stdin)
  const handleSkipInput = async () => {
    setStdinInput('');
    setPhase('running');
    setIsRunning(true);

    try {
      const res = await fetch(`${API_BASE}/api/run-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: code,
          language: language.key,
          stdin: '',
        }),
      });

      if (!res.ok) {
        setOutput(`❌ Server error: ${res.status} ${res.statusText}`);
        setPhase('idle');
        return;
      }

      const result = await res.json();
      let outText = '';
      if (result.stderr) outText += result.stderr;
      if (result.stdout) outText += (outText ? '\n' : '') + result.stdout;
      if (!outText.trim()) outText = `(No output) — Status: ${result.status}`;

      setOutput(outText);
      setOutputMeta({ time: result.time, status: result.status });
    } catch (err: any) {
      setOutput(`❌ Connection error: ${err.message}\nIs the backend running at ${API_BASE}?`);
    } finally {
      setIsRunning(false);
      setPhase('idle');
    }
  };

  const handleReset = () => {
    setCode(language.defaultCode);
    setOutput('');
    setOutputMeta(null);
    setStdinInput('');
    setPhase('idle');
  };

  const handleCopyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col p-3 gap-3 overflow-hidden">

      {/* ─── Top Toolbar ─── */}
      <div className="flex items-center justify-between bg-bg-surface/80 backdrop-blur-md border border-bg-border rounded-xl px-4 py-2.5 shrink-0 relative z-50">
        <div className="flex items-center gap-3">
          {/* Language Selector */}
          <div ref={langRef} className="relative">
            <button
              onClick={() => setShowLangMenu(p => !p)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1d35] hover:bg-[#222650] rounded-lg text-sm font-semibold text-white transition-all border border-white/10 shadow-sm"
            >
              <span className="text-base">{language.icon}</span>
              <span>{language.name}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-text-muted transition-transform ${showLangMenu ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showLangMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full mt-1.5 left-0 w-52 bg-bg-surface border border-bg-border rounded-xl shadow-2xl overflow-hidden z-50"
                >
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.key}
                      onClick={() => handleLanguageChange(lang)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-all ${
                        lang.key === language.key
                          ? 'bg-accent-blue/15 text-accent-blue border-l-2 border-accent-blue'
                          : 'text-text-secondary hover:bg-bg-elevated hover:text-white border-l-2 border-transparent'
                      }`}
                    >
                      <span className="text-base">{lang.icon}</span>
                      <span className="font-medium">{lang.name}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Status */}
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-xs text-accent-emerald bg-accent-emerald/10 px-3 py-1.5 rounded-full font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Executing...
              </motion.div>
            ) : outputMeta ? (
              <motion.div key="meta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 text-xs">
                <span className={`px-2 py-0.5 rounded-md font-bold ${outputMeta.status === 'Accepted' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                  {outputMeta.status}
                </span>
                <span className="flex items-center gap-1 text-text-muted"><Clock className="w-3 h-3" />{outputMeta.time}s</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleReset} title="Reset code" className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded-lg transition-all">
            <RefreshCcw className="w-4 h-4" />
          </button>
          <GlowButton variant="emerald" onClick={handleRun} disabled={isRunning} className="py-2 px-4 flex items-center gap-2 text-sm">
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run
          </GlowButton>
          <GlowButton variant="violet" onClick={() => startExplainer()} className="py-2 px-4 flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4" /> Explain
          </GlowButton>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-3 min-h-0">

        {/* Left Column: Editor + Bottom Panels */}
        <div className="flex flex-col gap-3 min-h-0">

          {/* Code Editor */}
          <div className="flex-1 border border-bg-border rounded-xl overflow-hidden shadow-2xl min-h-0 relative bg-[#1e1e1e]">
            <div className="absolute top-0 left-0 right-0 h-8 bg-[#252526] border-b border-[#3c3c3c] flex items-center px-3 z-10 pointer-events-none select-none">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="ml-3 text-[11px] text-[#888] font-medium">
                main{language.key === 'python' ? '.py' : language.key === 'java' ? '.java' : language.key === 'cpp' ? '.cpp' : '.js'}
              </span>
            </div>
            <div className="pt-8 h-full">
              <Editor
                height="100%"
                language={language.monacoId}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || '')}
                options={{
                  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                  fontSize: 14,
                  lineHeight: 22,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 12 },
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  bracketPairColorization: { enabled: true },
                  renderLineHighlight: 'all',
                  suggestOnTriggerCharacters: true,
                  readOnly: false,
                  domReadOnly: false,
                }}
              />
            </div>
          </div>

          {/* Unified Terminal */}
          <div className="h-48 shrink-0 bg-[#0a0c14] border border-bg-border rounded-xl flex flex-col overflow-hidden">
            {/* Terminal Header */}
            <div className="bg-[#12152a] border-b border-bg-border px-3 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Terminal</span>
                {phase === 'input' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-400/10 text-cyan-400 font-semibold animate-pulse">
                    Awaiting Input
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {output && (
                  <>
                    <button onClick={handleCopyOutput} title="Copy output" className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-white transition-colors">
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => { setOutput(''); setOutputMeta(null); }} title="Clear" className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-white transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Terminal Body */}
            <div className="flex-1 overflow-y-auto p-3 font-mono text-sm leading-relaxed">
              {phase === 'input' ? (
                /* ─── Input Phase ─── */
                <div className="flex flex-col h-full">
                  <div className="text-text-muted text-xs mb-2">
                    <span className="text-emerald-400">$</span> Running {language.name}... Enter input below (or skip if none needed):
                  </div>
                  <textarea
                    ref={inputRef}
                    value={stdinInput}
                    onChange={e => setStdinInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && e.ctrlKey) {
                        e.preventDefault();
                        handleSubmitInput();
                      }
                    }}
                    placeholder="Type your input here... (Ctrl+Enter to submit)"
                    className="flex-1 bg-[#0d0f1a] border border-white/10 rounded-lg p-2 text-green-300 font-mono text-sm resize-none outline-none focus:border-cyan-400/40 placeholder:text-white/15 transition-colors"
                    spellCheck={false}
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={handleSubmitInput}
                      className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3" /> Submit & Run
                    </button>
                    <button
                      onClick={handleSkipInput}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-text-muted rounded-lg text-xs font-medium transition-colors"
                    >
                      Skip (no input)
                    </button>
                    <span className="text-[10px] text-text-muted ml-auto">Ctrl+Enter to submit</span>
                  </div>
                </div>
              ) : phase === 'running' ? (
                /* ─── Running Phase ─── */
                <div className="flex items-center gap-2 text-accent-emerald">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Compiling & executing...</span>
                </div>
              ) : output ? (
                /* ─── Output Phase ─── */
                <div className={`whitespace-pre-wrap ${
                  output.startsWith('❌') || outputMeta?.status === 'Compilation Error' || outputMeta?.status === 'Runtime Error'
                    ? 'text-red-400' : 'text-green-300'
                }`}>
                  {stdinInput && (
                    <div className="text-text-muted/50 text-xs mb-1 border-b border-white/5 pb-1">
                      <span className="text-cyan-400/50">stdin:</span> {stdinInput.split('\n').join(' | ')}
                    </div>
                  )}
                  {output}
                </div>
              ) : (
                /* ─── Idle Phase ─── */
                <div className="text-white/20 italic text-xs">
                  <span className="text-emerald-400/40">$</span> Press Run to execute your code...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: AI Explainer */}
        <div className="bg-bg-surface/60 backdrop-blur-sm border border-bg-border rounded-xl shadow-lg flex flex-col min-h-0 overflow-hidden">
          <div className="bg-bg-elevated/80 border-b border-bg-border px-4 py-3 flex items-center gap-2 shrink-0">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">AI Explainer</span>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            {!explainerContent && !isExplaining ? (
              <div className="h-full flex flex-col items-center justify-center text-text-secondary/40">
                <Sparkles className="w-10 h-10 mb-3" />
                <p className="text-center text-xs leading-relaxed">
                  Click <span className="text-violet-400 font-semibold">"Explain"</span> to get<br />AI-powered code analysis
                </p>
              </div>
            ) : (
              <AgentStream content={explainerContent} isStreaming={isExplaining} />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
