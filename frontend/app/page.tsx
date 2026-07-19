'use client';

import { useState, useMemo } from 'react';
import { Framework, FrameworkStatus } from '@/lib/types';
import { getUpcomingDeadlines } from '@/lib/utils';
import frameworksData from '@/data/frameworks.json';
import KpiStrip from '@/components/KpiStrip';
import FrameworkTable from '@/components/FrameworkTable';
import UpdatesFeed from '@/components/UpdatesFeed';
import ExportButtons from '@/components/ExportButtons';
import Header from '@/components/Header';

const frameworks = frameworksData as Framework[];
const LAST_UPDATED = new Date().toISOString().slice(0, 10);

export default function Home() {
  const [statusFilter, setStatusFilter] = useState<FrameworkStatus | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [highlightDeadlines, setHighlightDeadlines] = useState(false);

  const upcomingDeadlines = useMemo(() => getUpcomingDeadlines(frameworks, 90), []);
  const upcomingIds = useMemo(() => new Set(upcomingDeadlines.map((f) => f.id)), [upcomingDeadlines]);
  const filteredForExport = useMemo(() => (
    statusFilter ? frameworks.filter((f) => f.status === statusFilter) : frameworks
  ), [statusFilter]);

  const handleViewDeadlines = () => {
    setHighlightDeadlines(true);
    setStatusFilter(null);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7]">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <Header rightSlot={
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Updated {LAST_UPDATED}</span>
          <div className="w-px h-5 bg-slate-700" />
          <ExportButtons frameworks={filteredForExport} filteredCount={filteredForExport.length} />
        </>
      } />

      {/* ── Deadline alert ──────────────────────────────────────────────────── */}
      {upcomingDeadlines.length > 0 && !alertDismissed && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 shrink-0">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-amber-800">
              {upcomingDeadlines.length} compliance deadline{upcomingDeadlines.length > 1 ? 's' : ''} approaching in the next 90 days
            </span>
          </div>
          <button
            onClick={handleViewDeadlines}
            className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
          >
            Highlight in table
          </button>
          <button
            onClick={() => setAlertDismissed(true)}
            className="ml-auto p-1 text-amber-400 hover:text-amber-600 hover:bg-amber-100 rounded transition-colors"
            aria-label="Dismiss"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* ── KPI strip ───────────────────────────────────────────────────────── */}
      <div className="border-b border-slate-200 bg-[#FAFAF7]">
        <KpiStrip
          frameworks={frameworks}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
      </div>

      {/* ── Main content ─────────────────────────────────────────────────────── */}
      <div className="flex flex-1">
        {/* Table */}
        <div className="flex-1 min-w-0">
          <FrameworkTable
            frameworks={frameworks}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            highlightDeadlineIds={highlightDeadlines ? upcomingIds : undefined}
          />
        </div>

        {/* Feed drawer */}
        <div className="hidden lg:flex">
          <UpdatesFeed defaultOpen={true} />
        </div>
      </div>
    </div>
  );
}
