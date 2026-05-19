import { useEffect, useRef } from 'react';
import { Bot, Code2, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAgentStore } from '@/store/useAgentStore';

interface AgentStreamProps {
  content: string;
  isStreaming: boolean;
}

export const AgentStream = ({ content, isStreaming }: AgentStreamProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { setActiveAgent } = useAgentStore();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [content]);

  // Regex to find [VISUALIZE: algorithm_name with input: example]
  const renderContent = () => {
    // Simple custom Markdown parser specifically for the Agent 2 spec
    const paragraphs = content.split('\n\n');
    
    return paragraphs.map((block, idx) => {
      // Handle VISUALIZE tags
      const visualizeMatch = block.match(/\[VISUALIZE:(.*?)\]/);
      if (visualizeMatch) {
        const algoDetails = visualizeMatch[1].trim();
        return (
          <div key={idx} className="my-4 p-4 rounded-xl border border-accent-cyan/30 bg-accent-cyan/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent-cyan/20 rounded-lg text-accent-cyan">
                <Play className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm text-text-secondary uppercase tracking-wider font-semibold">Interactive Visualization Available</div>
                <div className="text-white font-medium">{algoDetails}</div>
              </div>
            </div>
            <button 
              onClick={() => {
                setActiveAgent(3);
                navigate('/dsa');
              }}
              className="px-4 py-2 bg-accent-cyan hover:bg-[#06B6D480] text-white rounded-lg transition-colors text-sm font-medium"
            >
              Visualize Now
            </button>
          </div>
        );
      }

      // Handle Code blocks
      if (block.startsWith('```')) {
        const codeLines = block.split('\n');
        const lang = codeLines.shift()?.replace('```', '').trim() || 'python';
        // handle incomplete code block streaming ending
        if (codeLines[codeLines.length - 1] === '```') codeLines.pop();
        const code = codeLines.join('\n');
        
        return (
          <div key={idx} className="my-4 rounded-xl overflow-hidden border border-bg-border bg-[#020306]">
            <div className="flex items-center justify-between px-4 py-2 bg-bg-surface border-b border-bg-border">
              <span className="text-xs text-text-secondary uppercase font-mono">{lang}</span>
              <button 
                onClick={() => {
                  setActiveAgent(4);
                  localStorage.setItem('ideCodeSetup', code);
                  navigate('/ide');
                }}
                className="text-xs font-medium text-accent-emerald hover:text-white flex items-center gap-1 transition-colors"
              >
                <Code2 className="w-4 h-4" /> Open in IDE
              </button>
            </div>
            <pre className="p-4 text-sm font-mono text-white overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {code}
            </pre>
          </div>
        );
      }

      // Handle Headers
      if (block.startsWith('**') && block.endsWith('**')) {
        return <h3 key={idx} className="text-xl font-display font-bold text-white mt-6 mb-2">{block.replace(/\*\*/g, '')}</h3>;
      }
      
      // Handle regular text
      const bolded = block.replace(/\*\*(.*?)\*\*/g, '<span class="text-white font-semibold">$1</span>');
      return <p key={idx} className="mb-4 text-text-secondary leading-relaxed" dangerouslySetInnerHTML={{ __html: bolded }} />;
    });
  };

  return (
    <div className="prose prose-invert max-w-none text-base">
      <div className="flex gap-4">
        <div className="flex-shrink-0 mt-1">
          <div className="w-10 h-10 rounded-full bg-accent-violet/20 flex items-center justify-center border border-accent-violet/30">
            <Bot className="w-5 h-5 text-accent-violet" />
          </div>
        </div>
        <div className="flex-1 pb-24">
          {content ? renderContent() : null}
          {isStreaming && (
            <div className="flex items-center gap-1 mt-4">
              <div className="w-2 h-2 rounded-full bg-accent-violet animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-accent-violet animate-bounce" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 rounded-full bg-accent-violet animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
};
