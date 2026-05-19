import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAgentStore } from '@/store/useAgentStore';
import { cn } from '@/components/ui/GlowButton';
import { Map, BookOpen, Cpu, Terminal, Layers, MessageSquare, ChevronLeft, Menu, BarChart3, Brain, Sparkles } from 'lucide-react';

export const Sidebar = () => {
  const { agents } = useAgentStore();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const links = [
    { id: 1, path: '/roadmap', icon: Map, color: 'text-accent-blue', bgHover: 'hover:bg-accent-blue/10', label: 'Roadmap Architect' },
    { id: 2, path: '/dsa', icon: Cpu, color: 'text-accent-cyan', bgHover: 'hover:bg-accent-cyan/10', label: 'DSA Visualizer' },
    { id: 3, path: '/ide', icon: Terminal, color: 'text-accent-emerald', bgHover: 'hover:bg-accent-emerald/10', label: 'Coding IDE Coach' },
    { id: 4, path: '/system-design', icon: Layers, color: 'text-accent-amber', bgHover: 'hover:bg-accent-amber/10', label: 'System Design' },
    { id: 5, path: '/interview', icon: MessageSquare, color: 'text-accent-rose', bgHover: 'hover:bg-accent-rose/10', label: 'Mock Interviewer' },
    { id: 6, path: '/self-learning', icon: Brain, color: 'text-accent-purple', bgHover: 'hover:bg-accent-purple/10', label: 'Self Learning Hub' },
    { id: 7, path: '/ai-assistant', icon: Sparkles, color: 'text-fuchsia-400', bgHover: 'hover:bg-fuchsia-400/10', label: 'AI Assistant' },
    { id: 8, path: '/analysis', icon: BarChart3, color: 'text-accent-blue', bgHover: 'hover:bg-accent-blue/10', label: 'Analysis Dashboard' },
  ];

  if (['/', '/login', '/register'].includes(location.pathname)) return null;

  return (
    <>
      {/* Fixed sidebar for large screens */}
      <aside
        className={cn(
          'hidden lg:flex flex-col fixed left-0 top-0 h-full bg-bg-surface border-r border-bg-border z-40 transition-all duration-300',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center gap-2 p-5 border-b border-bg-border', collapsed ? 'justify-center' : '')}>
          <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 flex-shrink-0 rounded-lg bg-accent-blue flex items-center justify-center text-sm font-bold text-white">LF</span>
            {!collapsed && <span className="text-xl font-display font-bold text-white truncate">LearnForge</span>}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn('ml-auto p-1 rounded text-text-muted hover:text-white transition-colors', collapsed ? 'hidden' : 'flex')}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Collapse toggle when collapsed */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="mx-auto mt-3 p-2 rounded text-text-muted hover:text-white transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Nav links */}
        <nav className="flex-1 py-4 flex flex-col gap-1 px-2 overflow-y-auto">
          {links.map((link) => {
            const agent = agents[link.id];
            const isActive = location.pathname === link.path;
            const Icon = link.icon;
            const label = agent?.name || link.label;

            return (
              <Link
                key={link.id}
                to={link.path}
                title={collapsed ? label : undefined}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-lg transition-all',
                  collapsed ? 'justify-center' : '',
                  isActive ? `bg-white/10 ${link.color}` : `text-text-secondary ${link.bgHover} hover:text-white`
                )}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? link.color : '')} />
                {!collapsed && <span className="font-medium text-sm truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Dashboard link */}
        <div className="p-3 border-t border-bg-border">
          <Link
            to="/dashboard"
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-all text-sm',
              collapsed ? 'justify-center' : ''
            )}
          >
            <span className="w-5 h-5 flex-shrink-0 rounded bg-bg-elevated border border-bg-border flex items-center justify-center text-xs font-bold text-white">D</span>
            {!collapsed && <span>Dashboard</span>}
          </Link>
        </div>
      </aside>

      {/* Spacer div to push content right on lg screens */}
      <div className={cn('hidden lg:block flex-shrink-0 transition-all duration-300', collapsed ? 'w-16' : 'w-64')} />
    </>
  );
};
