import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlowButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'blue' | 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose';
  children: React.ReactNode;
}

export const GlowButton = ({ variant = 'blue', className, children, ...props }: GlowButtonProps) => {
  const glowColors = {
    blue: 'shadow-[var(--glow-blue)] hover:shadow-[#4F8EF780]',
    violet: 'shadow-[var(--glow-violet)] hover:shadow-[#8B5CF680]',
    cyan: 'shadow-[var(--glow-cyan)] hover:shadow-[#06B6D480]',
    emerald: 'shadow-[var(--glow-emerald)] hover:shadow-[#10B98180]',
    amber: 'shadow-[var(--glow-amber)] hover:shadow-[#F59E0B80]',
    rose: 'shadow-[var(--glow-rose)] hover:shadow-[#F43F5E80]',
  };

  const bgColors = {
    blue: 'bg-accent-blue text-white',
    violet: 'bg-accent-violet text-white',
    cyan: 'bg-accent-cyan text-white',
    emerald: 'bg-accent-emerald text-white',
    amber: 'bg-accent-amber text-black',
    rose: 'bg-accent-rose text-white',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'px-6 py-3 rounded-lg font-medium transition-all duration-300',
        bgColors[variant],
        glowColors[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
};
