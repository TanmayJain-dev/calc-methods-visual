'use client';

import React, { useState, useEffect } from 'react';
import { FileText, CheckSquare, Clock, RefreshCw, Play, Pause } from 'lucide-react';
import { RichMathText } from './RichMathText';

interface ExamQuestion {
  id: string;
  unitNum: 1 | 2 | 3 | 4;
  unit: string;
  marks: number;
  text: string;
  options: string[];
  correct: string;
  explanation: string;
}

const QUESTION_BANK: ExamQuestion[] = [
  {
    id: 'q1',
    unitNum: 1,
    unit: 'Unit 1 · Root Finding',
    marks: 2.5,
    text: 'What is the theoretical order of convergence of the Newton-Raphson method for a simple root ($f\'(r) \\ne 0$)?',
    options: ['$p = 1$ (Linear)', '$p \\approx 1.618$ (Superlinear)', '$p = 2$ (Quadratic)', '$p = 3$ (Cubic)'],
    correct: '$p = 2$ (Quadratic)',
    explanation: 'From Taylor expansion around root $r$, $|e_{n+1}| \\approx \\left|\\frac{f\'\'(r)}{2f\'(r)}\\right| e_n^2$, giving quadratic convergence ($p = 2$).',
  },
  {
    id: 'q2',
    unitNum: 1,
    unit: 'Unit 1 · Bracketing',
    marks: 2.5,
    text: 'How many iterations of the Bisection method are guaranteed to achieve error $< 10^{-4}$ starting on $[0, 1]$?',
    options: ['10', '12', '14', '18'],
    correct: '14',
    explanation: '$n \\ge \\lceil \\log_2(1 / 10^{-4}) \\rceil = \\lceil 13.2877 \\rceil = 14$ iterations.',
  },
  {
    id: 'q3',
    unitNum: 1,
    unit: 'Unit 1 · Computer Arithmetic',
    marks: 2.5,
    text: 'To avoid catastrophic cancellation when computing $f(x) = 1 - \\cos x$ near $x = 0$, rewrite it as:',
    options: ['$1 - (1 - x^2)$', '$2\\sin^2(x/2)$', '$\\sin x - \\cos x$', '$1 / \\sec x$'],
    correct: '$2\\sin^2(x/2)$',
    explanation: 'Using the half-angle identity $1 - \\cos x = 2\\sin^2(x/2)$ eliminates subtraction of two nearly equal numbers near $1$.',
  },
  {
    id: 'q4',
    unitNum: 2,
    unit: 'Unit 2 · Finite Differences',
    marks: 2.5,
    text: 'Evaluate $\\Delta^3[(1 - x)(1 - 2x)(1 - 3x)]$ when the step interval $h = 1$:',
    options: ['$-6$', '$-18$', '$-36$', '$36$'],
    correct: '$-36$',
    explanation: 'The leading term is $(-1)(-2)(-3)x^3 = -6x^3$. By the finite difference theorem, $\\Delta^n[a_n x^n] = a_n n! h^n = (-6)(3!)(1)^3 = -36$.',
  },
  {
    id: 'q5',
    unitNum: 2,
    unit: 'Unit 2 · Quadrature',
    marks: 2.5,
    text: "Simpson's 1/3 rule requires the total number of subintervals ($n$) to be:",
    options: ['Any integer', 'Even integer', 'Multiple of 3', 'Prime number'],
    correct: 'Even integer',
    explanation: "Each parabolic arch spans 2 subintervals, so $n$ must be even (meaning an odd number $n+1$ of points).",
  },
  {
    id: 'q6',
    unitNum: 2,
    unit: 'Unit 2 · Gaussian Quadrature',
    marks: 2.5,
    text: 'How many evaluation nodes are needed in Gauss-Legendre Quadrature to integrate a degree-5 polynomial exactly?',
    options: ['2 points', '3 points', '5 points', '6 points'],
    correct: '3 points',
    explanation: 'An $n$-point Gaussian rule is exact up to degree $2n - 1$. Setting $2n - 1 = 5$ gives $n = 3$.',
  },
  {
    id: 'q7',
    unitNum: 3,
    unit: 'Unit 3 · Linear Systems',
    marks: 2.5,
    text: 'What is the leading multiplication count of Gauss Elimination vs. Cholesky factorization for an $n \\times n$ matrix?',
    options: [
      '$n^3/3$ vs. $n^3/6$',
      '$n^3/2$ vs. $n^3/3$',
      '$n^2$ vs. $n^3$',
      '$n^3$ vs. $n^3/2$',
    ],
    correct: '$n^3/3$ vs. $n^3/6$',
    explanation: 'Symmetry lets Cholesky ($A = LL^T$) perform half the operations of standard Gauss Elimination ($n^3/6$ vs. $n^3/3$).',
  },
  {
    id: 'q8',
    unitNum: 3,
    unit: 'Unit 3 · Splines',
    marks: 2.5,
    text: 'Which boundary condition defines a **Natural Cubic Spline** on $[x_0, x_n]$?',
    options: [
      "$S'(x_0) = S'(x_n) = 0$",
      "$S''(x_0) = S''(x_n) = 0$",
      '$S(x_0) = S(x_n) = 0$',
      "$S'''(x_0) = S'''(x_n) = 0$",
    ],
    correct: "$S''(x_0) = S''(x_n) = 0$",
    explanation: 'Natural splines impose zero curvature ($S\'\' = 0$) at both endpoints, producing a diagonally dominant tridiagonal system.',
  },
  {
    id: 'q9',
    unitNum: 3,
    unit: 'Unit 3 · Eigenvalues',
    marks: 2.5,
    text: 'Which eigenvalue and eigenvector does the standard Power Method converge to?',
    options: [
      'Smallest magnitude $|\\lambda_n|$',
      'Largest magnitude $|\\lambda_1|$',
      'Sum of all eigenvalues',
      'Only positive eigenvalues',
    ],
    correct: 'Largest magnitude $|\\lambda_1|$',
    explanation: 'Repeatedly multiplying by $A$ amplifies the component along the dominant eigenvector (largest $|\\lambda_1|$) fastest.',
  },
  {
    id: 'q10',
    unitNum: 4,
    unit: 'Unit 4 · ODEs',
    marks: 2.5,
    text: 'When you halve the step size $h \\to h/2$ in Classical 4th-Order Runge-Kutta (RK4), the global error shrinks by roughly:',
    options: ['$2\\times$', '$4\\times$', '$8\\times$', '$16\\times$'],
    correct: '$16\\times$',
    explanation: 'RK4 has global error $O(h^4)$, so $(1/2)^4 = 1/16$ shrinks the global error by $16\\times$.',
  },
  {
    id: 'q11',
    unitNum: 4,
    unit: 'Unit 4 · Predictor-Corrector',
    marks: 2.5,
    text: 'To compute $y_4$ using 4-step Adams-Bashforth-Moulton or Milne\'s method, how should $y_1, y_2, y_3$ be obtained?',
    options: [
      'Always set $y_1 = y_2 = y_3 = y_0$',
      'Use a single-step $O(h^4)$ method like RK4 or Taylor',
      'Use 1 step of Simpson 1/3',
      'Interpolate linearly between $y_0$ and $0$',
    ],
    correct: 'Use a single-step $O(h^4)$ method like RK4 or Taylor',
    explanation: 'Multi-step methods are not self-starting and need 3 prior points computed at matching $O(h^4)$ accuracy (e.g., via RK4).',
  },
  {
    id: 'q12',
    unitNum: 4,
    unit: 'Unit 4 · PDEs',
    marks: 2.5,
    text: 'For the explicit finite-difference Heat Equation $u_t = \\alpha u_{xx}$, stability requires $r = \\frac{\\alpha \\Delta t}{\\Delta x^2}$ to satisfy:',
    options: ['$r \\le 0.5$', '$r \\le 1.0$', '$r \\ge 0.5$', 'Unconditionally stable for all $r > 0$'],
    correct: '$r \\le 0.5$',
    explanation: 'Explicit Bender-Schmidt requires $r \\le 0.5$; exceeding $0.5$ causes checkerboard oscillations that blow up.',
  },
];

export function MockExamSimulator() {
  const [unitFilter, setUnitFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const visibleQuestions = QUESTION_BANK.filter(
    (q) => unitFilter === 0 || q.unitNum === unitFilter
  );

  useEffect(() => {
    if (!timerRunning || submitted) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, submitted]);

  const totalMarks = visibleQuestions.reduce((acc, q) => acc + q.marks, 0);

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelect = (qid: string, opt: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: opt }));
    if (!timerRunning && !submitted) setTimerRunning(true);
  };

  const handleGrade = () => {
    let earned = 0;
    visibleQuestions.forEach((q) => {
      if (answers[q.id] === q.correct) earned += q.marks;
    });
    setScore(earned);
    setSubmitted(true);
    setTimerRunning(false);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setTimerRunning(false);
    setSecondsLeft(25 * 60);
  };

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-mono text-[var(--accent)] mb-1">
            All 4 Units &middot; {totalMarks} Marks ({visibleQuestions.length} Questions)
          </p>
          <h2 className="font-grotesk text-2xl font-bold tracking-tight text-[var(--ink-primary)] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--accent)] shrink-0" />
            Timed Practice Exam
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums">
          <span
            className={`px-2.5 py-1.5 rounded-md border flex items-center gap-1.5 ${
              secondsLeft < 120
                ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
                : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatClock(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            disabled={submitted}
            className="px-2.5 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] flex items-center gap-1 disabled:opacity-50"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {timerRunning ? 'Pause' : 'Start Timer'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] transition-colors"
          >
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* Unit Filter */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
        <span className="text-[var(--ink-muted)] mr-1">Filter by Unit:</span>
        {([0, 1, 2, 3, 4] as const).map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => {
              setUnitFilter(u);
              setSubmitted(false);
              setScore(null);
            }}
            className={`px-3 py-1 rounded border transition-colors ${
              unitFilter === u
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
            }`}
          >
            {u === 0 ? 'Full Paper (All 4)' : `Unit ${u}`}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleQuestions.map((q, idx) => (
          <div
            key={q.id}
            className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-3"
          >
            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="text-[var(--accent)] font-semibold">
                Q{idx + 1}. {q.unit}
              </span>
              <span className="text-[var(--ink-muted)]">{q.marks} Marks</span>
            </div>
            <p className="text-[15px] text-[var(--ink-primary)] leading-relaxed">
              <RichMathText text={q.text} />
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {q.options.map((opt) => {
                const isSelected = answers[q.id] === opt;
                const isCorrect = opt === q.correct;

                let btnStyle =
                  'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]';
                if (submitted) {
                  if (isCorrect) {
                    btnStyle =
                      'border-[var(--converged)] bg-[var(--converged-soft)] text-[var(--converged)] font-semibold';
                  } else if (isSelected && !isCorrect) {
                    btnStyle =
                      'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
                  }
                } else if (isSelected) {
                  btnStyle =
                    'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold';
                }

                return (
                  <button
                    type="button"
                    key={opt}
                    disabled={submitted}
                    onClick={() => handleSelect(q.id, opt)}
                    className={`px-3.5 py-2.5 rounded-md text-left text-sm border transition-colors ${btnStyle}`}
                  >
                    <RichMathText text={opt} />
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div className="pt-2.5 text-sm text-[var(--ink-secondary)] border-t border-[var(--border-subtle)] leading-relaxed">
                <strong className="text-[var(--converged)] font-mono text-xs mr-1">Explanation:</strong>
                <RichMathText text={q.explanation} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)]">
        {!submitted ? (
          <button
            type="button"
            onClick={handleGrade}
            className="px-4 py-2.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-medium text-sm transition-colors flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4" /> Submit &amp; Check Answers
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-sm font-mono tabular-nums">
            <span className="text-[var(--ink-secondary)]">
              Score:{' '}
              <strong className="text-[var(--converged)] text-base">
                {score} / {totalMarks} Marks
              </strong>
            </span>
            <span className="text-xs text-[var(--ink-muted)] font-sans">
              {score !== null && score >= totalMarks * 0.75
                ? 'Exam-ready across these topics!'
                : 'Review the explanations above and practice the interactive graphs.'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
