import { useState, FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Zap, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ParticleField } from '@/components/ui/ParticleField';

type Mode = 'login' | 'register';

export default function AuthPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Redirect if already logged in
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'register') {
      if (!name.trim()) { setError('Please enter your full name.'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    }

    setSubmitting(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        setError(error.message);
        setSubmitting(false);
      } else {
        navigate('/dashboard');
      }
    } else {
      const { error } = await signUp(email, password, name.trim());
      if (error) {
        setError(error.message);
        setSubmitting(false);
      } else {
        navigate('/dashboard');
      }
    }
  };

  const inputClass =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:border-accent-blue/60 focus:bg-white/8 focus:outline-none transition-all duration-200';

  const features = [
    { icon: '🗺️', text: 'AI Roadmap Builder' },
    { icon: '📚', text: 'Curated Learning Paths' },
    { icon: '⚡', text: 'DSA Visualizer' },
    { icon: '💻', text: 'AI Coding IDE' },
    { icon: '🏗️', text: 'System Design Coach' },
    { icon: '🎤', text: 'Mock Interviews' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary flex overflow-hidden">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col flex-1 relative overflow-hidden">
        <ParticleField />
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/20 via-accent-violet/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col h-full px-14 py-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-auto">
            <div className="w-10 h-10 rounded-xl bg-accent-blue flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-accent-blue/30">
              LF
            </div>
            <span className="text-xl font-display font-bold text-white">LearnForge</span>
          </div>

          {/* Hero text */}
          <div className="my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-blue/10 text-accent-blue border border-accent-blue/20 text-xs font-medium mb-6">
              <Zap className="w-3 h-3" /> Powered by 6 AI Agents
            </div>
            <h2 className="text-5xl font-display font-bold text-white leading-tight mb-4">
              Forge your path.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-blue via-accent-violet to-accent-cyan">
                Land your offer.
              </span>
            </h2>
            <p className="text-text-secondary text-lg leading-relaxed mb-10">
              The comprehensive AI platform that takes you from zero to placement-ready.
            </p>

            {/* Feature pills */}
            <div className="grid grid-cols-2 gap-3">
              {features.map((f) => (
                <div key={f.text} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/8 text-sm text-text-secondary">
                  <span className="text-base">{f.icon}</span>
                  {f.text}
                </div>
              ))}
            </div>
          </div>

          <p className="text-text-muted text-xs mt-auto">© 2025 LearnForge. Built for placement warriors.</p>
        </div>
      </div>

      {/* Right panel — auth form */}
      <div className="flex-shrink-0 w-full lg:w-[480px] flex items-center justify-center p-6 lg:p-12 relative">
        {/* Subtle right-panel glow */}
        <div className="absolute inset-0 bg-gradient-to-bl from-accent-violet/5 to-transparent pointer-events-none" />

        <div className="w-full max-w-sm relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center text-xs font-bold text-white">LF</div>
            <span className="font-display font-bold text-white text-lg">LearnForge</span>
          </div>

          {/* Mode switcher */}
          <div className="flex bg-white/5 rounded-xl p-1 mb-8 border border-white/8">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  mode === m
                    ? 'bg-accent-blue text-white shadow-sm shadow-accent-blue/40'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Title */}
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="mb-6"
            >
              <h1 className="text-2xl font-display font-bold text-white mb-1">
                {mode === 'login' ? 'Welcome back' : 'Join LearnForge'}
              </h1>
              <p className="text-text-secondary text-sm">
                {mode === 'login'
                  ? 'Sign in to continue your learning journey'
                  : 'Start your placement preparation today'}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Error / Success banners */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </motion.div>
            )}
            {successMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm"
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-xs font-medium text-text-secondary mb-1.5 ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className={`${inputClass} pl-10`}
                      placeholder="Sujay Kumar"
                      autoComplete="name"
                      required={mode === 'register'}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5 ml-1">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className={`${inputClass} pl-10 pr-11`}
                  placeholder={mode === 'register' ? 'At least 6 characters' : '••••••••'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button type="button" onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-xs font-medium text-text-secondary mb-1.5 ml-1">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className={`${inputClass} pl-10 pr-11`}
                      placeholder="Repeat password"
                      autoComplete="new-password"
                      required={mode === 'register'}
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Forgot password link */}
            {mode === 'login' && (
              <div className="flex justify-end -mt-1">
                <button type="button" className="text-xs text-accent-blue hover:text-accent-cyan transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full flex items-center justify-center gap-2.5 bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-accent-blue/25 hover:shadow-accent-blue/40 hover:-translate-y-0.5 active:translate-y-0"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch mode footer */}
          <p className="text-center text-text-muted text-sm mt-6">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="text-accent-blue hover:text-accent-cyan transition-colors font-medium"
            >
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
