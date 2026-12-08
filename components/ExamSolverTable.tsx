'use client';

import React from 'react';
import { RecallCard } from '../lib/methodsData';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';
import { BookmarkCheck } from 'lucide-react';

interface ExamSolverTableProps {
  recallCard: RecallCard;
}

/**
 * 30-Second Recall & Answer-Sheet Rubric Card — pairs with the live
 * auto-generated convergence tables inside each interactive visualizer.
 */
export function ExamSolverTable({ recallCard }: ExamSolverTableProps) {
  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <BookmarkCheck className="w-4 h-4 text-[var(--converged)] shrink-0" />
          <h4 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            30-Second Recall Card &amp; Answer-Sheet Rubric
          </h4>
        </div>
        <span className="text-xs font-mono text-[var(--converged)]">
          <RichMathText text={recallCard.order} />
        </span>
      </div>

      <div className="px-4 py-3 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] flex items-center justify-center overflow-x-auto text-[var(--formula-ink)]">
        <MathView math={recallCard.formulaTex} block />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-1">
          <div className="font-mono text-[11px] text-[var(--ink-muted)]">Mental Picture</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.geometry} />
          </p>
        </div>
        <div className="p-3.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-1">
          <div className="font-mono text-[11px] text-[var(--converged)]">When to Use</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.whenToUse} />
          </p>
        </div>
        <div className="p-3.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--danger-border)] space-y-1">
          <div className="font-mono text-[11px] text-[var(--danger)]">#1 Mistake to Avoid</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.topMistake} />
          </p>
        </div>
      </div>
    </section>
  );
}
