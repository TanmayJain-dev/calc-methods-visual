'use client';

import React, { useState, useEffect } from 'react';
import { X, Compass, Sliders, Flame, BookOpen, ChevronRight, ChevronLeft } from 'lucide-react';

interface GuidedTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    icon: Compass,
    title: 'Zero Prerequisites Needed — Learn Units 1 to 4',
    body: 'New to Computational Methods? Start with any topic on the left. Every page opens with a plain-English explanation, walks through how to solve problems by hand on an exam sheet, and includes solved university past-year questions.',
  },
  {
    icon: Sliders,
    title: 'Interactive Graphs & Custom Equation Solver',
    body: 'Type your own equation like x^3 - 2*x - 5 or dy/dx = x + y. Hover over the graph and scroll to zoom cleanly without scrolling the page, drag to pan, or drag orange control points right on the plot.',
  },
  {
    icon: Flame,
    title: 'See Real Failure Cases with "Break It"',
    body: 'Click "Break It" on any interactive lab to watch real exam edge cases happen live — Newton entering an infinite loop, Bisection failing on an even root, tiny-pivot blow-ups in matrices, or Euler instability.',
  },
  {
    icon: BookOpen,
    title: 'Video Guides, Common Traps & Timed Mock Test',
    body: 'Watch curated lecture videos directly inside any topic, inspect Common Mistakes before your exam, and test yourself under real time pressure in the Timed Practice Exam tab.',
  },
];

export function GuidedTourModal({ isOpen, onClose }: GuidedTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const current = TOUR_STEPS[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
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
            className="p-1.5 rounded hover:bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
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
            className="font-grotesk text-xl font-bold tracking-tight text-[var(--ink-primary)]"
          >
            {current.title}
          </h3>
          <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">{current.body}</p>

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
              {isLast ? 'Start Studying' : 'Next'}
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
