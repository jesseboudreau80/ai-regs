import { Framework, FrameworkStatus } from './types';

export const STATUS_COLORS: Record<FrameworkStatus, string> = {
  Enacted:   'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Pending:   'bg-amber-50  text-amber-700  ring-1 ring-amber-200',
  Proposed:  'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  Voluntary: 'bg-sky-50    text-sky-700    ring-1 ring-sky-200',
  Revoked:   'bg-red-50    text-red-700    ring-1 ring-red-200',
};

export const STATUS_DOT: Record<FrameworkStatus, string> = {
  Enacted:   'bg-emerald-500',
  Pending:   'bg-amber-500',
  Proposed:  'bg-orange-500',
  Voluntary: 'bg-sky-500',
  Revoked:   'bg-red-500',
};

export const STATUS_BORDER_COLORS: Record<FrameworkStatus, string> = {
  Enacted:   'border-l-emerald-500',
  Pending:   'border-l-amber-500',
  Proposed:  'border-l-orange-500',
  Voluntary: 'border-l-sky-500',
  Revoked:   'border-l-red-500',
};

export const REGION_COLORS: Record<string, string> = {
  'US Federal':  'bg-blue-50   text-blue-700   ring-1 ring-blue-200',
  'US State':    'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  'EU':          'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  'UK':          'bg-rose-50   text-rose-700   ring-1 ring-rose-200',
  'Asia-Pacific':'bg-teal-50   text-teal-700   ring-1 ring-teal-200',
  'Americas':    'bg-lime-50   text-lime-700   ring-1 ring-lime-200',
  'Global':      'bg-slate-100 text-slate-700  ring-1 ring-slate-200',
};

export function isDeadlineSoon(deadline: string | null, days = 180): boolean {
  if (!deadline) return false;
  const d = new Date(deadline);
  const now = new Date();
  const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= days;
}

export function isDeadlinePast(deadline: string | null): boolean {
  if (!deadline) return false;
  return new Date(deadline) < new Date();
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trimEnd() + '…';
}

export function getUpcomingDeadlines(frameworks: Framework[], days = 90): Framework[] {
  return frameworks.filter((f) => {
    if (!f.complianceDeadline) return false;
    const d = new Date(f.complianceDeadline);
    const now = new Date();
    const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= days;
  });
}

export function exportToCSV(frameworks: Framework[]): void {
  const headers = [
    'ID', 'Name', 'Jurisdiction', 'Region', 'Category', 'Status',
    'Effective Date', 'Compliance Deadline', 'Applies To',
    'Key Requirements', 'Penalties', 'Summary', 'Source URL',
    'Last Updated', 'Tags',
  ];

  const rows = frameworks.map((f) => [
    f.id, f.name, f.jurisdiction, f.region, f.category, f.status,
    f.effectiveDate ?? '', f.complianceDeadline ?? '',
    f.appliesTo, f.keyRequirements, f.penalties, f.summary,
    f.sourceUrl, f.lastUpdated, f.tags.join('; '),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ai-regulatory-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
