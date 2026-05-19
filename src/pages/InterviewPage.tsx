import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import Editor from '@monaco-editor/react';
import {
  Play, Clock, CheckCircle2, Loader2,
  Trophy, Target, Zap, Brain, Code2, ArrowRight, Timer,
  Sparkles, AlertTriangle, BarChart3, MessageSquare
} from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { GlowButton, cn } from '@/components/ui/GlowButton';
import { useAuth } from '@/context/AuthContext';

const API = 'http://localhost:8000/api';

const TOPICS = [
  { id: 'arrays', label: 'Arrays', icon: '📊', color: 'blue' },
  { id: 'strings', label: 'Strings', icon: '🔤', color: 'cyan' },
  { id: 'linked_list', label: 'Linked List', icon: '🔗', color: 'violet' },
  { id: 'trees', label: 'Trees', icon: '🌳', color: 'emerald' },
  { id: 'graphs', label: 'Graphs', icon: '🕸️', color: 'amber' },
  { id: 'dynamic_programming', label: 'Dynamic Programming', icon: '🧩', color: 'rose' },
];

const LANGUAGES = [
  { id: 'python', label: 'Python', monacoId: 'python' },
  { id: 'javascript', label: 'JavaScript', monacoId: 'javascript' },
  { id: 'java', label: 'Java', monacoId: 'java' },
  { id: 'cpp', label: 'C++', monacoId: 'cpp' },
];

type Phase = 'select' | 'interview' | 'results';

interface QuestionData {
  title: string;
  description: string;
  function_name: string;
  time_limit_minutes: number;
  test_cases: { input: any; output: any }[];
  starter_code: Record<string, string>;
}

interface EvalResult {
  question_title: string;
  difficulty: string;
  final_score: number;
  test_case_score: number;
  time_complexity_score: number;
  code_quality_score: number;
  edge_case_score: number;
  passed_test_cases: number;
  total_test_cases: number;
  test_results: any[];
  time_complexity: string;
  space_complexity: string;
  is_optimal: boolean;
  feedback: string;
  improvement_suggestion: string;
  follow_up_questions: string[];
  time_taken_seconds: number;
  error?: string;
}

export default function InterviewPage() {
  const { user } = useAuth();
  
  // Round type selection (null = show selector)
  const [roundType, setRoundType] = useState<string | null>(null);

  // ═══ MCQ QUIZ STATE (for Aptitude / HR / Mixed) ═══
  const [mcqQuestions, setMcqQuestions] = useState<any[]>([]);
  const [mcqLoading, setMcqLoading] = useState(false);
  const [mcqCurrentIdx, setMcqCurrentIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [mcqTimeLeft, setMcqTimeLeft] = useState(20 * 60); // 20 minutes in seconds
  const mcqTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer for MCQ
  useEffect(() => {
    if (mcqQuestions.length > 0 && !mcqSubmitted && mcqTimeLeft > 0) {
      mcqTimerRef.current = setInterval(() => {
        setMcqTimeLeft(prev => {
          if (prev <= 1) {
            // Auto-submit when time's up
            clearInterval(mcqTimerRef.current!);
            setMcqSubmitted(true);
            saveMcqResult();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (mcqTimerRef.current) clearInterval(mcqTimerRef.current); };
  }, [mcqQuestions.length, mcqSubmitted]);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const startMcqRound = async (type: string) => {
    setRoundType(type);
    setMcqLoading(true);
    setMcqQuestions([]);
    setMcqAnswers({});
    setMcqSubmitted(false);
    setMcqCurrentIdx(0);
    setMcqTimeLeft(20 * 60);

    try {
      const res = await fetch(`${API}/interview-rounds/generate-${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 20 }),
      });
      const data = await res.json();
      if (data.error) {
        alert(`Error: ${data.error}`);
        setRoundType(null);
      } else {
        setMcqQuestions(data.questions || []);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to generate questions. Is the backend running?');
      setRoundType(null);
    }
    setMcqLoading(false);
  };

  const mcqScore = () => {
    let score = 0;
    mcqQuestions.forEach((q: any, i: number) => {
      if (mcqAnswers[i] === q.correct_answer) score++;
    });
    return score;
  };

  const saveMcqResult = async () => {
    try {
      await fetch(`${API}/interview-rounds/save-round-result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          round_type: roundType,
          score: mcqScore(),
          total: mcqQuestions.length,
          time_taken_seconds: 20 * 60 - mcqTimeLeft,
          questions: mcqQuestions,
          selected_answers: mcqAnswers,
        }),
      });
    } catch (e) { console.log('Save failed (non-fatal)', e); }
  };

  const handleMcqSubmit = () => {
    if (mcqTimerRef.current) clearInterval(mcqTimerRef.current);
    setMcqSubmitted(true);
    saveMcqResult();
  };

  // ═══ DSA STATE (must be declared before any returns — React hooks rules) ═══
  const [phase, setPhase] = useState<Phase>('select');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [language, setLanguage] = useState('python');
  const [mediumQ, setMediumQ] = useState<QuestionData | null>(null);
  const [hardQ, setHardQ] = useState<QuestionData | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<'medium' | 'hard'>('medium');
  const [mediumCode, setMediumCode] = useState('');
  const [hardCode, setHardCode] = useState('');
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalStep, setEvalStep] = useState('');
  const [mediumResult, setMediumResult] = useState<EvalResult | null>(null);
  const [hardResult, setHardResult] = useState<EvalResult | null>(null);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResultsMedium, setRunResultsMedium] = useState<any>(null);
  const [runResultsHard, setRunResultsHard] = useState<any>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // DSA Timer logic
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTotalSeconds(s => s + 1);
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // DSA: Fetch questions
  const fetchQuestions = async (topic: string) => {
    setLoadingQuestions(true);
    try {
      const res = await fetch(`${API}/mock-interview/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        setLoadingQuestions(false);
        return;
      }
      setMediumQ(data.medium);
      setHardQ(data.hard);
      setMediumCode(data.medium?.starter_code?.[language] || '');
      setHardCode(data.hard?.starter_code?.[language] || '');
      setPhase('interview');
      setTimerRunning(true);
      setTotalSeconds(0);
    } catch (e) {
      console.error(e);
      alert('Failed to load questions. Is the backend running?');
    }
    setLoadingQuestions(false);
  };

  // DSA: Update starter code when language changes
  const handleLanguageChange = useCallback((newLang: string) => {
    setLanguage(newLang);
    if (mediumQ && !mediumCode.trim() || mediumCode === mediumQ?.starter_code?.[language]) {
      setMediumCode(mediumQ?.starter_code?.[newLang] || '');
    }
    if (hardQ && !hardCode.trim() || hardCode === hardQ?.starter_code?.[language]) {
      setHardCode(hardQ?.starter_code?.[newLang] || '');
    }
  }, [mediumQ, hardQ, mediumCode, hardCode, language]);
  if (!roundType) {
    const ROUND_TYPES = [
      { id: 'aptitude', label: 'Aptitude Test', desc: '20 MCQs on Quantitative, Logical & Verbal', icon: '🧮', color: 'blue', time: '20 min' },
      { id: 'hr', label: 'HR Interview', desc: '20 MCQs on Behavioral & Situational questions', icon: '💼', color: 'amber', time: '20 min' },
      { id: 'dsa', label: 'DSA Coding', desc: 'Medium + Hard coding problems with live evaluation', icon: '💻', color: 'rose', time: 'No limit' },
      { id: 'mixed', label: 'Complete Mock', desc: 'Aptitude + HR + Technical theory combined', icon: '🎯', color: 'violet', time: '20 min' },
    ];

    return (
      <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-sm font-semibold mb-6">
              <Brain className="w-4 h-4" />
              AI Mock Interview
            </div>
            <h1 className="text-4xl font-display font-bold text-white mb-3">Choose Interview Round</h1>
            <p className="text-text-secondary text-lg">Select the type of interview you want to practice</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ROUND_TYPES.map((rt, i) => (
              <motion.div
                key={rt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <GlowCard
                  glowColor={rt.color as any}
                  className="cursor-pointer group hover:scale-[1.02] transition-transform"
                  onClick={() => rt.id === 'dsa' ? setRoundType('dsa') : startMcqRound(rt.id)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-4xl">{rt.icon}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold bg-accent-${rt.color}/10 text-accent-${rt.color} border border-accent-${rt.color}/20`}>
                        {rt.time}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-accent-blue transition-colors">{rt.label}</h3>
                    <p className="text-sm text-text-secondary">{rt.desc}</p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-text-muted group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" /> Start Round
                    </div>
                  </div>
                </GlowCard>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══ MCQ QUIZ FLOW (Aptitude / HR / Mixed) ═══
  if (roundType !== 'dsa') {
    const roundLabels: Record<string, string> = { aptitude: 'Aptitude Test', hr: 'HR Interview', mixed: 'Complete Mock Interview' };
    const roundColors: Record<string, string> = { aptitude: 'blue', hr: 'amber', mixed: 'violet' };

    if (mcqLoading) {
      return (
        <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center">
          <div className="text-center">
            <div className="w-14 h-14 mb-4 mx-auto rounded-full border-4 border-bg-border border-t-accent-blue animate-spin" />
            <p className="text-text-secondary text-lg">AI is generating your {roundLabels[roundType]} questions...</p>
            <p className="text-text-muted text-sm mt-2">This may take 10-15 seconds</p>
          </div>
        </div>
      );
    }

    if (mcqQuestions.length === 0) {
      return (
        <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center">
          <div className="text-center">
            <p className="text-text-secondary">No questions loaded. <button onClick={() => setRoundType(null)} className="text-accent-blue underline">Go Back</button></p>
          </div>
        </div>
      );
    }

    // MCQ Results
    if (mcqSubmitted) {
      const score = mcqScore();
      const total = mcqQuestions.length;
      const pct = Math.round((score / total) * 100);
      return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <GlowCard glowColor={pct >= 60 ? 'cyan' : 'rose'}>
              <div className="p-8 text-center">
                <div className={cn(
                  "w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center border-4",
                  pct >= 60 ? "bg-accent-cyan/20 border-accent-cyan" : "bg-accent-rose/20 border-accent-rose"
                )}>
                  <span className="text-4xl font-black text-white">{score}<span className="text-xl text-text-muted">/{total}</span></span>
                </div>
                <h2 className="text-3xl font-display font-bold text-white mb-2">{roundLabels[roundType]} Complete!</h2>
                <p className="text-text-secondary mb-2">You scored {pct}% ({score}/{total} correct)</p>
                <p className="text-text-muted text-sm mb-6">Time spent: {formatCountdown(20 * 60 - mcqTimeLeft)}</p>
                <div className="flex gap-4 justify-center">
                  <GlowButton variant="blue" onClick={() => { setRoundType(null); setMcqQuestions([]); }}>
                    <ArrowRight className="w-4 h-4 mr-2 rotate-180" /> Back to Rounds
                  </GlowButton>
                  <GlowButton variant="rose" onClick={() => startMcqRound(roundType)}>
                    <Zap className="w-4 h-4 mr-2" /> Retry
                  </GlowButton>
                </div>
              </div>
            </GlowCard>

            <h3 className="text-xl font-bold text-white mt-8 mb-4">Review Answers</h3>
            <div className="space-y-4">
              {mcqQuestions.map((q: any, i: number) => {
                const isCorrect = mcqAnswers[i] === q.correct_answer;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={cn("p-5 rounded-xl border", isCorrect ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20")}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-white font-semibold text-sm flex-1 mr-4">Q{i+1}. {q.question}</h4>
                      <span className={cn("px-2 py-1 rounded text-xs font-bold shrink-0", isCorrect ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400")}>
                        {isCorrect ? '✓ Correct' : '✗ Wrong'}
                      </span>
                    </div>
                    {!isCorrect && mcqAnswers[i] && (
                      <p className="text-red-400 text-xs mb-1">Your answer: {mcqAnswers[i]}</p>
                    )}
                    <p className="text-emerald-400 text-xs mb-2">Correct: {q.correct_answer}</p>
                    {q.explanation && (
                      <div className="bg-accent-blue/5 border border-accent-blue/20 rounded-lg p-3 mt-2">
                        <p className="text-xs text-text-secondary">{q.explanation}</p>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      );
    }

    // Active MCQ Quiz
    const currentQ = mcqQuestions[mcqCurrentIdx];
    const isTimeLow = mcqTimeLeft < 120;
    return (
      <div className="max-w-3xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-lg font-bold text-accent-${roundColors[roundType]}`}>{roundLabels[roundType]}</h2>
            <p className="text-xs text-text-muted">Question {mcqCurrentIdx + 1} of {mcqQuestions.length}</p>
          </div>
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-lg font-bold border",
            isTimeLow ? "bg-red-500/10 border-red-500/30 text-red-400 animate-pulse" : "bg-bg-surface border-bg-border text-white"
          )}>
            <Clock className="w-5 h-5" />
            {formatCountdown(mcqTimeLeft)}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-bg-elevated rounded-full mb-8 overflow-hidden">
          <motion.div
            animate={{ width: `${((mcqCurrentIdx + 1) / mcqQuestions.length) * 100}%` }}
            className={`h-full rounded-full bg-gradient-to-r from-accent-${roundColors[roundType]} to-accent-blue`}
          />
        </div>

        {/* Question Card */}
        <motion.div key={mcqCurrentIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <div className="bg-bg-surface border border-bg-border rounded-2xl p-8 mb-6 shadow-2xl">
            {currentQ.category && (
              <span className="text-[10px] font-bold uppercase px-2 py-1 rounded bg-bg-elevated border border-bg-border text-text-muted mb-4 inline-block">
                {currentQ.category}
              </span>
            )}
            <h3 className="text-xl font-bold text-white mb-8 leading-relaxed">{currentQ.question}</h3>
            <div className="flex flex-col gap-3">
              {currentQ.options?.map((opt: string, oi: number) => {
                const isSelected = mcqAnswers[mcqCurrentIdx] === opt;
                return (
                  <button
                    key={oi}
                    onClick={() => setMcqAnswers(prev => ({ ...prev, [mcqCurrentIdx]: opt }))}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-xl border text-left transition-all",
                      isSelected
                        ? `bg-accent-${roundColors[roundType]}/20 border-accent-${roundColors[roundType]} text-white`
                        : "bg-bg-elevated border-bg-border text-text-secondary hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full border flex items-center justify-center shrink-0",
                      isSelected && `bg-accent-${roundColors[roundType]} border-accent-${roundColors[roundType]}`
                    )}>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-sm">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setMcqCurrentIdx(p => Math.max(0, p - 1))}
            disabled={mcqCurrentIdx === 0}
            className="text-text-muted hover:text-white disabled:opacity-30 transition-colors px-4 py-2 font-semibold text-sm"
          >
            ← Previous
          </button>
          <div className="flex gap-1.5">
            {mcqQuestions.map((_: any, qi: number) => (
              <button
                key={qi}
                onClick={() => setMcqCurrentIdx(qi)}
                className={cn("w-3 h-3 rounded-full transition-all",
                  qi === mcqCurrentIdx ? `bg-accent-${roundColors[roundType]} scale-125` :
                  mcqAnswers[qi] ? "bg-accent-emerald/60" : "bg-bg-elevated"
                )}
              />
            ))}
          </div>
          {mcqCurrentIdx < mcqQuestions.length - 1 ? (
            <GlowButton variant="blue" onClick={() => setMcqCurrentIdx(p => p + 1)} disabled={!mcqAnswers[mcqCurrentIdx]}>
              Next →
            </GlowButton>
          ) : (
            <GlowButton variant="cyan" onClick={handleMcqSubmit} disabled={Object.keys(mcqAnswers).length < mcqQuestions.length}>
              Submit <CheckCircle2 className="w-4 h-4 ml-2" />
            </GlowButton>
          )}
        </div>
      </div>
    );
  }

  // ═══ DSA CODING INTERVIEW (existing DSA code from here) ═══

  // Run Code
  const handleRunCode = async () => {
    const isMed = activeQuestion === 'medium';
    const currentQ = isMed ? mediumQ : hardQ;
    const currentCode = isMed ? mediumCode : hardCode;
    
    if (!currentQ || !currentCode.trim()) return;

    setIsRunningCode(true);
    try {
      const res = await fetch(`${API}/mock-interview/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_title: currentQ.title,
          function_name: currentQ.function_name,
          language,
          source_code: currentCode,
          test_cases: currentQ.test_cases,
        }),
      });
      const data = await res.json();
      if (isMed) {
        setRunResultsMedium(data);
      } else {
        setRunResultsHard(data);
      }
    } catch (e) {
      console.error('Run failed', e);
      alert('Failed to run code. Make sure the backend is running.');
    }
    setIsRunningCode(false);
  };

  // Submit interview
  const handleSubmitInterview = async () => {
    if (!mediumQ || !hardQ) return;
    setTimerRunning(false);
    setIsEvaluating(true);

    let medData: EvalResult | null = null;
    let hardData: EvalResult | null = null;

    // Evaluate medium
    setEvalStep(`Evaluating "${mediumQ.title}" (Medium)...`);
    try {
      const medRes = await fetch(`${API}/mock-interview/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          topic: selectedTopic,
          difficulty: 'medium',
          question_title: mediumQ.title,
          function_name: mediumQ.function_name,
          language,
          source_code: mediumCode,
          time_taken_seconds: totalSeconds,
          test_cases: mediumQ.test_cases,
        }),
      });
      medData = await medRes.json();
      setMediumResult(medData);
    } catch (e) {
      console.error(e);
      medData = {
        question_title: mediumQ.title, difficulty: 'medium',
        final_score: 0, test_case_score: 0, time_complexity_score: 0,
        code_quality_score: 0, edge_case_score: 0, passed_test_cases: 0,
        total_test_cases: mediumQ.test_cases.length, test_results: [],
        time_complexity: 'N/A', space_complexity: 'N/A', is_optimal: false,
        feedback: 'Evaluation failed — backend may be unavailable.',
        improvement_suggestion: '', follow_up_questions: [],
        time_taken_seconds: totalSeconds, error: String(e),
      };
      setMediumResult(medData);
    }

    // Evaluate hard
    setEvalStep(`Evaluating "${hardQ.title}" (Hard)...`);
    try {
      const hardRes = await fetch(`${API}/mock-interview/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          topic: selectedTopic,
          difficulty: 'hard',
          question_title: hardQ.title,
          function_name: hardQ.function_name,
          language,
          source_code: hardCode,
          time_taken_seconds: totalSeconds,
          test_cases: hardQ.test_cases,
        }),
      });
      hardData = await hardRes.json();
      setHardResult(hardData);
    } catch (e) {
      console.error(e);
      hardData = {
        question_title: hardQ.title, difficulty: 'hard',
        final_score: 0, test_case_score: 0, time_complexity_score: 0,
        code_quality_score: 0, edge_case_score: 0, passed_test_cases: 0,
        total_test_cases: hardQ.test_cases.length, test_results: [],
        time_complexity: 'N/A', space_complexity: 'N/A', is_optimal: false,
        feedback: 'Evaluation failed — backend may be unavailable.',
        improvement_suggestion: '', follow_up_questions: [],
        time_taken_seconds: totalSeconds, error: String(e),
      };
      setHardResult(hardData);
    }

    const totalScore = Math.round(((medData?.final_score || 0) + (hardData?.final_score || 0)) / 2);

    // Save to MongoDB
    setEvalStep('Saving results...');
    try {
      await fetch(`${API}/mock-interview/save-results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          topic: selectedTopic,
          medium_score: medData || {},
          hard_score: hardData || {},
          total_score: totalScore,
          time_taken_seconds: totalSeconds,
        }),
      });
    } catch (e) {
      console.error('Save failed:', e);
    }

    // Also save to localStorage for the analysis page
    const history = JSON.parse(localStorage.getItem('mock_interview_history') || '[]');
    history.unshift({
      topic: selectedTopic,
      medium_score: medData || {},
      hard_score: hardData || {},
      total_score: totalScore,
      time_taken_seconds: totalSeconds,
      created_at: new Date().toISOString(),
    });
    localStorage.setItem('mock_interview_history', JSON.stringify(history.slice(0, 50)));

    setIsEvaluating(false);
    setPhase('results');
  };

  // ═══════════════════════════════════════════════════════════════
  // PHASE 1: TOPIC SELECTION
  // ═══════════════════════════════════════════════════════════════
  if (phase === 'select') {
    return (
      <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-3xl"
        >
          <div className="text-center mb-10">
            <button onClick={() => setRoundType(null)} className="text-text-muted hover:text-white text-sm mb-4 inline-flex items-center gap-1 transition-colors">
              ← Back to Round Selection
            </button>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-sm font-semibold mb-6">
              <Brain className="w-4 h-4" />
              Mock DSA Interview
            </div>
            <h1 className="text-4xl lg:text-5xl font-display font-bold text-white mb-4 tracking-tight">
              Choose Your Arena
            </h1>
            <p className="text-text-secondary text-lg max-w-xl mx-auto">
              Select a DSA topic. You'll solve <span className="text-accent-cyan font-semibold">1 Medium</span> + <span className="text-accent-rose font-semibold">1 Hard</span> problem under timed conditions.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {TOPICS.map((topic) => (
              <motion.button
                key={topic.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedTopic(topic.id)}
                className={cn(
                  'relative flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-300',
                  selectedTopic === topic.id
                    ? 'border-accent-rose bg-accent-rose/10 shadow-[0_0_30px_rgba(244,63,94,0.15)] scale-[1.02]'
                    : 'border-bg-border bg-bg-surface hover:border-slate-500 hover:bg-bg-elevated'
                )}
              >
                <span className="text-3xl">{topic.icon}</span>
                <span className={cn(
                  'font-semibold text-sm',
                  selectedTopic === topic.id ? 'text-white' : 'text-text-secondary'
                )}>
                  {topic.label}
                </span>
                {selectedTopic === topic.id && (
                  <motion.div
                    layoutId="topic-check"
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-accent-rose flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {/* Language Selector */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <span className="text-sm text-text-muted">Language:</span>
            {LANGUAGES.map(lang => (
              <button
                key={lang.id}
                onClick={() => setLanguage(lang.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-semibold transition-all border',
                  language === lang.id
                    ? 'bg-accent-blue/15 border-accent-blue text-accent-blue'
                    : 'bg-bg-surface border-bg-border text-text-secondary hover:text-white hover:border-slate-500'
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="flex justify-center">
            <GlowButton
              variant="rose"
              onClick={() => selectedTopic && fetchQuestions(selectedTopic)}
              className={cn(
                'px-12 py-4 text-lg',
                !selectedTopic && 'opacity-40 pointer-events-none'
              )}
            >
              {loadingQuestions ? (
                <span className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading Problems...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  Start Interview <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </GlowButton>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // EVALUATING OVERLAY
  // ═══════════════════════════════════════════════════════════════
  if (isEvaluating) {
    return (
      <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full border-4 border-accent-rose border-t-transparent animate-spin" />
          <h2 className="text-2xl font-display font-bold text-white mb-3">Evaluating Your Solutions</h2>
          <p className="text-text-secondary mb-2">{evalStep}</p>
          <div className="flex items-center justify-center gap-2 text-xs text-text-muted mt-4">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
            AI is analyzing code quality, complexity, and edge cases...
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // PHASE 3: RESULTS
  // ═══════════════════════════════════════════════════════════════
  if (phase === 'results' && mediumResult && hardResult) {
    const totalScore = Math.round((mediumResult.final_score + hardResult.final_score) / 2);
    return (
      <div className="min-h-[calc(100vh-6rem)] p-6 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-sm font-semibold mb-4">
              <Trophy className="w-4 h-4" />
              Interview Complete
            </div>
            <h1 className="text-4xl font-display font-bold text-white mb-2">Your Score</h1>
            <div className={cn(
              'text-7xl font-black font-display',
              totalScore >= 80 ? 'text-emerald-400' : totalScore >= 50 ? 'text-amber-400' : 'text-red-400'
            )}>
              {totalScore}<span className="text-2xl text-text-muted">/100</span>
            </div>
            <p className="text-text-secondary mt-2">
              Time: {formatTime(totalSeconds)} • Topic: {TOPICS.find(t => t.id === selectedTopic)?.label}
            </p>
          </div>

          {/* Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {[
              { label: 'Medium', result: mediumResult, color: 'cyan' },
              { label: 'Hard', result: hardResult, color: 'rose' },
            ].map(({ label, result, color }) => (
              <GlowCard key={label} glowColor={color as any} className="bg-bg-surface border-bg-border p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <div className={`text-xs font-bold uppercase tracking-wider text-accent-${color} mb-1`}>{label}</div>
                    <h3 className="text-lg font-bold text-white">{result.question_title}</h3>
                  </div>
                  <div className={cn(
                    'text-3xl font-black',
                    result.final_score >= 70 ? 'text-emerald-400' : result.final_score >= 40 ? 'text-amber-400' : 'text-red-400'
                  )}>
                    {result.final_score}
                  </div>
                </div>

                {/* Score Breakdown */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    { label: 'Test Cases', score: result.test_case_score, max: 60, icon: Target, detail: `${result.passed_test_cases}/${result.total_test_cases} passed` },
                    { label: 'Time Complexity', score: result.time_complexity_score, max: 20, icon: Timer, detail: result.time_complexity },
                    { label: 'Code Quality', score: result.code_quality_score, max: 10, icon: Code2 },
                    { label: 'Edge Cases', score: result.edge_case_score, max: 10, icon: Zap },
                  ].map(item => (
                    <div key={item.label} className="bg-bg-elevated rounded-xl p-3 border border-bg-border/50">
                      <div className="flex items-center gap-1.5 mb-1">
                        <item.icon className="w-3 h-3 text-text-muted" />
                        <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">{item.label}</span>
                      </div>
                      <div className="text-lg font-bold text-white">{item.score}<span className="text-xs text-text-muted">/{item.max}</span></div>
                      {item.detail && <div className="text-[10px] text-text-muted mt-0.5">{item.detail}</div>}
                    </div>
                  ))}
                </div>

                {/* Test Results */}
                {result.test_results && result.test_results.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-text-muted uppercase mb-2">Test Case Results</div>
                    <div className="flex gap-1.5 flex-wrap">
                      {result.test_results.map((tr: any, i: number) => (
                        <div key={i} className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border',
                          tr.passed
                            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400'
                            : 'bg-red-500/15 border-red-500/50 text-red-400'
                        )}>
                          {tr.passed ? '✓' : '✗'}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Feedback */}
                {result.feedback && (
                  <div className="bg-accent-blue/5 border border-accent-blue/20 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="w-4 h-4 text-accent-blue" />
                      <span className="text-xs font-semibold text-accent-blue uppercase">AI Feedback</span>
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed">{result.feedback}</p>
                  </div>
                )}

                {result.improvement_suggestion && (
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-amber-400 uppercase">Improvement</span>
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed">{result.improvement_suggestion}</p>
                  </div>
                )}

                {/* Follow-up Questions */}
                {result.follow_up_questions && result.follow_up_questions.length > 0 && (
                  <div className="bg-bg-elevated rounded-xl p-4 border border-bg-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-accent-cyan" />
                      <span className="text-xs font-semibold text-accent-cyan uppercase">Follow-up Questions</span>
                    </div>
                    <ol className="space-y-2">
                      {result.follow_up_questions.map((q: string, i: number) => (
                        <li key={i} className="text-sm text-text-secondary flex gap-2">
                          <span className="text-accent-cyan font-bold shrink-0">{i + 1}.</span>
                          {q}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </GlowCard>
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-center gap-4">
            <GlowButton variant="blue" onClick={() => { setPhase('select'); setMediumResult(null); setHardResult(null); setTotalSeconds(0); }}>
              Try Another Topic
            </GlowButton>
            <GlowButton variant="cyan" onClick={() => window.location.href = '/analysis'}>
              <BarChart3 className="w-4 h-4 mr-2" /> View Analysis Dashboard
            </GlowButton>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // PHASE 2: THE INTERVIEW (IDE + Timer + Questions)
  // ═══════════════════════════════════════════════════════════════
  const currentQ = activeQuestion === 'medium' ? mediumQ : hardQ;
  const currentCode = activeQuestion === 'medium' ? mediumCode : hardCode;
  const setCurrentCode = activeQuestion === 'medium' ? setMediumCode : setHardCode;
  const currentRunResults = activeQuestion === 'medium' ? runResultsMedium : runResultsHard;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex-none flex items-center justify-between px-4 py-2.5 bg-bg-surface/80 backdrop-blur-md border-b border-bg-border z-20">
        <div className="flex items-center gap-4">
          {/* Topic Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent-rose/10 border border-accent-rose/30">
            <span className="text-sm">{TOPICS.find(t => t.id === selectedTopic)?.icon}</span>
            <span className="text-xs font-bold text-accent-rose uppercase tracking-wider">
              {TOPICS.find(t => t.id === selectedTopic)?.label}
            </span>
          </div>

          {/* Question Tabs */}
          <div className="flex gap-1 bg-bg-elevated rounded-lg p-0.5 border border-bg-border">
            <button
              onClick={() => setActiveQuestion('medium')}
              className={cn(
                'px-4 py-1.5 rounded-md text-xs font-bold transition-all',
                activeQuestion === 'medium'
                  ? 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30'
                  : 'text-text-secondary hover:text-white'
              )}
            >
              Q1: Medium
            </button>
            <button
              onClick={() => setActiveQuestion('hard')}
              className={cn(
                'px-4 py-1.5 rounded-md text-xs font-bold transition-all',
                activeQuestion === 'hard'
                  ? 'bg-accent-rose/20 text-accent-rose border border-accent-rose/30'
                  : 'text-text-secondary hover:text-white'
              )}
            >
              Q2: Hard
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Timer */}
          <div className="flex items-center gap-2 px-4 py-2 bg-bg-elevated rounded-lg border border-bg-border">
            <Clock className={cn('w-4 h-4', totalSeconds > 2400 ? 'text-red-400' : 'text-accent-cyan')} />
            <span className={cn(
              'font-mono text-lg font-bold tracking-wider',
              totalSeconds > 2400 ? 'text-red-400' : 'text-white'
            )}>
              {formatTime(totalSeconds)}
            </span>
          </div>

          {/* Language Selector */}
          <select
            value={language}
            onChange={e => handleLanguageChange(e.target.value)}
            className="px-3 py-2 rounded-lg bg-bg-elevated border border-bg-border text-white text-xs font-semibold focus:outline-none focus:border-accent-blue"
          >
            {LANGUAGES.map(l => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <GlowButton variant="blue" onClick={handleRunCode} disabled={isRunningCode} className="px-6 relative">
              {isRunningCode ? <Loader2 className="w-4 h-4 mr-2 animate-spin inline" /> : <Play className="w-4 h-4 mr-2 inline" />}
              {isRunningCode ? 'Running...' : 'Run Code'}
            </GlowButton>
            <GlowButton variant="rose" onClick={handleSubmitInterview} className="px-6">
              <CheckCircle2 className="w-4 h-4 mr-2 inline" /> Submit Interview
            </GlowButton>
          </div>
        </div>
      </div>

      {/* Main Split: Problem | IDE */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Problem Description */}
        <div className="w-[40%] border-r border-bg-border bg-bg-surface/30 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className={cn(
                'px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider',
                activeQuestion === 'medium'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
              )}>
                {activeQuestion}
              </span>
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Timer className="w-3 h-3" />
                {currentQ?.time_limit_minutes} min
              </span>
            </div>

            <h2 className="text-2xl font-display font-bold text-white mb-6">{currentQ?.title}</h2>

            <div className="prose prose-invert prose-sm max-w-none
              prose-p:text-text-secondary prose-p:leading-relaxed
              prose-strong:text-white
              prose-code:text-accent-cyan prose-code:bg-accent-cyan/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-xs prose-code:border prose-code:border-accent-cyan/20
              prose-pre:bg-[#1E1E1E] prose-pre:border prose-pre:border-bg-border prose-pre:rounded-xl
            ">
              {currentQ?.description.split('\n').map((line, i) => {
                if (line.startsWith('```')) return null;
                if (line.startsWith('**')) {
                  const text = line.replace(/\*\*/g, '');
                  return <p key={i} className="font-bold text-white text-base mt-4">{text}</p>;
                }
                if (line.startsWith('Input:') || line.startsWith('Output:') || line.startsWith('Explanation:')) {
                  return <p key={i} className="font-mono text-xs text-text-secondary bg-bg-elevated px-3 py-1.5 rounded-lg border border-bg-border">{line}</p>;
                }
                if (line.startsWith('-')) {
                  return <p key={i} className="text-text-secondary text-sm ml-2">{line}</p>;
                }
                return line.trim() ? <p key={i} className="text-text-secondary text-sm leading-relaxed">{line}</p> : <div key={i} className="h-2" />;
              })}
            </div>

            {/* Test Cases Area */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Test Cases ({currentQ?.test_cases.length})
                </h3>
                {currentRunResults && (
                  <div className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                    currentRunResults.passed === currentRunResults.total 
                      ? "bg-emerald-500/20 text-emerald-400" 
                      : "bg-red-500/20 text-red-400"
                  )}>
                    {currentRunResults.passed} / {currentRunResults.total} Passed
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {currentRunResults && currentRunResults.results ? (
                  currentRunResults.results.map((tr: any, i: number) => (
                    <div key={i} className={cn(
                      "rounded-lg p-3 font-mono text-xs border",
                      tr.passed ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"
                    )}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-text-muted">Test Case {i + 1}</div>
                        <div className={tr.passed ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                          {tr.passed ? 'Passed ✓' : 'Failed ✗'}
                        </div>
                      </div>
                      <div className="text-text-muted mb-1">Input: <span className="text-accent-cyan break-all">{JSON.stringify(tr.input)}</span></div>
                      {!tr.passed && (
                        <div className="text-text-muted mb-1">Expected: <span className="text-emerald-400 break-all">{JSON.stringify(tr.expected)}</span></div>
                      )}
                      {(tr.actual !== undefined || tr.error) && (
                        <div className="text-text-muted">
                          Actual: <span className={tr.passed ? "text-emerald-400 break-all" : "text-red-400 break-all"}>
                            {tr.error ? tr.error : JSON.stringify(tr.actual)}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <>
                    {currentQ?.test_cases.slice(0, 3).map((tc, i) => (
                      <div key={i} className="bg-bg-elevated rounded-lg p-3 border border-bg-border/50 font-mono text-xs">
                        <div className="text-text-muted mb-1">Input: <span className="text-accent-cyan break-all">{JSON.stringify(tc.input)}</span></div>
                        <div className="text-text-muted">Expected: <span className="text-emerald-400 break-all">{JSON.stringify(tc.output)}</span></div>
                      </div>
                    ))}
                    {(currentQ?.test_cases.length || 0) > 3 && (
                      <p className="text-[10px] text-text-muted italic">+ {(currentQ?.test_cases.length || 0) - 3} hidden test cases</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Code Editor */}
        <div className="flex-1 flex flex-col bg-[#1E1E1E] min-w-0">
          <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#3C3C3C]">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-text-muted" />
              <span className="text-xs font-mono text-text-muted">{currentQ?.function_name}.{language === 'python' ? 'py' : language === 'javascript' ? 'js' : language === 'java' ? 'java' : 'cpp'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <Editor
              height="100%"
              language={LANGUAGES.find(l => l.id === language)?.monacoId || 'python'}
              theme="vs-dark"
              value={currentCode}
              onChange={(v) => setCurrentCode(v || '')}
              options={{
                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                fontSize: 14,
                lineHeight: 22,
                minimap: { enabled: false },
                padding: { top: 16, bottom: 16 },
                scrollBeyondLastLine: false,
                renderLineHighlight: 'all',
                cursorBlinking: 'smooth',
                smoothScrolling: true,
                wordWrap: 'on',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
