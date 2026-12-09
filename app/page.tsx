'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sun, Moon, ChevronDown } from 'lucide-react';
import { TOPICS } from '../lib/methodsData';
import {
  ConvergenceCanvas,
  type CanvasTelemetry,
  type HeroDemoMode,
} from '../components/ConvergenceCanvas';
import { SiteFooter } from '../components/SiteFooter';

type ThemeMode = 'light' | 'dark';

const UNIT_SHOWCASE: Array<{
  unit: 1 | 2 | 3 | 4;
  title: string;
  topicsSummary: string;
}> = [
  {
    unit: 1,
    title: 'Roots, Errors & Optimization',
    topicsSummary: 'Floating-point error · Bisection · Newton-Raphson · Secant · Golden Section · Steepest Descent',
  },
  {
    unit: 2,
    title: 'Interpolation & Integration',
    topicsSummary: 'Finite differences · Newton Forward/Backward · Lagrange · Simpson 1/3 & 3/8 · Romberg · Gauss',
  },
  {
    unit: 3,
    title: 'Linear Systems & Eigenvalues',
    topicsSummary: 'Gauss Elimination · Gauss-Jordan · LU & Cholesky · Gauss-Seidel · Power Method',
  },
  {
    unit: 4,
    title: 'ODEs & Finite-Difference PDEs',
    topicsSummary: 'Taylor & Picard · Euler & Modified Euler · Runge-Kutta 4th Order · Laplace & Poisson Grids',
  },
];

const LEARNING_FLOW = [
  {
    step: '01',
    title: 'Plain-English intuition first',
    tag: 'Zero prerequisites',
    description:
      'Every topic opens by explaining what the algorithm is physically doing before showing any notation or summation.',
  },
  {
    step: '02',
    title: 'Drag curves and trigger real failure cases',
    tag: 'Interactive sandboxes',
    description:
      'Move initial guesses directly on plots, zoom graphs cleanly without scrolling the page, and test Break It presets like zero-slope divergence.',
  },
  {
    step: '03',
    title: 'Follow exact exam-sheet table layouts',
    tag: '4-decimal rubrics',
    description:
      'See the exact iteration columns, rounding conventions, and intermediate steps university examiners grade on paper.',
  },
  {
    step: '04',
    title: 'Catch traps, watch lectures & drill PYQs',
    tag: '2022–2025 papers',
    description:
      'Avoid radian-vs-degree and step-size traps, watch curated video walkthroughs inside any topic, and test speed in the Practice Exam.',
  },
];

const DEFAULT_TELEMETRY: CanvasTelemetry = {
  equation: 'f(x) = x³ − 2x − 5',
  metricLabel: 'x₁ estimate',
  metricValue: '2.0946',
  errorLabel: '|x − x*|',
  errorValue: '0.0000',
  hint: 'Drag across curve to move x₀',
};

export default function LandingPage() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [heroMode, setHeroMode] = useState<HeroDemoMode>('newton');
  const [telemetry, setTelemetry] = useState<CanvasTelemetry>(DEFAULT_TELEMETRY);
  const [heroVisible, setHeroVisible] = useState(false);
  const [revealedRows, setRevealedRows] = useState<boolean[]>([false, false, false, false]);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);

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

    const frame = requestAnimationFrame(() => setHeroVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setRevealedRows([true, true, true, true]);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number((entry.target as HTMLElement).dataset.rowIndex);
          if (!Number.isNaN(idx)) {
            setRevealedRows((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.22 }
    );

    rowRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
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
      {/* Quiet Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)]/90 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#080C12] border border-[var(--plot-border)] text-[#FB923C] shrink-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M3 17C7.5 17 10 13 13 7.5C15 3.8 18 3.5 21 3.5" stroke="#38BDF8" strokeLinecap="round" />
                <path d="M5 19.5L19 5.5" stroke="#FB923C" strokeLinecap="round" strokeDasharray="2.5 2.5" />
                <circle cx="10.2" cy="14.3" r="2.2" fill="#34D399" stroke="none" />
              </svg>
            </span>
            <span className="font-display text-2xl leading-none tracking-tight text-[var(--ink-primary)]">
              CalcMethods
            </span>
            <span className="hidden sm:inline-block text-xs font-mono text-[var(--ink-muted)] border-l border-[var(--border-main)] pl-3">
              ES-201 Visual Studio
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div
              className="inline-flex items-center rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-0.5 text-xs font-mono"
              role="group"
              aria-label="Theme selector"
            >
              <button
                type="button"
                onClick={() => handleThemeChange('light')}
                aria-pressed={theme === 'light'}
                className={`px-2 py-1 rounded-[4px] flex items-center gap-1 transition-colors ${
                  theme === 'light'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                aria-pressed={theme === 'dark'}
                className={`px-2 py-1 rounded-[4px] flex items-center gap-1 transition-colors ${
                  theme === 'dark'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span className="hidden sm:inline">Dark</span>
              </button>
            </div>

            <Link
              href="/studio"
              className="font-grotesk text-xs sm:text-sm font-medium px-3 sm:px-3.5 py-2 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      {/* Scene 1: Cinematic Observatory Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-16 lg:min-h-[calc(100svh-4rem)] flex flex-col lg:justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Copy Column */}
            <div
              className={`lg:col-span-6 space-y-6 transition-[opacity,transform] duration-700 ease-out ${
                heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <p className="font-mono text-xs sm:text-[13px] text-[var(--accent)] font-medium">
                Computational Methods &middot; Units 1&ndash;4
              </p>

              <h1 className="font-display font-normal text-[2.75rem] sm:text-6xl xl:text-[4.35rem] leading-[0.98] tracking-[-0.02em] text-[var(--ink-primary)]">
                Don&apos;t memorize formulas. Watch every method{' '}
                <em className="italic text-[var(--accent)]">converge.</em>
              </h1>

              <p className="font-grotesk text-base sm:text-[18px] leading-[1.6] text-[var(--ink-secondary)] max-w-[48ch]">
                CalcMethods turns root-finding, interpolation, linear solvers, and differential
                equations into live interactive graphs, exact exam-sheet tables, and solved
                university past papers.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/studio"
                  className="font-grotesk text-sm sm:text-[15px] font-semibold px-5 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] inline-flex items-center gap-2 transition-colors"
                >
                  <span>Enter Study Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#inside"
                  className="font-grotesk text-sm sm:text-[15px] font-medium px-4 py-3 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--ink-primary)] text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>See what&apos;s inside</span>
                  <ChevronDown className="w-4 h-4 text-[var(--ink-muted)]" />
                </a>
              </div>

              <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                <span>{TOPICS.length} interactive topics</span>
                <span className="hidden sm:inline" aria-hidden="true">&middot;</span>
                <span>4 complete syllabus units</span>
                <span className="hidden sm:inline" aria-hidden="true">&middot;</span>
                <span>2022&ndash;2025 solved PYQs</span>
              </div>
            </div>

            {/* Interactive Live Mathematical Stage */}
            <div
              className={`lg:col-span-6 transition-[opacity,transform] duration-700 delay-150 ease-out ${
                heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
              }`}
            >
              <div className="rounded-2xl border border-[var(--plot-border)] bg-[#080C12] shadow-2xl overflow-hidden">
                {/* Mode Switcher Strip */}
                <div className="px-3.5 py-2.5 border-b border-slate-800/90 bg-[#0B1018] flex flex-wrap items-center justify-between gap-2">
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
                          className={`px-2.5 py-1 rounded-md transition-colors ${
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

                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    {telemetry.hint}
                  </span>
                </div>

                {/* Live 60 FPS Canvas */}
                <div className="relative h-[280px] sm:h-[340px] lg:h-[380px] w-full">
                  <ConvergenceCanvas mode={heroMode} onTelemetryChange={setTelemetry} />
                </div>

                {/* Live Tabular Telemetry Bar */}
                <div className="px-4 py-2.5 border-t border-slate-800/90 bg-[#0B1018] flex flex-wrap items-center justify-between gap-3 font-mono text-xs tabular-nums">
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
      </section>

      {/* Scene 2: Short Asymmetric Editorial Breakdown */}
      <section id="inside" className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="font-mono text-xs text-[var(--ink-muted)]">
                Why students use CalcMethods
              </p>
              <h2 className="font-display font-normal text-3xl sm:text-5xl leading-[1.04] tracking-[-0.015em] text-[var(--ink-primary)]">
                From zero intuition to <em className="italic text-[var(--accent)]">full marks</em>{' '}
                on paper.
              </h2>
              <p className="font-grotesk text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-[42ch]">
                Most students memorize equations without seeing what changes on the graph—or lose
                marks on rounding and table layout. CalcMethods connects both in one study workspace.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {LEARNING_FLOW.map((item, idx) => (
                <div
                  key={item.step}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  data-row-index={idx}
                  style={{ transitionDelay: `${idx * 70}ms` }}
                  className={`py-6 sm:py-7 grid grid-cols-12 gap-4 items-start transition-[opacity,transform] duration-500 ease-out ${
                    revealedRows[idx] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div className="col-span-2 sm:col-span-1 font-mono text-sm text-[var(--accent)] tabular-nums pt-0.5">
                    {item.step}
                  </div>
                  <div className="col-span-10 sm:col-span-11 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-grotesk text-lg sm:text-xl font-semibold text-[var(--ink-primary)]">
                        {item.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scene 3: Direct Syllabus Portal Finale */}
      <section className="bg-[var(--bg-workspace)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[var(--ink-muted)]">Complete syllabus map</p>
              <h2 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink-primary)]">
                Pick any unit to begin studying.
              </h2>
            </div>

            <Link
              href="/studio"
              className="font-grotesk text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Browse all {TOPICS.length} topics</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UNIT_SHOWCASE.map((u) => {
              const count = TOPICS.filter((t) => t.unit === u.unit).length;
              return (
                <Link
                  key={u.unit}
                  href={`/studio?unit=${u.unit}`}
                  className="group p-5 sm:p-6 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-3 font-mono text-xs">
                    <span className="text-[var(--accent)] font-semibold">Unit {u.unit}</span>
                    <span className="text-[var(--ink-muted)] tabular-nums">{count} topics</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-grotesk text-lg sm:text-xl font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors flex items-center justify-between gap-2">
                      <span>{u.title}</span>
                      <ArrowRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </h3>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {u.topicsSummary}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
