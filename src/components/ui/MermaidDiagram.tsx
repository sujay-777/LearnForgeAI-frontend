import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'Inter, sans-serif',
  darkMode: true,
  themeVariables: {
    primaryColor: '#1e293b',
    primaryTextColor: '#e2e8f0',
    primaryBorderColor: '#334155',
    lineColor: '#4f8ef7',
    secondaryColor: '#0f172a',
    tertiaryColor: '#1e293b',
    background: '#0a0f1c',
    mainBkg: '#0a0f1c',
    nodeBorder: '#334155',
    clusterBkg: '#1e293b',
    titleColor: '#e2e8f0',
    edgeLabelBackground: '#1e293b',
  }
});

export const MermaidDiagram = ({ chart }: { chart: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [svgStr, setSvgStr] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Create a stable random ID for this specific diagram render
  const idRef = useRef(`mermaid-${Math.random().toString(36).substring(7)}`);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const renderChart = async () => {
      try {
        // Clean up any orphan SVG elements that Mermaid may have left in the body
        const stale = document.getElementById(idRef.current);
        if (stale) stale.remove();

        const { svg } = await mermaid.render(idRef.current, chart.trim());
        if (isMounted) {
          setSvgStr(svg);
          setLoading(false);
        }
      } catch (e: any) {
        console.error('Failed to render mermaid diagram', e);
        if (isMounted) {
          setError(e?.message || 'Failed to render diagram');
          setLoading(false);
        }
      }
    };

    // Small delay to let the DOM settle between rapid re-renders
    const timer = setTimeout(renderChart, 50);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [chart]);

  return (
    <div className="w-full flex justify-center my-10 relative group">
      <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/10 via-transparent to-accent-cyan/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
      <div
        ref={ref}
        className="mermaid-wrapper w-full max-w-3xl bg-[#0a0f1c] border border-bg-border/60 rounded-2xl p-8 shadow-2xl transition-transform duration-500 hover:scale-[1.01] flex items-center justify-center overflow-x-auto min-h-[100px]"
      >
        {loading && (
          <div className="flex items-center gap-3 text-text-muted">
            <div className="w-4 h-4 rounded-full border-2 border-accent-blue border-t-transparent animate-spin" />
            <span className="text-xs">Rendering diagram...</span>
          </div>
        )}
        {error && !loading && (
          <div className="text-red-400 text-xs p-3 border border-red-500/30 bg-red-500/10 rounded-xl w-full text-center">
            ⚠ Diagram render error — check Mermaid syntax
          </div>
        )}
        {!loading && !error && (
          <div dangerouslySetInnerHTML={{ __html: svgStr }} className="w-full" />
        )}
      </div>
    </div>
  );
};
