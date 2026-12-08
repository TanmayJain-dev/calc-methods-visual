'use client';

import React, { useState, useEffect } from 'react';
import { TOPICS, UNIT_LABELS } from '../lib/methodsData';
import { MathView } from '../components/MathView';
import { RichMathText } from '../components/RichMathText';
import { InteractiveVisualizer } from '../components/InteractiveVisualizer';
import { LinearAlgebraLab } from '../components/LinearAlgebraLab';
import { OdePdeLab } from '../components/OdePdeLab';
import { DerivationDrawer } from '../components/DerivationDrawer';
import { ExamSolverTable } from '../components/ExamSolverTable';
import { PYQCarousel } from '../components/PYQCarousel';
import { ExamTrapRadar } from '../components/ExamTrapRadar';
import { MockExamSimulator } from '../components/MockExamSimulator';
import { GuidedTourModal } from '../components/GuidedTourModal';
import {
  Search,
  ShieldAlert,
  GraduationCap,
  Sun,
  Moon,
  AlertCircle,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';

type ThemeMode = 'light' | 'dark';

export default function HomePage() {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('newton-raphson');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unitFilter, setUnitFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [activeTab, setActiveTab] = useState<'methods' | 'traps' | 'mock'>('methods');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [tourOpen, setTourOpen] = useState<boolean>(false);

  // Hydrate theme preference & first-visit onboarding walkthrough
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('calcmethods-theme');
      if (saved === 'dark' || saved === 'light') {
        setTheme(saved);
        document.documentElement.setAttribute('data-theme', saved);
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
      }

      const tourSeen = window.localStorage.getItem('calcmethods-tour-seen');
      if (!tourSeen) {
        setTourOpen(true);
      }
    } catch {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  const handleCloseTour = () => {
    setTourOpen(false);
    try {
      window.localStorage.setItem('calcmethods-tour-seen', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      window.localStorage.setItem('calcmethods-theme', nextTheme);
    } catch {
      // Ignore storage errors
    }
  };

  const activeTopic = TOPICS.find((t) => t.id === selectedTopicId) || TOPICS[0];

  const filteredTopics = TOPICS.filter((t) => {
    const matchesUnit = unitFilter === 0 || t.unit === unitFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.badge.toLowerCase().includes(q);
    return matchesUnit && matchesQuery;
  });

  const unitsToRender = ([1, 2, 3, 4] as const).filter(
    (u) => filteredTopics.some((t) => t.unit === u)
  );

  const linearSubMode =
    activeTopic.id === 'lu-cholesky'
      ? 'lu'
      : activeTopic.id === 'power-method'
      ? 'power'
      : 'gauss';

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--ink-primary)] flex flex-col font-sans selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      {/* First-time & Replayable Guided Tour */}
      <GuidedTourModal isOpen={tourOpen} onClose={handleCloseTour} />

      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-main)] bg-[var(--bg-surface)]/95 backdrop-blur-sm px-4 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Identity */}
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif font-bold text-xl tracking-tight text-[var(--ink-primary)]">
              CalcMethods
            </h1>
            <span className="hidden sm:inline-block font-mono text-[11px] text-[var(--ink-muted)]">
              Interactive Computational Methods Studio // 60 FPS Canvas
            </span>
          </div>

          {/* Navigation + Guide + Theme Toggle */}
          <div className="flex flex-wrap items-center gap-4 lg:gap-5">
            <nav className="flex items-center gap-5 text-xs font-mono" aria-label="Primary views">
              <button
                type="button"
                onClick={() => setActiveTab('methods')}
                className={`py-1 transition-colors border-b-2 ${
                  activeTab === 'methods'
                    ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Explore &amp; Labs
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('traps')}
                className={`py-1 transition-colors border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'traps'
                    ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Pitfalls Radar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('mock')}
                className={`py-1 transition-colors border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'mock'
                    ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Mastery Lab
              </button>
            </nav>

            <div className="hidden sm:block h-4 w-px bg-[var(--border-main)]" />

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="text-xs font-mono text-[var(--ink-secondary)] hover:text-[var(--accent)] flex items-center gap-1 transition-colors"
              title="Open interactive walkthrough"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Guide</span>
            </button>

            {/* Dual Theme Toggle: Theme: Light | Dark */}
            <div
              className="flex items-center gap-2 text-xs font-mono"
              role="group"
              aria-label="Theme selector"
            >
              <span className="text-[var(--ink-muted)] hidden lg:inline">Theme:</span>
              <div className="inline-flex items-center rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  aria-pressed={theme === 'light'}
                  className={`px-2.5 py-1 rounded-[4px] flex items-center gap-1.5 transition-colors ${
                    theme === 'light'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`px-2.5 py-1 rounded-[4px] flex items-center gap-1.5 transition-colors ${
                    theme === 'dark'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  Dark
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        {/* Left Navigation Rail */}
        <aside className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-main)] bg-[var(--bg-surface)] p-4 lg:p-5 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              placeholder="Search any method or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          {/* Quick Unit Filter Bar */}
          <div className="grid grid-cols-5 gap-1 p-0.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[11px] font-mono">
            {([0, 1, 2, 3, 4] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`py-1 rounded-[4px] transition-colors ${
                  unitFilter === u
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {u === 0 ? 'All' : `U${u}`}
              </button>
            ))}
          </div>

          {/* Grouped Unit Lists */}
          <div className="space-y-4">
            {unitsToRender.map((unitNum) => {
              const items = filteredTopics.filter((t) => t.unit === unitNum);
              return (
                <div key={unitNum} className="space-y-1.5">
                  <div className="flex items-center justify-between px-0.5 pb-1 text-[11px] font-mono text-[var(--ink-muted)]">
                    <span className="truncate">{UNIT_LABELS[unitNum]}</span>
                    <span className="tabular-nums shrink-0 ml-2">{items.length}</span>
                  </div>
                  {items.map((topic) => {
                    const isActive = selectedTopicId === topic.id && activeTab === 'methods';
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(topic.id);
                          setActiveTab('methods');
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors flex items-center gap-2.5 ${
                          isActive
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                            : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          {topic.badge}
                        </span>
                        <span className="truncate">{topic.title}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Active Topic Quick Pitfalls */}
          {activeTab === 'methods' && activeTopic.examPitfalls.length > 0 && (
            <div className="pt-2">
              <div className="p-3.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-[var(--ink-muted)]">
                  <AlertCircle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span>Watch Out ({activeTopic.badge})</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {activeTopic.examPitfalls.map((pitfall, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[var(--accent)] font-mono text-[11px] mt-0.5 shrink-0">
                        &bull;
                      </span>
                      <span>
                        <RichMathText text={pitfall} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </aside>

        {/* Main Analytical Workbench */}
        <main className="flex-1 min-w-0 p-5 lg:p-8 space-y-6">
          {activeTab === 'traps' ? (
            <ExamTrapRadar />
          ) : activeTab === 'mock' ? (
            <MockExamSimulator />
          ) : (
            <>
              {/* Editorial Topic Header */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <p className="text-xs font-mono text-[var(--ink-muted)] mb-1">
                      Unit {activeTopic.unit} &middot; {activeTopic.category}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      {activeTopic.title}
                    </h2>
                  </div>

                  <div className="text-xs font-mono font-semibold text-[var(--converged)]">
                    <RichMathText text={activeTopic.orderOfConvergence} />
                  </div>
                </div>

                {/* 1-Sentence Intuition Hook */}
                <div className="px-4 py-3 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-start gap-2.5 text-sm text-[var(--ink-primary)]">
                  <Lightbulb className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong className="font-mono text-xs text-[var(--accent)] mr-1.5">
                      Core Intuition:
                    </strong>
                    <RichMathText text={activeTopic.intuition} />
                  </p>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-3xl">
                  <RichMathText text={activeTopic.summary} />
                </p>

                {/* Primary Formula Frame */}
                <div className="px-4 py-3.5 rounded-md bg-[var(--formula-bg)] border border-[var(--border-main)] flex items-center justify-center overflow-x-auto text-[var(--formula-ink)]">
                  <MathView math={activeTopic.formulaTex} block />
                </div>
              </section>

              {/* Smart Interactive Visualizer Routing */}
              {activeTopic.visualizerType === 'linear-algebra' ? (
                <LinearAlgebraLab initialMode={linearSubMode} />
              ) : activeTopic.visualizerType === 'ode-lab' ? (
                <OdePdeLab mode="ode" defaultExpr={activeTopic.defaultExpr} />
              ) : activeTopic.visualizerType === 'pde-lab' ? (
                <OdePdeLab mode="pde" />
              ) : (
                <InteractiveVisualizer
                  topic={activeTopic}
                  onSelectTopic={(id) => setSelectedTopicId(id)}
                />
              )}

              {/* Complete Self-Contained Theory Reader */}
              {activeTopic.theorySections.length > 0 && (
                <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)] border-b border-[var(--border-subtle)] pb-2.5">
                    Complete Theory &amp; Conceptual Breakdown
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeTopic.theorySections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-2"
                      >
                        <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
                          <RichMathText text={sec.heading} />
                        </h4>
                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed whitespace-pre-line">
                          <RichMathText text={sec.body} />
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 30-Second Recall Card & Rubric */}
              <ExamSolverTable recallCard={activeTopic.recallCard} />

              {/* Mathematical Proof & Derivation */}
              <DerivationDrawer
                title={activeTopic.derivation.title}
                steps={activeTopic.derivation.steps}
              />

              {/* Worked Problem Sets */}
              <PYQCarousel pyqs={activeTopic.workedProblems} />
            </>
          )}
        </main>
      </div>

      {/* Minimal Studio Footer */}
      <footer className="border-t border-[var(--border-main)] bg-[var(--bg-surface)] px-4 lg:px-8 py-3.5 mt-auto">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--ink-muted)]">
          <span>CalcMethods &middot; Interactive Computational Methods &amp; Numerical Analysis Studio</span>
          <span>100% Client-Side &middot; Euler Ivory &amp; Precision Chalkboard</span>
        </div>
      </footer>
    </div>
  );
}
