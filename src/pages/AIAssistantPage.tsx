import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, Loader2, Trash2, MessageCircle } from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { cn } from '@/components/ui/GlowButton';
import { useAuth } from '@/context/AuthContext';

const API = 'http://localhost:8000/api/ai-chat';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  "Explain how a Hash Map works internally",
  "What is the difference between BFS and DFS?",
  "Give me tips for system design interviews",
  "Write a Python function to reverse a linked list",
  "Explain time complexity of Quick Sort",
  "What are SOLID principles in OOP?",
];

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText || isLoading) return;

    const userMsg: Message = { role: 'user', content: msgText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          user_id: user?.id || 'anonymous',
        }),
      });
      const data = await res.json();
      const assistantMsg: Message = { role: 'assistant', content: data.reply };
      setMessages([...newMessages, assistantMsg]);
    } catch (e) {
      console.error(e);
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    }
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInput('');
  };

  // Simple markdown-like rendering
  const renderContent = (text: string) => {
    // Split by code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.slice(3, -3).split('\n');
        const lang = lines[0]?.trim() || '';
        const code = lang ? lines.slice(1).join('\n') : lines.join('\n');
        return (
          <div key={i} className="my-3 rounded-xl overflow-hidden border border-bg-border">
            {lang && (
              <div className="bg-bg-elevated px-4 py-1.5 text-[10px] font-bold text-text-muted uppercase tracking-wider border-b border-bg-border">
                {lang}
              </div>
            )}
            <pre className="bg-[#0d1117] p-4 overflow-x-auto text-sm">
              <code className="text-emerald-300 font-mono">{code}</code>
            </pre>
          </div>
        );
      }
      // Bold
      const formatted = part.split(/(\*\*.*?\*\*)/g).map((seg, j) => {
        if (seg.startsWith('**') && seg.endsWith('**')) {
          return <strong key={j} className="text-white font-bold">{seg.slice(2, -2)}</strong>;
        }
        // Inline code
        const inlineParts = seg.split(/(`[^`]+`)/g).map((s, k) => {
          if (s.startsWith('`') && s.endsWith('`')) {
            return <code key={k} className="bg-bg-elevated text-accent-cyan px-1.5 py-0.5 rounded text-sm font-mono">{s.slice(1, -1)}</code>;
          }
          return s;
        });
        return <span key={j}>{inlineParts}</span>;
      });
      return <span key={i}>{formatted}</span>;
    });
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-white">AI Assistant</h1>
              <p className="text-xs text-text-muted flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Powered by Llama 3.3 via Groq
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={clearChat}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bg-elevated border border-bg-border text-text-muted hover:text-red-400 hover:border-red-400/30 transition-all text-sm"
            >
              <Trash2 className="w-4 h-4" /> Clear
            </motion.button>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 space-y-1">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="h-full flex flex-col items-center justify-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/20 flex items-center justify-center mb-6">
              <MessageCircle className="w-10 h-10 text-violet-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">What can I help you with?</h2>
            <p className="text-text-secondary text-sm mb-8 text-center max-w-md">
              Ask me anything about Data Structures, Algorithms, System Design, Interview Prep, or any programming concept!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {SUGGESTIONS.map((s, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  onClick={() => sendMessage(s)}
                  className="text-left px-4 py-3 rounded-xl bg-bg-surface border border-bg-border text-sm text-text-secondary hover:text-white hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
                >
                  <span className="text-violet-400 mr-2">→</span> {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'flex gap-3 py-4',
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={cn(
                  'rounded-2xl px-5 py-3.5 max-w-[80%] whitespace-pre-wrap leading-relaxed text-[15px]',
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-tr-md'
                    : 'bg-bg-surface border border-bg-border text-gray-200 rounded-tl-md'
                )}>
                  {msg.role === 'assistant' ? renderContent(msg.content) : msg.content}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-accent-blue" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 py-4"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-bg-surface border border-bg-border rounded-2xl rounded-tl-md px-5 py-4 flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-fuchsia-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-sm text-text-muted ml-2">Thinking...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 shrink-0">
        <GlowCard glowColor="violet" className="overflow-hidden">
          <div className="flex items-end gap-3 p-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about coding, algorithms, or interviews..."
              rows={1}
              className="flex-1 bg-transparent text-white placeholder-text-muted outline-none resize-none text-[15px] py-2 px-2 max-h-32 min-h-[40px]"
              style={{ height: 'auto', overflowY: input.split('\n').length > 3 ? 'auto' : 'hidden' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 128) + 'px';
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0',
                input.trim() && !isLoading
                  ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white hover:shadow-lg hover:shadow-violet-500/25 hover:scale-105'
                  : 'bg-bg-elevated text-text-muted cursor-not-allowed'
              )}
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </GlowCard>
        <p className="text-[10px] text-text-muted text-center mt-2">
          LearnForge AI may produce inaccurate information. Verify important details independently.
        </p>
      </div>
    </div>
  );
}
