'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpenText, CheckCircle2, Clock3, FileCheck2, FileText, Flame, Target } from 'lucide-react';
import { TOPICS, type WorkedProblem } from '../lib/methodsData';
import { TOPIC_GUIDES, type VideoResource } from '../lib/topicGuides';
import { TOPIC_BREAKDOWNS } from '../lib/topicBreakdowns';
import { END_TERM_PAPERS, END_TERM_QUESTIONS, MARATHON_STAGES, type EndTermQuestion, type MarathonStage } from '../lib/examMarathonData';
import type { ActivePdfDocument } from './BorderlessPdfViewer';
import { ExamSolverTable } from './ExamSolverTable';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';
import { VideoLectureCard } from './VideoLectureCard';

interface ExamMarathonProps {
  onOpenPdf: (doc: ActivePdfDocument) => void;
}

const COMPLETION_KEY = 'calcmethods-exam-marathon-v1';

const ONE_DAY_PLAN = [
  { time: 'Block 1 · 2 hours', title: 'Build the numerical foundation', detail: 'Reliability, errors, root-finding and convergence.' },
  { time: 'Block 2 · 2 hours', title: 'Find the best model and reconstruct data', detail: 'Optimisation, finite differences, interpolation and splines.' },
  { time: 'Block 3 · 2 hours', title: 'Calculate totals and solve systems', detail: 'Quadrature, Romberg, Gaussian rules, elimination and factorisation.' },
  { time: 'Block 4 · 2–3 hours', title: 'Finish with evolution, fields and PYQs', detail: 'Eigenvalues, ODEs, PDEs, then attempt one end-term paper under time.' },
];

const TWO_DAY_PLAN = [
  { time: 'Day 1 · First half', title: 'Understand how numerical answers are built', detail: 'Reliability, roots, optimisation and interpolation. Solve every linked question once.' },
  { time: 'Day 1 · Second half', title: 'Turn samples into useful results', detail: 'Splines, numerical integration, Romberg and Gaussian quadrature.' },
  { time: 'Day 2 · First half', title: 'Solve systems and understand change', detail: 'Consistency, pivoting, LU/Cholesky, Power Method, Picard, Euler, Taylor and RK4.' },
  { time: 'Day 2 · Second half', title: 'Exam execution', detail: 'Predictor–corrector, PDE grids, revise definitions, then attempt a full paper and audit mistakes.' },
];

const FALLBACK_EXAM_GUIDES: Record<string, {
  definition: string;
  formulaSummary: string;
  examSteps: string[];
  videos: VideoResource[];
}> = {
  bisection: {
    definition: 'The Bisection Method is a bracketing method for finding a root of f(x)=0. If f is continuous on [a,b] and f(a)f(b)<0, at least one root lies in the interval. The interval is repeatedly halved while retaining the half in which the sign changes.',
    formulaSummary: 'Midpoint c=(a+b)/2. Retain [a,c] when f(a)f(c)<0; otherwise retain [c,b].',
    examSteps: [
      'Write f(x) and choose a and b such that f(a) and f(b) have opposite signs. State that continuity and the Intermediate Value Theorem guarantee a root in [a,b].',
      'Calculate the midpoint c=(a+b)/2 and evaluate f(c).',
      'Compare signs. Keep the half-interval that still has opposite endpoint signs; discard the other half.',
      'Repeat in a table with columns Iteration, a, b, c and f(c), rounding consistently.',
      'Stop at the requested tolerance or decimal accuracy. State the root estimate and the final interval/error bound.'
    ],
    videos: [{
      title: 'Bisection Method — short solved numerical problems',
      channel: 'YouTube Search',
      tag: 'Optional exam revision',
      searchUrl: 'https://www.youtube.com/results?search_query=bisection+method+numerical+methods+short+solved+problems'
    }]
  },
  secant: {
    definition: 'The Secant Method is an open iterative method for solving f(x)=0. It uses the straight line through two previous approximations to estimate the next root and does not require the derivative f′(x).',
    formulaSummary: 'xₙ₊₁=xₙ−f(xₙ)(xₙ−xₙ₋₁)/[f(xₙ)−f(xₙ₋₁)].',
    examSteps: [
      'Define f(x)=0 and write the two given starting approximations x₀ and x₁.',
      'Calculate f(x₀) and f(x₁), then write the Secant iteration formula before substituting.',
      'Compute x₂, then update the pair of consecutive approximations and repeat.',
      'Show a table of n, xₙ and f(xₙ). Keep enough digits during intermediate calculations.',
      'Stop when successive approximations agree to the required decimal places (or meet the stated tolerance), then report the root.'
    ],
    videos: [{
      title: 'Secant Method — short iteration walkthrough',
      channel: 'YouTube Search',
      tag: 'Optional exam revision',
      searchUrl: 'https://www.youtube.com/results?search_query=secant+method+numerical+methods+short+solved+example'
    }]
  },
  romberg: {
    definition: 'Romberg Integration improves the composite Trapezoidal rule by applying Richardson extrapolation to estimates computed with successively halved step sizes. It cancels the leading even-power error terms to obtain a more accurate integral estimate.',
    formulaSummary: 'R(k,0)=T(h/2ᵏ); R(k,j)=R(k,j−1)+[R(k,j−1)−R(k−1,j−1)]/(4ʲ−1).',
    examSteps: [
      'Calculate the composite Trapezoidal estimates for h, h/2 and h/4 (or the step sizes given in the question).',
      'Place these estimates in the first column of a triangular Romberg table.',
      'Apply Richardson extrapolation successively using denominator 4ʲ−1 for column j.',
      'Show the table neatly and retain guard digits until the final entry.',
      'Take the most refined available diagonal entry as the improved estimate; compare with the exact value only when it is known or requested.'
    ],
    videos: [{
      title: 'Romberg Integration — short triangular-table example',
      channel: 'YouTube Search',
      tag: 'Optional exam revision',
      searchUrl: 'https://www.youtube.com/results?search_query=romberg+integration+numerical+methods+short+solved+example'
    }]
  },
  splines: {
    definition: 'A spline is a piecewise polynomial function defined over adjacent subintervals. Its pieces interpolate the given data and satisfy specified continuity conditions at the common knots. A natural cubic spline has continuous first and second derivatives and zero second derivative at both endpoints.',
    formulaSummary: 'For a linear spline on [xᵢ,xᵢ₊₁], Sᵢ(x)=yᵢ+(yᵢ₊₁−yᵢ)(x−xᵢ)/(xᵢ₊₁−xᵢ).',
    examSteps: [
      'Arrange the given knots in increasing order and identify the interval containing the required x.',
      'For a linear spline, calculate the slope between the two surrounding data points and write the line segment.',
      'For a cubic spline, write one cubic polynomial on each interval and impose interpolation at every knot.',
      'Apply continuity of S, S′ and S″ at each interior knot; use the stated boundary conditions (natural spline: S″ at both endpoints is zero).',
      'Substitute the required x in the correct interval and verify that adjacent pieces meet at their common knot.'
    ],
    videos: [{
      title: 'Spline Interpolation — linear and cubic examples',
      channel: 'YouTube Search',
      tag: 'Optional exam revision',
      searchUrl: 'https://www.youtube.com/results?search_query=spline+interpolation+linear+cubic+numerical+methods+short+example'
    }]
  }
};

function sourceLabel(marks: string) {
  if (/(end[- ]?term|mid[- ]?term|class test|pyq)/i.test(marks)) {
    return { label: 'PYQ', detail: marks.match(/\(([^)]+)\)/)?.[1] ?? 'Past paper' };
  }
  if (/assignment/i.test(marks)) return { label: 'Assignment', detail: marks };
  return { label: 'Practice question', detail: marks };
}

function WorkedExample({ item, index }: { item: WorkedProblem; index: number }) {
  const source = sourceLabel(item.marks);
  const isPyq = source.label === 'PYQ';
  return (
    <details className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <summary className="cursor-pointer list-none px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-[var(--bg-subtle)]">
        <span className="flex items-center gap-2 min-w-0">
          <span className={isPyq ? 'text-[10px] font-mono font-bold uppercase tracking-wide px-2 py-1 rounded bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[10px] font-mono font-bold uppercase tracking-wide px-2 py-1 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'}>{source.label}</span>
          <span className="text-sm font-semibold text-[var(--ink-primary)]">Solved example {index + 1}</span>
        </span>
        <span className="text-xs text-[var(--ink-muted)]">{item.marks}</span>
      </summary>
      <div className="border-t border-[var(--border-subtle)] p-4 space-y-3">
        <div className="text-xs font-mono text-[var(--ink-muted)]">QUESTION</div>
        <div className="text-sm leading-relaxed text-[var(--ink-primary)]"><RichMathText text={item.question} /></div>
        <div className="text-xs font-mono text-[var(--ink-muted)] pt-1">EXAM-READY WORKING</div>
        <ol className="space-y-2.5">
          {item.solutionSteps.map((step, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0 mt-0.5">{i + 1}.</span>
              <span><RichMathText text={step} /></span>
            </li>
          ))}
        </ol>
        <div className="rounded-lg bg-[var(--converged-soft)] border border-[var(--converged-border)] p-3">
          <div className="text-[10px] font-mono uppercase tracking-wide text-[var(--converged)] mb-1">Final answer</div>
          <div className="text-sm font-semibold text-[var(--ink-primary)]"><RichMathText text={item.finalAnswer} /></div>
        </div>
      </div>
    </details>
  );
}

function TopicLesson({ topicId }: { topicId: string }) {
  const topic = TOPICS.find((item) => item.id === topicId);
  const guide = TOPIC_GUIDES[topicId];
  const breakdown = TOPIC_BREAKDOWNS[topicId];
  const fallback = FALLBACK_EXAM_GUIDES[topicId];
  const examSteps = guide?.examSteps?.length
    ? guide.examSteps
    : (breakdown?.whatToWrite?.length ? breakdown.whatToWrite : (fallback?.examSteps ?? []));
  const videos = guide?.videos?.length ? guide.videos : (fallback?.videos ?? []);
  const examples = useMemo(() => [...(topic?.workedProblems ?? []), ...(guide?.extraPyqs ?? [])], [topic, guide]);

  if (!topic) return null;

  return (
    <details className="group rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <summary className="cursor-pointer list-none px-4 py-3.5 sm:px-5 flex items-start justify-between gap-3 hover:bg-[var(--bg-subtle)]">
        <span className="min-w-0">
          <span className="block text-[10px] uppercase tracking-wider font-mono text-[var(--accent)] mb-1">Unit {topic.unit} · {topic.category}</span>
          <span className="block font-grotesk text-base sm:text-lg font-bold leading-snug text-[var(--ink-primary)]">{topic.title}</span>
          <span className="block text-xs text-[var(--ink-muted)] mt-1">Open the lesson, answer-writing method and worked questions</span>
        </span>
        <span className="text-xs font-semibold text-[var(--accent)] shrink-0 mt-1 group-open:hidden">Open</span>
        <span className="text-xs font-semibold text-[var(--ink-muted)] shrink-0 mt-1 hidden group-open:inline">Close</span>
      </summary>
      <div className="border-t border-[var(--border-subtle)] p-4 sm:p-5 space-y-5">
        <section className="space-y-2">
          <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[var(--accent)]">Understand the idea</div>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]"><RichMathText text={guide?.plainEnglish ?? topic.intuition} /></p>
          {topic.summary && <p className="text-sm leading-relaxed text-[var(--ink-secondary)]"><RichMathText text={topic.summary} /></p>}
        </section>

        {(breakdown || fallback) && (
          <section className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-4 space-y-2.5">
            <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[var(--converged)]">Definition to write in the exam</div>
            <p className="text-sm leading-relaxed text-[var(--ink-primary)]"><RichMathText text={breakdown?.examDefinition ?? fallback?.definition ?? ''} /></p>
            {(breakdown?.formulaSummary || fallback?.formulaSummary) && <p className="text-xs leading-relaxed text-[var(--ink-muted)]"><RichMathText text={breakdown?.formulaSummary ?? fallback?.formulaSummary ?? ''} /></p>}
          </section>
        )}

        {topic.formulaTex && (
          <section className="space-y-2">
            <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[var(--ink-muted)]">Formula / method to remember</div>
            <div className="rounded-lg bg-[var(--formula-bg)] border border-[var(--border-subtle)] text-[var(--formula-ink)] p-3 overflow-x-auto"><MathView math={topic.formulaTex} block /></div>
          </section>
        )}

        {examSteps.length > 0 ? <ExamSolverTable recallCard={topic.recallCard} examSteps={examSteps} /> : null}

        {breakdown?.theoryBullets?.map((group, i) => (
          <section key={i} className="space-y-2">
            <h4 className="text-sm font-bold text-[var(--ink-primary)]">{group.heading}</h4>
            <ul className="space-y-1.5">
              {group.bullets.map((bullet, j) => (
                <li key={j} className="text-sm leading-relaxed text-[var(--ink-secondary)] flex gap-2"><span className="text-[var(--accent)]">•</span><span><RichMathText text={bullet} /></span></li>
              ))}
            </ul>
          </section>
        ))}

        {topic.examPitfalls?.length > 0 && (
          <section className="rounded-lg border border-[var(--danger-border)] bg-[var(--bg-elevated)] p-4 space-y-2">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--danger)]">Exam traps to avoid</div>
            <ul className="space-y-1.5">
              {topic.examPitfalls.map((pitfall, i) => <li key={i} className="text-sm leading-relaxed text-[var(--ink-secondary)]">• <RichMathText text={pitfall} /></li>)}
            </ul>
          </section>
        )}

        {examples.length > 0 && (
          <section className="space-y-3">
            <div>
              <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[var(--accent)]">Solve before moving on</div>
              <p className="text-xs text-[var(--ink-muted)] mt-1">Questions are labelled from their supplied source. Untagged examples are practice, not past-paper questions.</p>
            </div>
            {examples.map((item, index) => <WorkedExample key={topicId + '-' + index} item={item} index={index} />)}
          </section>
        )}

        {videos.length > 0 ? (
          <section className="space-y-2">
            <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[var(--ink-muted)]">Optional video help</div>
            <VideoLectureCard videos={videos} topicTitle={topic.title} />
          </section>
        ) : null}
      </div>
    </details>
  );
}

function EndTermQuestionCard({ question, onOpenPdf }: { question: EndTermQuestion; onOpenPdf: ExamMarathonProps['onOpenPdf'] }) {
  const paper = END_TERM_PAPERS.find((item) => item.id === question.paperId);
  if (!paper) return null;
  return (
    <article className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-[var(--accent-soft)] text-[var(--accent)]">PYQ</span>
          <span className="text-xs font-bold text-[var(--ink-primary)]">{paper.session} · {question.qno}</span>
        </div>
        <span className="text-xs text-[var(--ink-muted)]">{question.marks} marks · {question.kind}</span>
      </div>
      <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{question.prompt}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenPdf({
            title: paper.title + ' · ' + question.qno + ' original question',
            subtitle: 'Original university question paper',
            pdfUrl: paper.questionUrl,
            answersUrl: paper.answersUrl,
            initialMode: 'paper',
          })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent)] hover:underline"
        >
          <FileText className="w-3.5 h-3.5" /> Open original question
        </button>
        <button
          type="button"
          onClick={() => onOpenPdf({
            title: paper.title + ' · ' + question.qno + ' solved answer',
            subtitle: 'Official CalcMethods exam-ready answer key',
            pdfUrl: paper.questionUrl,
            answersUrl: paper.answersUrl,
            initialMode: 'answers',
          })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          <FileCheck2 className="w-3.5 h-3.5" /> Open worked answer in viewer
        </button>
      </div>
    </article>
  );
}

export function ExamMarathon({ onOpenPdf }: ExamMarathonProps) {
  const [plan, setPlan] = useState<'one' | 'two'>('two');
  const [completed, setCompleted] = useState<string[]>([]);
  const [showAllQuestions, setShowAllQuestions] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COMPLETION_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompleted(parsed.filter((id): id is string => typeof id === 'string'));
      }
    } catch {
      // The Marathon remains usable when browser storage is unavailable.
    }
  }, []);

  const progress = Math.round((completed.length / MARATHON_STAGES.length) * 100);
  const questionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const stage of MARATHON_STAGES) counts.set(stage.id, END_TERM_QUESTIONS.filter((item) => item.stageId === stage.id).length);
    return counts;
  }, []);

  const toggleComplete = (stageId: string) => {
    setCompleted((current) => {
      const next = current.includes(stageId) ? current.filter((id) => id !== stageId) : [...current, stageId];
      try {
        window.localStorage.setItem(COMPLETION_KEY, JSON.stringify(next));
      } catch {
        // Completion tracking is optional.
      }
      return next;
    });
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

  const planItems = plan === 'one' ? ONE_DAY_PLAN : TWO_DAY_PLAN;
  const stageQuestions = (stage: MarathonStage) => END_TERM_QUESTIONS.filter((item) => item.stageId === stage.id);
  const questionTotal = END_TERM_QUESTIONS.length;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-8">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-7">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[var(--accent-soft)] to-transparent pointer-events-none" />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--accent)]"><Flame className="w-4 h-4" /> ES-201 · End-Term crash course</div>
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight text-[var(--ink-primary)]">The Computational Methods Exam Marathon</h1>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">Start from zero. Follow one connected story, learn what to write in the answer sheet, solve numerical and theory questions, then work through the actual end-term archive. Built for a focused 1–2 day revision sprint.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3"><div className="text-xl font-bold tabular-nums text-[var(--ink-primary)]">4</div><div className="text-[11px] text-[var(--ink-muted)]">End-term papers</div></div>
            <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3"><div className="text-xl font-bold tabular-nums text-[var(--ink-primary)]">{questionTotal}</div><div className="text-[11px] text-[var(--ink-muted)]">Indexed PYQs</div></div>
            <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3"><div className="text-xl font-bold tabular-nums text-[var(--ink-primary)]">{MARATHON_STAGES.length}</div><div className="text-[11px] text-[var(--ink-muted)]">Story acts</div></div>
            <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3"><div className="text-xl font-bold tabular-nums text-[var(--ink-primary)]">1–2</div><div className="text-[11px] text-[var(--ink-muted)]">Days to sprint</div></div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <a href="#marathon-story" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors"><BookOpenText className="w-4 h-4" /> Start the story</a>
            <span className="text-xs text-[var(--ink-muted)]">No prior CM knowledge assumed · Optional videos · Full answer-key viewer</span>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><div className="text-sm font-bold text-[var(--ink-primary)]">Your Marathon progress</div><div className="text-xs text-[var(--ink-muted)] mt-0.5">{completed.length} of {MARATHON_STAGES.length} acts completed</div></div>
          <div className="text-sm font-mono font-bold text-[var(--accent)] tabular-nums">{progress}%</div>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden"><div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: progress + '%' }} /></div>
        <p className="text-xs text-[var(--ink-muted)]">Progress is saved on this device. Mark an act complete only after attempting its questions.</p>
      </section>

      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]"><Clock3 className="w-4 h-4 text-[var(--accent)]" /> Choose your sprint</div><p className="text-xs text-[var(--ink-muted)] mt-1">Use the route as a time-box, not as a promise of exam marks.</p></div>
          <div className="inline-flex rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-1">
            <button type="button" onClick={() => setPlan('one')} className={plan === 'one' ? 'px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] text-[var(--accent-ink)]' : 'px-3 py-1.5 rounded-md text-xs font-semibold text-[var(--ink-secondary)]'}>1 day</button>
            <button type="button" onClick={() => setPlan('two')} className={plan === 'two' ? 'px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] text-[var(--accent-ink)]' : 'px-3 py-1.5 rounded-md text-xs font-semibold text-[var(--ink-secondary)]'}>2 days</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {planItems.map((item) => <div key={item.time} className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-3.5 space-y-1"><div className="text-[10px] font-mono font-bold uppercase tracking-wide text-[var(--accent)]">{item.time}</div><div className="text-sm font-semibold text-[var(--ink-primary)]">{item.title}</div><div className="text-xs leading-relaxed text-[var(--ink-muted)]">{item.detail}</div></div>)}
        </div>
      </section>

      <section id="marathon-story" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">The connected learning route</div><h2 className="font-grotesk text-2xl font-bold text-[var(--ink-primary)] mt-1">Follow the problem, not the chapter numbers</h2></div>
          <div className="text-xs text-[var(--ink-muted)]">9 acts · all 4 units</div>
        </div>

        <div className="space-y-3">
          {MARATHON_STAGES.map((stage, stageIndex) => {
            const questions = stageQuestions(stage);
            const isDone = completed.includes(stage.id);
            return (
              <details key={stage.id} id={'marathon-' + stage.id} open={stageIndex === 0} className="group rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden scroll-mt-20">
                <summary className="cursor-pointer list-none px-4 sm:px-5 py-4 flex items-start gap-3 hover:bg-[var(--bg-subtle)]">
                  <span className="w-9 h-9 shrink-0 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-sm font-bold flex items-center justify-center">{stage.number}</span>
                  <span className="min-w-0 flex-1"><span className="block font-grotesk text-base sm:text-lg font-bold leading-snug text-[var(--ink-primary)]">{stage.title}</span><span className="block text-xs text-[var(--ink-muted)] mt-1">{stage.topicIds.length} learning blocks · {questionCounts.get(stage.id) ?? 0} end-term PYQs</span></span>
                  {isDone && <CheckCircle2 className="w-5 h-5 text-[var(--converged)] shrink-0 mt-1" />}
                  <span className="text-xs font-semibold text-[var(--accent)] shrink-0 mt-1 group-open:hidden">Open</span>
                  <span className="text-xs font-semibold text-[var(--ink-muted)] shrink-0 mt-1 hidden group-open:inline">Close</span>
                </summary>
                <div className="border-t border-[var(--border-subtle)] p-4 sm:p-5 space-y-5">
                  <div className="space-y-2"><div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">The story</div><p className="text-sm leading-relaxed text-[var(--ink-primary)]">{stage.story}</p><p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{stage.why}</p></div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-[var(--ink-primary)]">Learn it in this order</h3><span className="text-[10px] font-mono text-[var(--ink-muted)]">LESSONS + SOLVED EXAMPLES</span></div>
                    {stage.topicIds.map((topicId) => <TopicLesson key={topicId} topicId={topicId} />)}
                  </div>
                  <section className="space-y-3">
                    <div className="flex flex-wrap items-end justify-between gap-2"><div><div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">Past-paper proof</div><h3 className="text-sm font-bold text-[var(--ink-primary)] mt-1">Every matching end-term PYQ</h3></div><span className="text-xs text-[var(--ink-muted)]">{questions.length} questions in this act</span></div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">{questions.map((question) => <EndTermQuestionCard key={question.id} question={question} onOpenPdf={onOpenPdf} />)}</div>
                  </section>
                  <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)]"><Target className="w-3.5 h-3.5" /> Before moving on</div>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{stage.takeaway}</p>
                    <button type="button" onClick={() => toggleComplete(stage.id)} className={isDone ? 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors bg-[var(--converged-soft)] text-[var(--converged)] border border-[var(--converged-border)]' : 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'}><CheckCircle2 className="w-3.5 h-3.5" />{isDone ? 'Mark as not completed' : 'I have learnt and practised this act'}</button>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div><div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">Final exam simulation</div><h2 className="font-grotesk text-xl font-bold text-[var(--ink-primary)] mt-1">Attempt the original paper, then audit the answer key</h2><p className="text-sm text-[var(--ink-secondary)] leading-relaxed mt-1">The question index above points to the relevant solved answer key. For a full timed attempt, open an original paper here and use its matching answer key only after finishing.</p></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {END_TERM_PAPERS.map((paper) => (
            <article key={paper.id} className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
              <div className="text-[10px] font-mono uppercase tracking-wide text-[var(--accent)]">{paper.session} · {paper.marks}</div>
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">{paper.title}</h3>
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" onClick={() => openPaper(paper.id, 'paper')} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)]"><FileText className="w-3.5 h-3.5" /> Open paper</button>
                <button type="button" onClick={() => openPaper(paper.id, 'answers')} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"><FileCheck2 className="w-3.5 h-3.5" /> Open solved key</button>
              </div>
            </article>
          ))}
        </div>
        <div className="pt-1 border-t border-[var(--border-subtle)]">
          <button type="button" onClick={() => setShowAllQuestions((value) => !value)} className="text-xs font-semibold text-[var(--accent)] hover:underline">{showAllQuestions ? 'Hide' : 'Show'} complete PYQ coverage index ({questionTotal} questions)</button>
          {showAllQuestions && (
            <div className="mt-3 space-y-3">
              {END_TERM_PAPERS.map((paper) => {
                const questions = END_TERM_QUESTIONS.filter((item) => item.paperId === paper.id);
                return (
                  <div key={paper.id} className="rounded-lg border border-[var(--border-main)] p-3 space-y-2">
                    <div className="text-xs font-bold text-[var(--ink-primary)]">{paper.title} · {questions.length} indexed questions</div>
                    <div className="flex flex-wrap gap-1.5">
                      {questions.map((question) => <button key={question.id} type="button" title={question.prompt} onClick={() => onOpenPdf({ title: paper.title + ' · ' + question.qno + ' solved answer', pdfUrl: paper.questionUrl, answersUrl: paper.answersUrl, initialMode: 'answers' })} className="rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] px-2 py-1 text-[10px] font-mono text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]">{question.qno}</button>)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">Coverage note: the Marathon indexes every sub-question in the four End-Term papers currently archived on this site. Each PYQ opens the corresponding worked answer-key PDF in the in-app viewer. The wording shown in the index is a short study label; use the original paper for the exact question statement and marks distribution. Completing the route is not a guarantee of a particular grade—write out the solutions yourself and check them against the keys.</p>
    </div>
  );
}
