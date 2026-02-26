'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FilePlus, TrendingUp, DollarSign, FileText,
  Clock, CheckCircle, AlertCircle, RefreshCw, Coins
} from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import type { ProcessNote, CostSummary } from '@/types';
import { formatINR, formatUSD } from '@/lib/cost';
import { format } from 'date-fns';

function MetricCard({
  label, value, sub, icon: Icon, accent = false
}: { label: string; value: string; sub?: string; icon: React.ElementType; accent?: boolean }) {
  return (
    <div className={`bg-white rounded-xl border border-audit-border p-5 shadow-card ${accent ? 'border-l-4 border-l-gold-500' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-audit-muted mb-1">{label}</p>
          <p className="text-2xl font-bold text-navy-700">{value}</p>
          {sub && <p className="text-xs text-audit-muted mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-navy-700" />
        </div>
      </div>
    </div>
  );
}

function MonthlyChart({ entries }: { entries: { createdAt: string; inrCost: number }[] }) {
  const months: Record<string, number> = {};
  for (const e of entries) {
    const key = e.createdAt?.slice(0, 7) || 'Unknown';
    months[key] = (months[key] || 0) + e.inrCost;
  }
  const sorted = Object.entries(months).sort().slice(-6);
  const max = Math.max(...sorted.map(([, v]) => v), 0.001);

  return (
    <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
      <h3 className="text-xs font-bold uppercase tracking-widest text-audit-muted mb-4">Monthly API Spend (INR)</h3>
      {sorted.length === 0 ? (
        <p className="text-sm text-audit-muted text-center py-4">No cost data yet</p>
      ) : (
        <div className="flex items-end gap-2 h-28">
          {sorted.map(([month, cost]) => (
            <div key={month} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-navy-700 rounded-t transition-all"
                style={{ height: `${Math.max(4, (cost / max) * 96)}px` }}
                title={`₹${cost.toFixed(4)}`}
              />
              <span className="text-[10px] text-audit-muted text-center">{month.slice(5)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [notes, setNotes]     = useState<ProcessNote[]>([]);
  const [costs, setCosts]     = useState<{ summary: CostSummary; entries: { createdAt: string; inrCost: number }[] } | null>(null);
  const [rate, setRate]       = useState<number>(84.5);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [n, c, r] = await Promise.all([
      fetch('/api/process').then(r => r.json()),
      fetch('/api/costs').then(r => r.json()),
      fetch('/api/exchange-rate').then(r => r.json()),
    ]);
    setNotes(Array.isArray(n) ? n : []);
    setCosts(c);
    setRate(r.rate ?? 84.5);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const s = costs?.summary;
  const stats = [
    { label: 'Process Notes',     value: String(notes.length),                     sub: `${notes.filter(n => n.status === 'complete').length} completed`,           icon: FileText },
    { label: 'This Month (INR)', value: formatINR(s?.monthlyInr ?? 0),            sub: formatUSD(s?.monthlyUsd ?? 0),                                              icon: Coins,    accent: true },
    { label: 'FY Spend (INR)',   value: formatINR(s?.fyInr ?? 0),                 sub: `April FY · ${formatUSD(s?.fyUsd ?? 0)}`,                                  icon: TrendingUp },
    { label: 'Total Spend (INR)',value: formatINR(s?.totalInr ?? 0),              sub: `${(s?.totalInputTokens ?? 0 + (s?.totalOutputTokens ?? 0)).toLocaleString()} tokens`, icon: DollarSign },
  ];

  const statusGroups = {
    draft:        notes.filter(n => n.status === 'draft').length,
    in_progress:  notes.filter(n => n.status === 'in_progress').length,
    under_review: notes.filter(n => n.status === 'under_review').length,
    complete:     notes.filter(n => n.status === 'complete').length,
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-navy-700">Dashboard</h1>
          <p className="text-sm text-audit-muted mt-0.5">
            Internal Audit Process Documentation · Live rate: 1 USD = ₹{rate.toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={load} className="p-2 rounded-lg border border-audit-border hover:bg-white text-audit-muted hover:text-navy-700 transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link href="/process/new" className="flex items-center gap-2 bg-navy-700 hover:bg-navy-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
            <FilePlus className="w-4 h-4" />
            New Process Note
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" className="text-navy-700" />
        </div>
      ) : (
        <>
          {/* Metric Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {stats.map(s => <MetricCard key={s.label} {...s} />)}
          </div>

          <div className="grid grid-cols-3 gap-6 mb-6">
            {/* Monthly Chart */}
            <div className="col-span-2">
              <MonthlyChart entries={(costs?.entries ?? []).map(e => ({ createdAt: e.createdAt, inrCost: e.inrCost }))} />
            </div>

            {/* Status Summary */}
            <div className="bg-white rounded-xl border border-audit-border p-5 shadow-card">
              <h3 className="text-xs font-bold uppercase tracking-widest text-audit-muted mb-4">Process Status</h3>
              <div className="space-y-3">
                {[
                  { label: 'Draft',        count: statusGroups.draft,        icon: FileText,   color: 'text-gray-500'    },
                  { label: 'In Progress',  count: statusGroups.in_progress,  icon: Clock,      color: 'text-blue-600'    },
                  { label: 'Under Review', count: statusGroups.under_review, icon: AlertCircle,color: 'text-amber-600'   },
                  { label: 'Complete',     count: statusGroups.complete,     icon: CheckCircle,color: 'text-emerald-600' },
                ].map(({ label, count, icon: Icon, color }) => (
                  <div key={label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${color}`} />
                      <span className="text-sm text-audit-text">{label}</span>
                    </div>
                    <span className="text-sm font-bold text-navy-700">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Process Notes Table */}
          <div className="bg-white rounded-xl border border-audit-border shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-audit-border flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-700">All Process Notes</h2>
              <span className="text-xs text-audit-muted">{notes.length} total</span>
            </div>
            {notes.length === 0 ? (
              <div className="text-center py-16">
                <FileText className="w-10 h-10 text-audit-muted mx-auto mb-3" />
                <p className="text-sm font-medium text-audit-text">No process notes yet</p>
                <p className="text-xs text-audit-muted mt-1">Create your first process note to get started</p>
                <Link href="/process/new" className="mt-4 inline-flex items-center gap-2 bg-navy-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-navy-600 transition-colors">
                  <FilePlus className="w-4 h-4" /> New Process Note
                </Link>
              </div>
            ) : (
              <table className="pro-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Version</th>
                    <th>Last Updated</th>
                    <th>Created By</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.map(note => (
                    <tr key={note.id}>
                      <td>
                        <Link href={`/process/${note.id}`} className="font-medium text-navy-700 hover:text-gold-600 hover:underline">
                          {note.title}
                        </Link>
                      </td>
                      <td className="text-audit-muted capitalize">{note.contextType.replace(/_/g, ' ')}</td>
                      <td className="text-audit-muted">{note.department || '—'}</td>
                      <td><StatusBadge status={note.status} /></td>
                      <td className="text-center text-xs font-mono text-audit-muted">v{note.currentVersion}</td>
                      <td className="text-xs text-audit-muted">
                        {note.updatedAt ? format(new Date(note.updatedAt), 'dd MMM yyyy') : '—'}
                      </td>
                      <td className="text-xs text-audit-muted">{note.createdBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
