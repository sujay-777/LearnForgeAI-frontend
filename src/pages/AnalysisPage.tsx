import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Trophy, Target, Clock, Brain, TrendingUp,
  ArrowLeft, CheckCircle2, Flame, Star, BookOpen,
  FileText, Zap, Award, Activity
} from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { GlowButton, cn } from '@/components/ui/GlowButton';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000/api';

interface AnalyticsData {
  dsa_interviews: any[];
  interview_rounds: any[];
  quiz_results: any[];
  study_guides: any[];
}

export default function AnalysisPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData>({ dsa_interviews: [], interview_rounds: [], quiz_results: [], study_guides: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { loadAnalytics(); }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/analytics/all/${user?.id || 'anonymous'}`);
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error('Analytics fetch failed:', e);
      // Fallback to localStorage for DSA
      try {
        const local = JSON.parse(localStorage.getItem('mock_interview_history') || '[]');
        setData(d => ({ ...d, dsa_interviews: local }));
      } catch (err) {}
    }
    setLoading(false);
  };

  // Stats computation
  const stats = useMemo(() => {
    const { dsa_interviews, interview_rounds, quiz_results, study_guides } = data;

    const totalTests = dsa_interviews.length + interview_rounds.length + quiz_results.length;
    const totalStudyGuides = study_guides.length;

    // DSA stats
    const dsaAvg = dsa_interviews.length > 0
      ? Math.round(dsa_interviews.reduce((a, r) => a + (r.total_score || 0), 0) / dsa_interviews.length)
      : 0;

    // Round stats by type
    const aptitudeRounds = interview_rounds.filter((r: any) => r.round_type === 'aptitude');
    const hrRounds = interview_rounds.filter((r: any) => r.round_type === 'hr');
    const mixedRounds = interview_rounds.filter((r: any) => r.round_type === 'mixed');

    const calcAvg = (arr: any[]) => arr.length > 0
      ? Math.round(arr.reduce((a, r) => a + (r.percentage || 0), 0) / arr.length)
      : 0;

    // Quiz stats
    const quizAvg = quiz_results.length > 0
      ? Math.round(quiz_results.reduce((a, r) => a + ((r.score / r.total) * 100 || 0), 0) / quiz_results.length)
      : 0;

    // Time spent
    const totalTimeSec = [...dsa_interviews, ...interview_rounds].reduce((a, r) => a + (r.time_taken_seconds || 0), 0);

    // Best scores
    const bestDsa = dsa_interviews.length > 0 ? Math.max(...dsa_interviews.map((r: any) => r.total_score || 0)) : 0;
    const bestRound = interview_rounds.length > 0 ? Math.max(...interview_rounds.map((r: any) => r.percentage || 0)) : 0;

    // Overall weighted average
    const allScores = [
      ...dsa_interviews.map((r: any) => r.total_score || 0),
      ...interview_rounds.map((r: any) => r.percentage || 0),
      ...quiz_results.map((r: any) => Math.round((r.score / r.total) * 100) || 0),
    ];
    const overallAvg = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

    // Recent activity (last 10)
    const allActivity = [
      ...dsa_interviews.map((r: any) => ({ ...r, activity_type: 'DSA Interview', score_pct: r.total_score, color: 'rose' })),
      ...interview_rounds.map((r: any) => ({ ...r, activity_type: `${r.round_type?.charAt(0).toUpperCase()}${r.round_type?.slice(1)} Round`, score_pct: r.percentage, color: r.round_type === 'aptitude' ? 'blue' : r.round_type === 'hr' ? 'amber' : 'violet' })),
      ...quiz_results.map((r: any) => ({ ...r, activity_type: 'Self-Learning Quiz', score_pct: Math.round((r.score / r.total) * 100), color: 'cyan' })),
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 15);

    return {
      totalTests, totalStudyGuides, dsaAvg, quizAvg, overallAvg,
      aptitudeAvg: calcAvg(aptitudeRounds), hrAvg: calcAvg(hrRounds), mixedAvg: calcAvg(mixedRounds),
      aptitudeCount: aptitudeRounds.length, hrCount: hrRounds.length, mixedCount: mixedRounds.length,
      dsaCount: dsa_interviews.length, quizCount: quiz_results.length,
      totalTimeSec, bestDsa, bestRound, allActivity,
    };
  }, [data]);

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  const getGrade = (pct: number) => {
    if (pct >= 90) return { grade: 'A+', color: 'text-emerald-400', bg: 'bg-emerald-400/20' };
    if (pct >= 80) return { grade: 'A', color: 'text-emerald-400', bg: 'bg-emerald-400/20' };
    if (pct >= 70) return { grade: 'B', color: 'text-blue-400', bg: 'bg-blue-400/20' };
    if (pct >= 60) return { grade: 'C', color: 'text-amber-400', bg: 'bg-amber-400/20' };
    if (pct >= 50) return { grade: 'D', color: 'text-orange-400', bg: 'bg-orange-400/20' };
    return { grade: 'F', color: 'text-red-400', bg: 'bg-red-400/20' };
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 mb-4 mx-auto rounded-full border-4 border-bg-border border-t-accent-blue animate-spin" />
          <p className="text-text-secondary text-lg">Loading your analytics...</p>
        </div>
      </div>
    );
  }

  const TABS = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'interviews', label: 'Interviews', icon: Brain },
    { id: 'quizzes', label: 'Quizzes', icon: CheckCircle2 },
    { id: 'history', label: 'Activity Log', icon: Activity },
  ];

  return (
    <div className="min-h-[calc(100vh-6rem)] p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            Analytics Dashboard
          </h1>
          <p className="text-text-muted text-sm mt-1">Track your placement preparation progress across all modules</p>
        </div>
        <GlowButton variant="blue" onClick={() => navigate('/interview')}>
          <Zap className="w-4 h-4 mr-2" /> Take a Test
        </GlowButton>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 bg-bg-surface border border-bg-border rounded-xl p-1 mb-8">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all flex-1 justify-center",
              activeTab === tab.id
                ? "bg-accent-blue/20 text-accent-blue border border-accent-blue/20"
                : "text-text-muted hover:text-white hover:bg-white/5"
            )}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════ OVERVIEW TAB ══════════ */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Top 4 Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Overall Score', value: `${stats.overallAvg}%`, icon: Trophy, color: 'amber', sub: `${stats.totalTests} tests taken` },
              { label: 'Best Score', value: `${Math.max(stats.bestDsa, stats.bestRound)}%`, icon: Star, color: 'emerald', sub: 'Personal best' },
              { label: 'Total Time', value: formatTime(stats.totalTimeSec), icon: Clock, color: 'cyan', sub: `${stats.totalTests + stats.totalStudyGuides} activities` },
              { label: 'Study Guides', value: String(stats.totalStudyGuides), icon: BookOpen, color: 'violet', sub: 'PDFs generated' },
            ].map((card, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <GlowCard glowColor={card.color as any}>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <card.icon className={`w-5 h-5 text-accent-${card.color}`} />
                      <span className="text-[10px] font-bold uppercase text-text-muted">{card.label}</span>
                    </div>
                    <p className="text-3xl font-black text-white">{card.value}</p>
                    <p className="text-xs text-text-muted mt-1">{card.sub}</p>
                  </div>
                </GlowCard>
              </motion.div>
            ))}
          </div>

          {/* Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score by Category */}
            <GlowCard glowColor="blue">
              <div className="p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <Target className="w-5 h-5 text-accent-blue" /> Score by Category
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'DSA Coding', avg: stats.dsaAvg, count: stats.dsaCount, color: 'rose', icon: '💻' },
                    { label: 'Aptitude', avg: stats.aptitudeAvg, count: stats.aptitudeCount, color: 'blue', icon: '🧮' },
                    { label: 'HR Interview', avg: stats.hrAvg, count: stats.hrCount, color: 'amber', icon: '💼' },
                    { label: 'Mixed Mock', avg: stats.mixedAvg, count: stats.mixedCount, color: 'violet', icon: '🎯' },
                    { label: 'Self-Learning Quiz', avg: stats.quizAvg, count: stats.quizCount, color: 'cyan', icon: '📝' },
                  ].map((cat, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm text-white font-semibold flex items-center gap-2">
                          {cat.icon} {cat.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-text-muted">{cat.count} test{cat.count !== 1 ? 's' : ''}</span>
                          <span className={cn("text-sm font-black", cat.avg >= 70 ? 'text-emerald-400' : cat.avg >= 50 ? 'text-amber-400' : 'text-red-400')}>
                            {cat.count > 0 ? `${cat.avg}%` : '—'}
                          </span>
                        </div>
                      </div>
                      <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: cat.count > 0 ? `${cat.avg}%` : '0%' }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                          className={`h-full rounded-full bg-gradient-to-r from-accent-${cat.color} to-accent-${cat.color}/60`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </GlowCard>

            {/* Grade Card + Quick Stats */}
            <div className="space-y-6">
              <GlowCard glowColor={stats.overallAvg >= 70 ? 'emerald' : stats.overallAvg >= 50 ? 'amber' : 'rose'}>
                <div className="p-6 text-center">
                  <p className="text-xs font-bold uppercase text-text-muted mb-3">YOUR GRADE</p>
                  <div className={cn("w-28 h-28 mx-auto rounded-full flex items-center justify-center border-4 mb-4", getGrade(stats.overallAvg).bg, `border-current ${getGrade(stats.overallAvg).color}`)}>
                    <span className={cn("text-5xl font-black", getGrade(stats.overallAvg).color)}>{getGrade(stats.overallAvg).grade}</span>
                  </div>
                  <p className="text-white font-bold text-lg">{stats.overallAvg}% Overall</p>
                  <p className="text-text-muted text-sm mt-1">
                    {stats.overallAvg >= 80 ? '🔥 Outstanding performance!' :
                     stats.overallAvg >= 60 ? '💪 Good progress, keep going!' :
                     stats.overallAvg >= 40 ? '📈 Room for improvement' : '🚀 Start practicing to see results'}
                  </p>
                </div>
              </GlowCard>

              {/* Test Distribution */}
              <GlowCard glowColor="violet">
                <div className="p-6">
                  <h3 className="text-sm font-bold text-white mb-4">Test Distribution</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'DSA', count: stats.dsaCount, color: 'rose' },
                      { label: 'Aptitude', count: stats.aptitudeCount, color: 'blue' },
                      { label: 'HR', count: stats.hrCount, color: 'amber' },
                      { label: 'Quizzes', count: stats.quizCount, color: 'cyan' },
                    ].map((d, i) => (
                      <div key={i} className={`bg-accent-${d.color}/5 border border-accent-${d.color}/20 rounded-xl p-3 text-center`}>
                        <p className={`text-2xl font-black text-accent-${d.color}`}>{d.count}</p>
                        <p className="text-[10px] text-text-muted font-bold uppercase">{d.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </div>
          </div>

          {/* Score Trend (simple bar chart) */}
          {stats.allActivity.length > 0 && (
            <GlowCard glowColor="cyan">
              <div className="p-6">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-accent-cyan" /> Recent Score Trend
                </h3>
                <div className="flex items-end gap-2 h-40">
                  {stats.allActivity.slice(0, 15).reverse().map((a: any, i: number) => {
                    const pct = a.score_pct || 0;
                    return (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(pct, 5)}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                        className="flex-1 min-w-0 group relative"
                      >
                        <div
                          className={cn(
                            "w-full h-full rounded-t-md cursor-pointer transition-opacity hover:opacity-80",
                            pct >= 70 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500"
                          )}
                          title={`${a.activity_type}: ${pct}%`}
                        />
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] text-text-muted font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {pct}%
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-[9px] text-text-muted">Oldest</span>
                  <span className="text-[9px] text-text-muted">Most Recent →</span>
                </div>
              </div>
            </GlowCard>
          )}
        </motion.div>
      )}

      {/* ══════════ INTERVIEWS TAB ══════════ */}
      {activeTab === 'interviews' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* DSA Interviews */}
          <h3 className="text-lg font-bold text-white flex items-center gap-2">💻 DSA Coding Interviews</h3>
          {data.dsa_interviews.length === 0 ? (
            <p className="text-text-muted text-sm py-4">No DSA interviews yet. <button className="text-accent-blue underline" onClick={() => navigate('/interview')}>Start one now</button></p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.dsa_interviews.map((r: any, i: number) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <GlowCard glowColor="rose">
                    <div className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase text-text-muted">{r.topic || 'DSA'}</span>
                        <span className={cn("text-xs font-bold px-2 py-1 rounded", r.total_score >= 70 ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400")}>
                          {r.total_score || 0}%
                        </span>
                      </div>
                      <div className="h-2 bg-bg-elevated rounded-full overflow-hidden mb-3">
                        <div className={cn("h-full rounded-full", r.total_score >= 70 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${r.total_score || 0}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-text-muted">
                        <span>⏱️ {Math.round((r.time_taken_seconds || 0) / 60)}m</span>
                        <span>{r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                  </GlowCard>
                </motion.div>
              ))}
            </div>
          )}

          {/* Interview Rounds */}
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-8">🎯 Interview Rounds (Aptitude / HR / Mixed)</h3>
          {data.interview_rounds.length === 0 ? (
            <p className="text-text-muted text-sm py-4">No interview rounds yet. <button className="text-accent-blue underline" onClick={() => navigate('/interview')}>Start one now</button></p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.interview_rounds.map((r: any, i: number) => {
                const typeColors: Record<string, string> = { aptitude: 'blue', hr: 'amber', mixed: 'violet' };
                const typeIcons: Record<string, string> = { aptitude: '🧮', hr: '💼', mixed: '🎯' };
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <GlowCard glowColor={typeColors[r.round_type] as any || 'blue'}>
                      <div className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-bold text-white">{typeIcons[r.round_type] || '📋'} {r.round_type?.charAt(0).toUpperCase()}{r.round_type?.slice(1)}</span>
                          <span className={cn("text-xs font-bold px-2 py-1 rounded", r.percentage >= 70 ? "bg-emerald-500/20 text-emerald-400" : r.percentage >= 50 ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400")}>
                            {r.score}/{r.total} ({r.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden mb-3">
                          <div className={cn("h-full rounded-full", `bg-accent-${typeColors[r.round_type] || 'blue'}`)} style={{ width: `${r.percentage}%` }} />
                        </div>
                        <div className="flex justify-between text-[10px] text-text-muted">
                          <span>⏱️ {Math.round((r.time_taken_seconds || 0) / 60)}m spent</span>
                          <span>{r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}</span>
                        </div>
                      </div>
                    </GlowCard>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* ══════════ QUIZZES TAB ══════════ */}
      {activeTab === 'quizzes' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">📝 Self-Learning Quizzes</h3>
          {data.quiz_results.length === 0 ? (
            <p className="text-text-muted text-sm py-4">No quizzes yet. <button className="text-accent-blue underline" onClick={() => navigate('/self-learning')}>Generate one now</button></p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.quiz_results.map((r: any, i: number) => {
                const pct = Math.round((r.score / r.total) * 100);
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <GlowCard glowColor="cyan">
                      <div className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-bold text-white">📝 Quiz</span>
                          <span className={cn("text-xs font-bold px-2 py-1 rounded", pct >= 70 ? "bg-emerald-500/20 text-emerald-400" : pct >= 50 ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400")}>
                            {r.score}/{r.total} ({pct}%)
                          </span>
                        </div>
                        {r.source_filename && (
                          <p className="text-[10px] text-text-muted mb-2 truncate">📄 {r.source_filename}</p>
                        )}
                        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden mb-3">
                          <div className="h-full rounded-full bg-accent-cyan" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[10px] text-text-muted text-right">{r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}</p>
                      </div>
                    </GlowCard>
                  </motion.div>
                );
              })}
            </div>
          )}

          <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-8">📚 Study Guides Generated</h3>
          {data.study_guides.length === 0 ? (
            <p className="text-text-muted text-sm py-4">No study guides yet. <button className="text-accent-blue underline" onClick={() => navigate('/self-learning')}>Generate one now</button></p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.study_guides.map((g: any, i: number) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <GlowCard glowColor="violet">
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-accent-violet" />
                        <span className="text-sm font-bold text-white">Study Guide</span>
                      </div>
                      <p className="text-xs text-text-secondary truncate mb-1">📕 {g.textbook_filename}</p>
                      <p className="text-xs text-text-secondary truncate mb-3">📋 {g.qbank_filename}</p>
                      <p className="text-[10px] text-text-muted text-right">{g.created_at ? new Date(g.created_at).toLocaleDateString() : ''}</p>
                    </div>
                  </GlowCard>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ══════════ ACTIVITY LOG TAB ══════════ */}
      {activeTab === 'history' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-accent-blue" /> All Activity
          </h3>
          {stats.allActivity.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <p className="text-text-muted">No activity yet. Start practicing to see your progress here!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.allActivity.map((a: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-4 p-4 bg-bg-surface border border-bg-border rounded-xl hover:bg-white/[0.02] transition-colors"
                >
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0", `bg-accent-${a.color}/20`)}>
                    {a.activity_type.includes('DSA') ? '💻' :
                     a.activity_type.includes('Aptitude') ? '🧮' :
                     a.activity_type.includes('Hr') ? '💼' :
                     a.activity_type.includes('Mixed') ? '🎯' : '📝'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{a.activity_type}</p>
                    <p className="text-[10px] text-text-muted">
                      {a.topic ? `Topic: ${a.topic} • ` : ''}{a.created_at ? new Date(a.created_at).toLocaleString() : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={cn(
                      "text-lg font-black",
                      a.score_pct >= 70 ? "text-emerald-400" : a.score_pct >= 50 ? "text-amber-400" : "text-red-400"
                    )}>
                      {a.score_pct}%
                    </span>
                    {a.time_taken_seconds && (
                      <p className="text-[10px] text-text-muted">⏱️ {Math.round(a.time_taken_seconds / 60)}m</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Empty state for no data at all */}
      {stats.totalTests === 0 && stats.totalStudyGuides === 0 && activeTab === 'overview' && (
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-bg-surface border border-bg-border flex items-center justify-center">
            <BarChart3 className="w-10 h-10 text-text-muted" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">No Data Yet</h2>
          <p className="text-text-secondary mb-6">Complete some interviews, quizzes, or generate study guides to see your analytics here.</p>
          <div className="flex gap-4 justify-center">
            <GlowButton variant="rose" onClick={() => navigate('/interview')}>
              <Brain className="w-4 h-4 mr-2" /> Take Interview
            </GlowButton>
            <GlowButton variant="cyan" onClick={() => navigate('/self-learning')}>
              <BookOpen className="w-4 h-4 mr-2" /> Self Learning
            </GlowButton>
          </div>
        </div>
      )}
    </div>
  );
}
