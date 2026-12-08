'use client';

import React, { useState } from 'react';
import { FileText, CheckSquare, Clock, RefreshCw } from 'lucide-react';
import { RichMathText } from './RichMathText';

export function MockExamSimulator() {
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const questions = [
    {
      id: 'q1',
      unit: 'Unit 1 · Root Finding',
      marks: 2.5,
      text: 'What is the theoretical order of convergence of the Newton-Raphson method for a simple root ($f\'(r) \\ne 0$)?',
      options: ['$p = 1$ (Linear)', '$p \\approx 1.618$ (Superlinear)', '$p = 2$ (Quadratic)', '$p = 3$ (Cubic)'],
      correct: '$p = 2$ (Quadratic)',
      explanation: 'From Taylor expansion around root $r$, $|e_{n+1}| \\approx \\left|\\frac{f\'\'(r)}{2f\'(r)}\\right| e_n^2$, giving quadratic convergence ($p = 2$).',
    },
    {
      id: 'q2',
      unit: 'Unit 1 · Bracketing',
      marks: 2.5,
      text: 'How many iterations of the Bisection method are guaranteed to achieve error $< 10^{-4}$ starting on $[0, 1]$?',
      options: ['10', '12', '14', '18'],
      correct: '14',
      explanation: '$n \\ge \\lceil \\log_2(1 / 10^{-4}) \\rceil = \\lceil 13.2877 \\rceil = 14$ iterations.',
    },
    {
      id: 'q3',
      unit: 'Unit 2 · Quadrature',
      marks: 2.5,
      text: "Simpson's 1/3 rule requires the total number of subintervals ($n$) to be:",
      options: ['Any integer', 'Even integer', 'Multiple of 3', 'Prime number'],
      correct: 'Even integer',
      explanation: "Each parabolic arch spans 2 subintervals, so $n$ must be even (giving $n+1$ odd ordinate points).",
    },
    {
      id: 'q4',
      unit: 'Unit 2 · Gaussian Quadrature',
      marks: 2.5,
      text: 'How many evaluation nodes are needed in Gauss-Legendre Quadrature to integrate a degree-5 polynomial exactly?',
      options: ['2 points', '3 points', '5 points', '6 points'],
      correct: '3 points',
      explanation: 'An $n$-point Gaussian rule is exact up to degree $2n - 1$. For degree 5, $2n - 1 = 5 \\implies n = 3$.',
    },
    {
      id: 'q5',
      unit: 'Unit 3 · Linear Systems',
      marks: 2.5,
      text: 'What is the leading asymptotic multiplication count of Gauss Elimination vs. Cholesky factorization ($n \\times n$)?',
      options: [
        '$n^3/3$ vs. $n^3/6$',
        '$n^3/2$ vs. $n^3/3$',
        '$n^2$ vs. $n^3$',
        '$n^3$ vs. $n^3/2$',
      ],
      correct: '$n^3/3$ vs. $n^3/6$',
      explanation: 'Symmetric Positive Definite symmetry lets Cholesky ($A = LL^T$) cut Gauss Elimination work in half: $n^3/6$ vs. $n^3/3$.',
    },
    {
      id: 'q6',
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
      explanation: 'Natural splines set zero curvature ($S\'\' = 0$) at both endpoints, minimizing total bending energy.',
    },
    {
      id: 'q7',
      unit: 'Unit 4 · ODEs',
      marks: 2.5,
      text: 'When you halve the step size $h \\to h/2$ in Classical 4th-Order Runge-Kutta (RK4), the global error shrinks by roughly:',
      options: ['$2\\times$', '$4\\times$', '$8\\times$', '$16\\times$'],
      correct: '$16\\times$',
      explanation: 'RK4 has global error $O(h^4)$, so $(1/2)^4 = 1/16$ cuts global error by $16\\times$.',
    },
    {
      id: 'q8',
      unit: 'Unit 4 · PDEs',
      marks: 2.5,
      text: 'For the explicit finite-difference Heat Equation $u_t = \\alpha u_{xx}$, stability requires $r = \\frac{\\alpha \\Delta t}{\\Delta x^2}$ to satisfy:',
      options: ['$r \\le 0.5$', '$r \\le 1.0$', '$r \\ge 0.5$', 'Unconditionally stable for all $r > 0$'],
      correct: '$r \\le 0.5$',
      explanation: 'Explicit Bender-Schmidt requires $r \\le 0.5$; exceeding $0.5$ amplifies high-frequency rounding errors exponentially.',
    },
  ];

  const totalMarks = questions.reduce((acc, q) => acc + q.marks, 0);

  const handleSelect = (qid: string, opt: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: opt }));
  };

  const handleGrade = () => {
    let earned = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct) earned += q.marks;
    });
    setScore(earned);
    setSubmitted(true);
  };

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <p className="text-xs font-mono text-[var(--accent)] mb-1">
            Comprehensive 4-Unit Assessment &middot; {totalMarks} Marks
          </p>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--accent)] shrink-0" />
            Timed Mastery Lab
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> 20 Mins
          </span>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setScore(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] transition-colors"
          >
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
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
            <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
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
                    className={`px-3 py-2.5 rounded-md text-left text-xs border transition-colors ${btnStyle}`}
                  >
                    <RichMathText text={opt} />
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div className="pt-2 text-xs text-[var(--ink-secondary)] border-t border-[var(--border-subtle)]">
                <strong className="text-[var(--converged)] font-mono">Why: </strong>
                <RichMathText text={q.explanation} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)]">
        {!submitted ? (
          <button
            type="button"
            onClick={handleGrade}
            className="px-4 py-2.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-medium text-xs transition-colors flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4" /> Submit &amp; Reveal Explanations
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
            <span className="text-[var(--ink-secondary)]">
              Score:{' '}
              <strong className="text-[var(--converged)] text-sm">
                {score} / {totalMarks} Marks
              </strong>
            </span>
            <span className="text-[var(--ink-muted)]">
              {score !== null && score >= 15
                ? 'Strong mastery across all 4 units!'
                : 'Review the explanations above and test the failure modes in the sandbox.'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
