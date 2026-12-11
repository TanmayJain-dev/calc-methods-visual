'use client';

import React, { useState, useEffect } from 'react';
import { Award, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { WorkedProblem } from '../lib/methodsData';
import { RichMathText } from './RichMathText';

interface PYQCarouselProps {
  pyqs: WorkedProblem[];
  embedded?: boolean;
}

export function PYQCarousel({ pyqs, embedded = false }: PYQCarouselProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    setCurrentIdx(0);
  }, [pyqs]);

  if (!pyqs || pyqs.length === 0) {
    return null;
  }

  const safeIdx = currentIdx < pyqs.length ? currentIdx : 0;
  const item = pyqs[safeIdx];

  return (
    <section
      className={
        embedded
          ? 'space-y-4 sm:space-y-5'
          : 'rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 sm:space-y-5'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Award className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
            Solved University Exam Questions (PYQs)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
            &middot; {item.difficulty} ({item.marks})
          </span>
        </div>

        {pyqs.length > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => (i > 0 ? i - 1 : pyqs.length - 1))}
              className="p-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] transition-colors"
              aria-label="Previous question"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)] px-1.5">
              Question {safeIdx + 1} / {pyqs.length}
            </span>
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => (i < pyqs.length - 1 ? i + 1 : 0))}
              className="p-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] transition-colors"
              aria-label="Next question"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)]">
        <div className="text-xs font-mono text-[var(--accent)] mb-1.5">Exam Question</div>
        <p className="text-[15px] text-[var(--ink-primary)] leading-relaxed">
          <RichMathText text={item.question} />
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="text-xs font-mono text-[var(--ink-muted)]">
          Step-by-Step Answer Sheet Solution
        </div>
        <ol className="space-y-2.5">
          {item.solutionSteps.map((s, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[15px] text-[var(--ink-secondary)] leading-relaxed"
            >
              <span className="font-mono tabular-nums text-[var(--converged)] font-semibold shrink-0 mt-0.5">
                {idx + 1}.
              </span>
              <span>
                <RichMathText text={s} />
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="px-4 py-3 rounded-md bg-[var(--converged-soft)] border border-[var(--converged-border)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[var(--converged)] shrink-0" />
          <span className="text-xs font-mono text-[var(--ink-secondary)]">Final Exam Answer</span>
        </div>
        <span className="text-sm font-mono tabular-nums font-semibold text-[var(--converged)]">
          <RichMathText text={item.finalAnswer} />
        </span>
      </div>
    </section>
  );
}
