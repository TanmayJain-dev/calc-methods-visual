'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { notifyRouteReady, startRouteMorph } from '../lib/viewTransition';

type ThemeMode = 'light' | 'dark';

const DEFAULT_TELEMETRY: CanvasTelemetry = {
  equation: 'f(x) = x³ − 2x − 5',
  metricLabel: 'x₁ estimate',
  metricValue: '2.0946',
  errorLabel: '|x − x*|',
  errorValue: '0.0000',
  hint: 'Drag across curve to move x₀',
};

const FEATURES = [
  {
    icon: LineChart,
    title: 'Interactive Graphs',
    detail: 'Drag guesses & watch curves converge',
  },
  {
    icon: BookOpen,
    title: 'Exam Step Tables',
    detail: 'Exact definitions & clear working',
  },
  {
    icon: FileText,
    title: 'Solved IPU PYQs',
    detail: 'Past question papers with answer keys',
  },
  {
    icon: ClipboardCheck,
    title: 'Notes & Mock Tests',
    detail: 'Approved sheets & timed practice',
  },
];

export default function LandingPage() {
  const router = useRouter();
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

    router.prefetch('/studio');
    notifyRouteReady();
  }, [router]);

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      window.localStorage.setItem('calcmethods-theme', nextTheme);
    } catch {
      // Ignore storage errors
    }
  };

  const handleEnterApp = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    startRouteMorph(router, href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-workspace)] text-[var(--ink-primary)] selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      {/* Layered Top Bar */}
      <header
        style={{ viewTransitionName: 'cm-header' }}
        className="border-b border-[var(--border-main)] bg-[var(--bg-elevated)] shadow-[0_2px_10px_rgba(20,18,15,0.05)]"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 min-h-16 py-2 flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-2.5 min-w-0"
            style={{ viewTransitionName: 'cm-brand' }}
          >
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
              style={{ viewTransitionName: 'cm-theme-btn' }}
              className="p-2 rounded-full border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <Link
              href="/studio"
              onClick={(e) => handleEnterApp(e, '/studio')}
              className="font-grotesk text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] shadow-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Open App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Clean Single-Screen Hero */}
      <main className="flex-1 flex items-start">
        <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
            {/* Left: Headline + 4 Feature Bullets + Unmissable CTA */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <p className="font-mono text-xs text-[var(--accent)] font-semibold uppercase tracking-wider">
                Computational Methods &middot; IPU Exam Prep
              </p>

              <h1 className="font-display font-normal text-[2.65rem] leading-[1.02] tracking-[-0.02em] sm:text-5xl xl:text-[4.2rem] text-[var(--ink-primary)]">
                Don&apos;t cram formulas. Watch every method{' '}
                <em className="italic text-[var(--accent)]">come alive.</em>
              </h1>

              {/* 4 Bulleted Features (Zero Numbers) */}
              <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-5 gap-y-3 sm:gap-y-4 pt-1">
                {FEATURES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-2.5">
                      <Icon className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <div className="leading-snug">
                        <div className="font-grotesk text-sm font-bold text-[var(--ink-primary)]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {item.detail}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Larger Blended Primary CTA */}
              <div className="space-y-3.5 pt-2">
                <Link
                  href="/studio"
                  onClick={(e) => handleEnterApp(e, '/studio')}
                  className="group w-full sm:w-auto font-grotesk text-base sm:text-xl font-bold pl-5 sm:pl-9 pr-4 sm:pr-5 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-[#C2410C] via-[#D94E14] to-[#EA580C] dark:from-[#F97316] dark:via-[#FB923C] dark:to-[#F97316] text-white dark:text-[#0E0D0B] shadow-[0_16px_38px_rgba(194,65,12,0.34)] hover:shadow-[0_20px_48px_rgba(194,65,12,0.46)] ring-1 ring-white/25 hover:-translate-y-0.5 active:translate-y-0 inline-flex items-center justify-between sm:justify-center gap-6 transition-all"
                >
                  <span>Try It Hands-On</span>
                  <span className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center group-hover:translate-x-1 transition-transform shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </Link>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--ink-muted)]">
                  <Link
                    href="/studio"
                    onClick={(e) => handleEnterApp(e, '/studio')}
                    className="hover:text-[var(--accent)] transition-colors"
                  >
                    Interactive Graphs
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link
                    href="/studio?tab=pyqs"
                    onClick={(e) => handleEnterApp(e, '/studio?tab=pyqs')}
                    className="hover:text-[var(--accent)] transition-colors"
                  >
                    Solved PYQs
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link
                    href="/studio?tab=notes"
                    onClick={(e) => handleEnterApp(e, '/studio?tab=notes')}
                    className="hover:text-[var(--accent)] transition-colors"
                  >
                    Notes
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link
                    href="/studio?tab=mock"
                    onClick={(e) => handleEnterApp(e, '/studio?tab=mock')}
                    className="hover:text-[var(--accent)] transition-colors"
                  >
                    Mock Exams
                  </Link>
                  <span aria-hidden="true">&middot;</span>
                  <Link
                    href="/studio?tab=marathon"
                    onClick={(e) => handleEnterApp(e, '/studio?tab=marathon')}
                    className="font-semibold text-[var(--accent)] hover:underline transition-colors"
                  >
                    Exam Marathon
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Interactive Live Preview */}
            <div className="lg:col-span-6">
              <div
                style={{ viewTransitionName: 'cm-plot-stage' }}
                className="rounded-2xl border border-[var(--border-main)] bg-[var(--plot-bg)] shadow-[0_24px_56px_rgba(20,18,15,0.16)] overflow-hidden"
              >
                <div className="px-3 sm:px-4 py-2.5 border-b border-[var(--plot-border)] bg-[var(--plot-header)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1 font-mono text-[10px] sm:text-xs" role="tablist" aria-label="Live curve demonstrations">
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
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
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
                    onClick={(e) => handleEnterApp(e, '/studio')}
                    className="text-[11px] font-mono text-[#FB923C] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Explore full graph</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="relative h-[250px] sm:h-[300px] lg:h-[340px] w-full">
                  <ConvergenceCanvas mode={heroMode} onTelemetryChange={setTelemetry} />
                </div>

                <div className="px-3 sm:px-4 py-3 border-t border-[var(--plot-border)] bg-[var(--plot-header)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 font-mono text-[10px] sm:text-xs tabular-nums">
                  <span className="text-[#38BDF8] font-medium">{telemetry.equation}</span>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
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

      <SiteFooter className="mt-0" showAheadBranding={false} />
    </div>
  );
}
