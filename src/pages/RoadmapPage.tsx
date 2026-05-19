import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RoadmapFlow } from '@/components/roadmap/RoadmapFlow';
import { RoadmapPDF } from '@/components/roadmap/RoadmapPDF';
import { GlowCard } from '@/components/ui/GlowCard';
import { GlowButton, cn } from '@/components/ui/GlowButton';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { ParticleField } from '@/components/ui/ParticleField';
import { Map, Clock, Target, Loader2, Sparkles, Binary } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const QUESTIONS = [
  {
    id: 'time',
    title: 'How much time till placements?',
    desc: 'Select the estimated timeline you have to prepare.',
    type: 'slider',
    min: 1,
    max: 12,
    unit: 'Months'
  },
  {
    id: 'role',
    title: 'What role do you want to pursue?',
    desc: 'Select your primary target role.',
    type: 'options',
    options: ['Full Stack Developer', 'Backend Developer', 'AI/ML Engineer', 'DevOps Engineer', 'Frontend Developer']
  },
  {
    id: 'companies',
    title: 'Target Companies / Tier',
    desc: 'What type of companies are you aiming for?',
    type: 'options',
    options: ['FAANG / Top Tech (Google, Microsoft, Amazon)', 'High-growth Startups (Cred, Razorpay, Swiggy)', 'Service-Based (TCS, Infosys, Wipro)']
  },
  {
    id: 'priority',
    title: 'What is your current priority?',
    desc: 'Select what you want to focus on first.',
    type: 'options',
    options: ['Mastering DSA & Problem Solving', 'Building Projects / Dev Skills', 'System Design & Architecture', 'A mix of everything']
  }
];

export default function RoadmapPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [step, setStep] = useState(0);

  // Questionnaire State
  const [answers, setAnswers] = useState<Record<string, any>>({
    time: 6,
    role: '',
    companies: '',
    priority: ''
  });

  const [roadmapData, setRoadmapData] = useState<any>(null);

  useEffect(() => {
    checkProfile();
  }, []);

  const checkProfile = async () => {
    try {
      // For Demo: Use Local Storage primarily to ensure it works even if DB isn't fully setup
      const localProfile = localStorage.getItem('userRoadmapProfile');
      if (localProfile) {
        const parsed = JSON.parse(localProfile);
        setProfile(parsed);
        generateMockRoadmap(parsed);
        setShowQuestionnaire(false);
        setLoading(false);
        return;
      }

      // Optional: Backend sync if logged in (for now just use local storage for demo speed)
      if (user?.id) {
         // In a real app we'd fetch from MongoDB here via /api/profile
         // For the hackathon, we focus on the visual demo while DB is wired in the background
      }

      // Neither local nor API found -> Show Onboarding
      setShowQuestionnaire(true);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setShowQuestionnaire(true);
      setLoading(false);
    }
  };

  const generateMockRoadmap = (userProfile: any) => {
    // Read global progress for dynamic n8n node coloring
    let globalProgress: Record<string, number> = {};
    try {
      const saved = localStorage.getItem('global_roadmap_progress');
      if (saved) globalProgress = JSON.parse(saved);
    } catch(e) {}

    // Map each node label to the key used in global_roadmap_progress
    const getProgress = (keys: string[]) => {
      for (const k of keys) {
        if (globalProgress[k] !== undefined) return Math.min(100, globalProgress[k]);
      }
      return 0;
    };

    setRoadmapData({
      total_weeks: answers.time * 4 || 24,
      daily_hours: 4,
      phases: [{ name: 'Foundation', duration_weeks: 4 }],
      reactflow_nodes: [
        { id: '1', data: { label: userProfile.targetRole || 'Full Stack', phase: 'Core Skills', progress: getProgress(['fullstack', 'full-stack-developer', 'full-stack']), type: 'custom' }, position: { x: 250, y: 100 } },
        { id: '2', data: { label: 'DSA', phase: 'Problem Solving', progress: getProgress(['dsa']), type: 'custom' }, position: { x: 250, y: 300 } },
        { id: '3', data: { label: 'Computer Networks', phase: 'CS Fundamentals', progress: getProgress(['computer-networks']), type: 'custom' }, position: { x: 250, y: 500 } },
        { id: '4', data: { label: 'System Design', phase: 'Architecture', progress: getProgress(['system-design']), type: 'custom' }, position: { x: 250, y: 700 } }
      ],
      reactflow_edges: [
        { id: 'e1-2', source: '1', target: '2' },
        { id: 'e2-3', source: '2', target: '3' },
        { id: 'e3-4', source: '3', target: '4' }
      ]
    });
  };

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const completeOnboarding = async () => {
    setLoading(true);

    const formattedProfile = {
      targetRole: answers.role,
      targetCompanies: [answers.companies],
      timeAvailable: answers.time,
      priority: answers.priority,
      roadmap_completed: true
    };

    // Save Local Storage
    localStorage.setItem('userRoadmapProfile', JSON.stringify(formattedProfile));

    // Sync with MongoDB silently
    if (user?.id) {
      try {
        // We would call /api/profile/upsert here
        console.log("Saving profile to MongoDB for user:", user.id);
      } catch (e) {
        console.log("Failed to save to MongoDB profiles");
      }
    }

    setProfile(formattedProfile);

    // Simulate AI Generating Roadmap Pause
    setTimeout(() => {
      generateMockRoadmap(formattedProfile);
      setShowQuestionnaire(false);
      setLoading(false);
    }, 2500);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <ParticleField />
        <Loader2 className="w-12 h-12 animate-spin text-accent-blue mb-6" />
        <div className="text-xl font-display text-white">
          <TypewriterText text="Architecting your personalized roadmap constraints..." speed={50} />
        </div>
        <p className="text-text-secondary mt-4 max-w-md text-center">
          Building linear n8n style graph connections...
        </p>
      </div>
    );
  }

  if (showQuestionnaire) {
    const currentQ = QUESTIONS[step];

    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 relative">
        <ParticleField />
        <div className="w-full max-w-2xl bg-bg-surface/80 backdrop-blur-xl border border-bg-border rounded-3xl p-8 relative overflow-hidden z-10 shadow-2xl">
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 h-1.5 bg-bg-border w-full">
            <motion.div
              className="h-full bg-gradient-to-r from-accent-blue to-accent-cyan"
              initial={{ width: `${(step / QUESTIONS.length) * 100}%` }}
              animate={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="mt-4 mb-8 flex items-center gap-2 text-sm text-accent-blue font-medium uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            Architecting Roadmap • Step {step + 1} of {QUESTIONS.length}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl lg:text-4xl font-display font-bold text-white tracking-tight">{currentQ.title}</h2>
                <p className="text-text-secondary mt-2 text-lg">{currentQ.desc}</p>
              </div>

              {currentQ.type === 'slider' && (
                <div className="pt-6 pb-2">
                  <div className="flex justify-between items-end mb-6">
                    <span className="text-text-secondary">Timeline</span>
                    <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-blue to-accent-cyan">
                      {answers[currentQ.id]} <span className="text-lg font-normal text-text-secondary">{currentQ.unit}</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={currentQ.min}
                    max={currentQ.max}
                    value={answers[currentQ.id]}
                    onChange={(e) => handleAnswer(currentQ.id, parseInt(e.target.value))}
                    className="w-full h-3 bg-bg-border rounded-lg appearance-none cursor-pointer accent-accent-cyan focus:outline-none focus:ring-4 focus:ring-accent-cyan/20"
                  />
                  <div className="flex justify-between mt-3 text-sm text-text-muted font-medium">
                    <span>{currentQ.min} {currentQ.unit}</span>
                    <span>{currentQ.max} {currentQ.unit}</span>
                  </div>
                </div>
              )}

              {currentQ.type === 'options' && (
                <div className="flex flex-col gap-3">
                  {currentQ.options?.map(opt => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(currentQ.id, opt)}
                      className={cn(
                        "w-full text-left px-5 py-4 rounded-xl border transition-all duration-300 font-medium",
                        answers[currentQ.id] === opt
                          ? "bg-accent-blue/10 border-accent-blue text-white shadow-[0_0_15px_rgba(79,142,247,0.15)] scale-[1.02]"
                          : "bg-bg-elevated border-bg-border text-text-secondary hover:border-slate-500 hover:text-white"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 flex justify-between border-t border-bg-border pt-6">
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              className={cn(
                "px-6 py-2.5 rounded-xl font-medium text-text-secondary hover:text-white hover:bg-bg-elevated transition-colors",
                step === 0 && "opacity-0 pointer-events-none"
              )}
            >
              Back
            </button>

            {step < QUESTIONS.length - 1 ? (
              <GlowButton
                onClick={() => setStep(s => s + 1)}
                variant="blue"
                className={cn(!answers[currentQ.id] ? "opacity-50 pointer-events-none" : "")}
              >
                Continue
              </GlowButton>
            ) : (
              <GlowButton
                onClick={completeOnboarding}
                variant="cyan"
                className={cn(!answers[currentQ.id] ? "opacity-50 pointer-events-none" : "animate-pulse")}
              >
                Generate Path
              </GlowButton>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-white mb-2 flex items-center gap-3 tracking-tight">
            <Map className="text-accent-blue w-8 h-8" />
            Your Execution Path
          </h1>
          <p className="text-text-secondary text-lg">Click any node to view the detailed linked-list execution strategy.</p>
        </div>
        <div className="flex gap-4">
          <RoadmapPDF profile={profile} />
          <button
            onClick={() => {
              localStorage.removeItem('userRoadmapProfile');
              setStep(0);
              setShowQuestionnaire(true);
            }}
            className="px-4 py-2 border border-bg-border rounded-lg text-sm text-text-secondary hover:text-white hover:bg-bg-elevated transition-colors flex items-center gap-2"
          >
            <Binary className="w-4 h-4" /> Reset Path
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        <GlowCard active glowColor="blue" className="bg-bg-surface border-bg-border p-3">
          <div className="flex items-center gap-1.5 mb-1 opacity-80 text-[10px] font-semibold uppercase tracking-widest text-accent-blue">
            <Clock className="w-3 h-3" /> Timeline Limit
          </div>
          <div className="text-xl lg:text-2xl font-display font-bold text-white leading-tight">{roadmapData?.total_weeks} Weeks</div>
          <div className="text-text-secondary text-[11px] mt-0.5">{roadmapData?.daily_hours} hours / day</div>
        </GlowCard>

        <GlowCard className="bg-bg-surface border-bg-border p-3">
          <div className="flex items-center gap-1.5 mb-1 opacity-80 text-[10px] font-semibold uppercase tracking-widest text-accent-cyan">
            <Target className="w-3 h-3" /> Final Goal
          </div>
          <div className="text-lg lg:text-xl font-display font-bold text-white truncate leading-tight">{profile?.targetRole || 'Full Stack'}</div>
          <div className="text-text-secondary text-[11px] mt-0.5 truncate">{profile?.targetCompanies?.[0] || 'Top Tech'}</div>
        </GlowCard>

        <GlowCard className="bg-bg-surface border-bg-border p-3">
          <div className="flex items-center gap-1.5 mb-1 opacity-80 text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Next Action
          </div>
          <div className="text-lg lg:text-xl font-display font-bold text-white leading-tight">
            DSA Preparation
          </div>
          <div className="text-text-secondary text-[11px] mt-0.5 truncate">Pending graph traversal...</div>
        </GlowCard>
      </div>

      <div className="relative border border-bg-border rounded-2xl bg-bg-surface/50 backdrop-blur-sm p-4 h-[700px] overflow-hidden shadow-2xl">
        <div className="absolute top-6 left-6 z-10 text-sm font-medium text-text-secondary bg-bg-primary/80 backdrop-blur-md px-4 py-2 rounded-full border border-bg-border/50 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent-blue animate-pulse" />
          Roadmap
        </div>
        <RoadmapFlow roadmapData={roadmapData} />
      </div>
    </div>
  );
}
