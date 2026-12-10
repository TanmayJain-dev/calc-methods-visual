'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  LineChart,
  Moon,
  Sun,
} from 'lucide-react';
import {
  ConvergenceCanvas,
  type CanvasTelemetry,
  type HeroDemoMode,
} from '../components/ConvergenceCanvas';
import { SiteFooter } from '../components/SiteFooter';
import { CalcMethodsLogo } from '../components/CalcMethodsLogo';

type ThemeMode = 'light' | 'dark';

const DEFAULT_TELEMETRY: CanvasTelemetry = {
  equation: 'f(x) = x³ − 2x − 5',
  metricLabel: 'x₁ estimate',
  metricValue: '2.0946',
  errorLabel: '|x − x*|',
  errorValue: '0.0000',
  hint: 'Drag across curve to move x₀',
};

const INSIDE_ITEMS = [
  {
    icon: LineChart,
    title: '21 Interactive Graphs',
    detail: 'Drag guesses & watch roots converge',
  },
  {
    icon: BookOpen,
    title: 'Exam Step Tables',
    detail: 'Exact definitions & 4-decimal working',
  },
  {
    icon: FileText,
    title: '12 Solved IPU PYQs',
    detail: 'Question papers + full answer keys',
  },
  {
    icon: ClipboardCheck,
    title: 'Notes & Mock Tests',
    detail: 'Approved PDFs + 60m / 3h practice',
  },
];

export default function LandingPage() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [heroMode, setHeroMode] = useState<HeroDemoMode>('newton');
  const [telemetry, setTelemetry] = useState<CanvasTelemetry>(DEFAULT_TELEMETRY);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('calcmethods-theme');
      if (saved === 'dark' || saved === 'light') {
        setTheme(saved);
        document.documentElement.setAttribute('data-theme', saved);
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      window.localStorage.setItem('calcmethods-theme', nextTheme);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-workspace)] text-[var(--ink-primary)] selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      {/* Compact Top Bar */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)]">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <CalcMethodsLogo size="md" />
            <div className="min-w-0 flex flex-col">
              <span className="font-grotesk text-xl font-bold tracking-tight text-[var(--ink-primary)] leading-none">
                CalcMethods
              </span>
              <span className="text-[11px] font-medium text-[var(--ink-muted)] leading-tight mt-0.5">
                Computational Methods (ES-201)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleThemeChange(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
              className="p-2 rounded-full border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <Link
              href="/studio"
              className="font-grotesk text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Start Studying</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Single-Screen Hero (Top-aligned so mobile 1280px mode shows hero immediately) */}
      <main className="flex-1 flex items-start">
        <div className="max-w-[1360px] w-full mx-auto px-6 lg:px-10 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Instant Clarity + Dominant CTA */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)] font-semibold uppercase tracking-wider">
                <span>GGSIPU &middot; ES-201 &middot; Units 1&ndash;4</span>
              </div>

              <h1 className="font-display font-normal text-5xl xl:text-[4rem] leading-[1.0] tracking-[-0.02em] text-[var(--ink-primary)]">
                Don&apos;t cram formulas. See every method{' '}
                <em className="italic text-[var(--accent)]">work live.</em>
              </h1>

              {/* Scannable 2x2 Inside Overview — Zero Paragraph Wall */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-1">
                {INSIDE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <Icon className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <div className="leading-snug">
                        <div className="font-grotesk text-sm font-bold text-[var(--ink-primary)]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {item.detail}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Huge Dominant Primary CTA */}
              <div className="space-y-3 pt-2">
                <Link
                  href="/studio"
                  className="group w-full sm:w-auto font-grotesk text-base sm:text-lg font-bold px-8 py-4.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] shadow-[0_14px_34px_rgba(194,65,12,0.30)] hover:shadow-[0_18px_42px_rgba(194,65,12,0.40)] hover:-translate-y-0.5 active:translate-y-0 inline-flex items-center justify-center gap-3 transition-all"
                >
                  <span>Start Studying &mdash; All 21 Topics &amp; PYQs</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
                </Link>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--ink-muted)]">
                  <span>Free · No sign-up</span>
                  <span aria-hidden="true">&middot;</span>
                  <Link href="/studio?tab=pyqs" className="hover:text-[var(--accent)] underline underline-offset-4">
                    Jump to IPU PYQs
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link href="/studio?tab=notes" className="hover:text-[var(--accent)] underline underline-offset-4">
                    Notes PDFs
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link href="/studio?tab=mock" className="hover:text-[var(--accent)] underline underline-offset-4">
                    Practice Exam
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Interactive Live Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[var(--plot-border)] bg-[var(--plot-bg)] shadow-2xl overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--plot-border)] bg-[var(--plot-header)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-mono text-xs" role="tablist" aria-label="Live curve demonstrations">
                    {(
                      [
                        { id: 'newton', label: 'Newton Tangent' },
                        { id: 'simpson', label: 'Simpson 1/3' },
                        { id: 'rk4', label: 'RK4 Field' },
                      ] as const
                    ).map((item) => {
                      const active = heroMode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setHeroMode(item.id)}
                          className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FB923C]/15 text-[#FB923C] border border-[#FB923C]/40 font-semibold'
                              : 'text-slate-400 hover:text-slate-200 border border-transparent'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    href="/studio"
                    className="text-[11px] font-mono text-[#FB923C] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Try all 21 graphs</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="relative h-[340px] w-full">
                  <ConvergenceCanvas mode={heroMode} onTelemetryChange={setTelemetry} />
                </div>

                <div className="px-4 py-2.5 border-t border-[var(--plot-border)] bg-[var(--plot-header)] flex items-center justify-between gap-3 font-mono text-xs tabular-nums">
                  <span className="text-[#38BDF8] font-medium">{telemetry.equation}</span>
                  <div className="flex items-center gap-4 text-slate-300">
                    <span>
                      <span className="text-slate-500 mr-1.5">{telemetry.metricLabel}:</span>
                      <span className="text-[#34D399] font-semibold">{telemetry.metricValue}</span>
                    </span>
                    <span>
                      <span className="text-slate-500 mr-1.5">{telemetry.errorLabel}:</span>
                      <span className="text-[#FB923C] font-semibold">{telemetry.errorValue}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter className="mt-0" />
    </div>
  );
}
