'use client';

import React, { useState } from 'react';
import { X, Compass, Sliders, Flame, BookOpen, ChevronRight, ChevronLeft } from 'lucide-react';

interface GuidedTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    icon: Compass,
    title: 'Explore All 4 Units of Computational Methods',
    body: 'Use the left navigation rail to jump across Unit 1 (Errors, Roots & Optimization), Unit 2 (Interpolation & Quadrature), Unit 3 (Linear Systems, Eigenvalues & Splines), and Unit 4 (ODEs & PDEs). Every topic includes intuition, full theory, proofs, and a 30-second recall card.',
  },
  {
    icon: Sliders,
    title: 'Type Any Equation & Interact Like Desmos',
    body: 'Enter any custom equation like x^3 - 2*x - 5, cos(x) - x, or dy/dx = x + y. CalcMethods typesets your math live, computes symbolic derivatives automatically, recommends valid solvers, and lets you pan, zoom, and drag control points directly on the 60 FPS canvas.',
  },
  {
    icon: Flame,
    title: 'Click "Break It" to Master Failure Modes',
    body: 'Hit the red "Break It" button on any lab to trigger real numerical edge cases — infinite Newton loops, even-root Bisection failures, 10⁻¹² pivot blow-ups, Runge oscillation, or Euler instability. Seeing why an algorithm fails makes it unforgettable.',
  },
  {
    icon: BookOpen,
    title: 'Hover Convergence Rows & Practice Timed Mastery',
    body: 'Hover over any row in the auto-generated convergence table to highlight that exact tangent or bracket on the graph. When you are ready, switch to the Pitfalls Radar or Mastery Lab in the top bar to test yourself across all 4 units.',
  },
];

export function GuidedTourModal({ isOpen, onClose }: GuidedTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  if (!isOpen) return null;

  const current = TOUR_STEPS[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
    >
      <div className="w-full max-w-lg rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <span>Quick Walkthrough</span>
            <span className="text-[var(--ink-muted)] tabular-nums">
              &middot; Step {stepIdx + 1} of {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            aria-label="Close walkthrough"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent)]">
            <Icon className="w-5 h-5" />
          </div>
          <h3
            id="tour-modal-title"
            className="font-serif text-xl font-semibold text-[var(--ink-primary)]"
          >
            {current.title}
          </h3>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{current.body}</p>

          {/* Progress Dots */}
          <div className="flex items-center gap-1.5 pt-2">
            {TOUR_STEPS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStepIdx(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === stepIdx ? 'w-7 bg-[var(--accent)]' : 'w-2 bg-[var(--border-main)]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-workspace)] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="px-3 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--ink-primary)] flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  setStepIdx(0);
                  onClose();
                } else {
                  setStepIdx((i) => i + 1);
                }
              }}
              className="px-4 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-medium flex items-center gap-1"
            >
              {isLast ? 'Start Exploring' : 'Next'}
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
