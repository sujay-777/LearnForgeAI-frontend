import { useState, useEffect } from 'react';

export const usePyodide = () => {
  const [pyodide, setPyodide] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let outBuf = '';

    const load = async () => {
      try {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
        script.onload = async () => {
          const py = await (window as any).loadPyodide();
          py.setStdout({ write: (text: string) => { outBuf += text + '\\n'; } });
          py.setStderr({ write: (text: string) => { outBuf += text + '\\n'; } });
          setPyodide(py);
          setLoading(false);
        };
        document.head.appendChild(script);
      } catch (e) {
        console.error("Pyodide loading failed:", e);
        setLoading(false);
      }
    };
    load();
  }, []);

  const runCode = async (code: string): Promise<{output: string, error: string}> => {
    if (!pyodide) return { output: '', error: 'Python runtime not ready' };
    
    // reset output context
    let localOutput = '';
    pyodide.setStdout({ write: (text: string) => { localOutput += text + '\\n'; } });
    pyodide.setStderr({ write: (text: string) => { localOutput += text + '\\n'; } });

    try {
      await pyodide.runPythonAsync(code);
      return { output: localOutput.trim(), error: '' };
    } catch (err: any) {
      return { output: localOutput.trim(), error: err.message };
    }
  };

  return { runCode, loading, isReady: !!pyodide };
};
