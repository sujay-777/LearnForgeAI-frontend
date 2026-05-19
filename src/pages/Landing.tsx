import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ParticleField } from '@/components/ui/ParticleField';
import { GlowButton } from '@/components/ui/GlowButton';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center overflow-hidden">
      <ParticleField />
      
      <div className="absolute top-0 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,rgba(79,142,247,0.15),transparent_70%)] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center z-10 max-w-4xl px-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-blue/10 text-accent-blue border border-accent-blue/20 mb-8 font-medium text-sm">
          <span className="w-2 h-2 rounded-full bg-accent-blue animate-pulse" />
          Powered by 6 AI Agents
        </div>

        <h1 className="text-6xl md:text-8xl font-display font-bold mb-6 tracking-tight leading-[1.1]">
          Forge your path.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-blue via-accent-violet to-accent-cyan">
            <TypewriterText text="Land your offer." speed={100} />
          </span>
        </h1>

        <p className="text-xl text-text-secondary mb-12 max-w-2xl mx-auto leading-relaxed">
          The comprehensive platform taking you from zero to placement-ready through personalized roadmaps, dynamic visual learning, and AI-driven mock interviews.
        </p>

        <div className="flex items-center justify-center gap-6">
          <GlowButton onClick={() => navigate('/login')} className="text-lg px-8 py-4 px-10">
            Start Your Journey
          </GlowButton>
          <GlowButton variant="cyan" onClick={() => navigate('/dashboard')} className="text-lg px-8 py-4 bg-transparent border border-accent-cyan box-border hover:bg-accent-cyan/10 text-accent-cyan">
            Load Demo Profile
          </GlowButton>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="absolute bottom-12 w-full grid grid-cols-3 divide-x divide-bg-border max-w-3xl border-t border-bg-border pt-8"
      >
        <div className="text-center">
          <div className="text-3xl font-display font-bold text-white mb-1"><AnimatedCounter value={6} /></div>
          <div className="text-sm text-text-muted font-medium uppercase tracking-wider">Specialized AI Agents</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-display font-bold text-white mb-1"><AnimatedCounter value={50} />+</div>
          <div className="text-sm text-text-muted font-medium uppercase tracking-wider">DSA Visualizations</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-display font-bold text-white mb-1"><AnimatedCounter value={100} />%</div>
          <div className="text-sm text-text-muted font-medium uppercase tracking-wider">Personalized</div>
        </div>
      </motion.div>
    </div>
  );
}
