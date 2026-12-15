'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  FileCheck2,
  FileText,
  Flame,
  Layers,
  ListChecks,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { TOPICS, type WorkedProblem } from '../lib/methodsData';
import { TOPIC_GUIDES } from '../lib/topicGuides';
import { TOPIC_BREAKDOWNS } from '../lib/topicBreakdowns';
import {
  END_TERM_PAPERS,
  END_TERM_QUESTIONS,
  FALLBACK_TOPIC_NOTES,
  MARATHON_STAGES,
  type EndTermQuestion,
  type MarathonStage,
  type MarathonStageId,
} from '../lib/examMarathonData';
import type { ActivePdfDocument } from './BorderlessPdfViewer';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';
import { VideoLectureCard } from './VideoLectureCard';
import { UnitQuestionBank } from './UnitQuestionBank';
import { ALL_QUESTION_BANK_ITEMS } from '../lib/questionBankData';

interface ExamMarathonProps {
  onOpenPdf: (doc: ActivePdfDocument) => void;
}

const COMPLETION_KEY = 'calcmethods-exam-marathon-v2';

const SPRINT_PLANS = {
  one: [
    { slot: 'Block 1 · 2 hrs', focus: 'Stages 01–02', topics: 'Errors, IEEE-754, Taylor, Bisection, Newton–Raphson, Secant' },
    { slot: 'Block 2 · 2 hrs', focus: 'Stages 03–04', topics: 'Optimization, Finite Differences, Interpolation & Splines' },
    { slot: 'Block 3 · 2 hrs', focus: 'Stages 05–07', topics: 'Simpson/Romberg/Gauss Quadrature, Linear Systems, LU/Cholesky, Power Method' },
    { slot: 'Block 4 · 2.5 hrs', focus: 'Stages 08–09 + PYQ', topics: 'Picard, Taylor, Euler, RK4, Milne, PDE Grids + 1 Timed End-Term Paper' },
  ],
  two: [
    { slot: 'Day 1 · Morning', focus: 'Stages 01–03', topics: 'Unit 1 complete: Errors, Roots, Optimization + solve all tagged PYQs' },
    { slot: 'Day 1 · Evening', focus: 'Stages 04–05', topics: 'Unit 2 complete: Interpolation, Splines, Integration & Romberg' },
    { slot: 'Day 2 · Morning', focus: 'Stages 06–07', topics: 'Unit 3 complete: Pivoting, Gauss–Jordan, LU/Cholesky, Power Method' },
    { slot: 'Day 2 · Evening', focus: 'Stages 08–09 + Paper', topics: 'Unit 4 complete (ODEs + PDEs) + solve Dec 2025 & Dec 2024 End-Term papers' },
  ],
};

function classifySource(marks: string): { badge: 'PYQ' | 'Assignment' | 'Practice'; detail: string } {
  if (/(end[- ]?term|mid[- ]?term|class test|pyq|sem|202\d)/i.test(marks)) {
    return { badge: 'PYQ', detail: marks };
  }
  if (/assignment/i.test(marks)) {
    return { badge: 'Assignment', detail: marks };
  }
  return { badge: 'Practice', detail: marks };
}

function firstTwoSentences(text: string): string {
  const cleaned = text.trim();
  const matches = cleaned.match(/[^.!?]+[.!?]+/g);
  if (!matches || matches.length <= 2) return cleaned;
  return matches.slice(0, 2).join(' ').trim();
}

function WorkedQuestionRow({ item }: { item: WorkedProblem }) {
  const [open, setOpen] = useState(false);
  const { badge, detail } = classifySource(item.marks);

  const badgeStyle =
    badge === 'PYQ'
      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25'
      : badge === 'Assignment'
        ? 'bg-[var(--converged-soft)] text-[var(--converged)] border border-[var(--converged-border)]'
        : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border border-[var(--border-main)]';

  return (
    <div className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] overflow-hidden">
      <div className="p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${badgeStyle}`}>
              {badge}
            </span>
            <span className="text-xs font-mono text-[var(--ink-muted)]">{detail}</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline shrink-0"
          >
            {open ? (
              <>
                Hide solution <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show exam solution <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        <div className="text-sm leading-relaxed font-medium text-[var(--ink-primary)]">
          <RichMathText text={item.question} />
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 space-y-3">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Exam-Ready Steps
          </div>
          <ol className="space-y-2">
            {item.solutionSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0 mt-0.5">
                  {idx + 1}.
                </span>
                <span>
                  <RichMathText text={step} />
                </span>
              </li>
            ))}
          </ol>
          <div className="rounded-md bg-[var(--converged-soft)] border border-[var(--converged-border)] px-3 py-2.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)] block mb-0.5">
              Final Answer
            </span>
            <div className="text-sm font-semibold text-[var(--ink-primary)]">
              <RichMathText text={item.finalAnswer} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TopicNoteCard({ topicId }: { topicId: string }) {
  const [showVideo, setShowVideo] = useState(false);

  const topic = TOPICS.find((item) => item.id === topicId);
  const guide = TOPIC_GUIDES[topicId];
  const breakdown = TOPIC_BREAKDOWNS[topicId];
  const fallback = FALLBACK_TOPIC_NOTES[topicId];

  const examples = useMemo(
    () => [...(topic?.workedProblems ?? []), ...(guide?.extraPyqs ?? [])],
    [topic, guide],
  );

  if (!topic) return null;

  const plainIdea = guide?.plainEnglish
    ? firstTwoSentences(guide.plainEnglish)
    : (fallback?.plainEnglish ?? firstTwoSentences(topic.intuition));

  const definition = breakdown?.examDefinition ?? fallback?.definition ?? topic.summary;
  const formulaTex = topic.formulaTex || topic.recallCard?.formulaTex || fallback?.formulaTex || '';
  const examSteps = guide?.examSteps?.length
    ? guide.examSteps
    : breakdown?.whatToWrite?.length
      ? breakdown.whatToWrite
      : (fallback?.examSteps ?? []);
  const whenToUse = topic.recallCard?.whenToUse ?? fallback?.whenToUse ?? '';
  const topMistake = topic.recallCard?.topMistake ?? fallback?.topMistake ?? topic.examPitfalls?.[0] ?? '';
  const videos = guide?.videos?.length ? guide.videos : (fallback?.videos ?? []);

  return (
    <article className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Topic Header */}
      <div className="px-4 py-3.5 sm:px-5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
            <span className="text-[var(--accent)] font-bold">Unit {topic.unit}</span>
            <span>·</span>
            <span>{topic.category}</span>
            {topic.recallCard?.order && (
              <>
                <span>·</span>
                <span className="text-[var(--converged)] font-semibold">
                  <RichMathText text={topic.recallCard.order} />
                </span>
              </>
            )}
          </div>
          <h3 className="font-grotesk text-base sm:text-lg font-bold text-[var(--ink-primary)] mt-0.5">
            {topic.title}
          </h3>
        </div>

        {videos.length > 0 && (
          <button
            type="button"
            onClick={() => setShowVideo((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            {showVideo ? 'Hide video' : 'Optional video'}
          </button>
        )}
      </div>

      {/* Note-Ready Body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* 1. Plain-English Idea */}
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          <RichMathText text={plainIdea} />
        </p>

        {/* 2. Copy-to-Notes Exam Definition */}
        {definition && (
          <div className="rounded-lg border-l-4 border-l-[var(--converged)] border border-[var(--border-main)] bg-[var(--bg-elevated)] px-4 py-3 space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)]">
              Exam Definition (Write in Notes)
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
              <RichMathText text={definition} />
            </p>
          </div>
        )}

        {/* 3. Single Clean Formula Box */}
        {formulaTex && (
          <div className="rounded-lg bg-[var(--formula-bg)] border border-[var(--border-subtle)] px-4 py-3 overflow-x-auto text-[var(--formula-ink)]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-muted)] mb-1">
              Core Formula
            </div>
            <MathView math={formulaTex} block />
          </div>
        )}

        {/* 4. Step-by-Step Solving Recipe */}
        {examSteps.length > 0 && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              How to Solve in the Exam
            </div>
            <ol className="space-y-1.5">
              {examSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                  <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0 mt-0.5">
                    {idx + 1}.
                  </span>
                  <span>
                    <RichMathText text={step} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* 5. Compact When-to-Use + #1 Mistake Strip */}
        {(whenToUse || topMistake) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {whenToUse && (
              <div className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3.5 py-2.5 space-y-0.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)]">
                  When to Use
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text={whenToUse} />
                </p>
              </div>
            )}
            {topMistake && (
              <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 space-y-0.5">
                <div className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--danger)]">
                  <AlertTriangle className="w-3 h-3" /> Don’t Lose Marks Here
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text={topMistake} />
                </p>
              </div>
            )}
          </div>
        )}

        {/* Optional Video Drawer */}
        {showVideo && videos.length > 0 && (
          <VideoLectureCard videos={videos} topicTitle={topic.title} />
        )}

        {/* 6. Worked Questions (PYQs + Practice) */}
        {examples.length > 0 && (
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                Worked Questions ({examples.length})
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Try on paper first, then open solution
              </span>
            </div>
            <div className="space-y-2">
              {examples.map((item, idx) => (
                <WorkedQuestionRow key={`${topicId}-q-${idx}`} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function StagePyqList({
  questions,
  onOpenPdf,
}: {
  questions: EndTermQuestion[];
  onOpenPdf: ExamMarathonProps['onOpenPdf'];
}) {
  const [kindFilter, setKindFilter] = useState<'All' | 'Numerical' | 'Theory' | 'Proof'>('All');

  const filtered = useMemo(
    () => (kindFilter === 'All' ? questions : questions.filter((q) => q.kind === kindFilter)),
    [questions, kindFilter],
  );

  return (
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-4 py-3.5 sm:px-5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
            End-Term PYQ Tracker
          </div>
          <h3 className="text-sm font-bold text-[var(--ink-primary)] mt-0.5">
            Every End-Term Question from This Stage ({questions.length})
          </h3>
        </div>
        <div className="inline-flex flex-wrap gap-1">
          {(['All', 'Numerical', 'Theory', 'Proof'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setKindFilter(kind)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                kindFilter === kind
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-main)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {filtered.length === 0 ? (
          <div className="px-4 py-5 text-xs text-[var(--ink-muted)] text-center">
            No {kindFilter.toLowerCase()} PYQs in this stage.
          </div>
        ) : (
          filtered.map((q) => {
            const paper = END_TERM_PAPERS.find((p) => p.id === q.paperId);
            if (!paper) return null;
            return (
              <div
                key={q.id}
                className="px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-bold">
                      PYQ
                    </span>
                    <span className="font-bold text-[var(--ink-primary)]">
                      {paper.session} · {q.qno}
                    </span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="text-[var(--ink-muted)]">{q.marks}M</span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="text-[var(--ink-secondary)]">{q.kind}</span>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] leading-snug">
                    <RichMathText text={q.prompt} />
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPdf({
                        title: `${paper.title} · ${q.qno}`,
                        subtitle: 'Original university question paper',
                        pdfUrl: paper.questionUrl,
                        answersUrl: paper.answersUrl,
                        initialMode: 'paper',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" /> Paper
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPdf({
                        title: `${paper.title} · ${q.qno} Solution`,
                        subtitle: 'Official CalcMethods exam-ready answer key',
                        pdfUrl: paper.questionUrl,
                        answersUrl: paper.answersUrl,
                        initialMode: 'answers',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" /> Solution
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function StageContent({
  stage,
  isDone,
  onToggleComplete,
  onOpenPdf,
}: {
  stage: MarathonStage;
  isDone: boolean;
  onToggleComplete: (id: MarathonStageId) => void;
  onOpenPdf: ExamMarathonProps['onOpenPdf'];
}) {
  const questions = useMemo(
    () => END_TERM_QUESTIONS.filter((q) => q.stageId === stage.id),
    [stage.id],
  );

  return (
    <div id={`marathon-${stage.id}`} className="space-y-5 scroll-mt-24">
      {/* Stage Banner */}
      <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-xs font-bold flex items-center justify-center shrink-0">
              {stage.number}
            </span>
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                {stage.unit} · {stage.topicIds.length} {stage.topicIds.length === 1 ? 'Topic' : 'Topics'} · {questions.length} End-Term PYQs
              </div>
              <h2 className="font-grotesk text-xl sm:text-2xl font-bold text-[var(--ink-primary)] leading-tight">
                <RichMathText text={stage.title} />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleComplete(stage.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              isDone
                ? 'bg-[var(--converged-soft)] text-[var(--converged)] border border-[var(--converged-border)]'
                : 'border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isDone ? 'Completed' : 'Mark stage done'}
          </button>
        </div>

        {/* 1-Line Connected Story Link */}
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
          <RichMathText text={stage.storyLink} />
        </p>

        {/* Notebook Key Takeaways */}
        <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)]">
            <ListChecks className="w-3.5 h-3.5" /> Quick Notebook Summary
          </div>
          <ul className="space-y-1">
            {stage.notebookChecklist.map((point, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-[var(--ink-primary)] flex gap-2 leading-relaxed">
                <span className="text-[var(--accent)] font-bold shrink-0">•</span>
                <span>
                  <RichMathText text={point} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Topic Note Cards (Directly Readable, Zero Extra Clicks) */}
      <div className="space-y-4">
        {stage.topicIds.map((topicId) => (
          <TopicNoteCard key={topicId} topicId={topicId} />
        ))}
      </div>

      {/* End-Term PYQ List for this Stage */}
      <StagePyqList questions={questions} onOpenPdf={onOpenPdf} />
    </div>
  );
}

export function ExamMarathon({ onOpenPdf }: ExamMarathonProps) {
  const [activeStageId, setActiveStageId] = useState<MarathonStageId>('reliability');
  const [marathonMode, setMarathonMode] = useState<'stages' | 'notes' | 'bank'>('stages');
  const [showSprintPlan, setShowSprintPlan] = useState(false);
  const [plan, setPlan] = useState<'one' | 'two'>('two');
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COMPLETION_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCompleted(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleComplete = (stageId: MarathonStageId) => {
    setCompleted((current) => {
      const next = current.includes(stageId)
        ? current.filter((id) => id !== stageId)
        : [...current, stageId];
      try {
        window.localStorage.setItem(COMPLETION_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const activeIndex = MARATHON_STAGES.findIndex((s) => s.id === activeStageId);
  const activeStage = MARATHON_STAGES[activeIndex] ?? MARATHON_STAGES[0];
  const progress = Math.round((completed.length / MARATHON_STAGES.length) * 100);

  const goToStage = (index: number) => {
    const target = MARATHON_STAGES[index];
    if (!target) return;
    setActiveStageId(target.id);
    document.getElementById('marathon-story')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openPaper = (paperId: string, mode: 'paper' | 'answers') => {
    const paper = END_TERM_PAPERS.find((item) => item.id === paperId);
    if (!paper) return;
    onOpenPdf({
      title: paper.title,
      subtitle: mode === 'answers' ? 'Official exam-ready worked solutions' : 'Original university question paper',
      pdfUrl: paper.questionUrl,
      answersUrl: paper.answersUrl,
      initialMode: mode,
    });
  };

  return (
    <div id="marathon-story" className="w-full max-w-5xl mx-auto space-y-5 pb-10 scroll-mt-20">
      {/* Compact Exam Marathon Header */}
      <section className="rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
              <Flame className="w-3.5 h-3.5" /> ES-201 · 1–2 Day End-Sem Marathon
            </div>
            <h1 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--ink-primary)]">
              Exam Marathon: Zero to Ready in 9 Stages
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              One connected path across all 4 units — exam definitions, formulas, solving steps, and all {END_TERM_QUESTIONS.length} end-term PYQs in clean note-ready cards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSprintPlan((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
            >
              <Clock3 className="w-3.5 h-3.5 text-[var(--accent)]" />
              {showSprintPlan ? 'Hide' : '1–2 Day'} Schedule
            </button>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setMarathonMode('stages')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  marathonMode === 'stages'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                Stage-by-Stage
              </button>
              <button
                type="button"
                onClick={() => setMarathonMode('notes')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  marathonMode === 'notes'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                All 9 Stages (Notes)
              </button>
              <button
                type="button"
                onClick={() => setMarathonMode('bank')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  marathonMode === 'bank'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Unit Question Bank ({ALL_QUESTION_BANK_ITEMS.length} Qs)
              </button>
            </div>
          </div>
        </div>

        {/* Inline Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--ink-secondary)]">
              Progress: <strong className="text-[var(--ink-primary)]">{completed.length}/{MARATHON_STAGES.length}</strong> stages done
            </span>
            <span className="font-mono font-bold text-[var(--accent)] tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Optional Collapsible Sprint Schedule */}
        {showSprintPlan && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" /> Time-Boxed Study Plan
              </span>
              <div className="inline-flex rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5">
                <button
                  type="button"
                  onClick={() => setPlan('one')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    plan === 'one' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  1 Day Sprint
                </button>
                <button
                  type="button"
                  onClick={() => setPlan('two')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    plan === 'two' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  2 Day Plan
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {SPRINT_PLANS[plan].map((block) => (
                <div
                  key={block.slot}
                  className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3 space-y-1"
                >
                  <div className="text-[10px] font-mono font-bold uppercase text-[var(--accent)]">{block.slot}</div>
                  <div className="text-xs font-bold text-[var(--ink-primary)]">{block.focus}</div>
                  <p className="text-xs text-[var(--ink-muted)] leading-snug">{block.topics}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 9-Stage Roadmap Pill Navigation */}
      {marathonMode === 'stages' && (
        <nav
          aria-label="Exam Marathon stages"
          className="flex flex-wrap gap-2"
        >
          {MARATHON_STAGES.map((stage) => {
            const isActive = stage.id === activeStage.id;
            const isDone = completed.includes(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageId(stage.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all border ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-xs'
                    : isDone
                      ? 'bg-[var(--converged-soft)] text-[var(--converged)] border-[var(--converged-border)] hover:border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-main)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">{stage.number}</span>
                <span>{stage.shortTitle}</span>
                {isDone && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </nav>
      )}

      {/* Main Content: Unit Question Bank, Continuous Notes Mode, OR Single Focused Stage */}
      {marathonMode === 'bank' ? (
        <UnitQuestionBank onOpenPdf={onOpenPdf} />
      ) : marathonMode === 'notes' ? (
        <div className="space-y-10">
          {MARATHON_STAGES.map((stage) => (
            <StageContent
              key={stage.id}
              stage={stage}
              isDone={completed.includes(stage.id)}
              onToggleComplete={toggleComplete}
              onOpenPdf={onOpenPdf}
            />
          ))}
        </div>
      ) : (
        <>
          <StageContent
            stage={activeStage}
            isDone={completed.includes(activeStage.id)}
            onToggleComplete={toggleComplete}
            onOpenPdf={onOpenPdf}
          />

          {/* Previous / Next Stage Controls */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => goToStage(activeIndex - 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {activeIndex > 0 ? `0${activeIndex} · ${MARATHON_STAGES[activeIndex - 1].shortTitle}` : 'Start'}
            </button>

            <button
              type="button"
              disabled={activeIndex >= MARATHON_STAGES.length - 1}
              onClick={() => goToStage(activeIndex + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              {activeIndex < MARATHON_STAGES.length - 1
                ? `Next: ${MARATHON_STAGES[activeIndex + 1].number} · ${MARATHON_STAGES[activeIndex + 1].shortTitle}`
                : 'All 9 Stages Covered'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}

      {/* Full End-Term Papers for Timed Practice */}
      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <div>
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
            Final Timed Practice
          </div>
          <h2 className="font-grotesk text-lg font-bold text-[var(--ink-primary)] mt-0.5">
            Full End-Term Papers &amp; Solved Answer Keys
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {END_TERM_PAPERS.map((paper) => (
            <div
              key={paper.id}
              className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-3.5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-[10px] font-mono font-bold uppercase text-[var(--accent)]">
                  {paper.session} · {paper.marks}
                </div>
                <div className="text-xs font-bold text-[var(--ink-primary)] mt-1 leading-snug">
                  {paper.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPaper(paper.id, 'paper')}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)]"
                >
                  <FileText className="w-3 h-3" /> Paper
                </button>
                <button
                  type="button"
                  onClick={() => openPaper(paper.id, 'answers')}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-[var(--accent)] px-2 py-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  <FileCheck2 className="w-3 h-3" /> Key
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
