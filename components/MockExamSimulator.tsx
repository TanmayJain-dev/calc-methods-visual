'use client';

import React, { useState } from 'react';
import { FileText, CheckSquare, Sparkles, Clock, RefreshCw } from 'lucide-react';

export function MockExamSimulator() {
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});

  const questions = [
    {
      id: 'q1',
      unit: 'Unit 1 (Compulsory)',
      marks: '2.5 Marks',
      text: 'What is the theoretical order of convergence of the Newton-Raphson method for a simple root?',
      options: ['1 (Linear)', '1.618 (Superlinear)', '2 (Quadratic)', '3 (Cubic)'],
      correct: '2 (Quadratic)'
    },
    {
      id: 'q2',
      unit: 'Unit 1 (Root Finding)',
      marks: '5 Marks',
      text: 'How many iterations of the Bisection method are required to achieve error < 10⁻⁴ on [0, 1]?',
      options: ['10', '12', '14', '18'],
      correct: '14'
    },
    {
      id: 'q3',
      unit: 'Unit 2 (Quadrature)',
      marks: '2.5 Marks',
      text: 'Simpson’s 1/3 rule requires the total number of subintervals (n) to be:',
      options: ['Any integer', 'Even integer', 'Multiple of 3', 'Prime number'],
      correct: 'Even integer'
    },
    {
      id: 'q4',
      unit: 'Unit 2 (Integration)',
      marks: '5 Marks',
      text: 'How many evaluation points are needed in Gaussian Quadrature to integrate a polynomial of degree 3 exactly?',
      options: ['1 point', '2 points', '3 points', '4 points'],
      correct: '2 points'
    }
  ];

  const handleSelect = (qid: string, opt: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: opt }));
  };

  const handleGrade = () => {
    let earned = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct) {
        earned += q.marks.includes('5') ? 5 : 2.5;
      }
    });
    setScore(earned);
    setSubmitted(true);
  };

  return (
    <div className="rounded-xl border border-sky-500/20 bg-sky-500/[0.02] p-5 backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">GGSIPU Mid-Term Mock Exam (ES-201 — 15 Marks Sample)</h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-zinc-400" /> 30 Mins
          </span>
          <button
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setScore(null);
            }}
            className="flex items-center gap-1 hover:text-white transition"
          >
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="space-y-4 mb-5">
        {questions.map((q, idx) => (
          <div key={q.id} className="p-4 rounded-lg bg-zinc-950/70 border border-white/5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-400 font-bold">
                Q{idx + 1}. ({q.unit})
              </span>
              <span className="text-zinc-500">{q.marks}</span>
            </div>
            <p className="text-xs text-zinc-200">{q.text}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {q.options.map((opt) => {
                const isSelected = answers[q.id] === opt;
                const isCorrect = opt === q.correct;
                let btnStyle = 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10';
                if (submitted) {
                  if (isCorrect) btnStyle = 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200 font-bold';
                  else if (isSelected && !isCorrect) btnStyle = 'border-rose-500/40 bg-rose-500/20 text-rose-200';
                } else if (isSelected) {
                  btnStyle = 'border-sky-500/40 bg-sky-500/20 text-sky-200 font-medium';
                }

                return (
                  <button
                    key={opt}
                    disabled={submitted}
                    onClick={() => handleSelect(q.id, opt)}
                    className={`p-2 rounded text-left text-xs font-mono border transition ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        {!submitted ? (
          <button
            onClick={handleGrade}
            className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-semibold text-xs transition flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4" /> Submit Paper & Check Marks
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-300">
              Exam Score:{' '}
              <strong className="text-emerald-400 text-sm">{score} / 15 Marks</strong>
            </span>
            <span className="text-xs text-zinc-400">
              {score && score >= 12 ? 'Excellent! University A+ Grade readiness.' : 'Review intermediate traps above.'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
