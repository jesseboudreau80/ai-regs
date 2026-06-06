'use client';

import { Framework, FrameworkStatus } from '@/lib/types';
import { STATUS_BORDER_COLORS } from '@/lib/utils';

interface KpiCard {
  label: string;
  value: number;
  status?: FrameworkStatus;
  borderColor: string;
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

function countJurisdictions(frameworks: Framework[]): number {
  return new Set(frameworks.map((f) => f.region)).size;
}

export default function KpiStrip({ frameworks, activeFilter, onFilterChange }: Props) {
  const cards: KpiCard[] = [
    { label: 'Total Frameworks', value: count(frameworks), borderColor: 'border-l-slate-400' },
    { label: 'Enacted', value: count(frameworks, 'Enacted'), status: 'Enacted', borderColor: STATUS_BORDER_COLORS.Enacted },
    { label: 'Pending / Proposed', value: count(frameworks, 'Pending') + count(frameworks, 'Proposed'), borderColor: STATUS_BORDER_COLORS.Pending },
    { label: 'Voluntary', value: count(frameworks, 'Voluntary'), status: 'Voluntary', borderColor: STATUS_BORDER_COLORS.Voluntary },
    { label: 'Revoked', value: count(frameworks, 'Revoked'), status: 'Revoked', borderColor: STATUS_BORDER_COLORS.Revoked },
    { label: 'Regions Covered', value: countJurisdictions(frameworks), borderColor: 'border-l-violet-400' },
  ];

  const handleClick = (card: KpiCard) => {
    if (!card.status) {
      onFilterChange(null);
      return;
    }
    if (card.label === 'Pending / Proposed') {
      onFilterChange(activeFilter === 'Pending' ? null : 'Pending');
      return;
    }
    onFilterChange(activeFilter === card.status ? null : card.status);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 px-4 sm:px-6 py-3">
      {cards.map((card) => {
        const isActive =
          card.label === 'Pending / Proposed'
            ? activeFilter === 'Pending' || activeFilter === 'Proposed'
            : card.status
            ? activeFilter === card.status
            : activeFilter === null && card.label === 'Total Frameworks';

        return (
          <button
            key={card.label}
            onClick={() => handleClick(card)}
            className={`
              border-l-4 ${card.borderColor} bg-white dark:bg-slate-800
              rounded-md px-4 py-3 text-left shadow-sm
              hover:shadow-md transition-all cursor-pointer
              ${isActive ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-slate-900' : ''}
            `}
          >
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {card.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              {card.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}
