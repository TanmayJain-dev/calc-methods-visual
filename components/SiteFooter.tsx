import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-main)] bg-[var(--bg-surface)] px-4 lg:px-8 py-5 mt-auto">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-medium text-[var(--ink-primary)]">
            CalcMethods{' '}
            <span className="font-normal text-[var(--ink-muted)]">&middot; Computational Methods (ES-201)</span>
          </div>
          <p className="text-xs font-mono text-[var(--ink-muted)]">
            Units 1&ndash;4 &middot; Interactive Graphs, Exam Rubrics &amp; Solved PYQs
          </p>
        </div>

        <a
          href="https://www.linkedin.com/in/tanmay-jain-dev/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Connect with Tanmay Jain on LinkedIn"
          className="group inline-flex items-center justify-between sm:justify-start gap-3 rounded-xl border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] px-3.5 py-2 transition-colors self-start sm:self-auto"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0A66C2] text-white shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="w-3.5 h-3.5"
            >
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors">
              Built by Tanmay Jain
            </span>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
              Connect on LinkedIn
            </span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </a>
      </div>
    </footer>
  );
}
