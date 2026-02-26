'use client';
import { useState } from 'react';
import { Clock, ChevronDown, ChevronRight, User, GitCommit } from 'lucide-react';
import type { Version } from '@/types';
import { format } from 'date-fns';

export default function VersionHistory({ versions, currentVersion }: { versions: Version[]; currentVersion: number }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (versions.length === 0) {
    return (
      <div className="text-center py-12 text-audit-muted">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No version history yet</p>
        <p className="text-xs mt-1">Versions are saved automatically when process notes are generated or regenerated</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Current Version Indicator */}
      <div className="flex items-center gap-2 px-3 py-2 bg-navy-50 border border-navy-200 rounded-lg">
        <GitCommit className="w-4 h-4 text-navy-700" />
        <span className="text-sm font-semibold text-navy-700">Current Version: v{currentVersion}</span>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-5 top-6 bottom-0 w-px bg-audit-border" />

        <div className="space-y-3">
          {versions.map((v, idx) => (
            <div key={v.id} className="relative pl-11">
              {/* Timeline dot */}
              <div className={`absolute left-3.5 top-3.5 w-3 h-3 rounded-full border-2 ${idx === 0 ? 'bg-gold-500 border-gold-500' : 'bg-white border-audit-border'}`} />

              <div className="bg-white rounded-lg border border-audit-border shadow-card overflow-hidden">
                <button
                  className="w-full flex items-start justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                  onClick={() => setExpanded(expanded === v.id ? null : v.id)}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-navy-700 bg-navy-100 px-2 py-0.5 rounded font-mono">v{v.versionNumber}</span>
                      <span className="text-sm font-medium text-navy-700 truncate max-w-xs">{v.changeSummary || 'Version saved'}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-audit-muted">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{v.changedBy}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {v.changedAt ? format(new Date(v.changedAt), 'dd MMM yyyy, HH:mm') : '—'}
                      </span>
                    </div>
                  </div>
                  {expanded === v.id
                    ? <ChevronDown className="w-4 h-4 text-audit-muted flex-shrink-0 mt-0.5" />
                    : <ChevronRight className="w-4 h-4 text-audit-muted flex-shrink-0 mt-0.5" />
                  }
                </button>

                {expanded === v.id && (
                  <div className="border-t border-audit-border p-4 bg-gray-50 text-xs space-y-3">
                    {v.content.executiveSummary && (
                      <div>
                        <p className="font-semibold text-navy-700 mb-1">Executive Summary (snapshot)</p>
                        <p className="text-audit-muted line-clamp-3">{v.content.executiveSummary}</p>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-navy-700 mb-1">Steps in this version: {v.content.steps?.length ?? 0}</p>
                      {v.content.steps?.slice(0, 3).map((s, i) => (
                        <div key={i} className="text-audit-muted">• {s.title}</div>
                      ))}
                      {(v.content.steps?.length ?? 0) > 3 && (
                        <div className="text-audit-muted">... and {(v.content.steps?.length ?? 0) - 3} more</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
