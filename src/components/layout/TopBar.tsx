import { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Activity, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const PUBLIC_PATHS = ['/', '/login', '/register'];

// ─── Streak Helpers ───
function getToday() {
  return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function loadActiveDays(): string[] {
  try {
    const raw = localStorage.getItem('streak_active_days');
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveActiveDays(days: string[]) {
  localStorage.setItem('streak_active_days', JSON.stringify(days));
}

function recordToday() {
  const days = loadActiveDays();
  const today = getToday();
  if (!days.includes(today)) {
    days.push(today);
    saveActiveDays(days);
  }
  return days;
}

function computeStreak(activeDays: string[]): number {
  if (activeDays.length === 0) return 0;
  const sorted = [...new Set(activeDays)].sort().reverse(); // most recent first
  const today = getToday();
  // streak must include today or yesterday
  let streak = 0;
  const d = new Date(today);
  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().slice(0, 10);
    if (sorted.includes(dateStr)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// ─── Calendar Component ───
function StreakCalendar({ activeDays, onClose }: { activeDays: string[]; onClose: () => void }) {
  const [viewDate, setViewDate] = useState(new Date());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const activeDaySet = useMemo(() => new Set(activeDays), [activeDays]);

  const cells: { day: number | null; isActive: boolean; isToday: boolean }[] = [];
  for (let i = 0; i < firstDay; i++) cells.push({ day: null, isActive: false, isToday: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const today = getToday();
    cells.push({ day: d, isActive: activeDaySet.has(dateStr), isToday: dateStr === today });
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className="absolute top-14 right-0 w-[320px] bg-bg-surface border border-bg-border rounded-2xl shadow-2xl p-4 z-50"
    >
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-white">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-bold text-white">{monthName}</span>
        <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1 hover:bg-bg-elevated rounded-lg transition-colors text-text-muted hover:text-white">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-text-muted uppercase">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => (
          <div key={idx} className={`w-9 h-9 flex items-center justify-center rounded-lg text-xs font-medium transition-all ${
            cell.day === null ? '' :
            cell.isActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]' :
            cell.isToday ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/30' :
            'text-text-muted hover:bg-bg-elevated'
          }`}>
            {cell.day}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-bg-border">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/40" />
          <span className="text-[10px] text-text-muted">Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-accent-blue/10 border border-accent-blue/30" />
          <span className="text-[10px] text-text-muted">Today</span>
        </div>
        <span className="text-[10px] text-text-muted ml-auto">{activeDays.length} total active days</span>
      </div>
    </motion.div>
  );
}

// ─── TopBar ───
export const TopBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [showCalendar, setShowCalendar] = useState(false);
  const [activeDays, setActiveDays] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  // Record today's activity on mount
  useEffect(() => {
    const days = recordToday();
    setActiveDays(days);
    setStreak(computeStreak(days));
  }, []);

  if (PUBLIC_PATHS.includes(location.pathname)) return null;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const fullName: string = user?.name || '';
  const initials = fullName
    ? fullName.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
    : (user?.email?.[0] ?? 'U').toUpperCase();

  return (
    <header className="h-16 border-b border-bg-border bg-bg-surface/80 backdrop-blur-md fixed top-0 left-0 right-0 lg:left-64 z-30 flex items-center justify-end px-4 sm:px-8 text-sm transition-all">
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Streak badge - clickable */}
        <div className="relative">
          <button
            onClick={() => setShowCalendar(prev => !prev)}
            className="flex items-center gap-2 text-accent-amber bg-accent-amber/10 hover:bg-accent-amber/20 px-3 py-1.5 rounded-full font-medium transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">{streak} Day Streak</span>
            <span className="sm:hidden">{streak}🔥</span>
          </button>

          <AnimatePresence>
            {showCalendar && (
              <StreakCalendar activeDays={activeDays} onClose={() => setShowCalendar(false)} />
            )}
          </AnimatePresence>
        </div>

        {/* User avatar */}
        <div
          title={user?.email ?? ''}
          className="w-8 h-8 rounded-full bg-accent-blue/20 border border-accent-blue/40 flex items-center justify-center text-xs font-bold text-accent-blue cursor-default select-none"
        >
          {initials}
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          title="Sign out"
          className="p-1.5 rounded-lg text-text-muted hover:text-accent-rose hover:bg-accent-rose/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
