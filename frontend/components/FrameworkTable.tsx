'use client';

import React, { useState } from 'react';
import { Framework, FrameworkRegion, FrameworkStatus, FrameworkCategory } from '@/lib/types';
import { STATUS_COLORS, STATUS_DOT, REGION_COLORS, formatDate, truncate, isDeadlineSoon } from '@/lib/utils';

const REGIONS: FrameworkRegion[] = [
  'US Federal', 'US State', 'EU', 'UK', 'Asia-Pacific', 'Americas', 'Global',
];

const STATUSES: FrameworkStatus[] = [
  'Enacted', 'Pending', 'Proposed', 'Voluntary', 'Revoked',
];

const CATEGORIES: FrameworkCategory[] = [
  'Comprehensive AI Law', 'Executive Order', 'Compliance Standard',
  'Employment / HR', 'Finance', 'Healthcare', 'Content / Safety',
  'Transparency / Disclosure', 'Enforcement Action',
  'Principles-Based Framework', 'Sector-Specific', 'Emerging Framework',
];

interface Props {
  frameworks: Framework[];
  statusFilter: FrameworkStatus | null;
  onStatusFilterChange: (s: FrameworkStatus | null) => void;
  highlightDeadlineIds?: Set<string>;
}

function SelectInput({ value, onChange, children }: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#22c55e] focus:border-transparent shadow-sm appearance-none pr-7 cursor-pointer"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', backgroundSize: '14px' }}
    >
      {children}
    </select>
  );
}

export default function FrameworkTable({ frameworks, statusFilter, onStatusFilterChange, highlightDeadlineIds }: Props) {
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

  const hasFilters = !!search || !!regionFilter || !!statusFilter || !!categoryFilter;

  const resetFilters = () => {
    setSearch('');
    setRegionFilter('');
    setCategoryFilter('');
    onStatusFilterChange(null);
  };

  return (
    <div>
      {/* Filter bar */}
      <div className="sticky top-[65px] z-10 bg-[#FAFAF7]/90 backdrop-blur border-b border-[#E8E6DF] px-6 py-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Search frameworks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#22c55e] focus:border-transparent shadow-sm w-56"
          />
        </div>

        <SelectInput value={regionFilter} onChange={(v) => setRegionFilter(v as FrameworkRegion | '')}>
          <option value="">All Regions</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </SelectInput>

        <SelectInput value={statusFilter ?? ''} onChange={(v) => onStatusFilterChange((v as FrameworkStatus) || null)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </SelectInput>

        <SelectInput value={categoryFilter} onChange={(v) => setCategoryFilter(v as FrameworkCategory | '')}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </SelectInput>

        {hasFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear filters
          </button>
        )}

        <span className="ml-auto text-xs text-slate-500 font-medium">
          {filtered.length === frameworks.length
            ? `${frameworks.length} frameworks`
            : `${filtered.length} of ${frameworks.length} frameworks`
          }
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-white">
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-72">Framework</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Region</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Effective</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Deadline</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider max-w-[200px]">Penalties</th>
              <th className="px-4 py-3 w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((f) => {
              const isExpanded = expandedId === f.id;
              const deadlineSoon = isDeadlineSoon(f.complianceDeadline);
              const highlighted = highlightDeadlineIds?.has(f.id);
              const regionColor = REGION_COLORS[f.region] ?? 'bg-slate-100 text-slate-700';
              return (
                <React.Fragment key={f.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : f.id)}
                    className={`
                      group cursor-pointer transition-colors
                      ${highlighted ? 'bg-amber-50/70' : 'bg-white hover:bg-[#22c55e]/5'}
                      ${isExpanded ? 'bg-[#22c55e]/10' : ''}
                    `}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT[f.status]}`} />
                        <div>
                          <a
                            href={f.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="font-semibold text-sm text-slate-900 hover:text-[#22c55e] hover:underline underline-offset-2 leading-snug transition-colors"
                          >
                            {f.name}
                          </a>
                          <div className="text-xs text-slate-400 mt-0.5">{f.jurisdiction}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${regionColor}`}>
                        {f.region}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 max-w-[160px]">
                      <span className="leading-snug">{f.category}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${STATUS_COLORS[f.status]}`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(f.effectiveDate)}
                    </td>
                    <td className="px-4 py-4 text-xs whitespace-nowrap">
                      {f.complianceDeadline ? (
                        <span className={`inline-flex items-center gap-1.5 font-medium ${deadlineSoon ? 'text-red-600' : 'text-slate-500'}`}>
                          {deadlineSoon && (
                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          )}
                          {formatDate(f.complianceDeadline)}
                        </span>
                      ) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-400 max-w-[200px]">
                      <span title={f.penalties}>{truncate(f.penalties, 60)}</span>
                    </td>
                    <td className="px-4 py-4 text-slate-300 group-hover:text-slate-400">
                      <svg
                        className={`w-4 h-4 transition-transform duration-150 ${isExpanded ? 'rotate-180 text-[#22c55e]' : ''}`}
                        fill="none" viewBox="0 0 24 24" stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[#22c55e]/5">
                      <td colSpan={8} className="px-6 pb-6 pt-0">
                        <div className="expand-panel border border-[#22c55e]/20 rounded-xl bg-white shadow-sm p-5 mt-1">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            <div>
                              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Overview</h4>
                              <p className="text-sm text-slate-700 leading-relaxed">{f.summary}</p>
                            </div>
                            <div className="space-y-4">
                              <div>
                                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Key Requirements</h4>
                                <p className="text-sm text-slate-700 leading-relaxed">{f.keyRequirements}</p>
                              </div>
                              {f.appliesTo && (
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Applies To</h4>
                                  <p className="text-sm text-slate-700">{f.appliesTo}</p>
                                </div>
                              )}
                              {f.penalties && (
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Penalties</h4>
                                  <p className="text-sm text-slate-700">{f.penalties}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          {f.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-slate-100">
                              {f.tags.map((tag) => (
                                <span key={tag} className="px-2.5 py-1 rounded-md text-xs bg-slate-100 text-slate-500 font-medium">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <svg className="w-10 h-10 text-slate-200 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-slate-400 text-sm font-medium">No frameworks match your filters</p>
            <button onClick={resetFilters} className="mt-2 text-xs text-[#22c55e] hover:underline">Clear all filters</button>
          </div>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-slate-100">
        {filtered.map((f) => {
          const isExpanded = expandedId === f.id;
          const deadlineSoon = isDeadlineSoon(f.complianceDeadline);
          return (
            <div key={f.id} className="bg-white px-4 py-4">
              <div
                className="flex items-start justify-between gap-3 cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : f.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${STATUS_COLORS[f.status]}`}>
                      {f.status}
                    </span>
                    <span className="text-xs text-slate-400">{f.region}</span>
                  </div>
                  <a
                    href={f.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-sm text-slate-900 hover:text-[#22c55e] leading-snug"
                  >
                    {f.name}
                  </a>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{f.summary}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {f.complianceDeadline && (
                    <span className={`text-xs font-medium ${deadlineSoon ? 'text-red-600' : 'text-slate-400'}`}>
                      {formatDate(f.complianceDeadline)}
                    </span>
                  )}
                  <svg
                    className={`w-4 h-4 text-slate-300 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {isExpanded && (
                <div className="expand-panel mt-3 pt-3 border-t border-slate-100 space-y-3">
                  <p className="text-sm text-slate-700 leading-relaxed">{f.summary}</p>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Requirements</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{f.keyRequirements}</p>
                  </div>
                  {f.penalties && (
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Penalties</p>
                      <p className="text-xs text-slate-600">{f.penalties}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">No frameworks match your filters.</div>
        )}
      </div>
    </div>
  );
}
