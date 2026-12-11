'use client';

import React from 'react';
import { RecallCard } from '../lib/methodsData';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';
import { BookmarkCheck, ClipboardList } from 'lucide-react';

interface ExamSolverTableProps {
  recallCard: RecallCard;
  examSteps: string[];
  hideFormula?: boolean;
}

/**
 * Exam Answer-Sheet Recipe + 30-Second Recall Card:
 * Shows beginners the exact numbered steps to write on an exam sheet.
 */
export function ExamSolverTable({
  recallCard,
  examSteps,
  hideFormula = false,
}: ExamSolverTableProps) {
  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <BookmarkCheck className="w-4 h-4 text-[var(--converged)] shrink-0" />
          <h4 className="font-grotesk text-base sm:text-lg font-bold tracking-tight leading-snug text-[var(--ink-primary)]">
            What to Write in the Exam &amp; Quick Recall
          </h4>
        </div>
        <span className="text-xs font-mono text-[var(--converged)]">
          <RichMathText text={recallCard.order} />
        </span>
      </div>

      {/* Step-by-Step Hand-Solving Recipe */}
      {examSteps.length > 0 && (
        <div className="p-4 sm:p-5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[var(--accent)]">
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>Step-by-Step Exam Solving Checklist</span>
          </div>
          <ol className="space-y-3 text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {examSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-[var(--accent)] tabular-nums mt-0.5 shrink-0">
                  Step {idx + 1}:
                </span>
                <span>
                  <RichMathText text={step} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {!hideFormula && (
        <div className="px-4 py-3 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] flex items-center justify-center overflow-x-auto text-[var(--formula-ink)]">
          <MathView math={recallCard.formulaTex} block />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-[15px]">
        <div className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-1.5">
          <div className="font-mono text-xs text-[var(--ink-muted)]">Visual Mental Picture</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.geometry} />
          </p>
        </div>
        <div className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-1.5">
          <div className="font-mono text-xs text-[var(--converged)]">When to Use in Exam</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.whenToUse} />
          </p>
        </div>
        <div className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--danger-border)] space-y-1.5">
          <div className="font-mono text-xs text-[var(--danger)]">#1 Mistake to Avoid</div>
          <p className="text-[var(--ink-primary)] leading-relaxed">
            <RichMathText text={recallCard.topMistake} />
          </p>
        </div>
      </div>
    </section>
  );
}
