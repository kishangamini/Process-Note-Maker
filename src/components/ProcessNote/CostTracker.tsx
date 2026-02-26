'use client';
import { DollarSign, Coins, Zap } from 'lucide-react';
import type { CostEntry } from '@/types';
import { formatINR, formatUSD } from '@/lib/cost';
import { format } from 'date-fns';

export default function CostTracker({ costs }: { costs: CostEntry[] }) {
  const totalUsd  = costs.reduce((s, c) => s + c.usdCost,      0);
  const totalInr  = costs.reduce((s, c) => s + c.inrCost,      0);
  const totalIn   = costs.reduce((s, c) => s + c.inputTokens,  0);
  const totalOut  = costs.reduce((s, c) => s + c.outputTokens, 0);
  const lastRate  = costs[0]?.exchangeRate ?? 84.5;

  if (costs.length === 0) {
    return (
      <div className="text-center py-12 text-audit-muted">
        <Coins className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No API calls made for this process note yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-audit-border rounded-lg p-3 shadow-card">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-navy-700" />
            <span className="text-xs text-audit-muted">Total (USD)</span>
          </div>
          <p className="text-lg font-bold text-navy-700">{formatUSD(totalUsd)}</p>
        </div>
        <div className="bg-white border border-l-4 border-l-gold-500 border-audit-border rounded-lg p-3 shadow-card">
          <div className="flex items-center gap-2 mb-1">
            <Coins className="w-4 h-4 text-gold-600" />
            <span className="text-xs text-audit-muted">Total (INR)</span>
          </div>
          <p className="text-lg font-bold text-navy-700">{formatINR(totalInr)}</p>
          <p className="text-[10px] text-audit-muted">@ ₹{lastRate.toFixed(2)}/USD</p>
        </div>
        <div className="bg-white border border-audit-border rounded-lg p-3 shadow-card">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-navy-700" />
            <span className="text-xs text-audit-muted">Tokens</span>
          </div>
          <p className="text-sm font-bold text-navy-700">{(totalIn + totalOut).toLocaleString()}</p>
          <p className="text-[10px] text-audit-muted">{totalIn.toLocaleString()} in · {totalOut.toLocaleString()} out</p>
        </div>
      </div>

      {/* Detail Table */}
      <div className="bg-white rounded-xl border border-audit-border overflow-hidden shadow-card">
        <div className="px-4 py-2.5 border-b border-audit-border bg-gray-50">
          <span className="text-xs font-bold uppercase tracking-widest text-navy-700">API Call Log</span>
        </div>
        <table className="pro-table">
          <thead>
            <tr>
              <th>Operation</th>
              <th>Model</th>
              <th className="text-right">Input Tokens</th>
              <th className="text-right">Output Tokens</th>
              <th className="text-right">Cost (USD)</th>
              <th className="text-right">Cost (INR)</th>
              <th>Rate (₹/$)</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {costs.map(c => (
              <tr key={c.id}>
                <td>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    c.operation === 'generate' ? 'bg-navy-100 text-navy-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {c.operation}
                  </span>
                </td>
                <td className="text-xs font-mono text-audit-muted">{c.model}</td>
                <td className="text-right text-xs font-mono">{c.inputTokens.toLocaleString()}</td>
                <td className="text-right text-xs font-mono">{c.outputTokens.toLocaleString()}</td>
                <td className="text-right text-xs font-mono">{formatUSD(c.usdCost)}</td>
                <td className="text-right text-xs font-mono font-semibold text-navy-700">{formatINR(c.inrCost)}</td>
                <td className="text-xs text-audit-muted">{c.exchangeRate.toFixed(2)}</td>
                <td className="text-xs text-audit-muted">{c.createdAt ? format(new Date(c.createdAt), 'dd MMM, HH:mm') : '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold bg-navy-50">
              <td colSpan={4} className="text-xs text-navy-700">Total for this Process Note</td>
              <td className="text-right text-xs font-mono text-navy-700">{formatUSD(totalUsd)}</td>
              <td className="text-right text-xs font-mono text-navy-700 font-bold">{formatINR(totalInr)}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
