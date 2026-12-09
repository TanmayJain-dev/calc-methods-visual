'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  PRACTICE_EXAM_SETS,
  ExamModeId,
  ExamPaperSet,
  PracticeQuestion,
} from '../lib/practiceExamsData';
import { RichMathText } from './RichMathText';
import {
  BookCheck,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Pause,
  Play,
  RefreshCw,
  XCircle,
} from 'lucide-react';

const MODE_LABELS: { id: ExamModeId; label: string; tag: string }[] = [
  { id: 'midterm-60', label: '60-Min Mid-Term', tag: '30 Marks · Units 1–2' },
  { id: 'endterm-180', label: '3-Hour End-Term', tag: '60 Marks · Units 1–4' },
  { id: 'quick-25', label: '25-Min Rapid Drill', tag: '25 Marks · All Units' },
];

export function MockExamSimulator() {
  const [selectedMode, setSelectedMode] = useState<ExamModeId>('midterm-60');
  const setsForMode = useMemo(
    () => PRACTICE_EXAM_SETS.filter((s) => s.mode === selectedMode),
    [selectedMode]
  );

  const [selectedSetId, setSelectedSetId] = useState<string>(PRACTICE_EXAM_SETS[0].id);

  const activePaper: ExamPaperSet = useMemo(() => {
    const found = setsForMode.find((s) => s.id === selectedSetId);
    return found ?? setsForMode[0] ?? PRACTICE_EXAM_SETS[0];
  }, [setsForMode, selectedSetId]);

  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [scratchNotes, setScratchNotes] = useState<Record<string, string>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [awardedMarks, setAwardedMarks] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(activePaper.durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Switch cleanly when changing exam mode or paper set
  const handleSelectMode = (mode: ExamModeId) => {
    setSelectedMode(mode);
    const first = PRACTICE_EXAM_SETS.find((s) => s.mode === mode);
    if (first) {
      resetPaperState(first);
    }
  };

  const handleSelectPaper = (paper: ExamPaperSet) => {
    resetPaperState(paper);
  };

  const resetPaperState = (paper: ExamPaperSet) => {
    setSelectedSetId(paper.id);
    setNumericInputs({});
    setScratchNotes({});
    setRevealedIds({});
    setAwardedMarks({});
    setSubmitted(false);
    setTimerRunning(false);
    setSecondsLeft(paper.durationMinutes * 60);
  };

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

  const formatClock = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isNumericMatch = (q: PracticeQuestion, rawVal: string | undefined): boolean | null => {
    if (q.kind !== 'numerical' || q.expectedNumeric === undefined) return null;
    if (!rawVal || !rawVal.trim()) return null;
    const parsed = parseFloat(rawVal.trim().replace(/,/g, ''));
    if (!Number.isFinite(parsed)) return false;
    const tol = q.tolerance ?? 0.005;
    return Math.abs(parsed - q.expectedNumeric) <= tol;
  };

  const toggleReveal = (q: PracticeQuestion) => {
    const nextOpen = !revealedIds[q.id];
    setRevealedIds((prev) => ({ ...prev, [q.id]: nextOpen }));
    // Auto-credit full marks on reveal if numerical check already passes
    if (nextOpen && awardedMarks[q.id] === undefined) {
      const match = isNumericMatch(q, numericInputs[q.id]);
      if (match === true) {
        setAwardedMarks((prev) => ({ ...prev, [q.id]: q.marks }));
      }
    }
  };

  const handleSubmitExam = () => {
    const nextRevealed: Record<string, boolean> = {};
    const nextMarks: Record<string, number> = { ...awardedMarks };
    activePaper.questions.forEach((q) => {
      nextRevealed[q.id] = true;
      if (nextMarks[q.id] === undefined) {
        const match = isNumericMatch(q, numericInputs[q.id]);
        nextMarks[q.id] = match === true ? q.marks : 0;
      }
    });
    setRevealedIds(nextRevealed);
    setAwardedMarks(nextMarks);
    setSubmitted(true);
    setTimerRunning(false);
  };

  const attemptedCount = activePaper.questions.filter((q) => {
    const hasNum = Boolean(numericInputs[q.id]?.trim());
    const hasNote = Boolean(scratchNotes[q.id]?.trim());
    return hasNum || hasNote || awardedMarks[q.id] !== undefined;
  }).length;

  const totalEarned = activePaper.questions.reduce(
    (sum, q) => sum + (awardedMarks[q.id] ?? 0),
    0
  );

  return (
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
      {/* Exam Mode Switcher */}
      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-[var(--accent)] mb-1 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              PYQ-Grounded Timed University Exam Simulator
            </p>
            <h2 className="font-grotesk text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--accent)] shrink-0" />
              {activePaper.title}
            </h2>
          </div>

          {/* Live Exam Clock & Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            <span
              className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 ${
                secondsLeft < 300
                  ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
                  : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              {formatClock(secondsLeft)}
            </span>

            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              disabled={submitted}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 font-semibold disabled:opacity-45"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {timerRunning ? 'Pause' : 'Start Exam'}
            </button>

            <button
              type="button"
              onClick={() => resetPaperState(activePaper)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] flex items-center gap-1"
              title="Reset current paper & timer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* 3 Exam Format Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {MODE_LABELS.map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMode(m.id)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs'
                    : 'border-[var(--border-main)] bg-[var(--bg-elevated)] hover:border-[var(--ink-muted)]'
                }`}
              >
                <div
                  className={`text-sm font-grotesk font-bold ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {m.label}
                </div>
                <div className="text-[11px] font-mono text-[var(--ink-muted)] mt-0.5">
                  {m.tag}
                </div>
              </button>
            );
          })}
        </div>

        {/* Paper Set Selector (when multiple papers exist in mode) */}
        {setsForMode.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="font-mono font-semibold text-[var(--ink-muted)]">Paper Set:</span>
            {setsForMode.map((paper) => {
              const isSelected = paper.id === activePaper.id;
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => handleSelectPaper(paper)}
                  className={`px-3 py-1.5 rounded-md border font-semibold transition-colors ${
                    isSelected
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {paper.title.replace(/^60-Min Mid-Term Mock — |^3-Hour End-Term Full Exam — /, '')}
                </button>
              );
            })}
          </div>
        )}

        {/* Exam Instructions Banner */}
        <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
          <span>{activePaper.instructions}</span>
          <span className="font-mono font-bold text-[var(--converged)] shrink-0 tabular-nums">
            Attempted: {attemptedCount}/{activePaper.questions.length} · Max: {activePaper.totalMarks}M
          </span>
        </div>
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {activePaper.questions.map((q) => {
          const isOpen = Boolean(revealedIds[q.id]);
          const numStatus = isNumericMatch(q, numericInputs[q.id]);
          const markVal = awardedMarks[q.id];

          return (
            <article
              key={q.id}
              className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-elevated)] overflow-hidden"
            >
              {/* Card Header Strip */}
              <div className="px-4 py-2.5 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--accent)]">Q{q.qno}</span>
                  <span className="text-[var(--ink-muted)]">&middot;</span>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    Unit {q.unitNum}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--ink-muted)]">
                    {q.source}
                  </span>
                </div>
                <span className="font-bold text-[var(--ink-primary)] tabular-nums">
                  {q.marks} Marks
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-3.5">
                {/* Question Text */}
                <div className="text-[15px] font-medium text-[var(--ink-primary)] leading-relaxed">
                  <RichMathText text={q.prompt} />
                </div>

                {/* Optional Tabular Data */}
                {q.table && (
                  <div className="overflow-x-auto">
                    <table className="w-full max-w-2xl text-center text-xs font-mono tabular-nums border-collapse border border-[var(--border-main)] bg-[var(--bg-surface)]">
                      <thead>
                        <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-main)] text-[var(--ink-primary)]">
                          {q.table.headers.map((h) => (
                            <th key={h} className="px-3 py-1.5 border-r border-[var(--border-subtle)] last:border-r-0 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {q.table.rows.map((r, ri) => (
                          <tr key={ri} className="border-b border-[var(--border-subtle)] last:border-b-0">
                            {r.map((cell, ci) => (
                              <td key={ci} className="px-3 py-1.5 border-r border-[var(--border-subtle)] last:border-r-0">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Answer & Scratchpad Inputs */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
                  <div className={q.kind === 'numerical' ? 'lg:col-span-8' : 'lg:col-span-12'}>
                    <label
                      htmlFor={`scratch-${q.id}`}
                      className="block text-[11px] font-mono font-semibold text-[var(--ink-muted)] mb-1"
                    >
                      Step-by-Step Rough Work / Proof Points (optional scratchpad):
                    </label>
                    <textarea
                      id={`scratch-${q.id}`}
                      rows={2}
                      value={scratchNotes[q.id] || ''}
                      onChange={(e) => {
                        setScratchNotes((prev) => ({ ...prev, [q.id]: e.target.value }));
                        if (!timerRunning && !submitted) setTimerRunning(true);
                      }}
                      placeholder={
                        q.kind === 'numerical'
                          ? 'Jot intermediate iterations, h, slopes, or table diagonal here...'
                          : 'Outline key theorem conditions, steps, and concluding statement...'
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  {q.kind === 'numerical' && (
                    <div className="lg:col-span-4 flex flex-col justify-between">
                      <div>
                        <label
                          htmlFor={`num-${q.id}`}
                          className="block text-[11px] font-mono font-semibold text-[var(--ink-muted)] mb-1"
                        >
                          Final Answer {q.answerHint ? `(${q.answerHint})` : ''}:
                        </label>
                        <input
                          id={`num-${q.id}`}
                          type="text"
                          value={numericInputs[q.id] || ''}
                          onChange={(e) => {
                            setNumericInputs((prev) => ({ ...prev, [q.id]: e.target.value }));
                            if (!timerRunning && !submitted) setTimerRunning(true);
                          }}
                          placeholder="Enter numeric value..."
                          className={`w-full px-3 py-2 rounded-lg border text-sm font-mono font-bold tabular-nums focus:outline-none ${
                            isOpen || submitted
                              ? numStatus === true
                                ? 'border-[var(--converged)] bg-[var(--converged-soft)] text-[var(--converged)]'
                                : numStatus === false
                                ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                                : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                              : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-primary)] focus:border-[var(--accent)]'
                          }`}
                        />
                      </div>

                      {(isOpen || submitted) && numStatus !== null && (
                        <div className="mt-1.5 text-[11px] font-mono font-bold flex items-center gap-1">
                          {numStatus ? (
                            <span className="text-[var(--converged)] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Matches expected value!
                            </span>
                          ) : (
                            <span className="text-[var(--danger)] inline-flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Check working below
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Row: Reveal Full Solution & Self-Mark */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
                  >
                    {isOpen ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                        Hide Solution &amp; Rubric
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
                        Check Step-by-Step Solution
                      </>
                    )}
                  </button>

                  {(isOpen || submitted) && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                      <span className="text-[var(--ink-muted)]">Self-Score:</span>
                      {[0, Number((q.marks / 2).toFixed(2)), q.marks].map((mOpt) => {
                        const chosen = markVal === mOpt;
                        return (
                          <button
                            key={mOpt}
                            type="button"
                            onClick={() =>
                              setAwardedMarks((prev) => ({ ...prev, [q.id]: mOpt }))
                            }
                            className={`px-2 py-0.5 rounded border tabular-nums transition-colors ${
                              chosen
                                ? 'border-[var(--converged)] bg-[var(--converged)] text-white font-bold'
                                : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {mOpt}M
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Revealed Step-by-Step Exam Solution */}
                {isOpen && (
                  <div className="mt-2 p-4 rounded-xl border border-[var(--converged-border)] bg-[var(--bg-surface)] space-y-2.5 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--converged)] uppercase tracking-wider">
                      <BookCheck className="w-4 h-4" />
                      Full-Marks Exam Sheet Solution
                    </div>

                    <div className="px-3 py-2 rounded-lg bg-[var(--formula-bg)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--ink-primary)]">
                      <strong className="font-mono text-[var(--accent)] mr-1.5">Formula:</strong>
                      <RichMathText text={q.modelFormula} />
                    </div>

                    <ol className="space-y-1.5 text-[13px] sm:text-sm text-[var(--ink-secondary)] pl-1">
                      {q.solutionSteps.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="font-mono text-xs font-bold text-[var(--accent)] mt-0.5 shrink-0">
                            {idx + 1}.
                          </span>
                          <span>
                            <RichMathText text={st} />
                          </span>
                        </li>
                      ))}
                    </ol>

                    <div className="pt-2 border-t border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--converged)]">
                      <span className="font-mono uppercase tracking-wider mr-1.5">
                        Final Answer:
                      </span>
                      <RichMathText text={q.finalAnswer} />
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Exam Submission & Scoreboard */}
      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmitExam}
            className="px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-semibold text-sm transition-colors inline-flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4" />
            Submit Paper &amp; Reveal All Solutions
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-4 text-sm font-mono tabular-nums">
            <span className="text-[var(--ink-secondary)]">
              Total Score:{' '}
              <strong className="text-[var(--converged)] text-lg">
                {Number(totalEarned.toFixed(2))} / {activePaper.totalMarks} Marks
              </strong>{' '}
              ({Math.round((totalEarned / activePaper.totalMarks) * 100)}%)
            </span>
            <span className="text-xs font-jakarta text-[var(--ink-secondary)]">
              {totalEarned >= activePaper.totalMarks * 0.75
                ? 'Exam-ready! Strong command across steps & accuracy.'
                : 'Review revealed solutions and re-solve weak numericals without looking.'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
