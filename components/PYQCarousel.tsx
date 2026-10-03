'use client';

import React, { useState } from 'react';
import { Award, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { PYQItem } from '../lib/methodsData';

interface PYQCarouselProps {
  pyqs: PYQItem[];
}

export function PYQCarousel({ pyqs }: PYQCarouselProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  if (!pyqs || pyqs.length === 0) {
    return null;
  }

  const item = pyqs[currentIdx];

  return (
    <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.03] p-5 backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Official University Solved PYQs (GGSIPU / MAIT)</h3>
          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
            {item.year}
          </span>
        </div>

        {pyqs.length > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentIdx((i) => (i > 0 ? i - 1 : pyqs.length - 1))}
              className="p-1 rounded-md border border-white/10 hover:bg-white/5 text-zinc-300 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-zinc-400 px-1">
              {currentIdx + 1} / {pyqs.length}
            </span>
            <button
              onClick={() => setCurrentIdx((i) => (i < pyqs.length - 1 ? i + 1 : 0))}
              className="p-1 rounded-md border border-white/10 hover:bg-white/5 text-zinc-300 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-3.5 rounded-lg bg-zinc-950/80 border border-white/5 mb-4">
        <div className="text-xs font-mono text-amber-400/90 mb-1">EXAM QUESTION:</div>
        <p className="text-sm text-zinc-200 leading-relaxed font-normal">{item.question}</p>
      </div>

      <div className="space-y-2 mb-4">
        <div className="text-xs font-mono text-zinc-400">EXAMINER WORKED SOLUTION:</div>
        {item.solutionSteps.map((s, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 font-mono leading-relaxed">
            <span className="text-emerald-400 font-bold shrink-0">{idx + 1}.</span>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono text-zinc-300">Final Answer Required:</span>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-300">{item.finalAnswer}</span>
      </div>
    </div>
  );
}
