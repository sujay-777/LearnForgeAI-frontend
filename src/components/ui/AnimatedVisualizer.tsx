import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Globe, Database, Cpu, Layers, Activity, ArrowRight, ArrowDown, Box, GitBranch, CheckCircle2, XCircle, Clock, Workflow, Network, Shield, Radio, Wifi } from 'lucide-react';

interface AnimatedVisualizerProps {
  type: string;
}

export function AnimatedVisualizer({ type }: AnimatedVisualizerProps) {
  if (type === 'event-loop') return <EventLoopAnimation />;
  if (type === 'dns') return <DNSAnimation />;
  if (type === 'virtual-dom') return <VirtualDOMAnimation />;
  if (type === 'http-flow') return <HTTPFlowAnimation />;
  if (type === 'promise-states') return <PromiseStateAnimation />;
  if (type === 'css-grid') return <CSSGridAnimation />;
  if (type === 'state-management') return <StateManagementAnimation />;
  if (type === 'docker') return <DockerAnimation />;
  if (type === 'cicd') return <CICDAnimation />;
  if (type === 'osi-model') return <OSIModelAnimation />;
  if (type === 'tcp-handshake') return <TCPHandshakeAnimation />;
  if (type === 'packet-journey') return <PacketJourneyAnimation />;
  if (type === 'subnetting') return <SubnettingAnimation />;
  // System Design animations
  if (type === 'scaling-basics') return <ScalingBasicsAnimation />;
  if (type === 'url-cache') return <URLCacheAnimation />;
  if (type === 'load-balancer') return <LoadBalancerAnimation />;
  if (type === 'cap-theorem') return <CAPTheoremAnimation />;
  if (type === 'sharding') return <ShardingAnimation />;
  if (type === 'os-process') return <OSProcessAnimation />;
  if (type === 'os-deadlock') return <OSDeadlockAnimation />;
  if (type === 'db-acid') return <DBAcidAnimation />;
  
  return <div className="p-4 bg-yellow-500/10 text-yellow-400 rounded-xl border border-yellow-500/50 text-sm">⚠ Animation <code className="font-mono bg-black/30 px-1 rounded">{type}</code> not found.</div>;
}

// ==========================================
// 1. EVENT LOOP ANIMATION
// ==========================================
function EventLoopAnimation() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 6);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const steps = [
    { stack: ['console.log("Start")'], webApi: [], queue: [], desc: "Synchronous code goes to Call Stack" },
    { stack: ['setTimeout(cb)'], webApi: [], queue: [], desc: "setTimeout goes to Call Stack" },
    { stack: [], webApi: ['Timer running (cb)'], queue: [], desc: "setTimeout offloaded to Web APIs (C++)" },
    { stack: ['console.log("End")'], webApi: ['Timer running (cb)'], queue: [], desc: "Next synchronous line executes immediately" },
    { stack: [], webApi: [], queue: ['cb()'], desc: "Timer finishes, callback pushed to Task Queue" },
    { stack: ['cb()'], webApi: [], queue: [], desc: "Event Loop moves cb() to EMPTY Call Stack" },
  ];
  const current = steps[step];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl -z-10" />
      <h3 className="text-white font-bold mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5 text-accent-cyan" /> JavaScript Event Loop
      </h3>
      <div className="text-sm font-medium text-accent-cyan mb-6 bg-accent-cyan/10 px-4 py-2 rounded-lg border border-accent-cyan/20 inline-block">
        {current.desc}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <AnimBox title="Call Stack" color="blue">
          <AnimatePresence>{current.stack.map((item, idx) => (
            <motion.div key={`${step}-s-${idx}`} initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 15 }}
              className="bg-blue-500/20 border border-blue-500/50 text-blue-100 px-3 py-2 rounded text-xs font-mono text-center">{item}</motion.div>
          ))}</AnimatePresence>
        </AnimBox>
        <AnimBox title="Web APIs" color="purple">
          <AnimatePresence>{current.webApi.map((item, idx) => (
            <motion.div key={`${step}-w-${idx}`} initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .5 }}
              className="bg-purple-500/20 border border-purple-500/50 text-purple-100 px-3 py-2 rounded text-xs font-mono text-center w-full">{item}</motion.div>
          ))}</AnimatePresence>
        </AnimBox>
        <AnimBox title="Task Queue" color="emerald">
          <AnimatePresence>{current.queue.map((item, idx) => (
            <motion.div key={`${step}-q-${idx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, y: -15 }}
              className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-100 px-3 py-2 rounded text-xs font-mono text-center w-full">{item}</motion.div>
          ))}</AnimatePresence>
        </AnimBox>
      </div>
    </div>
  );
}

function AnimBox({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const borderC = `border-${color}-500/30`;
  const textC = `text-${color}-400`;
  return (
    <div className="relative">
      <div className={`bg-[#151a2a] border ${borderC} rounded-xl h-40 p-4 flex flex-col justify-end gap-2 relative z-10`}>
        <h4 className={`absolute top-3 left-4 text-xs font-semibold ${textC} uppercase tracking-wider`}>{title}</h4>
        <div className="h-full flex flex-col justify-end gap-2 mt-6">{children}</div>
      </div>
    </div>
  );
}

// ==========================================
// 2. DNS ANIMATION
// ==========================================
function DNSAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 6), 1500); return () => clearInterval(t); }, []);

  const steps = [
    { active: 'client', msg: 'Browser needs IP for example.com' },
    { active: 'isp', msg: "ISP Recursion: Checking Root Servers" },
    { active: 'root', msg: "Root: Go to .COM TLD Server" },
    { active: 'tld', msg: "TLD: Go to Authoritative Server" },
    { active: 'auth', msg: "Auth: Found it! IP is 93.184.216.34" },
    { active: 'isp', msg: "ISP caches and returns IP to Client" },
  ];
  const current = steps[step];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border flex flex-col items-center rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
      <h3 className="text-white font-bold flex items-center gap-2 mb-2 self-start w-full"><Globe className="w-5 h-5 text-accent-blue" /> DNS Resolution Flow</h3>
      <p className="text-xs text-text-muted self-start mb-6">{current.msg}</p>
      <div className="w-full max-w-lg relative h-56 flex items-center justify-center">
        <DnsNode id="isp" label="ISP Resolver" icon={Database} currentActive={current.active} x={0} y={0} color="blue" />
        <DnsNode id="client" label="Your Laptop" icon={Cpu} currentActive={current.active} x={-170} y={70} color="emerald" />
        <DnsNode id="root" label="Root Server (.)" icon={Layers} currentActive={current.active} x={0} y={-90} color="red" />
        <DnsNode id="tld" label="TLD (.com)" icon={Server} currentActive={current.active} x={140} y={-45} color="orange" />
        <DnsNode id="auth" label="Auth Server" icon={Database} currentActive={current.active} x={170} y={70} color="purple" />
        <AnimatePresence mode="popLayout">
          <motion.div key={`packet-${step}`} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="absolute z-20 w-3 h-3 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.8)] bg-white"
            style={{ top: '50%', left: '50%', x: dnsX(current.active), y: dnsY(current.active) }}
          />
        </AnimatePresence>
      </div>
    </div>
  );
}

function dnsX(id: string) { return { client: -170, isp: 0, root: 0, tld: 140, auth: 170 }[id] ?? 0; }
function dnsY(id: string) { return { client: 70, isp: 0, root: -90, tld: -45, auth: 70 }[id] ?? 0; }

function DnsNode({ id, label, icon: Icon, currentActive, x, y, color }: any) {
  const isActive = currentActive === id;
  const colorClass: Record<string,string> = { blue: "border-blue-500/50 text-blue-400", emerald: "border-emerald-500/50 text-emerald-400",
    red: "border-red-500/50 text-red-400", orange: "border-orange-500/50 text-orange-400", purple: "border-purple-500/50 text-purple-400" };
  return (
    <div className={`absolute flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'scale-110 z-10' : 'scale-100 opacity-50 grayscale'}`}
      style={{ transform: `translate(${x}px, ${y}px)` }}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-black border ${colorClass[color]} shadow-xl relative`}>
        {isActive && <div className="absolute inset-0 bg-white/10 rounded-2xl animate-pulse" />}
        <Icon className="w-5 h-5" />
      </div>
      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/80 border ${colorClass[color]} whitespace-nowrap`}>{label}</span>
    </div>
  );
}

// ==========================================
// 3. VIRTUAL DOM ANIMATION
// ==========================================
function VirtualDOMAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 4), 1500); return () => clearInterval(t); }, []);
  const desc = ["1. State Changes: React creates a new Virtual DOM tree.", "2. Diffing: React compares V-DOM trees (Reconciliation).",
    "3. Batching: Changes are batched together.", "4. Painting: ONLY changed node re-renders in Real DOM."][step];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Layers className="w-5 h-5 text-accent-cyan" /> React Virtual DOM Diffing</h3>
      <p className="text-xs text-text-muted mb-6">{desc}</p>
      <div className="flex justify-around items-center h-40">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-bold text-blue-400 mb-1">Virtual DOM</span>
          <div className="w-9 h-9 rounded-full border border-blue-500/50 bg-blue-500/10" />
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full border border-blue-500/50 bg-blue-500/10" />
            <motion.div animate={{ backgroundColor: step < 2 ? "rgba(59,130,246,0.4)" : "rgba(59,130,246,0.1)", scale: step === 0 ? 1.2 : 1 }}
              className="w-7 h-7 rounded-full border-2 border-accent-cyan bg-blue-500/10 flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.3)]">
              {step < 2 && <span className="text-[8px] text-white">NEW</span>}
            </motion.div>
          </div>
        </div>
        <div className="flex flex-col items-center mx-3 relative">
          <motion.div animate={{ x: step === 1 ? [-15, 15, -15] : 0, opacity: step === 1 ? 1 : .2 }} transition={{ duration: 1, repeat: Infinity }}
            className="text-accent-cyan text-[9px] font-bold absolute -top-3 whitespace-nowrap">{'< DIFF >'}</motion.div>
          <div className="h-px w-14 bg-gradient-to-r from-blue-500/50 to-emerald-500/50" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-bold text-emerald-400 mb-1">Real DOM</span>
          <div className="w-9 h-9 rounded-full border border-emerald-500/50 bg-emerald-500/10" />
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full border border-emerald-500/50 bg-emerald-500/10" />
            <motion.div animate={{ backgroundColor: step === 3 ? "rgba(16,185,129,0.4)" : "rgba(16,185,129,0.1)", scale: step === 3 ? 1.2 : 1 }}
              className={`w-7 h-7 rounded-full border-2 ${step > 2 ? 'border-emerald-400' : 'border-emerald-500/50'} bg-emerald-500/10`} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. HTTP REQUEST/RESPONSE FLOW
// ==========================================
function HTTPFlowAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 5), 1800); return () => clearInterval(t); }, []);

  const phases = [
    { client: 'idle', server: 'idle', label: 'Client builds HTTP Request' },
    { client: 'sending', server: 'idle', label: 'POST /api/login with JSON body' },
    { client: 'waiting', server: 'processing', label: 'Server parses request, hits DB' },
    { client: 'waiting', server: 'responding', label: 'Server sends 200 OK + JWT Token' },
    { client: 'received', server: 'idle', label: 'Client receives Response, stores token' },
  ];
  const current = phases[step];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative overflow-hidden">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><ArrowRight className="w-5 h-5 text-accent-blue" /> HTTP Request / Response Cycle</h3>
      <p className="text-xs text-text-muted mb-6">{current.label}</p>
      <div className="flex items-center justify-between gap-6 h-32">
        <div className={`flex-1 rounded-xl border p-4 flex flex-col items-center justify-center transition-all duration-500 ${
          current.client === 'sending' ? 'border-blue-400 bg-blue-500/10 scale-105' :
          current.client === 'received' ? 'border-emerald-400 bg-emerald-500/10' : 'border-bg-border bg-[#151a2a]'}`}>
          <Cpu className="w-8 h-8 text-blue-400 mb-2" />
          <span className="text-xs font-bold text-blue-300">Client (Browser)</span>
          {current.client === 'sending' && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[10px] text-blue-300 mt-1">Sending...</motion.span>}
          {current.client === 'received' && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[10px] text-emerald-300 mt-1">200 OK ✓</motion.span>}
        </div>

        <div className="flex flex-col items-center gap-1 w-24 relative">
          <AnimatePresence>
            {(step === 1) && <motion.div key="req" initial={{x:-30,opacity:0}} animate={{x:30,opacity:1}} exit={{opacity:0}} transition={{duration:0.8}}
              className="w-6 h-3 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.6)]" />}
            {(step === 3) && <motion.div key="res" initial={{x:30,opacity:0}} animate={{x:-30,opacity:1}} exit={{opacity:0}} transition={{duration:0.8}}
              className="w-6 h-3 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.6)]" />}
          </AnimatePresence>
          <div className="h-px w-full bg-gradient-to-r from-blue-500/50 to-emerald-500/50" />
          <span className="text-[8px] text-text-muted">Network</span>
        </div>

        <div className={`flex-1 rounded-xl border p-4 flex flex-col items-center justify-center transition-all duration-500 ${
          current.server === 'processing' ? 'border-orange-400 bg-orange-500/10 scale-105' :
          current.server === 'responding' ? 'border-emerald-400 bg-emerald-500/10' : 'border-bg-border bg-[#151a2a]'}`}>
          <Server className="w-8 h-8 text-orange-400 mb-2" />
          <span className="text-xs font-bold text-orange-300">Server (Node.js)</span>
          {current.server === 'processing' && <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:1,ease:"linear"}} className="mt-1"><Clock className="w-3 h-3 text-orange-300" /></motion.div>}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. PROMISE STATE MACHINE
// ==========================================
function PromiseStateAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 4), 2000); return () => clearInterval(t); }, []);

  const states = [
    { state: 'pending', desc: 'Promise created. Async operation starts.' },
    { state: 'pending', desc: 'Waiting for network response...' },
    { state: 'fulfilled', desc: 'Resolved! .then() callback fires.' },
    { state: 'rejected', desc: 'Error! .catch() callback fires.' },
  ];
  const current = states[step];
  const colors: Record<string,string> = { pending: 'border-yellow-500 text-yellow-400 bg-yellow-500/10', fulfilled: 'border-emerald-500 text-emerald-400 bg-emerald-500/10', rejected: 'border-red-500 text-red-400 bg-red-500/10' };

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Workflow className="w-5 h-5 text-yellow-400" /> Promise Lifecycle</h3>
      <p className="text-xs text-text-muted mb-6">{current.desc}</p>
      <div className="flex items-center justify-center gap-4">
        {['pending', 'fulfilled', 'rejected'].map((s) => (
          <motion.div key={s} animate={{ scale: current.state === s ? 1.15 : 0.9, opacity: current.state === s ? 1 : 0.3 }} transition={{ type: 'spring' }}
            className={`px-6 py-4 rounded-xl border-2 font-bold text-sm uppercase tracking-wider flex items-center gap-2 ${colors[s]}`}>
            {s === 'pending' && <Clock className="w-4 h-4" />}
            {s === 'fulfilled' && <CheckCircle2 className="w-4 h-4" />}
            {s === 'rejected' && <XCircle className="w-4 h-4" />}
            {s}
          </motion.div>
        ))}
      </div>
      <div className="flex justify-center mt-4 gap-8">
        <motion.div animate={{ opacity: step === 2 ? 1 : 0.15 }} className="text-xs text-emerald-400 font-mono">.then(data)</motion.div>
        <motion.div animate={{ opacity: step === 3 ? 1 : 0.15 }} className="text-xs text-red-400 font-mono">.catch(err)</motion.div>
      </div>
    </div>
  );
}

// ==========================================
// 6. CSS GRID ANIMATION
// ==========================================
function CSSGridAnimation() {
  const [mode, setMode] = useState<'grid'|'flex'>('grid');
  useEffect(() => { const t = setInterval(() => setMode(p => p === 'grid' ? 'flex' : 'grid'), 3000); return () => clearInterval(t); }, []);

  const gridItems = ['Header', 'Sidebar', 'Main', 'Footer'];
  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Layers className="w-5 h-5 text-purple-400" /> CSS Grid vs Flexbox</h3>
      <p className="text-xs text-text-muted mb-4">Currently showing: <span className="text-white font-bold">{mode === 'grid' ? 'CSS Grid (2D)' : 'Flexbox (1D)'}</span></p>
      <motion.div layout className={mode === 'grid' ? 'grid grid-cols-2 grid-rows-2 gap-3 h-40' : 'flex gap-3 h-40'}>
        {gridItems.map((item, i) => (
          <motion.div key={item} layout transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`rounded-xl border flex items-center justify-center text-xs font-bold ${
              i === 0 ? 'border-blue-500/50 bg-blue-500/10 text-blue-300' + (mode === 'grid' ? ' col-span-2' : '') :
              i === 3 ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' + (mode === 'grid' ? ' col-span-2' : '') :
              i === 1 ? 'border-purple-500/50 bg-purple-500/10 text-purple-300' :
              'border-orange-500/50 bg-orange-500/10 text-orange-300'
            } ${mode === 'flex' ? 'flex-1' : ''}`}>
            {item}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

// ==========================================
// 7. STATE MANAGEMENT (Context vs Redux vs Zustand)
// ==========================================
function StateManagementAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 3), 2500); return () => clearInterval(t); }, []);

  const methods = [
    { name: 'Context API', desc: 'Provider wraps tree. ALL consumers re-render on change.', color: 'blue', rerender: [true, true, true] },
    { name: 'Redux', desc: 'Central Store + Dispatch Actions. Connected components update.', color: 'purple', rerender: [false, true, false] },
    { name: 'Zustand', desc: 'Hook-based slices. ONLY subscribers of changed slice re-render.', color: 'emerald', rerender: [false, false, true] },
  ];
  const current = methods[step];
  const textMap: Record<string,string> = { blue: 'text-blue-400', purple: 'text-purple-400', emerald: 'text-emerald-400' };

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Database className="w-5 h-5 text-purple-400" /> State Management Comparison</h3>
      <p className="text-xs text-text-muted mb-1">Active: <span className={`font-bold ${textMap[current.color]}`}>{current.name}</span></p>
      <p className="text-xs text-text-muted mb-6">{current.desc}</p>
      <div className="flex gap-3 justify-center">
        {['ComponentA', 'ComponentB', 'ComponentC'].map((comp, i) => (
          <motion.div key={comp} animate={{ scale: current.rerender[i] ? 1.1 : 1, borderColor: current.rerender[i] ? '#f59e0b' : 'rgba(255,255,255,0.1)' }}
            transition={{ type: 'spring' }}
            className={`flex-1 rounded-xl border-2 p-4 flex flex-col items-center gap-2 bg-[#151a2a]`}>
            <span className="text-xs font-mono text-white/80">{comp}</span>
            {current.rerender[i] ? (
              <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[10px] text-yellow-400 font-bold">Re-rendering ⚡</motion.span>
            ) : (
              <span className="text-[10px] text-text-muted">Idle</span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 8. DOCKER CONTAINER ANIMATION
// ==========================================
function DockerAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 5), 1800); return () => clearInterval(t); }, []);

  const layers = ['FROM node:18-alpine', 'COPY package.json .', 'RUN npm install', 'COPY . .', 'CMD ["npm","start"]'];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Box className="w-5 h-5 text-blue-400" /> Docker Image Layer Building</h3>
      <p className="text-xs text-text-muted mb-6">Building layer {step + 1} of {layers.length}: <code className="text-accent-cyan">{layers[step]}</code></p>
      <div className="flex flex-col-reverse gap-2 max-w-sm mx-auto">
        {layers.map((layer, i) => (
          <motion.div key={layer} initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: i <= step ? 1 : 0.15, x: 0, scale: i === step ? 1.05 : 1 }}
            transition={{ delay: i * 0.05 }}
            className={`px-4 py-2.5 rounded-lg border text-xs font-mono flex items-center gap-2 transition-colors ${
              i < step ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' :
              i === step ? 'border-blue-400 bg-blue-500/20 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.2)]' :
              'border-bg-border bg-[#151a2a] text-text-muted'
            }`}>
            {i < step ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> :
              i === step ? <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:1,ease:"linear"}}><Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" /></motion.div> :
              <div className="w-3.5 h-3.5 rounded-full border border-text-muted shrink-0" />}
            {layer}
            {i < step && <span className="ml-auto text-[9px] text-emerald-500">CACHED ✓</span>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 9. CI/CD PIPELINE ANIMATION
// ==========================================
function CICDAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 6), 1500); return () => clearInterval(t); }, []);

  const stages = [
    { name: 'Push Code', icon: GitBranch, color: 'blue' },
    { name: 'Lint & Test', icon: CheckCircle2, color: 'purple' },
    { name: 'Build', icon: Box, color: 'orange' },
    { name: 'Containerize', icon: Box, color: 'cyan' },
    { name: 'Deploy', icon: Server, color: 'emerald' },
    { name: 'Live ✓', icon: Globe, color: 'emerald' },
  ];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative overflow-hidden">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><GitBranch className="w-5 h-5 text-emerald-400" /> CI/CD Pipeline</h3>
      <p className="text-xs text-text-muted mb-6">Stage: <span className="text-white font-bold">{stages[step].name}</span></p>
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {stages.map((stage, i) => {
          const Icon = stage.icon;
          const isActive = i === step;
          const isDone = i < step;
          return (
            <div key={stage.name} className="flex items-center gap-2 shrink-0">
              <motion.div animate={{ scale: isActive ? 1.15 : 1, opacity: isDone || isActive ? 1 : 0.3 }}
                transition={{ type: 'spring' }}
                className={`w-14 h-14 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 ${
                  isDone ? 'border-emerald-500 bg-emerald-500/10' :
                  isActive ? 'border-white bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.15)]' :
                  'border-bg-border bg-[#151a2a]'
                }`}>
                {isDone ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-text-muted'}`} />}
                <span className={`text-[7px] font-bold ${isDone ? 'text-emerald-400' : isActive ? 'text-white' : 'text-text-muted'}`}>{stage.name}</span>
              </motion.div>
              {i < stages.length - 1 && (
                <div className={`w-6 h-0.5 ${isDone ? 'bg-emerald-500' : 'bg-bg-border'} transition-colors`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// 10. OSI MODEL ANIMATION
// ==========================================
function OSIModelAnimation() {
  const [activeLayer, setActiveLayer] = useState(0);
  useEffect(() => { const t = setInterval(() => setActiveLayer(p => (p + 1) % 7), 2000); return () => clearInterval(t); }, []);

  const layers = [
    { name: 'Application', color: 'blue', protocol: 'HTTP, DNS, FTP', pdu: 'Data', icon: Globe },
    { name: 'Presentation', color: 'indigo', protocol: 'SSL/TLS, JPEG', pdu: 'Data', icon: Layers },
    { name: 'Session', color: 'violet', protocol: 'NetBIOS, RPC', pdu: 'Data', icon: Workflow },
    { name: 'Transport', color: 'cyan', protocol: 'TCP, UDP', pdu: 'Segment', icon: Activity },
    { name: 'Network', color: 'emerald', protocol: 'IP, ICMP', pdu: 'Packet', icon: Network },
    { name: 'Data Link', color: 'amber', protocol: 'Ethernet, Wi-Fi', pdu: 'Frame', icon: Wifi },
    { name: 'Physical', color: 'red', protocol: 'Cables, Radio', pdu: 'Bits', icon: Radio },
  ];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl -z-10" />
      <h3 className="text-white font-bold mb-2 flex items-center gap-2">
        <Layers className="w-5 h-5 text-accent-cyan" /> OSI 7-Layer Model
      </h3>
      <p className="text-xs text-text-muted mb-6">Data flows <span className="text-accent-cyan font-semibold">down</span> the stack at sender, <span className="text-emerald-400 font-semibold">up</span> at receiver</p>
      <div className="flex flex-col gap-1.5 max-w-lg mx-auto">
        {layers.map((layer, i) => {
          const isActive = i === activeLayer;
          const Icon = layer.icon;
          const colorMap: Record<string, string> = {
            blue: 'border-blue-500/50 bg-blue-500/15 text-blue-300',
            indigo: 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300',
            violet: 'border-violet-500/50 bg-violet-500/15 text-violet-300',
            cyan: 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300',
            emerald: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300',
            amber: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
            red: 'border-red-500/50 bg-red-500/15 text-red-300',
          };
          return (
            <motion.div
              key={layer.name}
              animate={{ scale: isActive ? 1.03 : 1, opacity: isActive ? 1 : 0.4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all ${colorMap[layer.color]} ${
                isActive ? 'shadow-lg' : ''
              }`}
            >
              <span className="text-xs font-bold w-4 text-right opacity-60">{7 - i}</span>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-bold flex-1">{layer.name}</span>
              {isActive && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
                  <span className="text-[10px] font-mono bg-black/30 px-2 py-0.5 rounded">{layer.protocol}</span>
                  <span className="text-[10px] font-semibold bg-white/10 px-2 py-0.5 rounded">PDU: {layer.pdu}</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
      {activeLayer < 6 && (
        <div className="flex justify-center mt-3">
          <motion.div animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
            <ArrowDown className="w-5 h-5 text-accent-cyan/50" />
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 11. TCP HANDSHAKE ANIMATION
// ==========================================
function TCPHandshakeAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 6), 1800); return () => clearInterval(t); }, []);

  const steps = [
    { from: 'client', label: 'SYN (seq=100)', desc: 'Client initiates connection', color: 'blue' },
    { from: 'server', label: 'SYN-ACK (seq=300, ack=101)', desc: 'Server acknowledges & sends own SYN', color: 'emerald' },
    { from: 'client', label: 'ACK (ack=301)', desc: 'Client acknowledges → ESTABLISHED!', color: 'cyan' },
    { from: 'both', label: 'Data Transfer', desc: '🔗 Full-duplex communication active', color: 'purple' },
    { from: 'client', label: 'FIN (seq=500)', desc: 'Client initiates teardown', color: 'amber' },
    { from: 'server', label: 'FIN-ACK + FIN', desc: 'Server acknowledges & closes → CLOSED', color: 'red' },
  ];
  const current = steps[step];
  const stateClient = step < 3 ? ['CLOSED', 'SYN_SENT', 'ESTABLISHED', 'ESTABLISHED', 'FIN_WAIT', 'TIME_WAIT'][step] : ['ESTABLISHED', 'FIN_WAIT', 'TIME_WAIT'][step - 3];
  const stateServer = step < 3 ? ['LISTEN', 'SYN_RCVD', 'ESTABLISHED', 'ESTABLISHED', 'CLOSE_WAIT', 'CLOSED'][step] : ['ESTABLISHED', 'CLOSE_WAIT', 'CLOSED'][step - 3];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative overflow-hidden">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2"><Shield className="w-5 h-5 text-accent-cyan" /> TCP Three-Way Handshake</h3>
      <p className="text-xs text-text-muted mb-6">{current.desc}</p>
      <div className="flex items-stretch justify-between gap-4 h-36">
        {/* Client */}
        <div className={`flex-1 rounded-xl border p-4 flex flex-col items-center justify-center transition-all duration-500 ${
          current.from === 'client' || current.from === 'both' ? 'border-blue-400 bg-blue-500/10 scale-105' : 'border-bg-border bg-[#151a2a]'}`}>
          <Cpu className="w-7 h-7 text-blue-400 mb-2" />
          <span className="text-xs font-bold text-blue-300">Client</span>
          <span className="text-[9px] mt-1 px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">{stateClient}</span>
        </div>

        {/* Arrow / Packet */}
        <div className="flex flex-col items-center justify-center w-32 relative">
          <AnimatePresence>
            <motion.div
              key={`pkt-${step}`}
              initial={{ x: current.from === 'client' ? -40 : current.from === 'server' ? 40 : 0, opacity: 0 }}
              animate={{ x: current.from === 'client' ? 40 : current.from === 'server' ? -40 : 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className={`px-2 py-1 rounded text-[9px] font-mono font-bold ${
                current.color === 'blue' ? 'bg-blue-500/30 text-blue-200 shadow-[0_0_10px_rgba(59,130,246,0.3)]' :
                current.color === 'emerald' ? 'bg-emerald-500/30 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.3)]' :
                current.color === 'cyan' ? 'bg-cyan-500/30 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.3)]' :
                current.color === 'purple' ? 'bg-purple-500/30 text-purple-200' :
                current.color === 'amber' ? 'bg-amber-500/30 text-amber-200' :
                'bg-red-500/30 text-red-200'
              }`}
            >
              {current.label}
            </motion.div>
          </AnimatePresence>
          <div className="h-px w-full bg-gradient-to-r from-blue-500/50 to-emerald-500/50 mt-2" />
        </div>

        {/* Server */}
        <div className={`flex-1 rounded-xl border p-4 flex flex-col items-center justify-center transition-all duration-500 ${
          current.from === 'server' || current.from === 'both' ? 'border-emerald-400 bg-emerald-500/10 scale-105' : 'border-bg-border bg-[#151a2a]'}`}>
          <Server className="w-7 h-7 text-emerald-400 mb-2" />
          <span className="text-xs font-bold text-emerald-300">Server</span>
          <span className="text-[9px] mt-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">{stateServer}</span>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 12. PACKET JOURNEY ANIMATION
// ==========================================
function PacketJourneyAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 5), 1800); return () => clearInterval(t); }, []);

  const layers = [
    { name: 'Application', add: 'HTTP Header + Payload', pdu: 'Data', color: 'blue' },
    { name: 'Transport', add: '+ TCP Header (Ports)', pdu: 'Segment', color: 'cyan' },
    { name: 'Network', add: '+ IP Header (IPs)', pdu: 'Packet', color: 'emerald' },
    { name: 'Data Link', add: '+ MAC Header + CRC', pdu: 'Frame', color: 'amber' },
    { name: 'Physical', add: '→ Electrical Signals', pdu: 'Bits', color: 'red' },
  ];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2">
        <ArrowDown className="w-5 h-5 text-accent-cyan" /> Data Encapsulation Journey
      </h3>
      <p className="text-xs text-text-muted mb-6">Watch data get wrapped with headers as it travels down the stack</p>
      <div className="flex flex-col gap-2 max-w-md mx-auto">
        {layers.map((layer, i) => {
          const isActive = i === step;
          const isDone = i < step;
          const colorMap: Record<string, string> = {
            blue: 'border-blue-500', cyan: 'border-cyan-500', emerald: 'border-emerald-500', amber: 'border-amber-500', red: 'border-red-500'
          };
          const bgMap: Record<string, string> = {
            blue: 'bg-blue-500/15', cyan: 'bg-cyan-500/15', emerald: 'bg-emerald-500/15', amber: 'bg-amber-500/15', red: 'bg-red-500/15'
          };
          return (
            <motion.div
              key={layer.name}
              animate={{ scale: isActive ? 1.04 : 1, opacity: isDone || isActive ? 1 : 0.3 }}
              transition={{ type: 'spring' }}
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all ${
                isActive ? `${colorMap[layer.color]} ${bgMap[layer.color]} shadow-lg` :
                isDone ? `${colorMap[layer.color]}/30 ${bgMap[layer.color]}` :
                'border-bg-border bg-[#151a2a]'
              }`}
            >
              <div className="flex items-center gap-3">
                {isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> :
                  isActive ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}><Clock className="w-4 h-4 text-white" /></motion.div> :
                  <div className="w-4 h-4 rounded-full border border-white/20" />}
                <span className={`text-sm font-bold ${isDone || isActive ? 'text-white' : 'text-text-muted'}`}>{layer.name}</span>
              </div>
              {(isDone || isActive) && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-text-muted">{layer.add}</span>
                  <span className="text-[9px] font-bold bg-white/10 px-1.5 py-0.5 rounded text-white">{layer.pdu}</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// 13. SUBNETTING ANIMATION
// ==========================================
function SubnettingAnimation() {
  const [cidr, setCidr] = useState(24);
  useEffect(() => {
    const t = setInterval(() => setCidr(p => {
      if (p >= 30) return 24;
      return p + 1;
    }), 2500);
    return () => clearInterval(t);
  }, []);

  const hostBits = 32 - cidr;
  const totalIPs = Math.pow(2, hostBits);
  const usableHosts = Math.max(0, totalIPs - 2);
  const numSubnets = Math.pow(2, cidr - 24);

  // Build binary representation
  const mask = '1'.repeat(cidr) + '0'.repeat(32 - cidr);
  const maskOctets = [mask.slice(0,8), mask.slice(8,16), mask.slice(16,24), mask.slice(24,32)];
  const decimalMask = maskOctets.map(o => parseInt(o, 2));

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-2">
        <Network className="w-5 h-5 text-emerald-400" /> Subnetting Visualizer
      </h3>
      <p className="text-xs text-text-muted mb-6">Watch how changing CIDR affects network capacity</p>

      {/* IP Address with bit highlighting */}
      <div className="mb-4 text-center">
        <span className="text-lg font-mono text-white">192.168.1.0</span>
        <motion.span key={cidr} initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-lg font-mono text-accent-cyan font-bold">/{cidr}</motion.span>
      </div>

      {/* Binary mask visualization */}
      <div className="flex justify-center gap-1 mb-6 font-mono text-xs">
        {mask.split('').map((bit, i) => (
          <motion.span
            key={i}
            animate={{ color: bit === '1' ? '#22d3ee' : '#ef4444', scale: i === cidr - 1 || i === cidr ? 1.3 : 1 }}
            className="w-3 text-center font-bold"
          >
            {bit}
          </motion.span>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Subnet Mask', value: decimalMask.join('.'), color: 'text-cyan-300' },
          { label: 'Total IPs', value: totalIPs.toLocaleString(), color: 'text-blue-300' },
          { label: 'Usable Hosts', value: usableHosts.toLocaleString(), color: 'text-emerald-300' },
          { label: 'Subnets from /24', value: cidr >= 24 ? numSubnets.toString() : 'N/A', color: 'text-amber-300' },
        ].map(stat => (
          <motion.div key={stat.label} layout className="bg-[#151a2a] border border-bg-border rounded-xl p-3 text-center">
            <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1 font-semibold">{stat.label}</div>
            <motion.div key={`${stat.label}-${cidr}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
              className={`text-base font-bold font-mono ${stat.color}`}>{stat.value}</motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 14. SCALING BASICS ANIMATION  (System Design)
// ==========================================
function ScalingBasicsAnimation() {
  const [mode, setMode] = useState<'vertical' | 'horizontal'>('vertical');
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setStep(p => {
        const next = (p + 1) % 8;
        if (next === 0) setMode(m => m === 'vertical' ? 'horizontal' : 'vertical');
        return next;
      });
    }, 900);
    return () => clearInterval(t);
  }, []);

  const serverCount = mode === 'vertical' ? 1 : Math.min(4, 1 + Math.floor(step / 2));
  const cpuLevel = mode === 'vertical' ? Math.min(100, 20 + step * 11) : 30;

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-accent-blue/5 rounded-full blur-3xl -z-10" />
      <h3 className="text-white font-bold flex items-center gap-2 mb-1">
        <Server className="w-5 h-5 text-accent-cyan" /> Scaling Strategies
      </h3>
      <p className="text-xs text-text-muted mb-6">
        Currently: <span className={`font-bold ${mode === 'vertical' ? 'text-orange-400' : 'text-emerald-400'}`}>
          {mode === 'vertical' ? '⬆ Vertical (Scale Up)' : '➡ Horizontal (Scale Out)'}
        </span>
      </p>

      {mode === 'vertical' ? (
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-36 rounded-xl border-2 border-orange-400 bg-orange-500/10 p-4 flex flex-col items-center gap-2 shadow-[0_0_20px_rgba(251,146,60,0.2)]">
            <Server className="w-10 h-10 text-orange-300" />
            <span className="text-xs font-bold text-orange-300">Single Big Server</span>
            <div className="w-full bg-black/40 rounded-full h-3 overflow-hidden">
              <motion.div
                animate={{ width: `${cpuLevel}%` }}
                className={`h-full rounded-full transition-all ${cpuLevel > 80 ? 'bg-red-500' : cpuLevel > 50 ? 'bg-orange-400' : 'bg-emerald-500'}`}
              />
            </div>
            <span className="text-[10px] text-text-muted">CPU: {cpuLevel}%</span>
          </div>
          {cpuLevel > 80 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 font-semibold bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/30">
              ⚠ Approaching physical limit!
            </motion.div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <div className="px-3 py-2 rounded-lg bg-accent-blue/10 border border-accent-blue/30 text-xs font-bold text-accent-blue">Load Balancer</div>
            <ArrowRight className="w-4 h-4 text-text-muted" />
            {Array.from({ length: serverCount }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', delay: i * 0.1 }}
                className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10"
              >
                <Server className="w-5 h-5 text-emerald-400" />
                <span className="text-[9px] font-bold text-emerald-300">Node {i + 1}</span>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-[10px] text-text-muted">
            {serverCount < 4 ? `Adding node ${serverCount + 1}...` : 'All 4 nodes healthy ✓ — Stateless, behind LB'}
          </p>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 15. URL CACHE ANIMATION  (System Design)
// ==========================================
function URLCacheAnimation() {
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep(p => (p + 1) % 6), 1600); return () => clearInterval(t); }, []);

  const phases = [
    { client: true, redis: false, db: false, hit: null as string | null, label: 'Client requests short.ly/Xa3b' },
    { client: true, redis: true, db: false, hit: 'miss', label: 'Cache MISS — Redis has no entry' },
    { client: false, redis: false, db: true, hit: null as string | null, label: 'Querying primary DB for long URL...' },
    { client: false, redis: true, db: false, hit: 'write', label: 'DB returns URL → writing to Redis cache' },
    { client: true, redis: true, db: false, hit: 'write', label: 'Redis cached! TTL=3600s set' },
    { client: true, redis: true, db: false, hit: 'hit', label: '✅ Next request: Cache HIT — instant redirect!' },
  ];
  const p = phases[step];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-1">
        <Database className="w-5 h-5 text-accent-cyan" /> Redis Caching Flow (URL Shortener)
      </h3>
      <p className="text-xs text-text-muted mb-6">{p.label}</p>

      <div className="flex items-center justify-around gap-3">
        {/* Client */}
        <div className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border-2 transition-all duration-500 ${p.client ? 'border-blue-400 bg-blue-500/15 scale-105' : 'border-bg-border bg-[#151a2a] opacity-40'}`}>
          <Cpu className="w-7 h-7 text-blue-400" />
          <span className="text-[10px] font-bold text-blue-300">Client</span>
        </div>

        {/* Redis */}
        <div className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border-2 transition-all duration-500 ${
          p.redis
            ? p.hit === 'hit' ? 'border-emerald-400 bg-emerald-500/15 scale-105' 
            : p.hit === 'miss' ? 'border-red-400 bg-red-500/15 scale-105'
            : 'border-cyan-400 bg-cyan-500/15 scale-105'
            : 'border-bg-border bg-[#151a2a] opacity-40'
        }`}>
          <Database className="w-7 h-7 text-cyan-400" />
          <span className="text-[10px] font-bold text-cyan-300">Redis</span>
          {p.hit === 'hit' && <span className="text-[9px] text-emerald-400 font-bold">HIT ✓</span>}
          {p.hit === 'miss' && <span className="text-[9px] text-red-400 font-bold">MISS ✗</span>}
          {p.hit === 'write' && <span className="text-[9px] text-cyan-400 font-bold">WRITE</span>}
        </div>

        {/* DB */}
        <div className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border-2 transition-all duration-500 ${p.db ? 'border-purple-400 bg-purple-500/15 scale-105' : 'border-bg-border bg-[#151a2a] opacity-40'}`}>
          <Layers className="w-7 h-7 text-purple-400" />
          <span className="text-[10px] font-bold text-purple-300">Primary DB</span>
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <div className="text-[10px] text-text-muted bg-black/30 px-3 py-1.5 rounded-lg font-mono">
          {step < 5 ? 'Cache-Aside (Lazy Loading) pattern' : '🚀 Latency: ~1ms  vs  DB ~50ms'}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 16. LOAD BALANCER ANIMATION  (System Design)
// ==========================================
function LoadBalancerAnimation() {
  const [activeServer, setActiveServer] = useState(0);
  const [requestCount, setRequestCount] = useState([0, 0, 0]);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveServer(p => {
        const next = (p + 1) % 3;
        setRequestCount(prev => { const n = [...prev]; n[next]++; return n; });
        return next;
      });
    }, 800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-1">
        <Network className="w-5 h-5 text-accent-blue" /> Round-Robin Load Balancing
      </h3>
      <p className="text-xs text-text-muted mb-6">Requests routed evenly across healthy servers</p>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <Globe className="w-8 h-8 text-accent-blue" />
          <span className="text-[10px] text-blue-300 font-bold">Clients</span>
        </div>
        <ArrowRight className="w-5 h-5 text-text-muted shrink-0" />
        <div className="px-4 py-3 rounded-xl border-2 border-accent-blue bg-accent-blue/15 flex flex-col items-center gap-1 shadow-[0_0_15px_rgba(79,142,247,0.2)]">
          <Activity className="w-6 h-6 text-accent-blue" />
          <span className="text-[10px] font-bold text-accent-blue">L7 Load Balancer</span>
        </div>
        <ArrowRight className="w-5 h-5 text-text-muted shrink-0" />
        <div className="flex flex-col gap-2 flex-1">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{
                borderColor: activeServer === i ? '#22d3ee' : 'rgba(255,255,255,0.1)',
                backgroundColor: activeServer === i ? 'rgba(34,211,238,0.1)' : 'rgba(21,26,42,1)',
                scale: activeServer === i ? 1.03 : 1,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="flex items-center gap-3 px-3 py-2 rounded-lg border"
            >
              <Server className={`w-5 h-5 ${activeServer === i ? 'text-cyan-400' : 'text-text-muted'}`} />
              <span className={`text-xs font-bold flex-1 ${activeServer === i ? 'text-white' : 'text-text-muted'}`}>App Server {i + 1}</span>
              <span className="text-[10px] font-mono text-text-muted">{requestCount[i]} req</span>
              {activeServer === i && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 17. CAP THEOREM ANIMATION  (System Design)
// ==========================================
function CAPTheoremAnimation() {
  const [mode, setMode] = useState<'CP' | 'AP'>('CP');
  useEffect(() => { const t = setInterval(() => setMode(p => p === 'CP' ? 'AP' : 'CP'), 3000); return () => clearInterval(t); }, []);

  const propInfo = {
    C: { name: 'Consistency', desc: 'Every read gets the latest write', color: 'blue' as const },
    A: { name: 'Availability', desc: 'Every request gets a response', color: 'emerald' as const },
    P: { name: 'Partition Tolerance', desc: 'Works despite network splits', color: 'orange' as const },
  };

  const colorMap: Record<string, string> = {
    blue: 'border-blue-500 bg-blue-500/15 text-blue-300',
    emerald: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
    orange: 'border-orange-500 bg-orange-500/15 text-orange-300',
  };

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-1">
        <GitBranch className="w-5 h-5 text-accent-cyan" /> CAP Theorem Trade-off
      </h3>
      <p className="text-xs text-text-muted mb-6">
        Under network partition → choosing: <span className={`font-bold ${mode === 'CP' ? 'text-blue-400' : 'text-emerald-400'}`}>{mode}</span>
      </p>

      <div className="flex gap-4 justify-center">
        {(['C', 'A', 'P'] as const).map(prop => {
          const info = propInfo[prop];
          const isActive = prop === 'P' || (mode === 'CP' ? prop === 'C' : prop === 'A');
          return (
            <motion.div
              key={prop}
              animate={{ scale: isActive ? 1.08 : 0.92, opacity: isActive ? 1 : 0.35 }}
              transition={{ type: 'spring' }}
              className={`flex-1 rounded-xl border-2 p-4 flex flex-col items-center gap-1 ${colorMap[info.color]}`}
            >
              <span className="text-2xl font-black">{prop}</span>
              <span className="text-xs font-bold text-center">{info.name}</span>
              <span className="text-[9px] text-center opacity-75">{info.desc}</span>
            </motion.div>
          );
        })}
      </div>
      <p className="text-center mt-4 text-[10px] text-text-muted">
        {mode === 'CP' ? '→ Zookeeper, etcd, SQL clusters' : '→ Cassandra, DynamoDB, DNS'}
      </p>
    </div>
  );
}

// ==========================================
// 18. SHARDING ANIMATION  (System Design)
// ==========================================
function ShardingAnimation() {
  const [activeKey, setActiveKey] = useState(0);
  const keys = [
    { user: 'user_001', hash: 1, shard: 0 },
    { user: 'user_742', hash: 742, shard: 2 },
    { user: 'user_500', hash: 500, shard: 1 },
    { user: 'user_123', hash: 123, shard: 0 },
    { user: 'user_899', hash: 899, shard: 2 },
  ];
  useEffect(() => { const t = setInterval(() => setActiveKey(p => (p + 1) % keys.length), 1500); return () => clearInterval(t); }, []);
  const current = keys[activeKey];

  return (
    <div className="w-full my-10 p-6 bg-[#0c101c] border border-bg-border rounded-2xl shadow-2xl relative">
      <h3 className="text-white font-bold flex items-center gap-2 mb-1">
        <Layers className="w-5 h-5 text-purple-400" /> Hash-Based Sharding
      </h3>
      <p className="text-xs text-text-muted mb-6">
        Routing key: <span className="font-mono text-accent-cyan">{current.user}</span>
        {' → '}<span className="font-mono text-white">hash({current.hash}) % 3 = Shard {current.shard}</span>
      </p>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <motion.div
            key={activeKey}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="px-3 py-2 rounded-lg bg-purple-500/20 border border-purple-500/50 text-xs font-mono text-purple-200"
          >
            {current.user}
          </motion.div>
          <span className="text-[9px] text-text-muted">Write Request</span>
        </div>
        <ArrowRight className="w-4 h-4 text-text-muted shrink-0" />
        <div className="px-3 py-2 rounded-lg bg-accent-blue/10 border border-accent-blue/30 text-xs font-bold text-accent-blue text-center">
          Shard Router<br />
          <span className="font-mono text-[9px] text-text-muted">hash(key) % 3</span>
        </div>
        <ArrowRight className="w-4 h-4 text-text-muted shrink-0" />
        <div className="flex flex-col gap-2 flex-1">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{
                borderColor: current.shard === i ? '#a855f7' : 'rgba(255,255,255,0.1)',
                backgroundColor: current.shard === i ? 'rgba(168,85,247,0.1)' : 'rgba(21,26,42,1)',
                scale: current.shard === i ? 1.04 : 1,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border"
            >
              <Database className={`w-4 h-4 ${current.shard === i ? 'text-purple-400' : 'text-text-muted'}`} />
              <span className={`text-xs font-bold ${current.shard === i ? 'text-white' : 'text-text-muted'}`}>Shard {i}</span>
              {current.shard === i && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ml-auto text-[9px] text-purple-400 font-bold">Writing ✓</motion.span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// OS PROCESS LIFECYCLE
// ==========================================
function OSProcessAnimation() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 5);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const states = [
    { id: 0, label: 'New', color: 'bg-zinc-700 text-white', pos: 'col-start-1 row-start-1 mt-6' },
    { id: 1, label: 'Ready', color: 'bg-blue-500/20 text-blue-400 border-blue-500/50 text-white border', pos: 'col-start-2 row-start-1' },
    { id: 2, label: 'Running', color: 'bg-green-500/20 text-green-400 border-green-500/50 border shadow-[0_0_15px_rgba(34,197,94,0.3)]', pos: 'col-start-3 row-start-1' },
    { id: 4, label: 'Terminated', color: 'bg-zinc-800 text-gray-400', pos: 'col-start-4 row-start-1 mt-6' },
    { id: 3, label: 'Waiting', color: 'bg-orange-500/20 text-orange-400 border-orange-500/50 border', pos: 'col-start-2 col-span-2 row-start-2 -mt-4 mx-auto w-32' },
  ];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-sm">
      <div className="grid grid-cols-4 grid-rows-2 gap-x-8 gap-y-12 items-center relative w-full max-w-2xl">
        {states.map((s) => (
          <div key={s.id} className={`${s.pos} flex justify-center z-10`}>
             <motion.div
                animate={{
                  scale: step === s.id ? 1.1 : 1,
                  opacity: step === s.id ? 1 : 0.6,
                }}
                className={`px-4 py-2 rounded-lg font-bold w-full text-center ${s.color} transition-all`}
             >
               {s.label}
             </motion.div>
          </div>
        ))}
        
        {/* Animated indicator dot */}
        <motion.div
           className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_10px_white] z-20"
           animate={{
             x: step === 0 ? '5%' : step === 1 ? '30%' : step === 2 ? '65%' : step === 3 ? '48%' : '90%',
             y: step === 3 ? '120px' : step === 0 || step === 4 ? '25px' : '0px',
           }}
           transition={{ type: 'spring', duration: 0.8 }}
        />
        
        {/* Lines */}
        <div className="absolute inset-0 z-0 pointer-events-none w-full h-full flex items-center justify-center opacity-30 mt-[-70px]">
          <div className="h-0.5 w-full bg-slate-600 relative"></div>
        </div>
      </div>
      <div className="mt-12 text-center text-text-muted">
         Current State: 
         <span className="font-mono text-white ml-2">
            {step === 0 && 'Process is being created'}
            {step === 1 && 'Waiting in memory, ready for CPU'}
            {step === 2 && 'CPU is executing instructions'}
            {step === 3 && 'Blocked, waiting for I/O event'}
            {step === 4 && 'Execution finished, resources freed'}
         </span>
      </div>
    </div>
  );
}

// ==========================================
// OS DEADLOCKS
// ==========================================
function OSDeadlockAnimation() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#0B0F19]">
      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Resources */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded-xl flex items-center gap-2">
          <Database className="w-4 h-4" /> Resource 1 (DB)
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-500/20 border border-amber-500 text-amber-400 px-4 py-2 rounded-xl flex items-center gap-2">
          <Server className="w-4 h-4" /> Resource 2 (File)
        </div>

        {/* Processes */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 bg-zinc-800 text-white p-3 rounded-full flex flex-col items-center justify-center border-2 border-zinc-600 shadow-xl w-24 h-24 z-10">
          <Cpu className="w-6 h-6 mb-1 text-zinc-400" />
          <span className="text-xs font-bold">Process A</span>
        </div>
        <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-zinc-800 text-white p-3 rounded-full flex flex-col items-center justify-center border-2 border-zinc-600 shadow-xl w-24 h-24 z-10">
          <Cpu className="w-6 h-6 mb-1 text-zinc-400" />
          <span className="text-xs font-bold">Process B</span>
        </div>

        {/* Lines/Lock acquisition animations */}
        <AnimatePresence>
           {/* Proc A secures Res 1 */}
           {step >= 1 && (
             <motion.div initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} className="absolute left-20 top-16 w-1 h-32 bg-blue-500 rounded origin-bottom transform -rotate-45" />
           )}
           {/* Proc B secures Res 2 */}
           {step >= 1 && (
             <motion.div initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} className="absolute right-20 bottom-16 w-1 h-32 bg-amber-500 rounded origin-top transform -rotate-45" />
           )}
           
           {/* Proc A waits for Res 2 */}
           {step >= 2 && (
             <motion.div initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} className="absolute left-20 bottom-16 w-1 h-32 bg-red-500 relative opacity-70">
                <div className="h-full w-full border-r-4 border-dashed border-red-500 transform rotate-45 origin-top relative left-[40px] -top-8"></div>
             </motion.div>
           )}
           {/* Proc B waits for Res 1 */}
           {step >= 2 && (
             <motion.div initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} className="absolute right-[4.5rem] mt-[-30px] top-16 w-1 h-32 bg-red-500 relative opacity-70">
                <div className="h-full w-full border-r-4 border-dashed border-red-500 transform rotate-45 origin-bottom relative right-[20px] top-[70px]"></div>
             </motion.div>
           )}
        </AnimatePresence>

        {step === 3 && (
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute z-20 bg-red-600 text-white font-bold px-4 py-2 rounded-lg shadow-[0_0_30px_rgba(220,38,38,0.6)] flex items-center gap-2"
          >
            <XCircle className="w-5 h-5" /> DEADLOCK! (Circular Wait)
          </motion.div>
        )}
      </div>
      <div className="mt-4 text-center text-text-muted text-sm max-w-md">
         {step === 0 && 'Both processes start...'}
         {step === 1 && 'Process A locks Resource 1. Process B locks Resource 2.'}
         {step === 2 && 'Process A requests Resource 2. Process B requests Resource 1.'}
         {step === 3 && 'Both wait infinitely for each other to release the lock.'}
      </div>
    </div>
  );
}

// ==========================================
// DATABASE ACID PROPERTIES
// ==========================================
function DBAcidAnimation() {
  const [activeMode, setActiveMode] = useState(0);
  
  const modes = [
    { name: 'Atomicity', icon: Box, desc: 'All or nothing. If a transaction fails midway, the entire operation rolls back.' },
    { name: 'Consistency', icon: Shield, desc: 'Database rules/constraints are always respected before and after transaction.' },
    { name: 'Isolation', icon: Layers, desc: 'Concurrent transactions do not affect each other.' },
    { name: 'Durability', icon: Database, desc: 'Once committed, data is permanently saved even in case of crash.' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMode((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-center p-6 gap-8">
      {/* Sidebar modes */}
      <div className="w-1/3 flex flex-col gap-3">
        {modes.map((mode, i) => (
          <div 
            key={i} 
            className={`p-3 rounded-lg border flex items-center gap-3 transition-colors ${
              activeMode === i 
                ? 'bg-accent-blue/20 border-accent-blue/50 text-white' 
                : 'bg-bg-surface border-bg-border text-text-muted'
            }`}
          >
            <mode.icon className={`w-5 h-5 ${activeMode === i ? 'text-accent-blue' : ''}`} />
            <span className="font-bold text-sm">{mode.name}</span>
          </div>
        ))}
      </div>

      {/* Visualizer Area */}
      <div className="w-2/3 h-full bg-bg-surface border border-bg-border rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
        <h3 className="text-xl font-bold text-white mb-2 absolute top-6">{modes[activeMode].name}</h3>
        <p className="text-text-muted text-sm text-center mb-8 absolute top-14 max-w-xs">{modes[activeMode].desc}</p>
        
        <div className="mt-20 w-full flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeMode === 0 && ( /* ATOMICITY */ 
              <motion.div key="atomicity" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex items-center gap-4">
                 <div className="w-16 h-16 bg-blue-500/20 border border-blue-500 rounded-lg flex items-center justify-center text-xs font-bold text-white relative">
                   Txn Start
                   <motion.div animate={{ width: ['0%', '100%'] }} transition={{ duration: 1.5, ease: 'linear', repeat: Infinity }} className="absolute bottom-0 left-0 h-1 bg-blue-400" />
                 </div>
                 <ArrowRight className="text-text-muted" />
                 <div className="w-20 p-2 text-center border-2 border-dashed border-red-500 text-red-400 rounded-lg text-xs font-bold bg-red-500/10">Error!</div>
                 <motion.div animate={{ x: [-20, -50], opacity: [1, 0] }} transition={{ duration: 1, repeat: Infinity }} className="text-red-400 flex items-center gap-1 text-xs">
                    ← Rollback
                 </motion.div>
              </motion.div>
            )}

            {activeMode === 1 && ( /* CONSISTENCY */ 
              <motion.div key="consistency" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex gap-8">
                <div className="flex flex-col items-center gap-2">
                  <div className="border border-green-500 text-green-400 bg-green-500/10 px-3 py-1 rounded text-xs">Bal A: $100</div>
                  <div className="border border-green-500 text-green-400 bg-green-500/10 px-3 py-1 rounded text-xs">Bal B: $0</div>
                  <div className="text-xs text-text-muted">Total: $100</div>
                </div>
                <div className="flex flex-col items-center justify-center text-xs text-accent-blue font-bold">
                  Send $50 →
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="border border-green-500 text-green-400 bg-green-500/10 px-3 py-1 rounded text-xs">Bal A: $50</div>
                  <div className="border border-green-500 text-green-400 bg-green-500/10 px-3 py-1 rounded text-xs">Bal B: $50</div>
                  <div className="text-xs text-text-muted">Total: $100</div>
                </div>
              </motion.div>
            )}

            {activeMode === 2 && ( /* ISOLATION */ 
              <motion.div key="isolation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex flex-col items-center gap-4">
                <div className="flex gap-8 w-full justify-center">
                  <div className="w-20 h-12 bg-amber-500/20 border border-amber-500 rounded flex items-center justify-center text-xs text-amber-400">Txn 1</div>
                  <div className="w-20 h-12 bg-purple-500/20 border border-purple-500 rounded flex items-center justify-center text-xs text-purple-400">Txn 2</div>
                </div>
                <div className="flex gap-2 text-text-muted opacity-50 px-8">
                  <span className="w-full text-center border-t py-1">Invisible to each other</span>
                </div>
                <div className="w-32 h-16 bg-zinc-800 border-2 border-zinc-600 rounded-xl flex items-center justify-center relative">
                   <Database className="text-zinc-400 w-6 h-6" />
                   <motion.div className="absolute top-0 right-2 text-[10px] text-amber-400" animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }}>W</motion.div>
                   <motion.div className="absolute bottom-0 left-2 text-[10px] text-purple-400" animate={{ opacity: [0, 1, 0] }} transition={{ delay: 0.5, duration: 1, repeat: Infinity }}>W</motion.div>
                </div>
              </motion.div>
            )}

            {activeMode === 3 && ( /* DURABILITY */
              <motion.div key="durability" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex flex-col items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500 rounded text-xs">Commit</div>
                  <ArrowRight className="text-text-muted w-4 h-4" />
                  <Database className="w-8 h-8 text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                </div>
                <motion.div animate={{ opacity:[1, 0, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.5, 1] }} className="mt-4 flex flex-col items-center">
                   <Shield className="w-6 h-6 text-green-500 absolute" />
                   <span className="mt-8 text-xs text-red-400 font-bold bg-red-500/10 px-2 py-1 border border-red-500 rounded">Power Outage!</span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

