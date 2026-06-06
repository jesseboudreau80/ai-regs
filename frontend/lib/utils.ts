import { Framework, FrameworkStatus } from './types';

export const STATUS_COLORS: Record<FrameworkStatus, string> = {
  Enacted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  Proposed: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  Voluntary: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400',
  Revoked: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export const STATUS_BORDER_COLORS: Record<FrameworkStatus, string> = {
  Enacted: 'border-l-emerald-500',
  Pending: 'border-l-amber-500',
  Proposed: 'border-l-orange-500',
  Voluntary: 'border-l-sky-500',
  Revoked: 'border-l-red-500',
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
    f.id,
    f.name,
    f.jurisdiction,
    f.region,
    f.category,
    f.status,
    f.effectiveDate ?? '',
    f.complianceDeadline ?? '',
    f.appliesTo,
    f.keyRequirements,
    f.penalties,
    f.summary,
    f.sourceUrl,
    f.lastUpdated,
    f.tags.join('; '),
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
