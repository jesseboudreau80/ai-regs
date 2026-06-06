'use client';

import React, { useState } from 'react';
import { Framework, FrameworkRegion, FrameworkStatus, FrameworkCategory } from '@/lib/types';
import { STATUS_COLORS, formatDate, truncate, isDeadlineSoon } from '@/lib/utils';

const REGIONS: FrameworkRegion[] = [
  'US Federal', 'US State', 'EU', 'UK', 'Asia-Pacific', 'Americas', 'Global',
];

const STATUSES: FrameworkStatus[] = [
  'Enacted', 'Pending', 'Proposed', 'Voluntary', 'Revoked',
];

const CATEGORIES: FrameworkCategory[] = [
  'Comprehensive AI Law',
  'Executive Order',
  'Compliance Standard',
  'Employment / HR',
  'Finance',
  'Healthcare',
  'Content / Safety',
  'Transparency / Disclosure',
  'Enforcement Action',
  'Principles-Based Framework',
  'Sector-Specific',
  'Emerging Framework',
];

interface Props {
  frameworks: Framework[];
  statusFilter: FrameworkStatus | null;
  onStatusFilterChange: (s: FrameworkStatus | null) => void;
  highlightDeadlineIds?: Set<string>;
}

export default function FrameworkTable({
  frameworks,
  statusFilter,
  onStatusFilterChange,
  highlightDeadlineIds,
}: Props) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<FrameworkRegion | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<FrameworkCategory | ''>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = frameworks.filter((f) => {
    if (statusFilter && f.status !== statusFilter) return false;
    if (regionFilter && f.region !== regionFilter) return false;
    if (categoryFilter && f.category !== categoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.keyRequirements.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.jurisdiction.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const resetFilters = () => {
    setSearch('');
    setRegionFilter('');
    setCategoryFilter('');
    onStatusFilterChange(null);
  };

  return (
    <div className="flex flex-col gap-0">
      {/* Control bar */}
      <div className="sticky top-[57px] z-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder="Search frameworks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[180px] max-w-xs px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value as FrameworkRegion | '')}
          className="px-2 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Regions</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select
          value={statusFilter ?? ''}
          onChange={(e) => onStatusFilterChange((e.target.value as FrameworkStatus) || null)}
          className="px-2 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as FrameworkCategory | '')}
          className="px-2 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          onClick={resetFilters}
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
        >
          Reset filters
        </button>
        <span className="ml-auto text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Showing <strong className="text-slate-700 dark:text-slate-300">{filtered.length}</strong> of {frameworks.length} frameworks
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              <th className="px-4 py-2.5 w-64">Framework</th>
              <th className="px-3 py-2.5">Jurisdiction</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Effective</th>
              <th className="px-3 py-2.5">Deadline</th>
              <th className="px-3 py-2.5 max-w-[180px]">Penalties</th>
              <th className="px-3 py-2.5 w-6"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f, i) => {
              const isExpanded = expandedId === f.id;
              const deadlineSoon = isDeadlineSoon(f.complianceDeadline);
              const highlighted = highlightDeadlineIds?.has(f.id);
              return (
                <React.Fragment key={f.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : f.id)}
                    className={`
                      border-b border-slate-100 dark:border-slate-800 cursor-pointer
                      hover:border-l-4 hover:border-l-blue-500
                      ${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/60 dark:bg-slate-800/40'}
                      ${highlighted ? 'bg-amber-50/60 dark:bg-amber-900/10' : ''}
                      transition-colors
                    `}
                  >
                    <td className="px-4 py-2.5">
                      <a
                        href={f.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 hover:underline leading-snug"
                      >
                        {f.name}
                      </a>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                        {f.jurisdiction}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      {f.category}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full uppercase ${STATUS_COLORS[f.status]}`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(f.effectiveDate)}
                    </td>
                    <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                      {f.complianceDeadline ? (
                        <span className={`flex items-center gap-1 ${deadlineSoon ? 'text-red-600 dark:text-red-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}>
                          {deadlineSoon && (
                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          )}
                          {formatDate(f.complianceDeadline)}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400 max-w-[180px]">
                      <span title={f.penalties}>{truncate(f.penalties, 60)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-400">
                      <svg
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none" viewBox="0 0 24 24" stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className={i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/60 dark:bg-slate-800/40'}>
                      <td colSpan={8} className="px-6 pb-4 pt-0">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                          <div>
                            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Summary</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{f.summary}</p>
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Key Requirements</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{f.keyRequirements}</p>
                            {f.appliesTo && (
                              <div className="mt-2">
                                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Applies To</h4>
                                <p className="text-sm text-slate-700 dark:text-slate-300">{f.appliesTo}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        {f.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {f.tags.map((tag) => (
                              <span key={tag} className="px-2 py-0.5 rounded text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">No frameworks match your filters.</div>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.map((f) => {
          const isExpanded = expandedId === f.id;
          const deadlineSoon = isDeadlineSoon(f.complianceDeadline);
          return (
            <div key={f.id} className="bg-white dark:bg-slate-900 px-4 py-3">
              <div className="flex items-start justify-between gap-2" onClick={() => setExpandedId(isExpanded ? null : f.id)}>
                <div className="flex-1 min-w-0">
                  <a
                    href={f.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {f.name}
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{f.summary}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full uppercase ${STATUS_COLORS[f.status]}`}>
                    {f.status}
                  </span>
                  {f.complianceDeadline && (
                    <span className={`text-xs ${deadlineSoon ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                      {formatDate(f.complianceDeadline)}
                    </span>
                  )}
                </div>
              </div>
              {isExpanded && (
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{f.summary}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400"><strong>Requirements:</strong> {f.keyRequirements}</p>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">No frameworks match your filters.</div>
        )}
      </div>
    </div>
  );
}
