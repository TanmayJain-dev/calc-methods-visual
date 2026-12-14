'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { TOPICS, UNIT_LABELS } from '../../lib/methodsData';
import { notifyRouteReady, startRouteMorph } from '../../lib/viewTransition';
import { TOPIC_GUIDES } from '../../lib/topicGuides';
import { TOPIC_BREAKDOWNS } from '../../lib/topicBreakdowns';
import { InteractiveVisualizer } from '../../components/InteractiveVisualizer';
import { DerivationDrawer } from '../../components/DerivationDrawer';
import { PYQCarousel } from '../../components/PYQCarousel';
import { ExamSolverTable } from '../../components/ExamSolverTable';
import {
  CalculatorGuide,
  getCalculatorSubtitle,
  hasCalculatorGuide,
} from '../../components/CalculatorGuide';
import { MockExamSimulator } from '../../components/MockExamSimulator';
import { LinearAlgebraLab } from '../../components/LinearAlgebraLab';
import { OdePdeLab } from '../../components/OdePdeLab';
import { KatexLoader } from '../../components/KatexLoader';
import { MathView } from '../../components/MathView';
import { RichMathText } from '../../components/RichMathText';
import { GuidedTourModal } from '../../components/GuidedTourModal';
import { VideoLectureCard } from '../../components/VideoLectureCard';
import { SiteFooter } from '../../components/SiteFooter';
import { IpuArchiveView } from '../../components/IpuArchiveView';
import { ExamMarathon } from '../../components/ExamMarathon';
import { BorderlessPdfViewer, ActivePdfDocument } from '../../components/BorderlessPdfViewer';
import { AheadPromoWidget } from '../../components/AheadPromoWidget';
import { CalcMethodsLogo } from '../../components/CalcMethodsLogo';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  FileText,
  Flame,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Layers,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from 'lucide-react';


type StudioTab = 'methods' | 'pyqs' | 'notes' | 'mock' | 'marathon';

/** Keeps the core workspace open while optionally collapsing secondary sections on mobile. */
function LearningSection({
  title,
  description,
  children,
  defaultOpen = true,
  collapseOnMobile = false,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  collapseOnMobile?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  useEffect(() => {
    if (!collapseOnMobile) {
      setIsOpen(defaultOpen);
      return;
    }
    const mobile = window.matchMedia('(max-width: 767px)');
    setIsOpen(defaultOpen && !mobile.matches);
    const update = (event: MediaQueryListEvent) => setIsOpen(defaultOpen && !event.matches);
    mobile.addEventListener('change', update);
    return () => mobile.removeEventListener('change', update);
  }, [defaultOpen, collapseOnMobile]);

  return (
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 px-4 sm:px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
      >
        <span className="min-w-0">
          <span className="block font-grotesk text-base sm:text-lg font-bold text-[var(--ink-primary)]">{title}</span>
          <span className="block mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">{description}</span>
        </span>
        <span className="shrink-0 text-xs font-semibold text-[var(--accent)]">
          {isOpen ? 'Hide' : 'Open'}
        </span>
      </button>
      {isOpen && <div className="border-t border-[var(--border-subtle)] p-4 sm:p-5">{children}</div>}
    </section>
  );
}

function StudioWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTopicId, setActiveTopicId] = useState<string>(TOPICS[0].id);
  const [activeTab, setActiveTab] = useState<StudioTab>('methods');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [visitedTopics, setVisitedTopics] = useState<Set<string>>(() => new Set([TOPICS[0].id]));
  const [activePdf, setActivePdf] = useState<ActivePdfDocument | null>(null);

  const handleOpenPdf = (doc: ActivePdfDocument) => {
    setActivePdf(doc);
    if (typeof window !== 'undefined' && window.innerWidth < 768 && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        // Ignore on browsers without Element Fullscreen support (e.g. iOS Safari)
      });
    }
  };

  const handleClosePdf = () => {
    setActivePdf(null);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const initialTheme = document.documentElement.getAttribute('data-theme');
    if (initialTheme === 'dark' || initialTheme === 'light') {
      setTheme(initialTheme);
    }

    const topicQuery = searchParams.get('topic');
    if (topicQuery && TOPICS.some((t) => t.id === topicQuery)) {
      setActiveTopicId(topicQuery);
    }
    const tabQuery = searchParams.get('tab');
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (
      tabQuery === 'methods' ||
      tabQuery === 'pyqs' ||
      tabQuery === 'notes' ||
      tabQuery === 'mock' ||
      tabQuery === 'marathon'
    ) {
      setActiveTab(tabQuery);
    } else if (hash.startsWith('#marathon')) {
      setActiveTab('marathon');
    }

    notifyRouteReady();
  }, [searchParams]);

  useEffect(() => {
    setVisitedTopics((prev) => {
      if (prev.has(activeTopicId)) return prev;
      const next = new Set(prev);
      next.add(activeTopicId);
      return next;
    });
  }, [activeTopicId]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem('calcmethods-theme', next);
    } catch {
      // Ignore storage failures
    }
  };

  const activeIndex = useMemo(
    () => Math.max(0, TOPICS.findIndex((t) => t.id === activeTopicId)),
    [activeTopicId]
  );

  const activeTopic = TOPICS[activeIndex] ?? TOPICS[0];
  const prevTopic = activeIndex > 0 ? TOPICS[activeIndex - 1] : null;
  const nextTopic = activeIndex < TOPICS.length - 1 ? TOPICS[activeIndex + 1] : null;

  const activeGuide = TOPIC_GUIDES[activeTopic.id];
  const activeBreakdown = TOPIC_BREAKDOWNS[activeTopic.id];

  const combinedPyqs = useMemo(() => {
    const base = activeTopic.workedProblems || [];
    const extras = activeGuide?.extraPyqs || [];
    return [...base, ...extras];
  }, [activeTopic, activeGuide]);

  const units: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];

  const handleSelectTopic = (id: string) => {
    setActiveTopicId(id);
    setActiveTab('methods');
    setMobileNavOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getLinearAlgebraMode = (id: string): 'gauss' | 'gauss-jordan' | 'lu' | 'power' => {
    if (id === 'gauss-jordan') return 'gauss-jordan';
    if (id === 'lu-cholesky') return 'lu';
    if (id === 'power-method') return 'power';
    return 'gauss';
  };

  return (
    <div className="min-h-screen flex flex-col font-jakarta bg-[var(--bg-workspace)] text-[var(--ink-primary)] transition-colors duration-200">
      <KatexLoader />

      {/* Top Navigation Bar */}
      <header
        style={{ viewTransitionName: 'cm-header' }}
        className="sticky top-0 z-30 border-b border-[var(--border-main)] bg-[var(--bg-elevated)]/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(20,18,15,0.06)]"
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          {/* Left: Sidebar Toggle + Clean Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            {activeTab === 'methods' && (
              <>
                <button
                  type="button"
                  onClick={() => setSidebarOpen((open) => !open)}
                  className="hidden lg:inline-flex p-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
                  aria-label={sidebarOpen ? 'Hide topic navigation' : 'Show topic navigation'}
                  title={sidebarOpen ? 'Hide topic sidebar' : 'Show topic sidebar'}
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="w-4 h-4" />
                  ) : (
                    <PanelLeftOpen className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((o) => !o)}
                  className="lg:hidden p-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                  aria-label="Toggle topics navigation"
                >
                  {mobileNavOpen ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <PanelLeftOpen className="w-4 h-4" />
                  )}
                </button>
              </>
            )}

            <Link
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                startRouteMorph(router, '/');
              }}
              style={{ viewTransitionName: 'cm-brand' }}
              className="flex items-center gap-2 min-w-0 lg:shrink-0 hover:opacity-90 transition-opacity"
              title="Back to CalcMethods Home"
            >
              <CalcMethodsLogo size="md" />
              <div className="min-w-0 flex flex-col">
                <span className="font-grotesk text-base sm:text-xl font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap leading-none">
                  CalcMethods
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium text-[var(--ink-muted)] truncate max-w-[125px] min-[420px]:max-w-[180px] sm:max-w-none leading-tight mt-0.5">
                  Computational Methods (ES-201)
                </span>
              </div>
            </Link>
          </div>

          {/* Center Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border-subtle)] shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('methods')}
              className={`px-2 lg:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'methods'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Study &amp; Graphs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pyqs')}
              className={`px-2 lg:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'pyqs'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              IPU PYQs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`px-2 lg:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'notes'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Curated Notes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mock')}
              className={`px-2 lg:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'mock'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Practice Exam
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('marathon')}
              className={`px-2 lg:px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'marathon'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Exam Marathon
            </button>
          </nav>

          {/* Right Controls: Developer LinkedIn Link + ? + Sun/Moon */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href="https://www.linkedin.com/in/tanmay-jain-dev/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Connect with Tanmay Jain on LinkedIn"
              title="Developer · LinkedIn"
              className="group inline-flex items-center gap-1.5 px-1.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <svg
                className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              <span className="hidden sm:inline">Developer</span>
            </a>

            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="p-2 rounded-full border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
              aria-label="How this website works"
              title="Quick Study Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
              style={{ viewTransitionName: 'cm-theme-btn' }}
              className="p-2 rounded-full border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>
          </div>
        </div>

        {/* Compact Tab Switcher below header up to 1024px */}
        <div className="lg:hidden grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] sm:text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('methods')}
            className={`py-2 text-center truncate px-1 ${
              activeTab === 'methods'
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Study
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pyqs')}
            className={`py-2 text-center truncate px-1 ${
              activeTab === 'pyqs'
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            IPU PYQs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`py-2 text-center truncate px-1 ${
              activeTab === 'notes'
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Notes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mock')}
            className={`py-2 text-center truncate px-1 ${
              activeTab === 'mock'
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Mock
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('marathon')}
            className={`py-2 text-center truncate px-1 ${
              activeTab === 'marathon'
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Marathon
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 flex gap-6 lg:gap-8 relative">
        {/* Toggleable Dotted Vertical Progression Sidebar */}
        {activeTab === 'methods' && (sidebarOpen || mobileNavOpen) && (
          <>
            {mobileNavOpen && (
              <div
                className="fixed inset-0 z-35 bg-black/50 lg:hidden"
                onClick={() => setMobileNavOpen(false)}
                aria-hidden="true"
              />
            )}

            <aside
              className={`${
                mobileNavOpen
                  ? 'fixed top-[92px] left-3 bottom-3 z-40 w-[290px] max-w-[85vw] rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 overflow-y-auto shadow-2xl'
                  : 'hidden'
              } ${
                sidebarOpen
                  ? 'lg:block lg:w-[274px] lg:shrink-0 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:rounded-xl lg:border lg:border-[var(--border-main)] lg:bg-[var(--bg-surface)] lg:p-4 lg:shadow-[0_2px_8px_rgba(20,18,15,0.04)]'
                  : 'lg:hidden'
              }`}
            >
              {/* Compact Progress Line */}
              <div className="mb-4 pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Syllabus Progress
                </span>
                <span className="text-xs font-mono font-bold text-[var(--converged)] tabular-nums">
                  {visitedTopics.size}/{TOPICS.length}
                </span>
              </div>

              <div className="space-y-6">
                {units.map((unitNum) => {
                  const unitTopics = TOPICS.filter((t) => t.unit === unitNum);
                  return (
                    <div key={unitNum}>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                        <span className="truncate">{UNIT_LABELS[unitNum]}</span>
                      </div>

                      {/* Vertical Dotted Progression Rail */}
                      <div className="relative pl-4 space-y-1">
                        {/* Vertical guide line connecting dots */}
                        <div
                          className="absolute left-[5px] top-2.5 bottom-2.5 w-[2px] border-l-2 border-dotted border-[var(--border-main)]"
                          aria-hidden="true"
                        />

                        {unitTopics.map((topic) => {
                          const isActive = topic.id === activeTopic.id;
                          const isVisited = visitedTopics.has(topic.id);

                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() => handleSelectTopic(topic.id)}
                              className={`group relative w-full text-left py-1.5 px-2.5 rounded-md transition-colors flex items-start gap-2.5 ${
                                isActive
                                  ? 'text-[var(--ink-primary)] bg-[var(--accent-soft)]'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]/60'
                              }`}
                            >
                              {/* Step node dot aligned onto vertical dotted line */}
                              <span
                                className={`absolute -left-[15px] top-[11px] w-2.5 h-2.5 rounded-full transition-all shrink-0 ${
                                  isActive
                                    ? 'bg-[var(--accent)] ring-4 ring-[var(--accent-soft)] scale-110'
                                    : isVisited
                                    ? 'bg-[var(--converged)] border-2 border-[var(--bg-workspace)]'
                                    : 'bg-[var(--bg-surface)] border-2 border-[var(--border-main)] group-hover:border-[var(--ink-muted)]'
                                }`}
                              />

                              <span
                                className={`text-[13px] leading-snug ${
                                  isActive
                                    ? 'font-bold text-[var(--ink-primary)]'
                                    : 'font-medium'
                                }`}
                              >
                                {topic.badge} {topic.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </>
        )}

        {/* Workspace Column */}
        <main className="flex-1 min-w-0 space-y-6">
          {activeTab === 'methods' && (
            <>
              {/* 1. Topic Header + Top Prev / Next Compact Controls */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-bold">
                        Unit {activeTopic.unit} • Topic {activeTopic.badge}
                      </span>
                      <span className="text-[var(--ink-muted)] font-medium">
                        {activeTopic.category}
                      </span>
                      <span className="text-[var(--converged)] font-semibold">
                        <RichMathText text={activeTopic.orderOfConvergence} />
                      </span>
                    </div>

                    <h2 className="font-grotesk text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] leading-tight">
                      {activeTopic.title}
                    </h2>
                  </div>

                  {/* Compact Top Prev / Next Controls (desktop: offset left of larger hanging Ahead bubble) */}
                  <div className="hidden lg:flex items-center gap-1.5 shrink-0 pt-0.5 lg:mr-16">
                    <button
                      type="button"
                      disabled={!prevTopic}
                      onClick={() => prevTopic && handleSelectTopic(prevTopic.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      title={prevTopic ? `Previous: ${prevTopic.title}` : 'Start of Unit 1'}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={!nextTopic}
                      onClick={() => nextTopic && handleSelectTopic(nextTopic.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      title={nextTopic ? `Next: ${nextTopic.title}` : 'End of Unit 4'}
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Broken-Down Exam Definition + Formula Breakdown + What to Write (NO wall-of-text paragraphs!) */}
                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                  {/* Block A: Exact Definition for Exams */}
                  <div className="p-4 sm:p-5 bg-[var(--bg-elevated)] space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                      <BookOpen className="w-3.5 h-3.5" />
                      Exact Exam Definition (Write This for Definition Marks)
                    </div>
                    <p className="text-[15px] font-medium text-[var(--ink-primary)] leading-relaxed">
                      <RichMathText
                        text={activeBreakdown?.examDefinition || activeTopic.summary}
                      />
                    </p>
                  </div>

                  {/* Block B: Formula + What Each Symbol Means */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                        Core Formula &amp; What Is Happening Inside It
                      </span>
                      {activeBreakdown?.formulaSummary && (
                        <span className="text-xs font-medium text-[var(--ink-secondary)]">
                          <RichMathText text={activeBreakdown.formulaSummary} />
                        </span>
                      )}
                    </div>

                    <div className="px-4 py-3 rounded-lg bg-[var(--formula-bg)] border border-[var(--border-subtle)] text-[var(--formula-ink)] overflow-x-auto">
                      <MathView math={activeTopic.formulaTex} block />
                    </div>

                    {activeBreakdown && activeBreakdown.formulaTerms.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                        {activeBreakdown.formulaTerms.map((term, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs sm:text-[13px] flex flex-col gap-1"
                          >
                            <span className="font-mono font-bold text-[var(--accent)]">
                              <RichMathText text={term.symbol} />
                            </span>
                            <span className="text-[var(--ink-secondary)] leading-snug">
                              <RichMathText text={term.meaning} />
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Block C: Quick Exam Action Points */}
                  {activeBreakdown && activeBreakdown.whatToWrite.length > 0 && (
                    <div className="p-4 sm:p-5 space-y-2">
                      <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--converged)]">
                        <ClipboardList className="w-3.5 h-3.5" />
                        How to Approach Questions on Paper
                      </div>
                      <ul className="space-y-1.5 text-sm text-[var(--ink-primary)]">
                        {activeBreakdown.whatToWrite.map((line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--converged)] shrink-0" />
                            <span className="leading-snug text-[var(--ink-secondary)]">
                              <RichMathText text={line} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              <LearningSection
                title="Interactive visual lab"
                description="Explore the method visually with a live graph or simulator."
              >
              {activeTopic.visualizerType === 'linear-algebra' ? (
                <LinearAlgebraLab initialMode={getLinearAlgebraMode(activeTopic.id)} />
              ) : activeTopic.visualizerType === 'ode-lab' ||
                activeTopic.visualizerType === 'pde-lab' ? (
                <OdePdeLab
                  mode={activeTopic.visualizerType === 'pde-lab' ? 'pde' : 'ode'}
                  topicId={activeTopic.id}
                  defaultExpr={activeTopic.defaultExpr || 'x + y'}
                />
              ) : (
                <InteractiveVisualizer
                  key={activeTopic.id}
                  topic={activeTopic}
                  onSelectTopic={handleSelectTopic}
                />
              )}
              </LearningSection>

              {hasCalculatorGuide(activeTopic.id) && (
                <LearningSection
                  title="Solve with your calculator (fx-991ES / EX / CW / MS)"
                  description={getCalculatorSubtitle(activeTopic.id)}
                  defaultOpen={false}
                >
                  <CalculatorGuide topicId={activeTopic.id} />
                </LearningSection>
              )}

              {/* Exam-ready solving steps & quick recall without repeating the formula box. */}
              <ExamSolverTable
                recallCard={activeTopic.recallCard}
                examSteps={activeGuide?.examSteps || []}
                hideFormula
              />

              <LearningSection
                title="Understand the concept"
                description="Plain-language theory and key points. Use this alongside the definition and interactive graph."
              >
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <Layers className="w-4 h-4 text-[var(--accent)]" />
                  <h3 className="font-grotesk text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                    Key Concepts &amp; Theory Breakdown
                  </h3>
                </div>

                {activeBreakdown?.theoryBullets ? (
                  <div className="grid grid-cols-1 gap-4">
                    {activeBreakdown.theoryBullets.map((group, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-2.5"
                      >
                        <h4 className="font-grotesk text-sm sm:text-base font-bold text-[var(--ink-primary)] flex items-center gap-2">
                          <Compass className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                          <RichMathText text={group.heading} />
                        </h4>
                        <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
                          {group.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2.5 leading-relaxed">
                              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                              <span>
                                <RichMathText text={bullet} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {activeTopic.theorySections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-1.5"
                      >
                        <h4 className="font-grotesk text-sm font-bold text-[var(--ink-primary)]">
                          <RichMathText text={sec.heading} />
                        </h4>
                        <div className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                          <RichMathText text={sec.body} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </LearningSection>

              {/* 5. Mathematical Derivation Drawer */}
              <DerivationDrawer
                title={activeTopic.derivation.title}
                steps={activeTopic.derivation.steps}
              />

              {/* 6. Real University PYQs */}
              <LearningSection
                title="Practice with university questions"
                description="Work through previous exam-style questions after you understand the method."
              >
                <PYQCarousel pyqs={combinedPyqs} embedded />
              </LearningSection>

              {/* 7. Optional video support */}
              <LearningSection
                title="Video tutorials"
                description="Optional external explanations for another way of understanding this topic."
                collapseOnMobile
              >
                <VideoLectureCard
                  videos={activeGuide?.videos || []}
                  topicTitle={activeTopic.title}
                />
              </LearningSection>

              {/* 8. Single Minimal Bottom Advance Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    handleSelectTopic(nextTopic ? nextTopic.id : TOPICS[0].id)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors"
                >
                  {nextTopic ? 'Next Topic' : 'Back to Unit 1'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {activeTab === 'pyqs' && (
            <IpuArchiveView mode="pyqs" onOpenPdf={handleOpenPdf} />
          )}

          {activeTab === 'notes' && (
            <IpuArchiveView mode="notes" onOpenPdf={handleOpenPdf} />
          )}

          {activeTab === 'mock' && <MockExamSimulator />}
          {activeTab === 'marathon' && <ExamMarathon onOpenPdf={handleOpenPdf} />}
        </main>
      </div>

      {/* Full-Width High-Contrast Footer */}
      <div className={activeTab === 'methods' ? 'pb-14 lg:pb-0' : ''}>
        <SiteFooter />
      </div>

      {/* Sticky Thumb-Friendly Mobile Bottom Topic Switcher */}
      {activeTab === 'methods' && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-25 border-t border-[var(--border-main)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-3 py-2 flex items-center justify-between gap-2 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
          <button
            type="button"
            disabled={!prevTopic}
            onClick={() => prevTopic && handleSelectTopic(prevTopic.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex-1 max-w-[190px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-main)] text-xs font-bold text-[var(--ink-primary)] truncate"
          >
            <Layers className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            Topics ({activeIndex + 1}/{TOPICS.length})
          </button>

          <button
            type="button"
            disabled={!nextTopic}
            onClick={() => nextTopic && handleSelectTopic(nextTopic.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-35"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* AheadOfficial Hanging Balloon / Coupon Popover */}
      <AheadPromoWidget />

      {/* Borderless Google-Drive-style In-Tab PDF Viewer */}
      <BorderlessPdfViewer doc={activePdf} onClose={handleClosePdf} />

      {/* Beginner Guided Tour Overlay */}
      <GuidedTourModal isOpen={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-workspace)] text-[var(--ink-secondary)] font-mono text-xs">
          Loading Computational Methods Studio...
        </div>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
