'use client';

import { Framework, FrameworkStatus } from '@/lib/types';

interface KpiCard {
  label: string;
  value: number | string;
  status?: FrameworkStatus;
  accent: string;       // tailwind border-top color class
  iconPath: string;
  clickable: boolean;
}

interface Props {
  frameworks: Framework[];
  activeFilter: FrameworkStatus | null;
  onFilterChange: (status: FrameworkStatus | null) => void;
}

function count(frameworks: Framework[], status?: FrameworkStatus): number {
  if (!status) return frameworks.length;
  return frameworks.filter((f) => f.status === status).length;
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className ?? 'w-4 h-4'} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

export default function KpiStrip({ frameworks, activeFilter, onFilterChange }: Props) {
  const enacted = count(frameworks, 'Enacted');
  const pending = count(frameworks, 'Pending') + count(frameworks, 'Proposed');
  const voluntary = count(frameworks, 'Voluntary');
  const revoked = count(frameworks, 'Revoked');
  const regions = new Set(frameworks.map((f) => f.region)).size;

  const cards: KpiCard[] = [
    {
      label: 'Total Frameworks',
      value: frameworks.length,
      accent: 'border-t-slate-400',
      iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      clickable: true,
    },
    {
      label: 'Enacted',
      value: enacted,
      status: 'Enacted',
      accent: 'border-t-emerald-500',
      iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      clickable: true,
    },
    {
      label: 'Pending / Proposed',
      value: pending,
      status: 'Pending',
      accent: 'border-t-amber-500',
      iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      clickable: true,
    },
    {
      label: 'Voluntary',
      value: voluntary,
      status: 'Voluntary',
      accent: 'border-t-sky-500',
      iconPath: 'M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11',
      clickable: true,
    },
    {
      label: 'Revoked',
      value: revoked,
      status: 'Revoked',
      accent: 'border-t-red-500',
      iconPath: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636',
      clickable: true,
    },
    {
      label: 'Regions Covered',
      value: regions,
      accent: 'border-t-violet-500',
      iconPath: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      clickable: false,
    },
  ];

  const isActive = (card: KpiCard) => {
    if (card.label === 'Pending / Proposed') return activeFilter === 'Pending' || activeFilter === 'Proposed';
    if (card.label === 'Total Frameworks') return activeFilter === null;
    return card.status ? activeFilter === card.status : false;
  };

  const handleClick = (card: KpiCard) => {
    if (!card.clickable) return;
    if (card.label === 'Total Frameworks') { onFilterChange(null); return; }
    if (card.label === 'Pending / Proposed') {
      onFilterChange(activeFilter === 'Pending' ? null : 'Pending');
      return;
    }
    if (card.status) onFilterChange(activeFilter === card.status ? null : card.status);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 px-6 py-4">
      {cards.map((card) => {
        const active = isActive(card);
        return (
          <button
            key={card.label}
            onClick={() => handleClick(card)}
            disabled={!card.clickable}
            className={`
              group relative bg-white border-t-2 ${card.accent}
              rounded-xl px-4 py-4 text-left
              shadow-sm hover:shadow-md
              transition-all duration-150
              disabled:cursor-default
              ${active ? 'ring-2 ring-[#22c55e] ring-offset-2 ring-offset-[#FAFAF7] shadow-md' : ''}
              ${card.clickable ? 'cursor-pointer' : 'cursor-default'}
            `}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums leading-none">
                {card.value}
              </span>
              <Icon
                path={card.iconPath}
                className={`w-4 h-4 mt-0.5 transition-colors ${
                  active ? 'text-[#22c55e]' : 'text-slate-300 group-hover:text-slate-400'
                }`}
              />
            </div>
            <div className="text-xs font-medium text-slate-500 leading-tight">
              {card.label}
            </div>
            {active && (
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#22c55e] rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}
