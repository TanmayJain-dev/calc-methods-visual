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
  const [enteringHref, setEnteringHref] = useState<string | null>(null);
  const [morphOrigin, setMorphOrigin] = useState<{ x: string; y: string }>({
    x: '72%',
    y: '48%',
  });
  const previewCardRef = React.useRef<HTMLDivElement>(null);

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
    if (enteringHref) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      router.push(href);
      return;
    }

    const rect = previewCardRef.current?.getBoundingClientRect();
    if (rect && window.innerWidth > 0 && window.innerHeight > 0) {
      const cx = `${(((rect.left + rect.width * 0.5) / window.innerWidth) * 100).toFixed(1)}%`;
      const cy = `${(((rect.top + rect.height * 0.5) / window.innerHeight) * 100).toFixed(1)}%`;
      setMorphOrigin({ x: cx, y: cy });
    }

    setEnteringHref(href);
    setTimeout(() => {
      router.push(href);
    }, 520);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-workspace)] text-[var(--ink-primary)] selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      {/* Layered Top Bar */}
      <header className="border-b border-[var(--border-main)] bg-[var(--bg-elevated)] shadow-[0_2px_10px_rgba(20,18,15,0.05)]">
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
      <main
        className={`flex-1 flex items-start transition-[opacity,transform] duration-300 ease-out ${
          enteringHref ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
        }`}
      >
        <div className="max-w-[1360px] w-full mx-auto px-6 lg:px-10 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Headline + 4 Feature Bullets + Unmissable CTA */}
            <div className="lg:col-span-6 space-y-6">
              <p className="font-mono text-xs text-[var(--accent)] font-semibold uppercase tracking-wider">
                Computational Methods &middot; IPU Exam Prep
              </p>

              <h1 className="font-display font-normal text-5xl xl:text-[4.2rem] leading-[0.98] tracking-[-0.02em] text-[var(--ink-primary)]">
                Don&apos;t cram formulas. Watch every method{' '}
                <em className="italic text-[var(--accent)]">come alive.</em>
              </h1>

              {/* 4 Bulleted Features (Zero Numbers) */}
              <ul className="grid grid-cols-2 gap-x-6 gap-y-4 pt-1">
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
                  className="group w-full sm:w-auto font-grotesk text-lg sm:text-xl font-bold pl-9 pr-5 py-5 rounded-2xl bg-gradient-to-r from-[#C2410C] via-[#D94E14] to-[#EA580C] dark:from-[#F97316] dark:via-[#FB923C] dark:to-[#F97316] text-white dark:text-[#0E0D0B] shadow-[0_16px_38px_rgba(194,65,12,0.34)] hover:shadow-[0_20px_48px_rgba(194,65,12,0.46)] ring-1 ring-white/25 hover:-translate-y-0.5 active:translate-y-0 inline-flex items-center justify-between sm:justify-center gap-6 transition-all"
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
                </div>
              </div>
            </div>

            {/* Right: Interactive Live Preview */}
            <div className="lg:col-span-6">
              <div
                ref={previewCardRef}
                className={`rounded-2xl border border-[var(--border-main)] bg-[var(--plot-bg)] shadow-[0_24px_56px_rgba(20,18,15,0.16)] overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  enteringHref ? 'scale-[1.06]' : 'scale-100'
                }`}
              >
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
                    onClick={(e) => handleEnterApp(e, '/studio')}
                    className="text-[11px] font-mono text-[#FB923C] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Explore full graph</span>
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

      {/* Graphic Mathematical Coordinate & Curve Morph Transition (Zero Loader Text) */}
      {enteringHref && (
        <div
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {/* Dark Plot Portal Expanding from Live Canvas Center */}
          <div
            className="absolute inset-0 bg-[#0E131B] animate-[morphCircleWipe_0.52s_cubic-bezier(0.22,1,0.36,1)_forwards]"
            style={
              {
                '--morph-x': morphOrigin.x,
                '--morph-y': morphOrigin.y,
              } as React.CSSProperties
            }
          >
            {/* Expanding Coordinate Grid + Animated Cubic & Tangent Vector */}
            <svg
              viewBox="0 0 1280 720"
              preserveAspectRatio="none"
              className="w-full h-full animate-[morphGridExpand_0.52s_cubic-bezier(0.22,1,0.36,1)_forwards]"
            >
              <defs>
                <pattern
                  id="morphGrid"
                  width="64"
                  height="64"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 64 0 L 0 0 0 64"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.14)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="1280" height="720" fill="url(#morphGrid)" />
              {/* Axes */}
              <line
                x1="0"
                y1="440"
                x2="1280"
                y2="440"
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth="1.5"
              />
              <line
                x1="340"
                y1="0"
                x2="340"
                y2="720"
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth="1.5"
              />
              {/* Glowing Numerical Spline Curve */}
              <path
                d="M 40 590 C 260 560, 440 490, 640 360 S 1020 130, 1240 80"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1600"
                className="animate-[morphCurveDraw_0.48s_cubic-bezier(0.22,1,0.36,1)_forwards]"
              />
              {/* Glowing Tangent Secant Ray */}
              <path
                d="M 300 590 L 1060 110"
                fill="none"
                stroke="#FB923C"
                strokeWidth="2.5"
                strokeDasharray="10 8"
                opacity="0.9"
              />
              {/* Root / Tangent Nodes */}
              <circle cx="640" cy="360" r="8" fill="#FB923C" />
              <circle cx="540" cy="440" r="9" fill="#34D399" />
            </svg>
          </div>

          {/* Warm Paper/Obsidian Radial Reveal Unfolding into Studio Workspace */}
          <div
            className="absolute inset-0 bg-[var(--bg-workspace)] animate-[morphRevealTarget_0.34s_cubic-bezier(0.22,1,0.36,1)_0.22s_both]"
          />
        </div>
      )}
    </div>
  );
}
