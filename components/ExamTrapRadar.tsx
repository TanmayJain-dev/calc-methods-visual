'use client';

import React from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { RichMathText } from './RichMathText';

export function ExamTrapRadar() {
  const traps = [
    {
      unit: 'Unit 1',
      title: 'Trigonometric Mode (Degrees vs. Radians)',
      mistake: 'Evaluating $\\sin(x)$, $\\cos(x)$, or $e^{-x}$ with your calculator left in DEGREE mode.',
      fix: 'Always switch to RADIAN mode before running any root-finding, Taylor, or integration step.',
    },
    {
      unit: 'Unit 1',
      title: 'Catastrophic Cancellation in $1 - \\cos x$',
      mistake: 'Directly subtracting $\\cos(x)$ from $1$ when $x$ is small, wiping out 4–8 significant digits.',
      fix: 'Reformulate as $2\\sin^2(x/2)$ or $\\frac{\\sin^2 x}{1 + \\cos x}$ to preserve full floating-point precision.',
    },
    {
      unit: 'Unit 2',
      title: "Simpson's 1/3 Interval Parity",
      mistake: "Applying Simpson's 1/3 rule when the number of subintervals $n$ is odd.",
      fix: "Simpson's 1/3 strictly requires an EVEN $n$ (odd number of points). If $n$ is odd, combine with Simpson's 3/8 (3 slices) or Trapezoidal (1 slice).",
    },
    {
      unit: 'Unit 2',
      title: 'Gaussian Quadrature Jacobian Factor',
      mistake: 'Summing Legendre weights on $[a, b]$ without scaling by $dx = \\frac{b-a}{2}\\,dt$.',
      fix: 'Always multiply the mapped sum by the Jacobian $\\frac{b-a}{2}$ whenever $[a, b] \\ne [-1, 1]$.',
    },
    {
      unit: 'Unit 3',
      title: 'Skipping Partial Pivoting in Gauss Elimination',
      mistake: 'Dividing by a tiny pivot like $a_{11} = 10^{-12}$, amplifying rounding errors across the matrix.',
      fix: 'Swap the row with the largest $|a_{ik}|$ into the pivot position (and swap the matching entry in $\\mathbf{b}$!).',
    },
    {
      unit: 'Unit 3',
      title: 'Forgetting Cholesky SPD Requirements',
      mistake: 'Applying Cholesky factorization $A = LL^T$ to a non-symmetric or indefinite matrix.',
      fix: 'Verify $A = A^T$ and all leading principal minors are positive before computing $l_{ii} = \\sqrt{a_{ii} - \\sum l_{ij}^2}$.',
    },
    {
      unit: 'Unit 4',
      title: 'Doubling Step Size $h$ in Classical RK4',
      mistake: 'Defining $k_i = h f(\\dots)$ AND multiplying by $h/6$ again at the end.',
      fix: 'Pick one convention consistently: either $k_i = f(\\dots)$ with $\\frac{h}{6}(k_1+2k_2+2k_3+k_4)$, or $k_i = h f(\\dots)$ with $\\frac{1}{6}(\\dots)$.',
    },
    {
      unit: 'Unit 4',
      title: 'Explicit Heat Equation Stability Blow-Up',
      mistake: 'Running explicit Bender-Schmidt with $r = \\frac{\\alpha \\Delta t}{\\Delta x^2} > 0.5$.',
      fix: 'Keep $r \\le 0.5$ for explicit heat schemes, or use Crank-Nicolson for unconditional stability.',
    },
  ];

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="border-b border-[var(--border-subtle)] pb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[var(--accent)] mb-1">
            All-4-Unit Diagnostic Checklist
          </p>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[var(--accent)] shrink-0" />
            Numerical Pitfalls &amp; Failure Radar
          </h2>
        </div>
        <span className="text-xs font-mono text-[var(--ink-muted)] hidden sm:inline tabular-nums">
          {traps.length} Critical Pitfalls
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {traps.map((trap, idx) => (
          <article
            key={idx}
            className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)] flex items-baseline gap-2">
                <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                  0{idx + 1}.
                </span>
                <span>
                  <RichMathText text={trap.title} />
                </span>
              </h3>
              <span className="text-[11px] font-mono text-[var(--ink-muted)] shrink-0">
                {trap.unit}
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-[var(--danger)] leading-relaxed">
              <X className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <RichMathText text={trap.mistake} />
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-[var(--converged)] leading-relaxed">
              <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <RichMathText text={trap.fix} />
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
