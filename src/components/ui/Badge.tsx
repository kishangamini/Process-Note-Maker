import type { ProcessStatus } from '@/types';

const STATUS_STYLES: Record<ProcessStatus, string> = {
  draft:        'bg-gray-100 text-gray-600 border-gray-200',
  in_progress:  'bg-blue-50 text-blue-700 border-blue-200',
  under_review: 'bg-amber-50 text-amber-700 border-amber-200',
  complete:     'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const PRIORITY_STYLES = {
  high:   'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low:    'bg-green-50 text-green-700 border-green-200',
};

export function StatusBadge({ status }: { status: ProcessStatus }) {
  const labels: Record<ProcessStatus, string> = {
    draft: 'Draft', in_progress: 'In Progress', under_review: 'Under Review', complete: 'Complete',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${STATUS_STYLES[status]}`}>
      {labels[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border uppercase tracking-wide ${PRIORITY_STYLES[priority]}`}>
      {priority}
    </span>
  );
}

export function Badge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}
