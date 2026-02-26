'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Sparkles, FileText, GitBranch, MessageSquare,
  DollarSign, Printer, RefreshCw, CheckCircle, AlertCircle,
  Clock, Building2, User, Shield, Download
} from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import FlowDiagram from '@/components/ProcessNote/FlowDiagram';
import QuestionPanel from '@/components/ProcessNote/QuestionPanel';
import VersionHistory from '@/components/ProcessNote/VersionHistory';
import CostTracker from '@/components/ProcessNote/CostTracker';
import StepsViewer from '@/components/ProcessNote/StepsViewer';
import type { ProcessNote, Question, Version, CostEntry } from '@/types';
import { CONTEXT_LABELS, STATUS_LABELS } from '@/types';
import { formatINR, formatUSD } from '@/lib/cost';
import { format } from 'date-fns';

type Tab = 'overview' | 'steps' | 'flow' | 'questions' | 'versions' | 'cost' | 'print';

interface FullNote extends ProcessNote {
  questions: Question[];
  versions:  Version[];
  costs:     CostEntry[];
}

// ─── Print / Export View ────────────────────────────────────────────────────────
function PrintView({ note }: { note: FullNote }) {
  const totalCostInr = note.costs.reduce((s, c) => s + c.inrCost, 0);
  const totalCostUsd = note.costs.reduce((s, c) => s + c.usdCost, 0);

  return (
    <div id="print-area" className="bg-white print-page">
      {/* Cover */}
      <div className="border-b-4 border-navy-700 pb-8 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-audit-muted mb-1">INTERNAL AUDIT DIVISION</div>
            <div className="text-xs text-audit-muted mb-4">PROCESS DOCUMENTATION</div>
            <h1 className="text-3xl font-bold text-navy-700 max-w-2xl leading-tight">{note.title}</h1>
          </div>
          <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-navy-700 flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-audit-border">
          {[
            { label: 'Process Type',   value: CONTEXT_LABELS[note.contextType] },
            { label: 'Company',        value: note.company       || 'Not specified' },
            { label: 'Department',     value: note.department    || 'Not specified' },
            { label: 'Process Owner',  value: note.processOwner  || 'Not specified' },
            { label: 'Reviewer',       value: note.reviewer      || 'Not specified' },
            { label: 'Status',         value: STATUS_LABELS[note.status] },
            { label: 'Version',        value: `v${note.currentVersion}` },
            { label: 'Date',           value: format(new Date(), 'dd MMMM yyyy') },
            { label: 'Created By',     value: note.createdBy },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted">{label}</p>
              <p className="text-sm font-semibold text-navy-700 mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 px-3 py-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
          <strong>CONFIDENTIAL</strong> — This document contains proprietary internal audit information.
          For internal use only. Do not distribute without authorisation.
        </div>
      </div>

      {note.content && (
        <>
          {/* Executive Summary */}
          <section className="mb-8">
            <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">1. Executive Summary</h2>
            <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.executiveSummary}</p>
          </section>

          {/* Scope */}
          <section className="mb-8">
            <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">2. Scope</h2>
            <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.scope}</p>
          </section>

          {/* Objectives */}
          <section className="mb-8">
            <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">3. Objectives</h2>
            <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.objectives}</p>
          </section>

          {/* Context */}
          {note.content.processContext && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">4. Process Context</h2>
              <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.processContext}</p>
            </section>
          )}

          {/* Process Steps */}
          <section className="mb-8">
            <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">5. Detailed Process Steps</h2>
            <div className="space-y-4">
              {note.content.steps.map(step => (
                <div key={step.id} className="border border-audit-border rounded-lg overflow-hidden">
                  <div className="flex items-center gap-3 px-4 py-3 bg-navy-700 text-white">
                    <span className="w-7 h-7 rounded bg-gold-500 text-navy-700 flex items-center justify-center text-sm font-bold flex-shrink-0">{step.stepNumber}</span>
                    <span className="font-semibold">{step.title}</span>
                    {step.responsibleParty && <span className="ml-auto text-xs text-navy-300">{step.responsibleParty}</span>}
                  </div>
                  <div className="p-4 text-sm">
                    <p className="text-audit-text mb-3 leading-relaxed">{step.description}</p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      {step.controls.length > 0 && (
                        <div>
                          <p className="font-bold text-emerald-700 mb-1">Controls</p>
                          <ul className="space-y-0.5 text-audit-muted">
                            {step.controls.map((c, i) => <li key={i}>• {c}</li>)}
                          </ul>
                        </div>
                      )}
                      {step.risks.length > 0 && (
                        <div>
                          <p className="font-bold text-red-600 mb-1">Risks</p>
                          <ul className="space-y-0.5 text-audit-muted">
                            {step.risks.map((r, i) => <li key={i}>• {r}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Key Controls */}
          {note.content.keyControls.length > 0 && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">6. Key Controls</h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-audit-text">
                {note.content.keyControls.map((c, i) => <li key={i} className="leading-relaxed">{c}</li>)}
              </ol>
            </section>
          )}

          {/* Risks */}
          {note.content.risks.length > 0 && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">7. Risk Considerations</h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-audit-text">
                {note.content.risks.map((r, i) => <li key={i} className="leading-relaxed">{r}</li>)}
              </ol>
            </section>
          )}

          {/* Dependencies */}
          {note.content.dependencies.length > 0 && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">8. Dependencies &amp; Interfaces</h2>
              <ul className="space-y-1 text-sm text-audit-text">
                {note.content.dependencies.map((d, i) => <li key={i} className="flex gap-2"><span className="text-gold-500">•</span>{d}</li>)}
              </ul>
            </section>
          )}

          {/* Open Items */}
          {note.content.openItems.length > 0 && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">9. Open Items</h2>
              <ul className="space-y-1 text-sm text-audit-text">
                {note.content.openItems.map((o, i) => <li key={i} className="flex gap-2"><AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />{o}</li>)}
              </ul>
            </section>
          )}
        </>
      )}

      {/* Version History */}
      {note.versions.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">10. Version History &amp; Change Log</h2>
          <table className="pro-table">
            <thead>
              <tr><th>Version</th><th>Change Summary</th><th>Changed By</th><th>Date &amp; Time</th></tr>
            </thead>
            <tbody>
              {note.versions.map(v => (
                <tr key={v.id}>
                  <td className="font-mono text-xs">v{v.versionNumber}</td>
                  <td className="text-xs">{v.changeSummary}</td>
                  <td className="text-xs">{v.changedBy}</td>
                  <td className="text-xs">{v.changedAt ? format(new Date(v.changedAt), 'dd MMM yyyy, HH:mm') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* API Cost Summary */}
      {note.costs.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-navy-700 border-b-2 border-gold-500 pb-1 mb-4">11. AI Processing Cost</h2>
          <div className="flex gap-4 text-sm text-audit-text">
            <div><span className="font-semibold">Total USD:</span> {formatUSD(totalCostUsd)}</div>
            <div><span className="font-semibold">Total INR:</span> {formatINR(totalCostInr)}</div>
          </div>
        </section>
      )}

      {/* Footer */}
      <div className="border-t border-audit-border pt-4 mt-8 text-[10px] text-audit-muted">
        <div className="flex justify-between">
          <span>CONFIDENTIAL — INTERNAL AUDIT DIVISION</span>
          <span>Generated: {format(new Date(), 'dd MMMM yyyy')} · Version {note.currentVersion}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function ProcessNotePage() {
  const params       = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router       = useRouter();

  const [note, setNote]       = useState<FullNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  const didAutoAnalyze = useRef(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/process/${params.id}`);
    if (!res.ok) { router.push('/'); return; }
    const data = await res.json();
    setNote(data);
    return data as FullNote;
  }, [params.id, router]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    load().then(data => {
      setLoading(false);
      // Auto-trigger analysis if redirected from "Create & Analyse"
      if (searchParams.get('analyze') === '1' && !didAutoAnalyze.current && data) {
        didAutoAnalyze.current = true;
        runAnalyze(data);
      }
    });
  }, []); // intentionally empty — run once on mount

  async function runAnalyze(currentNote?: FullNote) {
    const n = currentNote ?? note;
    if (!n) return;
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/process/${params.id}/analyze`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Analysis complete — ${data.questions?.length ?? 0} questions generated`);
      await load();
      setTab('questions');
    } catch (e) {
      toast.error(String(e));
    } finally {
      setAnalyzing(false);
    }
  }

  async function runGenerate() {
    setGenerating(true);
    try {
      const settings = await fetch('/api/settings').then(r => r.json());
      const res = await fetch(`/api/process/${params.id}/generate`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ changedBy: settings.userName || 'Admin', changeSummary: 'Process note generated' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Process note generated successfully');
      await load();
      setTab('overview');
    } catch (e) {
      toast.error(String(e));
    } finally {
      setGenerating(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (loading || !note) {
    return <div className="flex items-center justify-center h-64"><Spinner size="lg" className="text-navy-700" /></div>;
  }

  const pendingCount  = note.questions.filter(q => q.status === 'pending').length;
  const answeredCount = note.questions.filter(q => q.status === 'answered').length;
  const totalQ        = note.questions.length;
  const completeness  = totalQ ? Math.round((answeredCount / totalQ) * 100) : 0;
  const canGenerate   = totalQ === 0 || completeness >= 50;

  const tabs: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview',   label: 'Overview',    icon: FileText },
    { id: 'steps',      label: 'Steps',       icon: GitBranch,     badge: note.content?.steps.length },
    { id: 'flow',       label: 'Flow Diagram', icon: GitBranch },
    { id: 'questions',  label: 'Q&A',         icon: MessageSquare, badge: pendingCount || undefined },
    { id: 'versions',   label: 'History',     icon: Clock,         badge: note.versions.length || undefined },
    { id: 'cost',       label: 'Cost',        icon: DollarSign },
    { id: 'print',      label: 'Print/Export', icon: Printer },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top bar */}
      <div className="bg-white border-b border-audit-border px-6 py-4 no-print">
        <div className="flex items-start justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-1 text-xs text-audit-muted hover:text-navy-700 mb-1">
              <ArrowLeft className="w-3 h-3" /> Dashboard
            </Link>
            <h1 className="text-xl font-bold text-navy-700">{note.title}</h1>
            <div className="flex items-center gap-3 mt-1 text-xs text-audit-muted">
              <StatusBadge status={note.status} />
              <span>{CONTEXT_LABELS[note.contextType]}</span>
              {note.department && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{note.department}</span>}
              {note.processOwner && <span className="flex items-center gap-1"><User className="w-3 h-3" />{note.processOwner}</span>}
              <span className="font-mono">v{note.currentVersion}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Re-analyze */}
            <button
              onClick={() => runAnalyze()}
              disabled={analyzing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-audit-border hover:bg-gray-50 text-sm font-medium text-audit-muted hover:text-navy-700 transition-colors disabled:opacity-50"
            >
              {analyzing ? <Spinner size="sm" /> : <RefreshCw className="w-4 h-4" />}
              Re-analyse
            </button>

            {/* Generate */}
            <button
              onClick={runGenerate}
              disabled={generating || !canGenerate}
              title={!canGenerate ? 'Answer at least 50% of questions first' : ''}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-600 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {generating ? <Spinner size="sm" /> : <Sparkles className="w-4 h-4" />}
              {note.content ? 'Re-generate' : 'Generate Note'}
            </button>

            {/* Print */}
            <button
              onClick={() => { setTab('print'); setTimeout(handlePrint, 300); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-audit-border hover:bg-gray-50 text-sm text-audit-muted hover:text-navy-700 transition-colors"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* Progress indicator */}
        {totalQ > 0 && (
          <div className="mt-3 flex items-center gap-3 text-xs">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-navy-700 rounded-full transition-all" style={{ width: `${completeness}%` }} />
            </div>
            <span className="text-audit-muted whitespace-nowrap">
              {completeness}% complete · {pendingCount} pending question{pendingCount !== 1 ? 's' : ''}
            </span>
            {canGenerate && !note.content && (
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <CheckCircle className="w-3.5 h-3.5" /> Ready to generate
              </span>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-audit-border px-6 no-print">
        <div className="flex gap-0">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-navy-700 text-navy-700'
                  : 'border-transparent text-audit-muted hover:text-navy-700'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
              {t.badge !== undefined && t.badge > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 p-6">
        {/* ── Overview ── */}
        {tab === 'overview' && (
          <div className="max-w-4xl space-y-6">
            {!note.content ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <h3 className="font-semibold text-navy-700 mb-1">Process note not yet generated</h3>
                <p className="text-sm text-audit-muted mb-4">
                  {totalQ === 0
                    ? 'Run AI analysis first to identify gaps and generate clarifying questions.'
                    : `Answer at least 50% of the clarifying questions (currently ${completeness}%), then generate.`}
                </p>
                {totalQ === 0 ? (
                  <button onClick={() => runAnalyze()} disabled={analyzing} className="flex items-center gap-2 mx-auto bg-navy-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-navy-600 disabled:opacity-50">
                    {analyzing ? <Spinner size="sm" /> : <Sparkles className="w-4 h-4" />} Run AI Analysis
                  </button>
                ) : (
                  <button onClick={() => setTab('questions')} className="text-sm text-navy-700 font-medium hover:underline">
                    Answer questions →
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Executive Summary */}
                <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-3 pb-2 border-b border-audit-border">Executive Summary</h2>
                  <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.executiveSummary}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Scope */}
                  <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-2">Scope</h2>
                    <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.scope}</p>
                  </div>
                  {/* Objectives */}
                  <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-2">Objectives</h2>
                    <p className="text-sm text-audit-text leading-relaxed whitespace-pre-line">{note.content.objectives}</p>
                  </div>
                </div>

                {/* Key Controls & Risks */}
                <div className="grid grid-cols-2 gap-4">
                  {note.content.keyControls.length > 0 && (
                    <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
                      <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-3">Key Controls</h2>
                      <ol className="list-decimal list-inside space-y-2 text-xs text-audit-text">
                        {note.content.keyControls.map((c, i) => <li key={i} className="leading-relaxed">{c}</li>)}
                      </ol>
                    </div>
                  )}
                  {note.content.risks.length > 0 && (
                    <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
                      <h2 className="text-xs font-bold uppercase tracking-widest text-red-600 mb-3">Risk Considerations</h2>
                      <ol className="list-decimal list-inside space-y-2 text-xs text-audit-text">
                        {note.content.risks.map((r, i) => <li key={i} className="leading-relaxed">{r}</li>)}
                      </ol>
                    </div>
                  )}
                </div>

                {/* Dependencies */}
                {note.content.dependencies.length > 0 && (
                  <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-3">Dependencies &amp; Interfaces</h2>
                    <ul className="space-y-1.5 text-sm text-audit-text">
                      {note.content.dependencies.map((d, i) => (
                        <li key={i} className="flex gap-2"><span className="text-gold-500 font-bold">•</span>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Open Items */}
                {note.content.openItems.length > 0 && (
                  <div className="bg-amber-50 rounded-xl border border-amber-200 p-5 shadow-card">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-3">Open Items</h2>
                    <ul className="space-y-1.5 text-sm text-audit-text">
                      {note.content.openItems.map((o, i) => (
                        <li key={i} className="flex gap-2"><AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />{o}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Steps ── */}
        {tab === 'steps' && (
          <div className="max-w-4xl">
            <StepsViewer steps={note.content?.steps ?? []} />
          </div>
        )}

        {/* ── Flow Diagram ── */}
        {tab === 'flow' && (
          <div className="max-w-5xl">
            <FlowDiagram code={note.flowDiagram ?? ''} />
          </div>
        )}

        {/* ── Questions ── */}
        {tab === 'questions' && (
          <div className="max-w-3xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-navy-700">Clarifying Questions</h2>
              <button
                onClick={() => runAnalyze()}
                disabled={analyzing}
                className="flex items-center gap-1.5 text-xs text-audit-muted hover:text-navy-700 px-3 py-1.5 rounded-lg border border-audit-border hover:bg-white transition-colors"
              >
                {analyzing ? <Spinner size="sm" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {analyzing ? 'Analysing...' : 'Re-analyse (add more questions)'}
              </button>
            </div>
            <QuestionPanel
              processNoteId={params.id}
              questions={note.questions}
              onUpdate={questions => setNote(prev => prev ? { ...prev, questions } : null)}
            />
          </div>
        )}

        {/* ── Version History ── */}
        {tab === 'versions' && (
          <div className="max-w-3xl">
            <VersionHistory versions={note.versions} currentVersion={note.currentVersion} />
          </div>
        )}

        {/* ── Cost ── */}
        {tab === 'cost' && (
          <div className="max-w-4xl">
            <CostTracker costs={note.costs} />
          </div>
        )}

        {/* ── Print / Export ── */}
        {tab === 'print' && (
          <div className="max-w-4xl">
            <div className="mb-4 flex items-center justify-between no-print">
              <p className="text-sm text-audit-muted">Professional print-ready view. Use browser Print (Ctrl+P) and select &quot;Save as PDF&quot;.</p>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-navy-700 hover:bg-navy-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              >
                <Printer className="w-4 h-4" /> Print / Save as PDF
              </button>
            </div>
            <div className="bg-white rounded-xl border border-audit-border p-10 shadow-card">
              <PrintView note={note} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
