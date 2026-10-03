'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, AlertCircle } from 'lucide-react';
import { MathView } from './MathView';

interface DerivationStep {
  title: string;
  latex: string;
  explanation: string;
}

interface DerivationDrawerProps {
  title: string;
  steps: DerivationStep[];
}

export function DerivationDrawer({ title, steps }: DerivationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-md overflow-hidden transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition"
      >
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <span className="text-sm font-semibold text-white">University Theory Proof & Derivation</span>
          <span className="text-xs text-zinc-400 font-normal">({title})</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span>{isOpen ? 'Collapse Proof' : 'View Step-by-Step Proof'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-white/5 space-y-4 text-sm">
          {steps.map((step, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-zinc-950/70 border border-white/5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-400 text-xs flex items-center justify-center font-mono">
                  {idx + 1}
                </span>
                <h5 className="font-medium text-zinc-200 text-xs">{step.title}</h5>
              </div>
              <div className="my-2 p-2.5 rounded bg-black/40 text-center overflow-x-auto text-sky-300">
                <MathView math={step.latex} block />
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{step.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
