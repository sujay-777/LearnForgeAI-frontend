import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { GlowCard } from '@/components/ui/GlowCard';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { Map, Cpu, BookOpen, UserCircle, Layers, Code2, Flame, Trophy, Play } from 'lucide-react';
import { ParticleField } from '@/components/ui/ParticleField';

export default function Dashboard() {
  const navigate = useNavigate();
  const { streak, topicsMastered, mockInterviewsDone } = useAppStore();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('userProfile');
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  const agents = [
    { id: 1, name: 'Roadmap Architect', desc: 'Your personalized placement plan', icon: Map, color: 'blue', path: '/roadmap' },
    { id: 2, name: 'DSA Visualizer', desc: 'Animated data structure execution', icon: Cpu, color: 'cyan', path: '/dsa' },
    { id: 3, name: 'Coding IDE Coach', desc: 'Live code review and explanations', icon: Code2, color: 'emerald', path: '/ide' },
    { id: 4, name: 'System Design Pro', desc: 'Interactive arch diagrams & OS', icon: Layers, color: 'amber', path: '/system-design' },
    { id: 5, name: 'Mock Interviewer', desc: 'FAANG-style simulated interviews', icon: UserCircle, color: 'rose', path: '/interview' },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 relative z-10">
      
      {/* Welcome Header */}
      <div className="bg-bg-surface/50 backdrop-blur-md border border-bg-border rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <ParticleField />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">
              Welcome back, {profile?.name || 'Engineer'}
            </h1>
            <p className="text-text-secondary text-lg">
              Target: <span className="font-semibold text-accent-cyan">{profile?.targetRole} at {profile?.targetCompanies?.[0]}</span>
            </p>
          </div>
          <GlowCard className="bg-bg-elevated border-accent-rose/30 pt-4 pb-4 px-6 relative overflow-hidden group hover:border-accent-rose/60 transition-colors cursor-pointer" onClick={() => navigate('/interview')}>
            <div className="absolute inset-0 bg-gradient-to-r from-accent-rose/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent-rose/20 rounded-full text-accent-rose">
                <Play className="w-5 h-5 fill-current" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-accent-rose uppercase tracking-wider mb-1">Resume Prep</div>
                <div className="text-white font-medium">Continue Mock Interview</div>
              </div>
            </div>
          </GlowCard>
        </div>
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 relative z-10">
          <div className="bg-bg-elevated/80 backdrop-blur-sm border border-bg-border rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-accent-amber/20 rounded-full flex items-center justify-center border border-accent-amber/30">
              <Flame className="w-6 h-6 text-accent-amber" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white"><AnimatedCounter value={streak} /> Day</div>
              <div className="text-sm text-text-secondary">Current Streak</div>
            </div>
          </div>
          
          <div className="bg-bg-elevated/80 backdrop-blur-sm border border-bg-border rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-accent-emerald/20 rounded-full flex items-center justify-center border border-accent-emerald/30">
              <BookOpen className="w-6 h-6 text-accent-emerald" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white"><AnimatedCounter value={topicsMastered} /></div>
              <div className="text-sm text-text-secondary">Topics Mastered</div>
            </div>
          </div>
          
          <div className="bg-bg-elevated/80 backdrop-blur-sm border border-bg-border rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-accent-rose/20 rounded-full flex items-center justify-center border border-accent-rose/30">
              <Trophy className="w-6 h-6 text-accent-rose" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white"><AnimatedCounter value={mockInterviewsDone * 10 || 75} />%</div>
              <div className="text-sm text-text-secondary">Avg Readines Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Agents Grid */}
      <div>
        <h2 className="text-xl font-display font-bold text-white mb-6 uppercase tracking-wider opacity-80 pl-2">The Multi-Agent Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <GlowCard 
              key={agent.id} 
              glowColor={agent.color as any} 
              className="group cursor-pointer hover:scale-[1.02] transition-transform duration-300"
              onClick={() => navigate(agent.path)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-accent-${agent.color}/20 text-accent-${agent.color}`}>
                  <agent.icon className="w-6 h-6" />
                </div>
                <div className="px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider bg-bg-surface border border-bg-border text-text-secondary">
                  Agent {agent.id}
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{agent.name}</h3>
              <p className="text-sm text-text-secondary mb-6 line-clamp-2">{agent.desc}</p>
              
              <div className={`text-xs font-semibold text-accent-${agent.color} flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 duration-300`}>
                Launch Agent &rarr;
              </div>
            </GlowCard>
          ))}
        </div>
      </div>

    </div>
  );
}
