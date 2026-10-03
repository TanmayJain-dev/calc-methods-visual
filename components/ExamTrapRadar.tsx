'use client';

import React from 'react';
import { AlertTriangle, Compass, Check, X } from 'lucide-react';

export function ExamTrapRadar() {
  const traps = [
    {
      title: 'Trig Functions in Root Finding (Degrees vs Radians)',
      mistake: 'Calculator left in DEGREE mode when evaluating sin(x), cos(x), or e⁻ˣ.',
      fix: 'ALWAYS switch your scientific calculator to RADIAN mode before beginning root finding or numerical integration.'
    },
    {
      title: 'Simpson 1/3 Rule Interval Parity',
      mistake: 'Applying Simpson\'s 1/3 rule when the number of subintervals n is odd.',
      fix: 'Simpson\'s 1/3 rule REQUIRES an EVEN number of intervals (odd number of ordinate points). If n is odd, use Simpson\'s 3/8 for 3 slices or Trapezoidal for 1 slice.'
    },
    {
      title: 'Catastrophic Cancellation (1 - cos x)',
      mistake: 'Directly subtracting cos(x) from 1 for small x (e.g. x = 0.1), losing 3-4 significant digits.',
      fix: 'Reformulate using 2·sin²(x/2) or (sin²x)/(1 + cos x) to preserve high numerical fidelity.'
    },
    {
      title: 'Newton Backward Variable Sign Convention',
      mistake: 'Using (v - 1)(v - 2) in Newton Backward instead of (v + 1)(v + 2).',
      fix: 'Newton Forward has negative factors u(u-1)(u-2); Newton Backward has POSITIVE factors v(v+1)(v+2) where v = (x - x_n)/h.'
    },
    {
      title: 'Gaussian Quadrature Jacobian Factor',
      mistake: 'Evaluating weights and abscissae without scaling by dx = ((b - a)/2) dt.',
      fix: 'When transforming [a, b] to [-1, 1], always multiply the summation by the Jacobian factor (b - a)/2.'
    }
  ];

  return (
    <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.02] p-5 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-rose-400" />
        <h3 className="text-sm font-semibold text-white">Exam Trap Radar — Top 5 University Pitfalls</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {traps.map((trap, idx) => (
          <div key={idx} className="p-3.5 rounded-lg bg-zinc-950/70 border border-white/5 space-y-2">
            <h4 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              {trap.title}
            </h4>
            <div className="flex items-start gap-2 text-xs text-rose-300/90 font-mono">
              <X className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>{trap.mistake}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-emerald-300/90 font-mono">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{trap.fix}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
