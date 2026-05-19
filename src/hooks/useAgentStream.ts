import { useState, useEffect, useCallback } from 'react';
import { StreamEvent } from '@/types/agent';
import { toast } from 'sonner';

export const useAgentStream = (url: string, body: any, autoStart: boolean = false) => {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  const startStream = useCallback(() => {
    setTrigger(t => t + 1);
  }, []);

  useEffect(() => {
    if (!autoStart && trigger === 0) return;

    setContent('');
    setIsStreaming(true);
    setError(null);

    const controller = new AbortController();

    const fetchStream = async () => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        if (!response.ok) throw new Error('Stream request failed');
        if (!response.body) throw new Error('No body in response');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(l => l.startsWith('data: '));

          for (const line of lines) {
            try {
              const dataStr = line.replace('data: ', '').trim();
              if (!dataStr) continue;
              
              const data = JSON.parse(dataStr) as StreamEvent;
              
              if (data.type === 'token' && data.content) {
                setContent(prev => prev + data.content);
              } else if (data.type === 'error') {
                setError(data.message || 'Unknown stream error');
                toast.error(`Agent Error: ${data.message}`);
                setIsStreaming(false);
                break;
              } else if (data.type === 'agent_complete') {
                setIsStreaming(false);
              }
            } catch (e) {
              console.error('Error parsing stream event', e, chunk);
            }
          }
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        toast.error(`Connection Error: ${err.message}`);
        setIsStreaming(false);
      }
    };

    fetchStream();

    return () => {
      controller.abort();
      setIsStreaming(false);
    };
  }, [trigger, url, JSON.stringify(body)]);

  return { content, isStreaming, error, startStream };
};
