'use client';

import React from 'react';
import { MathView } from './MathView';

interface ExamSolverTableProps {
  methodId: string;
}

export function ExamSolverTable({ methodId }: ExamSolverTableProps) {
  if (methodId === 'bisection') {
    return (
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950/60 p-4">
        <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-3">
          University Tabular Answer-Sheet Presentation (f(x) = x³ - 4x - 9 = 0)
        </h4>
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="pb-2">Iter (n)</th>
              <th className="pb-2">a</th>
              <th className="pb-2">b</th>
              <th className="pb-2">x_m = (a+b)/2</th>
              <th className="pb-2">f(x_m)</th>
              <th className="pb-2">Sign</th>
              <th className="pb-2">New Bracket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-200">
            <tr>
              <td className="py-2.5 text-zinc-500">1</td>
              <td>2.0000</td>
              <td>3.0000</td>
              <td className="text-emerald-400 font-semibold">2.5000</td>
              <td>-3.3750</td>
              <td className="text-rose-400">Negative (-)</td>
              <td>[2.5000, 3.0000]</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">2</td>
              <td>2.5000</td>
              <td>3.0000</td>
              <td className="text-emerald-400 font-semibold">2.7500</td>
              <td>+0.7969</td>
              <td className="text-emerald-400">Positive (+)</td>
              <td>[2.5000, 2.7500]</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">3</td>
              <td>2.5000</td>
              <td>2.7500</td>
              <td className="text-emerald-400 font-semibold">2.6250</td>
              <td>-1.4121</td>
              <td className="text-rose-400">Negative (-)</td>
              <td>[2.6250, 2.7500]</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">4</td>
              <td>2.6250</td>
              <td>2.7500</td>
              <td className="text-emerald-400 font-semibold">2.6875</td>
              <td>-0.3376</td>
              <td className="text-rose-400">Negative (-)</td>
              <td>[2.6875, 2.7500]</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-3 p-2.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs font-mono">
          Final Root Approximation after 4 iterations: x ≈ 2.7188 (x₄ = 2.6875)
        </div>
      </div>
    );
  }

  if (methodId === 'newton-raphson') {
    return (
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950/60 p-4">
        <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-3">
          University Tabular Answer-Sheet Presentation (∛24 =&gt; f(x) = x³ - 24 = 0)
        </h4>
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="pb-2">n</th>
              <th className="pb-2">x_n</th>
              <th className="pb-2">f(x_n) = x³ - 24</th>
              <th className="pb-2">f'(x_n) = 3x²</th>
              <th className="pb-2">Δx = -f/f'</th>
              <th className="pb-2">x_{'{n+1}'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-200">
            <tr>
              <td className="py-2.5 text-zinc-500">0</td>
              <td>3.0000</td>
              <td>+3.0000</td>
              <td>27.0000</td>
              <td>-0.1111</td>
              <td className="text-emerald-400 font-semibold">2.8889</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">1</td>
              <td>2.8889</td>
              <td>+0.1102</td>
              <td>25.0371</td>
              <td>-0.0044</td>
              <td className="text-emerald-400 font-semibold">2.8845</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">2</td>
              <td>2.8845</td>
              <td>+0.0001</td>
              <td>24.9609</td>
              <td>-0.0000</td>
              <td className="text-emerald-400 font-semibold">2.8845</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-3 p-2.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs font-mono">
          Success: Root converged to 4 decimal places: x ≈ 2.8845.
        </div>
      </div>
    );
  }

  if (methodId === 'romberg') {
    return (
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950/60 p-4">
        <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-3">
          Romberg Triangular Extrapolation Tableau (∫₀¹ 1/(1+x²) dx)
        </h4>
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="pb-2">Step h</th>
              <th className="pb-2">O(h²) Trapezoidal R(j,0)</th>
              <th className="pb-2">O(h⁴) Simpson R(j,1)</th>
              <th className="pb-2">O(h⁶) Boole R(j,2)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-200">
            <tr>
              <td className="py-2.5 text-zinc-500">h = 0.500 (n=2)</td>
              <td>0.7750</td>
              <td className="text-zinc-600">—</td>
              <td className="text-zinc-600">—</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">h = 0.250 (n=4)</td>
              <td>0.7828</td>
              <td className="text-amber-400">0.7854</td>
              <td className="text-zinc-600">—</td>
            </tr>
            <tr>
              <td className="py-2.5 text-zinc-500">h = 0.125 (n=8)</td>
              <td>0.7848</td>
              <td className="text-amber-400">0.7854</td>
              <td className="text-emerald-400 font-semibold">0.785398</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-3 p-2.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs font-mono">
          Formula: R(j,k) = [4^k · R(j+1, k-1) - R(j, k-1)] / (4^k - 1). Improved Estimate = 0.7854 (Matches π/4).
        </div>
      </div>
    );
  }

  // Default layout for other methods
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-950/60 p-4 font-mono text-xs text-zinc-300">
      <h4 className="uppercase tracking-wider text-sky-400 mb-2">Standard University Examiner Rubric</h4>
      <ul className="list-disc list-inside space-y-1.5 text-zinc-400">
        <li>Maintain minimum 4 decimal places in all intermediate steps (e.g. 0.7854).</li>
        <li>State the general formula explicitly before substituting tabular values.</li>
        <li>Clearly show column calculations and sign changes to secure method marks.</li>
      </ul>
    </div>
  );
}
