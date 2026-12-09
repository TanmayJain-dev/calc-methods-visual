'use client';

import React, { useState } from 'react';
import { FileText, CheckCircle2, BookOpenCheck, Download, Filter } from 'lucide-react';
import { IPU_PYQ_PAPERS, CURATED_NOTES } from '../lib/archiveData';
import type { ActivePdfDocument } from './BorderlessPdfViewer';

interface IpuArchiveViewProps {
  mode: 'pyqs' | 'notes';
  onOpenPdf: (doc: ActivePdfDocument) => void;
}

export function IpuArchiveView({ mode, onOpenPdf }: IpuArchiveViewProps) {
  const [pyqFilter, setPyqFilter] = useState<'all' | 'End-Term' | 'Mid-Term'>('all');

  if (mode === 'pyqs') {
    const filtered = IPU_PYQ_PAPERS.filter((item) => {
      if (pyqFilter === 'all') return true;
      if (pyqFilter === 'End-Term') return item.category === 'End-Term';
      return item.category !== 'End-Term';
    });

    return (
      <div className="space-y-6">
        <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-[var(--accent)] font-semibold">
              GGSIPU Examination Archive &middot; Typeset Papers + Solved Keys
            </p>
            <h2 className="font-grotesk text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
              IPU Past Year Question Papers ({IPU_PYQ_PAPERS.length})
            </h2>
            <p className="text-[15px] text-[var(--ink-secondary)] max-w-3xl">
              Every official End-Term, Mid-Term, and Class Test from 2022–2026 formatted cleanly with full-marks step-by-step solved Answer PDFs. Click any paper to preview seamlessly, then hit{' '}
              <strong className="text-[var(--ink-primary)]">View Answers</strong> inside the viewer.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] p-1 text-xs font-mono shrink-0 self-start sm:self-auto">
            <Filter className="w-3.5 h-3.5 text-[var(--ink-muted)] ml-1.5 mr-1" />
            {(
              [
                ['all', 'All (12)'],
                ['End-Term', 'End-Terms (4)'],
                ['Mid-Term', 'Mid-Terms (8)'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setPyqFilter(val)}
                className={`px-2.5 py-1.5 rounded-md transition-colors ${
                  pyqFilter === val
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((paper) => (
            <article
              key={paper.id}
              className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--ink-muted)] transition-colors"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      paper.category === 'End-Term'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {paper.category} &middot; {paper.marks}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    {paper.duration} &middot; {paper.units}
                  </span>
                </div>

                <h3 className="font-grotesk text-lg font-bold text-[var(--ink-primary)]">
                  {paper.title}
                </h3>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {paper.highlights}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() =>
                    onOpenPdf({
                      title: paper.title,
                      pdfUrl: paper.pdfUrl,
                      answersUrl: paper.answersUrl,
                      initialMode: 'paper',
                    })
                  }
                  className="px-3.5 py-2 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Open Question Paper
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenPdf({
                      title: paper.title,
                      pdfUrl: paper.pdfUrl,
                      answersUrl: paper.answersUrl,
                      initialMode: 'answers',
                    })
                  }
                  className="px-3.5 py-2 rounded-lg border border-[var(--converged-border)] bg-[var(--converged-soft)] text-[var(--converged)] hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  View Answers
                </button>

                <a
                  href={paper.pdfUrl}
                  download
                  className="ml-auto p-2 rounded-lg border border-[var(--border-main)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
                  title="Download Question Paper PDF"
                  aria-label={`Download ${paper.title}`}
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  const groups = [
    'Essential Reference',
    'Lecture Notes (Units 1–4)',
    'Solved Assignments',
  ] as const;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-4 space-y-1.5">
        <p className="text-xs font-mono text-[var(--converged)] font-semibold">
          Curated Study Library &middot; Duplicates &amp; Blurry Scans Filtered Out
        </p>
        <h2 className="font-grotesk text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Approved Lecture Notes &amp; Formula Sheets ({CURATED_NOTES.length})
        </h2>
        <p className="text-[15px] text-[var(--ink-secondary)] max-w-3xl">
          Hand-vetted from the CampusIQ vault with redundant copies removed — includes the 5-page Formula Cheat Sheet, complete handwritten faculty notes for Units 1–4, and worked numerical assignments.
        </p>
      </div>

      <div className="space-y-7">
        {groups.map((grp) => {
          const items = CURATED_NOTES.filter((n) => n.group === grp);
          return (
            <section key={grp} className="space-y-3">
              <h3 className="font-grotesk text-base font-bold text-[var(--ink-primary)] flex items-center gap-2">
                <BookOpenCheck className="w-4 h-4 text-[var(--accent)]" />
                {grp}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {items.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[var(--accent)] font-semibold">{note.sourceNote}</span>
                        <span className="text-[var(--ink-muted)]">{note.pages}</span>
                      </div>
                      <h4 className="font-grotesk text-base font-bold text-[var(--ink-primary)]">
                        {note.title}
                      </h4>
                      <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {note.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenPdf({
                            title: note.title,
                            pdfUrl: note.pdfUrl,
                          })
                        }
                        className="px-3.5 py-2 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Open Notes PDF
                      </button>

                      <a
                        href={note.pdfUrl}
                        download
                        className="ml-auto p-2 rounded-lg border border-[var(--border-main)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
                        title="Download Notes PDF"
                        aria-label={`Download ${note.title}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
