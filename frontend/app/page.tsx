'use client';

import { useState, useMemo } from 'react';
import { Framework, FrameworkStatus } from '@/lib/types';
import { getUpcomingDeadlines } from '@/lib/utils';
import frameworksData from '@/data/frameworks.json';
import KpiStrip from '@/components/KpiStrip';
import FrameworkTable from '@/components/FrameworkTable';
import UpdatesFeed from '@/components/UpdatesFeed';
import ExportButtons from '@/components/ExportButtons';
import Nav from '@/components/Nav';

const frameworks = frameworksData as Framework[];

const LAST_UPDATED = '2026-06-05';

export default function Home() {
  const [statusFilter, setStatusFilter] = useState<FrameworkStatus | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [highlightDeadlines, setHighlightDeadlines] = useState(false);

  const upcomingDeadlines = useMemo(() => getUpcomingDeadlines(frameworks, 90), []);
  const upcomingIds = useMemo(() => new Set(upcomingDeadlines.map((f) => f.id)), [upcomingDeadlines]);

  const handleViewDeadlines = () => {
    setHighlightDeadlines(true);
    setStatusFilter(null);
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const filteredForExport = useMemo(() => {
    if (!statusFilter) return frameworks;
    return frameworks.filter((f) => f.status === statusFilter);
  }, [statusFilter]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-3 px-4 sm:px-6 h-14">
          <div className="flex items-center gap-2 mr-auto">
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-base tracking-tight">
              AI Regulatory Tracker
            </span>
          </div>
          <Nav />
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            Last updated {LAST_UPDATED}
          </span>
          <ExportButtons frameworks={filteredForExport} filteredCount={filteredForExport.length} />
        </div>
      </header>

      {/* Deadline alert banner */}
      {upcomingDeadlines.length > 0 && !alertDismissed && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 px-4 sm:px-6 py-2 flex items-center gap-3 text-sm">
          <span className="text-amber-700 dark:text-amber-400 font-medium">
            ⚠ {upcomingDeadlines.length} compliance deadline{upcomingDeadlines.length > 1 ? 's' : ''} in the next 90 days
          </span>
          <button
            onClick={handleViewDeadlines}
            className="text-xs text-amber-600 dark:text-amber-400 underline underline-offset-2 hover:no-underline"
          >
            View
          </button>
          <button
            onClick={() => setAlertDismissed(true)}
            className="ml-auto text-amber-500 hover:text-amber-700 dark:text-amber-400"
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* KPI strip */}
      <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-1">
        <KpiStrip
          frameworks={frameworks}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
      </div>

      {/* Main content + feed drawer */}
      <div className="flex flex-1 min-h-0">
        {/* Table area */}
        <div className="flex-1 min-w-0 overflow-auto">
          <FrameworkTable
            frameworks={frameworks}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            highlightDeadlineIds={highlightDeadlines ? upcomingIds : undefined}
          />
        </div>

        {/* Feed drawer - hidden on mobile */}
        <div className="hidden lg:flex">
          <UpdatesFeed defaultOpen={true} />
        </div>
      </div>
    </div>
  );
}
