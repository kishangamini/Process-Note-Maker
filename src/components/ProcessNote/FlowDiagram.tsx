'use client';
import { useEffect, useRef, useState } from 'react';
import { Download, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

interface Props {
  code: string;
  className?: string;
}

export default function FlowDiagram({ code, className = '' }: Props) {
  const ref        = useRef<HTMLDivElement>(null);
  const [err, setErr]     = useState<string | null>(null);
  const [zoom, setZoom]   = useState(1);
  const [loading, setLoading] = useState(false);

  async function render() {
    if (!ref.current || !code) return;
    setLoading(true);
    setErr(null);
    try {
      const { default: mermaid } = await import('mermaid');
      mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        securityLevel: 'loose',
        themeVariables: {
          primaryColor:       '#1B2A4A',
          primaryTextColor:   '#FFFFFF',
          primaryBorderColor: '#C9A84C',
          lineColor:          '#2C3E70',
          secondaryColor:     '#2C3E70',
          tertiaryColor:      '#F5F7FA',
          edgeLabelBackground:'#F5F7FA',
          fontSize:           '13px',
        },
        flowchart: { curve: 'basis', useMaxWidth: true, htmlLabels: true },
      });

      const id = `mermaid-${Date.now()}`;
      const { svg } = await mermaid.render(id, code);
      if (ref.current) ref.current.innerHTML = svg;
    } catch (e) {
      setErr(String(e));
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { render(); }, [code]);

  function downloadSVG() {
    const svgEl = ref.current?.querySelector('svg');
    if (!svgEl) return;
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'process-flow.svg' });
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!code) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg border border-dashed border-audit-border text-audit-muted text-sm">
        Flow diagram will appear after process note is generated
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl border border-audit-border overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-audit-border bg-gray-50">
        <span className="text-xs font-semibold text-navy-700 uppercase tracking-widest">Process Flow Diagram</span>
        <div className="flex items-center gap-1">
          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1.5 rounded hover:bg-gray-200 text-audit-muted" title="Zoom out"><ZoomOut className="w-3.5 h-3.5" /></button>
          <span className="text-xs text-audit-muted w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-1.5 rounded hover:bg-gray-200 text-audit-muted" title="Zoom in"><ZoomIn className="w-3.5 h-3.5" /></button>
          <button onClick={render} className="p-1.5 rounded hover:bg-gray-200 text-audit-muted" title="Re-render"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button onClick={downloadSVG} className="p-1.5 rounded hover:bg-gray-200 text-audit-muted" title="Download SVG"><Download className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* Diagram */}
      <div className="overflow-auto p-4 min-h-48" style={{ maxHeight: 600 }}>
        {loading && (
          <div className="flex items-center justify-center h-40">
            <Spinner className="text-navy-700" />
          </div>
        )}
        {err && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-xs text-red-700 font-mono whitespace-pre-wrap">
            Diagram render error: {err}
          </div>
        )}
        <div
          ref={ref}
          className="mermaid-container transition-transform origin-top-left"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
        />
      </div>
    </div>
  );
}
