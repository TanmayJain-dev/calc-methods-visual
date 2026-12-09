'use client';

import React, { useState, useEffect } from 'react';
import { TOPICS, UNIT_LABELS } from '../lib/methodsData';
import { TOPIC_GUIDES } from '../lib/topicGuides';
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
import { VideoLectureCard } from '../components/VideoLectureCard';
import {
  Search,
  ShieldAlert,
  GraduationCap,
  Sun,
  Moon,
  AlertCircle,
  HelpCircle,
  Lightbulb,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';

type ThemeMode = 'light' | 'dark';

export default function HomePage() {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('newton-raphson');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unitFilter, setUnitFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [activeTab, setActiveTab] = useState<'methods' | 'traps' | 'mock'>('methods');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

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

  const activeIdx = Math.max(
    0,
    TOPICS.findIndex((t) => t.id === selectedTopicId)
  );
  const activeTopic = TOPICS[activeIdx] || TOPICS[0];
  const prevTopic = activeIdx > 0 ? TOPICS[activeIdx - 1] : null;
  const nextTopic = activeIdx < TOPICS.length - 1 ? TOPICS[activeIdx + 1] : null;

  const activeGuide = TOPIC_GUIDES[activeTopic.id];
  const combinedProblems = [
    ...(activeGuide?.extraPyqs || []),
    ...activeTopic.workedProblems,
  ];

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

  const unitsToRender = ([1, 2, 3, 4] as const).filter((u) =>
    filteredTopics.some((t) => t.unit === u)
  );

  const linearSubMode =
    activeTopic.id === 'lu-cholesky'
      ? 'lu'
      : activeTopic.id === 'power-method'
      ? 'power'
      : activeTopic.id === 'gauss-jordan'
      ? 'gauss-jordan'
      : 'gauss';

  const selectTopic = (id: string) => {
    setSelectedTopicId(id);
    setActiveTab('methods');
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--ink-primary)] flex flex-col font-sans selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      <GuidedTourModal isOpen={tourOpen} onClose={handleCloseTour} />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-main)] bg-[var(--bg-surface)]/95 backdrop-blur-sm px-4 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif font-bold text-xl tracking-tight text-[var(--ink-primary)]">
              CalcMethods
            </h1>
            <span className="hidden sm:inline-block font-mono text-xs text-[var(--ink-muted)]">
              Computational Methods (ES-201) &middot; Units 1&ndash;4 Exam Studio
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:gap-5">
            <nav className="flex items-center gap-4 sm:gap-5 text-xs sm:text-sm font-mono" aria-label="Primary views">
              <button
                type="button"
                onClick={() => setActiveTab('methods')}
                className={`py-1 transition-colors border-b-2 ${
                  activeTab === 'methods'
                    ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Study &amp; Graphs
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
                Common Mistakes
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
                Practice Exam
              </button>
            </nav>

            <div className="hidden sm:block h-4 w-px bg-[var(--border-main)]" />

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="text-xs font-mono text-[var(--ink-secondary)] hover:text-[var(--accent)] flex items-center gap-1 transition-colors"
              title="Open quick walkthrough"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden md:inline">Guide</span>
            </button>

            <div
              className="flex items-center gap-2 text-xs font-mono"
              role="group"
              aria-label="Theme selector"
            >
              <div className="inline-flex items-center rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  aria-pressed={theme === 'light'}
                  className={`px-2.5 py-1 rounded-[4px] flex items-center gap-1 transition-colors ${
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
                  className={`px-2.5 py-1 rounded-[4px] flex items-center gap-1 transition-colors ${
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

      {/* Mobile / Tablet Compact Topic Switcher (prevents scrolling past 21 buttons) */}
      <div className="lg:hidden border-b border-[var(--border-main)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          className="w-full flex items-center justify-between gap-2 text-left text-sm font-medium text-[var(--ink-primary)]"
        >
          <span className="truncate">
            <span className="font-mono text-xs text-[var(--accent)] mr-2">{activeTopic.badge}</span>
            {activeTopic.title}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-surface)] shrink-0">
            {mobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            {mobileMenuOpen ? 'Close' : 'All Topics (21)'}
          </span>
        </button>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        {/* Left Navigation Rail (Collapsible on Mobile/Tablet, Always Visible on Desktop) */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-main)] bg-[var(--bg-surface)] p-4 lg:p-5 space-y-4`}
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              placeholder="Search any method or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          <div className="grid grid-cols-5 gap-1 p-0.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-xs font-mono">
            {([0, 1, 2, 3, 4] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`py-1.5 rounded-[4px] transition-colors ${
                  unitFilter === u
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {u === 0 ? 'All' : `U${u}`}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {unitsToRender.map((unitNum) => {
              const items = filteredTopics.filter((t) => t.unit === unitNum);
              return (
                <div key={unitNum} className="space-y-1.5">
                  <div className="flex items-center justify-between px-0.5 pb-1 text-xs font-mono text-[var(--ink-muted)]">
                    <span className="truncate">{UNIT_LABELS[unitNum]}</span>
                    <span className="tabular-nums shrink-0 ml-2">{items.length}</span>
                  </div>
                  {items.map((topic) => {
                    const isActive = selectedTopicId === topic.id && activeTab === 'methods';
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => selectTopic(topic.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-md border text-[13px] transition-colors flex items-center gap-2.5 ${
                          isActive
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs tabular-nums shrink-0 ${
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

          {activeTab === 'methods' && activeTopic.examPitfalls.length > 0 && (
            <div className="pt-2">
              <div className="p-3.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--ink-primary)]">
                  <AlertCircle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span>Exam Pitfalls ({activeTopic.badge})</span>
                </div>
                <ul className="space-y-2 text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                  {activeTopic.examPitfalls.map((pitfall, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[var(--accent)] font-mono text-xs mt-0.5 shrink-0">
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

        {/* Main Study Workbench */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {activeTab === 'traps' ? (
            <ExamTrapRadar />
          ) : activeTab === 'mock' ? (
            <MockExamSimulator />
          ) : (
            <>
              {/* Topic Header + Plain-English Beginner Intro */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <p className="text-xs font-mono text-[var(--ink-muted)] mb-1">
                      Unit {activeTopic.unit} &middot; {activeTopic.category}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      {activeTopic.title}
                    </h2>
                  </div>

                  <div className="text-xs sm:text-sm font-mono font-semibold text-[var(--converged)]">
                    <RichMathText text={activeTopic.orderOfConvergence} />
                  </div>
                </div>

                {/* Zero-Prerequisite Plain-English Box */}
                {activeGuide?.plainEnglish && (
                  <div className="p-4 sm:p-5 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[var(--accent)]">
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>Start Here — If You&apos;ve Never Studied This Before</span>
                    </div>
                    <div className="text-[15px] text-[var(--ink-primary)] leading-relaxed">
                      <RichMathText text={activeGuide.plainEnglish} />
                    </div>
                  </div>
                )}

                <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed max-w-4xl">
                  <RichMathText text={activeTopic.summary} />
                </p>

                {/* Primary Formula Frame */}
                <div className="px-4 py-3.5 rounded-md bg-[var(--formula-bg)] border border-[var(--border-main)] flex items-center justify-center overflow-x-auto text-[var(--formula-ink)]">
                  <MathView math={activeTopic.formulaTex} block />
                </div>
              </section>

              {/* Interactive Graph & Solver */}
              {activeTopic.visualizerType === 'linear-algebra' ? (
                <LinearAlgebraLab initialMode={linearSubMode} />
              ) : activeTopic.visualizerType === 'ode-lab' ? (
                <OdePdeLab mode="ode" topicId={activeTopic.id} defaultExpr={activeTopic.defaultExpr} />
              ) : activeTopic.visualizerType === 'pde-lab' ? (
                <OdePdeLab mode="pde" topicId={activeTopic.id} />
              ) : (
                <InteractiveVisualizer
                  topic={activeTopic}
                  onSelectTopic={(id) => selectTopic(id)}
                />
              )}

              {/* Complete Theory Reader */}
              {activeTopic.theorySections.length > 0 && (
                <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[var(--ink-primary)] border-b border-[var(--border-subtle)] pb-2.5">
                    Complete Theory &amp; Conceptual Breakdown
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeTopic.theorySections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-2"
                      >
                        <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                          <RichMathText text={sec.heading} />
                        </h4>
                        <div className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                          <RichMathText text={sec.body} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Exam Recipe + 30-Second Recall Card */}
              <ExamSolverTable
                recallCard={activeTopic.recallCard}
                examSteps={activeGuide?.examSteps || []}
              />

              {/* Mathematical Proof & Derivation */}
              <DerivationDrawer
                title={activeTopic.derivation.title}
                steps={activeTopic.derivation.steps}
              />

              {/* Real University Solved PYQs */}
              <PYQCarousel pyqs={combinedProblems} />

              {/* Curated Video Lectures */}
              {activeGuide?.videos && (
                <VideoLectureCard
                  videos={activeGuide.videos}
                  topicTitle={activeTopic.title}
                />
              )}

              {/* Sequential Study Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                {prevTopic ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectTopic(prevTopic.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--ink-muted)] text-left text-xs font-mono flex items-center gap-2 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-[var(--accent)]" />
                    <span>
                      <span className="text-[var(--ink-muted)] block text-[10px]">Previous Topic</span>
                      <span className="text-[var(--ink-primary)] font-semibold">
                        {prevTopic.badge} {prevTopic.title}
                      </span>
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                {nextTopic && (
                  <button
                    type="button"
                    onClick={() => {
                      selectTopic(nextTopic.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-right text-xs font-mono flex items-center gap-2 ml-auto transition-colors"
                  >
                    <span>
                      <span className="text-[var(--ink-muted)] block text-[10px]">Next Topic</span>
                      <span className="text-[var(--ink-primary)] font-semibold">
                        {nextTopic.badge} {nextTopic.title}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[var(--accent)]" />
                  </button>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Footer */}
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
    </div>
  );
}
