'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Flame, RotateCcw, ShieldCheck } from 'lucide-react';
import { solveLinearSystem, solvePowerMethod } from '../lib/numericalEngine';

const DEFAULT_A = [
  [2, 1, -1],
  [-3, -1, 2],
  [-2, 1, 2],
];
const DEFAULT_B = [8, -11, -3];

const BREAK_PIVOT_A = [
  [1e-12, 1, 1],
  [1, 1, 2],
  [2, 1, 1],
];
const BREAK_PIVOT_B = [2, 4, 4];

interface LinearAlgebraLabProps {
  initialMode?: 'gauss' | 'lu' | 'power';
}

export function LinearAlgebraLab({ initialMode = 'gauss' }: LinearAlgebraLabProps) {
  const [mode, setMode] = useState<'gauss' | 'lu' | 'power'>(initialMode);
  const [matrixA, setMatrixA] = useState<number[][]>(DEFAULT_A);
  const [vecB, setVecB] = useState<number[]>(DEFAULT_B);
  const [usePivoting, setUsePivoting] = useState<boolean>(true);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  // Power Method 2x2 interactive matrix
  const [powerA, setPowerA] = useState<number[][]>([
    [3, 1],
    [1, 2],
  ]);
  const [powerStep, setPowerStep] = useState<number>(4);
  const powerCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const linearResult = useMemo(
    () => solveLinearSystem(matrixA, vecB, usePivoting),
    [matrixA, vecB, usePivoting]
  );

  const powerSteps = useMemo(() => solvePowerMethod(powerA, 8), [powerA]);

  // Draw Power Method 2D eigenvector convergence canvas
  useEffect(() => {
    if (mode !== 'power') return;
    const canvas = powerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const w = canvas.clientWidth || 680;
    const h = canvas.clientHeight || 280;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#0E131B';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 20;
    const scale = 95;

    // Grid & axes
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Unit circle reference
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const count = Math.min(powerStep, powerSteps.length);
    for (let i = 0; i < count; i++) {
      const vec = powerSteps[i].vector;
      const norm = Math.hypot(vec[0], vec[1]) || 1;
      const vx = (vec[0] / norm) * scale;
      const vy = (vec[1] / norm) * scale;
      const isLast = i === count - 1;

      ctx.strokeStyle = isLast ? '#34D399' : 'rgba(251, 146, 60, 0.45)';
      ctx.lineWidth = isLast ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + vx, cy - vy);
      ctx.stroke();

      ctx.fillStyle = isLast ? '#34D399' : '#FB923C';
      ctx.beginPath();
      ctx.arc(cx + vx, cy - vy, isLast ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();

      if (isLast) {
        ctx.fillStyle = '#34D399';
        ctx.font = '12px monospace';
        ctx.fillText(
          `λ_${powerSteps[i].k} = ${powerSteps[i].lambda.toFixed(4)}  v = [${vec[0].toFixed(3)}, ${vec[1].toFixed(3)}]`,
          16,
          24
        );
      }
    }

    ctx.restore();
  }, [mode, powerSteps, powerStep]);

  const safeStep = linearResult.steps[Math.min(activeStepIdx, linearResult.steps.length - 1)];

  const updateCell = (r: number, c: number, val: string) => {
    const num = Number(val);
    if (Number.isNaN(num)) return;
    setMatrixA((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? num : v))));
    setActiveStepIdx(0);
  };

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Header + Sub-Mode Tabs */}
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            Interactive Linear Algebra &amp; Eigenvalue Studio
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Edit any matrix entry live to inspect row elimination, partial pivoting, LU factors, or eigenvector convergence.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 text-xs font-mono">
          {([
            ['gauss', 'Gauss Elimination'],
            ['lu', 'LU Factorization'],
            ['power', 'Power Method'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`px-3 py-1.5 rounded-[4px] transition-colors ${
                mode === key
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 bg-[var(--bg-workspace)] space-y-5">
        {mode !== 'power' ? (
          <>
            {/* Editable 3x3 Augmented Matrix + Pivoting Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink-primary)]">
                  <input
                    type="checkbox"
                    checked={usePivoting}
                    onChange={(e) => {
                      setUsePivoting(e.target.checked);
                      setActiveStepIdx(0);
                    }}
                  />
                  <ShieldCheck className="w-4 h-4 text-[var(--converged)]" />
                  Partial Pivoting
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setMatrixA(BREAK_PIVOT_A);
                    setVecB(BREAK_PIVOT_B);
                    setUsePivoting(false);
                    setActiveStepIdx(0);
                  }}
                  className="px-2.5 py-1 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" />
                  Break with 10⁻¹² Pivot
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMatrixA(DEFAULT_A);
                    setVecB(DEFAULT_B);
                    setUsePivoting(true);
                    setActiveStepIdx(0);
                  }}
                  className="px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              {linearResult.solution && (
                <div className="text-xs font-mono tabular-nums text-[var(--converged)] font-semibold">
                  Solution x = [{linearResult.solution.map((v) => v.toFixed(4)).join(', ')}]
                </div>
              )}
            </div>

            {linearResult.warning && (
              <div className="px-3.5 py-2.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-mono">
                {linearResult.warning}
              </div>
            )}

            {/* Matrix Input Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] space-y-2.5">
                <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
                  Editable System [A | b]
                </div>
                <div className="space-y-2">
                  {matrixA.map((row, r) => (
                    <div key={r} className="flex items-center gap-2 font-mono text-xs tabular-nums">
                      {row.map((val, c) => (
                        <input
                          key={c}
                          type="number"
                          step="0.5"
                          value={val}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          className="w-20 px-2 py-1.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-right"
                        />
                      ))}
                      <span className="text-[var(--ink-muted)] px-1">|</span>
                      <input
                        type="number"
                        step="0.5"
                        value={vecB[r]}
                        onChange={(e) => {
                          const num = Number(e.target.value);
                          if (!Number.isNaN(num)) {
                            setVecB((prev) => prev.map((bv, bi) => (bi === r ? num : bv)));
                            setActiveStepIdx(0);
                          }
                        }}
                        className="w-20 px-2 py-1.5 rounded border border-[var(--accent-border)] bg-[var(--bg-elevated)] text-[var(--accent)] font-semibold text-right"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {mode === 'gauss' && safeStep && (
                <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[var(--ink-secondary)]">
                      Step {activeStepIdx + 1} / {linearResult.steps.length}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                        className="px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveStepIdx((i) => Math.min(linearResult.steps.length - 1, i + 1))
                        }
                        className="px-2.5 py-1 rounded bg-[var(--accent)] text-[var(--accent-ink)] font-medium"
                      >
                        Next Step
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-mono text-[var(--accent)]">{safeStep.description}</p>
                  <table className="w-full text-right text-xs font-mono tabular-nums border-collapse">
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {safeStep.matrix.map((row, r) => (
                        <tr
                          key={r}
                          className={safeStep.pivotRow === r ? 'bg-[var(--converged-soft)]' : ''}
                        >
                          {row.map((val, c) => (
                            <td key={c} className="py-1.5 px-2 text-[var(--ink-primary)]">
                              {Math.abs(val) < 1e-10 ? '0.0000' : val.toFixed(4)}
                            </td>
                          ))}
                          <td className="py-1.5 px-2 border-l border-[var(--border-main)] text-[var(--converged)] font-semibold">
                            {safeStep.rhs[r].toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {mode === 'lu' && (
                <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-mono font-semibold text-[var(--accent)] mb-2">
                      Lower Matrix L (Doolittle)
                    </div>
                    <table className="w-full text-right text-xs font-mono tabular-nums">
                      <tbody>
                        {linearResult.L.map((row, r) => (
                          <tr key={r}>
                            {row.map((v, c) => (
                              <td key={c} className="py-1 px-1.5">
                                {v.toFixed(3)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <div className="text-xs font-mono font-semibold text-[var(--converged)] mb-2">
                      Upper Matrix U
                    </div>
                    <table className="w-full text-right text-xs font-mono tabular-nums">
                      <tbody>
                        {linearResult.U.map((row, r) => (
                          <tr key={r}>
                            {row.map((v, c) => (
                              <td key={c} className="py-1 px-1.5">
                                {v.toFixed(3)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          /* POWER METHOD INTERACTIVE 2D EIGENVECTOR STUDIO */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
              <div className="flex items-center gap-2">
                <span className="text-[var(--ink-secondary)]">2&times;2 Matrix A:</span>
                {[0, 1].map((r) =>
                  [0, 1].map((c) => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      step="0.5"
                      value={powerA[r][c]}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) {
                          setPowerA((prev) =>
                            prev.map((row, ri) => row.map((cell, ci) => (ri === r && ci === c ? v : cell)))
                          );
                        }
                      }}
                      className="w-16 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-right"
                    />
                  ))
                )}
              </div>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                Iteration k = {powerStep}:
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={powerStep}
                  onChange={(e) => setPowerStep(Number(e.target.value))}
                  className="accent-[var(--accent)]"
                />
              </label>
            </div>

            <div className="rounded-md overflow-hidden border border-[var(--plot-border)] bg-[var(--plot-bg)]">
              <canvas ref={powerCanvasRef} className="w-full h-[260px] block" />
            </div>

            <div className="overflow-x-auto rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-3">
              <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                    <th className="py-1.5 pr-3">k</th>
                    <th className="py-1.5 pr-3">Dominant &lambda;_k</th>
                    <th className="py-1.5 pr-3">Normalized Eigenvector v_k</th>
                    <th className="py-1.5">Error |&Delta;&lambda;|</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {powerSteps.slice(0, powerStep).map((s) => (
                    <tr key={s.k}>
                      <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{s.k}</td>
                      <td className="py-1.5 pr-3 text-[var(--converged)] font-semibold">
                        {s.lambda.toFixed(6)}
                      </td>
                      <td className="py-1.5 pr-3">
                        [{s.vector.map((v) => v.toFixed(4)).join(', ')}]
                      </td>
                      <td className="py-1.5 text-[var(--accent)]">{s.error.toExponential(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
