'use client';
import { useState } from 'react';
import { CheckCircle, SkipForward, ChevronDown, ChevronRight, MessageSquare } from 'lucide-react';
import { PriorityBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import type { Question } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  processNoteId: string;
  questions: Question[];
  onUpdate: (questions: Question[]) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  responsibility: 'Responsibility',
  timing:         'Timing',
  document:       'Documents',
  control:        'Controls',
  risk:           'Risk',
  system:         'Systems',
  approval:       'Approvals',
  escalation:     'Escalation',
  general:        'General',
};

export default function QuestionPanel({ processNoteId, questions, onUpdate }: Props) {
  const [answers, setAnswers]     = useState<Record<string, string>>({});
  const [expanded, setExpanded]   = useState<string | null>(null);
  const [saving, setSaving]       = useState<string | null>(null);

  const pending  = questions.filter(q => q.status === 'pending');
  const answered = questions.filter(q => q.status === 'answered');
  const skipped  = questions.filter(q => q.status === 'skipped');

  async function submitAnswer(q: Question) {
    const answer = answers[q.id]?.trim();
    if (!answer) { toast.error('Please provide an answer'); return; }
    setSaving(q.id);
    try {
      const res = await fetch(`/api/process/${processNoteId}/questions`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ questionId: q.id, action: 'answer', answer }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      onUpdate(updated);
      setAnswers(prev => { const n = { ...prev }; delete n[q.id]; return n; });
      setExpanded(null);
      toast.success('Answer saved');
    } catch (e) {
      toast.error(String(e));
    } finally {
      setSaving(null);
    }
  }

  async function skip(q: Question) {
    setSaving(q.id);
    try {
      const res = await fetch(`/api/process/${processNoteId}/questions`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ questionId: q.id, action: 'skip' }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      onUpdate(updated);
      toast('Question skipped', { icon: '⏭' });
    } catch (e) {
      toast.error(String(e));
    } finally {
      setSaving(null);
    }
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12 text-audit-muted">
        <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">Run AI analysis to generate clarifying questions</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="bg-white rounded-xl border border-audit-border p-4 shadow-card">
        <div className="flex items-center justify-between text-xs text-audit-muted mb-2">
          <span className="font-semibold text-navy-700">Completion</span>
          <span>{answered.length}/{questions.length} answered</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-navy-700 rounded-full transition-all"
            style={{ width: `${questions.length ? (answered.length / questions.length) * 100 : 0}%` }}
          />
        </div>
        <div className="flex gap-4 mt-2 text-xs">
          <span className="text-amber-600">{pending.length} pending</span>
          <span className="text-emerald-600">{answered.length} answered</span>
          <span className="text-gray-400">{skipped.length} skipped</span>
        </div>
      </div>

      {/* Pending Questions */}
      {pending.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-2">Pending Questions</h3>
          <div className="space-y-2">
            {pending.sort((a, b) => {
              const p = { high: 0, medium: 1, low: 2 };
              return p[a.priority] - p[b.priority];
            }).map(q => (
              <div key={q.id} className="bg-white rounded-lg border border-audit-border shadow-card overflow-hidden">
                <button
                  className="w-full flex items-start gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
                  onClick={() => setExpanded(expanded === q.id ? null : q.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <PriorityBadge priority={q.priority} />
                      <span className="text-[10px] text-audit-muted uppercase tracking-wide">{CATEGORY_LABELS[q.category] ?? q.category}</span>
                    </div>
                    <p className="text-sm font-medium text-navy-700">{q.question}</p>
                    {q.context && <p className="text-xs text-audit-muted mt-1 italic">{q.context}</p>}
                  </div>
                  {expanded === q.id ? <ChevronDown className="w-4 h-4 text-audit-muted flex-shrink-0 mt-0.5" /> : <ChevronRight className="w-4 h-4 text-audit-muted flex-shrink-0 mt-0.5" />}
                </button>

                {expanded === q.id && (
                  <div className="px-4 pb-4 border-t border-audit-border bg-gray-50">
                    <textarea
                      value={answers[q.id] ?? ''}
                      onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Type your answer here..."
                      rows={3}
                      className="w-full mt-3 px-3 py-2 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none bg-white"
                      autoFocus
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => submitAnswer(q)}
                        disabled={saving === q.id}
                        className="flex items-center gap-1.5 bg-navy-700 hover:bg-navy-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                      >
                        {saving === q.id ? <Spinner size="sm" /> : <CheckCircle className="w-3.5 h-3.5" />}
                        Save Answer
                      </button>
                      <button
                        onClick={() => skip(q)}
                        disabled={saving === q.id}
                        className="flex items-center gap-1.5 text-audit-muted hover:text-navy-700 px-3 py-1.5 rounded-lg text-xs border border-audit-border hover:bg-white transition-colors"
                      >
                        <SkipForward className="w-3.5 h-3.5" /> Skip for now
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Answered Questions */}
      {answered.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">Answered</h3>
          <div className="space-y-2">
            {answered.map(q => (
              <div key={q.id} className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy-700">{q.question}</p>
                    <p className="text-sm text-navy-800 mt-1 bg-white/60 rounded px-2 py-1 border border-emerald-100">{q.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skipped */}
      {skipped.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Skipped</h3>
          <div className="space-y-1">
            {skipped.map(q => (
              <div key={q.id} className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                <p className="text-sm text-gray-500 line-through">{q.question}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
