'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';

interface DerivationStep {
  title: string;
  latex: string;
  explanation: string;
}

interface DerivationDrawerProps {
  title: string;
  steps: DerivationStep[];
}

export function DerivationDrawer({ title, steps }: DerivationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <div className="min-w-0">
            <span className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)] block sm:inline">
              Exam Theory Proof &amp; Derivation
            </span>
            <span className="text-sm text-[var(--ink-muted)] sm:ml-2 block sm:inline truncate">
              <RichMathText text={title} />
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--ink-secondary)] shrink-0">
          <span>{isOpen ? 'Hide Proof' : 'Expand Proof'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="px-5 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-workspace)] space-y-3.5">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-2.5"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <h5 className="font-semibold text-sm text-[var(--ink-primary)]">
                  <RichMathText text={step.title} />
                </h5>
              </div>
              <div className="px-3.5 py-2.5 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] text-center overflow-x-auto text-[var(--formula-ink)]">
                <MathView math={step.latex} block />
              </div>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                <RichMathText text={step.explanation} />
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
