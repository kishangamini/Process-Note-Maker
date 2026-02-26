'use client';
import { useState } from 'react';
import { ChevronDown, ChevronRight, ArrowRight, Shield, AlertTriangle, FileText, Monitor, Clock, Users } from 'lucide-react';
import type { ProcessStep } from '@/types';

function Tag({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${className}`}>
      {children}
    </span>
  );
}

function StepCard({ step, isExpanded, onToggle }: { step: ProcessStep; isExpanded: boolean; onToggle: () => void }) {
  return (
    <div className={`bg-white rounded-xl border shadow-card overflow-hidden transition-all ${isExpanded ? 'border-navy-300' : 'border-audit-border'}`}>
      {/* Step Header */}
      <button
        className="w-full flex items-start gap-4 p-4 text-left hover:bg-gray-50 transition-colors"
        onClick={onToggle}
      >
        {/* Step number */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
          step.isOriginStep ? 'bg-gold-500 text-navy-700' : step.isTerminationStep ? 'bg-navy-700 text-white' : 'bg-navy-100 text-navy-700'
        }`}>
          {step.stepNumber}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-navy-700">{step.title}</h3>
            {step.isOriginStep     && <Tag className="bg-gold-50 text-gold-700 border-gold-200">Origin</Tag>}
            {step.isTerminationStep && <Tag className="bg-navy-100 text-navy-700 border-navy-200">End</Tag>}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-audit-muted">
            {step.responsibleParty && (
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{step.responsibleParty}</span>
            )}
            {step.estimatedDuration && (
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{step.estimatedDuration}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex gap-1">
            {step.controls.length > 0 && (
              <span className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-medium">
                <Shield className="w-3 h-3" />{step.controls.length}
              </span>
            )}
            {step.risks.length > 0 && (
              <span className="flex items-center gap-1 px-1.5 py-0.5 bg-red-50 text-red-700 rounded text-[10px] font-medium">
                <AlertTriangle className="w-3 h-3" />{step.risks.length}
              </span>
            )}
          </div>
          {isExpanded ? <ChevronDown className="w-4 h-4 text-audit-muted" /> : <ChevronRight className="w-4 h-4 text-audit-muted" />}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-audit-border">
          {/* Description */}
          <div className="px-6 py-4">
            <p className="text-sm text-audit-text leading-relaxed">{step.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-0 border-t border-audit-border divide-x divide-audit-border">
            {/* Left column */}
            <div className="p-4 space-y-4">
              {/* Responsible Party */}
              {step.responsibleParty && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Responsible Party</p>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-navy-700" />
                    <span className="text-sm text-navy-700 font-medium">{step.responsibleParty}</span>
                    {step.department && <span className="text-xs text-audit-muted">({step.department})</span>}
                  </div>
                </div>
              )}

              {/* Systems */}
              {step.systemsUsed.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Systems / Tools</p>
                  <div className="flex flex-wrap gap-1">
                    {step.systemsUsed.map((s, i) => (
                      <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-xs">
                        <Monitor className="w-3 h-3" />{s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Documents */}
              {step.inputDocuments.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Input Documents</p>
                  <ul className="space-y-1">
                    {step.inputDocuments.map((d, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-audit-text">
                        <FileText className="w-3 h-3 text-navy-700 flex-shrink-0" />{d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Output Documents */}
              {step.outputDocuments.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Output Documents</p>
                  <ul className="space-y-1">
                    {step.outputDocuments.map((d, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-audit-text">
                        <ArrowRight className="w-3 h-3 text-gold-500 flex-shrink-0" />{d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="p-4 space-y-4">
              {/* Controls */}
              {step.controls.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-1.5">Internal Controls</p>
                  <ul className="space-y-1.5">
                    {step.controls.map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-audit-text bg-emerald-50 rounded p-2 border border-emerald-100">
                        <Shield className="w-3 h-3 text-emerald-600 flex-shrink-0 mt-0.5" />{c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risks */}
              {step.risks.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-red-600 mb-1.5">Risks</p>
                  <ul className="space-y-1.5">
                    {step.risks.map((r, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-audit-text bg-red-50 rounded p-2 border border-red-100">
                        <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0 mt-0.5" />{r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Flow */}
              {(step.nextStepTitles.length > 0 || step.prerequisiteTitles.length > 0) && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Process Flow</p>
                  {step.prerequisiteTitles.length > 0 && (
                    <div className="text-xs text-audit-muted mb-1">
                      <span className="font-medium">Preceded by: </span>
                      {step.prerequisiteTitles.join(', ')}
                    </div>
                  )}
                  {step.nextStepTitles.length > 0 && (
                    <div className="text-xs text-audit-muted">
                      <span className="font-medium">Followed by: </span>
                      {step.nextStepTitles.join(', ')}
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              {step.notes && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-audit-muted mb-1.5">Notes</p>
                  <p className="text-xs text-audit-muted italic">{step.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StepsViewer({ steps }: { steps: ProcessStep[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set([steps[0]?.id]));

  function toggle(id: string) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function expandAll()   { setExpanded(new Set(steps.map(s => s.id))); }
  function collapseAll() { setExpanded(new Set()); }

  if (steps.length === 0) {
    return <p className="text-sm text-audit-muted text-center py-12">No process steps defined yet. Generate the process note first.</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-audit-muted">{steps.length} steps defined</p>
        <div className="flex gap-2">
          <button onClick={expandAll}   className="text-xs text-navy-700 hover:underline">Expand all</button>
          <span className="text-audit-muted">·</span>
          <button onClick={collapseAll} className="text-xs text-navy-700 hover:underline">Collapse all</button>
        </div>
      </div>
      <div className="space-y-3">
        {steps.map(s => (
          <StepCard key={s.id} step={s} isExpanded={expanded.has(s.id)} onToggle={() => toggle(s.id)} />
        ))}
      </div>
    </div>
  );
}
