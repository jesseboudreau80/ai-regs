'use client';

import { Framework } from '@/lib/types';
import { exportToCSV, formatDate } from '@/lib/utils';

interface Props {
  frameworks: Framework[];
  filteredCount: number;
}

export default function ExportButtons({ frameworks, filteredCount }: Props) {
  const handleCSV = () => {
    exportToCSV(frameworks);
  };

  const handlePDF = async () => {
    const jsPDF = (await import('jspdf')).default;
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    // Cover page
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageW, pageH, 'F');
    doc.setTextColor(248, 250, 252);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Regulatory Tracker', pageW / 2, pageH / 2 - 20, { align: 'center' });
    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('Global AI Governance Frameworks & Compliance Standards', pageW / 2, pageH / 2 - 8, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generated ${today}`, pageW / 2, pageH / 2 + 4, { align: 'center' });
    doc.text(`${filteredCount} frameworks shown`, pageW / 2, pageH / 2 + 12, { align: 'center' });

    // Footer on cover
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('AI Regulatory Tracker | Confidential', pageW / 2, pageH - 8, { align: 'center' });

    // KPI summary page
    doc.addPage();
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics', 14, 20);

    const statusCounts = {
      Enacted: frameworks.filter((f) => f.status === 'Enacted').length,
      Pending: frameworks.filter((f) => f.status === 'Pending').length,
      Proposed: frameworks.filter((f) => f.status === 'Proposed').length,
      Voluntary: frameworks.filter((f) => f.status === 'Voluntary').length,
      Revoked: frameworks.filter((f) => f.status === 'Revoked').length,
    };

    autoTable(doc, {
      startY: 26,
      head: [['Metric', 'Count']],
      body: [
        ['Total Frameworks', String(frameworks.length)],
        ['Enacted', String(statusCounts.Enacted)],
        ['Pending', String(statusCounts.Pending)],
        ['Proposed', String(statusCounts.Proposed)],
        ['Voluntary', String(statusCounts.Voluntary)],
        ['Revoked', String(statusCounts.Revoked)],
        ['Regions Covered', String(new Set(frameworks.map((f) => f.region)).size)],
      ],
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [15, 23, 42], textColor: [248, 250, 252], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 14, right: 14 },
    });

    // Frameworks table
    doc.addPage();
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Framework Details', 14, 14);

    autoTable(doc, {
      startY: 20,
      head: [['Framework', 'Jurisdiction', 'Category', 'Status', 'Effective', 'Deadline', 'Penalties']],
      body: frameworks.map((f) => [
        f.name,
        f.jurisdiction,
        f.category,
        f.status,
        formatDate(f.effectiveDate),
        formatDate(f.complianceDeadline),
        f.penalties.length > 80 ? f.penalties.slice(0, 80) + '…' : f.penalties,
      ]),
      styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
      headStyles: { fillColor: [15, 23, 42], textColor: [248, 250, 252], fontStyle: 'bold', fontSize: 7 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 35 },
        2: { cellWidth: 35 },
        3: { cellWidth: 18 },
        4: { cellWidth: 20 },
        5: { cellWidth: 20 },
        6: { cellWidth: 'auto' },
      },
      margin: { left: 14, right: 14 },
      didDrawPage: (data) => {
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(
          'AI Regulatory Tracker | Confidential',
          pageW / 2,
          pageH - 5,
          { align: 'center' },
        );
        doc.text(
          `Page ${data.pageNumber}`,
          pageW - 14,
          pageH - 5,
          { align: 'right' },
        );
      },
    });

    doc.save(`ai-regulatory-tracker-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleCSV}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        CSV
      </button>
      <button
        onClick={handlePDF}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        PDF
      </button>
    </div>
  );
}
