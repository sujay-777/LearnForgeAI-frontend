import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from './GlowButton';

interface GlowCardProps extends HTMLMotionProps<"div"> {
  active?: boolean;
  glowColor?: 'blue' | 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'none';
  children: React.ReactNode;
}

export const GlowCard = ({ active = false, glowColor = 'none', className, children, ...props }: GlowCardProps) => {
  const glowClasses = {
    none: '',
    blue: 'shadow-[var(--glow-blue)] border-accent-blue',
    violet: 'shadow-[var(--glow-violet)] border-accent-violet',
    cyan: 'shadow-[var(--glow-cyan)] border-accent-cyan',
    emerald: 'shadow-[var(--glow-emerald)] border-accent-emerald',
    amber: 'shadow-[var(--glow-amber)] border-accent-amber',
    rose: 'shadow-[var(--glow-rose)] border-accent-rose',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'bg-bg-surface border border-bg-border rounded-xl p-6 transition-all duration-300',
        active ? glowClasses[glowColor] : 'hover:border-slate-700',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};
