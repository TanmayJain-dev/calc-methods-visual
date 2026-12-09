'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Flame, RotateCcw, ShieldCheck } from 'lucide-react';
import { solveLinearSystem, solveGaussJordan, solvePowerMethod } from '../lib/numericalEngine';

const DEFAULT_A = [
  [2, 1, -1],
  [-3, -1, 2],
  [-2, 1, 2],
];
const DEFAULT_B = [8, -11, -3];

const SPD_A = [
  [25, 15, -5],
  [15, 18, 0],
  [-5, 0, 11],
];
const SPD_B = [35, 33, 6];

const BREAK_PIVOT_A = [
  [1e-12, 1, 1],
  [1, 1, 2],
  [2, 1, 1],
];
const BREAK_PIVOT_B = [2, 4, 4];

interface LinearAlgebraLabProps {
  initialMode?: 'gauss' | 'gauss-jordan' | 'lu' | 'power';
}

export function LinearAlgebraLab({ initialMode = 'gauss' }: LinearAlgebraLabProps) {
  const [mode, setMode] = useState<'gauss' | 'gauss-jordan' | 'lu' | 'power'>(initialMode);
  const [luVariant, setLuVariant] = useState<'doolittle' | 'crout' | 'cholesky'>('doolittle');
  const [matrixA, setMatrixA] = useState<number[][]>(DEFAULT_A);
  const [vecB, setVecB] = useState<number[]>(DEFAULT_B);
  const [usePivoting, setUsePivoting] = useState<boolean>(true);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  const [powerA, setPowerA] = useState<number[][]>([
    [3, 1],
    [1, 2],
  ]);
  const [powerStep, setPowerStep] = useState<number>(4);
  const powerCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMode(initialMode);
    setActiveStepIdx(0);
  }, [initialMode]);

  const linearResult = useMemo(
    () => solveLinearSystem(matrixA, vecB, usePivoting),
    [matrixA, vecB, usePivoting]
  );

  const gjResult = useMemo(
    () => (mode === 'gauss-jordan' ? solveGaussJordan(matrixA, vecB, usePivoting) : null),
    [mode, matrixA, vecB, usePivoting]
  );

  const powerSteps = useMemo(() => solvePowerMethod(powerA, 8), [powerA]);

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
    const scale = 92;

    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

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
          `λ${powerSteps[i].k} = ${powerSteps[i].lambda.toFixed(4)}   v = [${vec[0].toFixed(3)}, ${vec[1].toFixed(3)}]`,
          16,
          24
        );
      }
    }

    ctx.restore();
  }, [mode, powerSteps, powerStep]);

  const activeSteps = mode === 'gauss-jordan' && gjResult ? gjResult.steps : linearResult.steps;
  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, activeSteps.length - 1));
  const safeStep = activeSteps[safeStepIdx];

  const updateCell = (r: number, c: number, val: string) => {
    if (val === '' || val === '-') return;
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    setMatrixA((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? num : v))));
    setActiveStepIdx(0);
  };

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
            Interactive Matrix &amp; Eigenvalue Studio
          </h3>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
            Edit any cell below to watch row elimination, RREF inversion, LU/Cholesky factors, or eigenvector convergence live.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 text-xs font-mono">
          {([
            ['gauss', 'Gauss Elimination'],
            ['gauss-jordan', 'Gauss-Jordan (RREF)'],
            ['lu', 'LU & Cholesky'],
            ['power', 'Power Method'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key);
                setActiveStepIdx(0);
              }}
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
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
                    setMatrixA(SPD_A);
                    setVecB(SPD_B);
                    setLuVariant('cholesky');
                    setActiveStepIdx(0);
                  }}
                  className="px-2.5 py-1 rounded border border-[var(--converged-border)] bg-[var(--converged-soft)] text-[var(--converged)]"
                >
                  Load Symmetric SPD (Cholesky)
                </button>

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
                  Break It (10⁻¹² Pivot)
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

              {(mode === 'gauss-jordan' ? gjResult?.solution : linearResult.solution) && (
                <div className="text-xs font-mono tabular-nums text-[var(--converged)] font-semibold">
                  Solution x = [
                  {(mode === 'gauss-jordan' ? gjResult?.solution : linearResult.solution)!
                    .map((v) => v.toFixed(4))
                    .join(', ')}
                  ]
                </div>
              )}
            </div>

            {(mode === 'gauss-jordan' ? gjResult?.warning : linearResult.warning) && (
              <div className="px-3.5 py-2.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-mono">
                {mode === 'gauss-jordan' ? gjResult?.warning : linearResult.warning}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] space-y-2.5">
                <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
                  Editable System [A | b]
                </div>
                <div className="space-y-2 overflow-x-auto">
                  {matrixA.map((row, r) => (
                    <div key={r} className="flex items-center gap-2 font-mono text-xs tabular-nums">
                      {row.map((val, c) => (
                        <input
                          key={`${r}-${c}-${val}`}
                          type="number"
                          step="0.5"
                          defaultValue={val}
                          onBlur={(e) => updateCell(r, c, e.target.value)}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          aria-label={`A[${r + 1},${c + 1}]`}
                          className="w-20 px-2 py-1.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-right"
                        />
                      ))}
                      <span className="text-[var(--ink-muted)] px-1">|</span>
                      <input
                        key={`b-${r}-${vecB[r]}`}
                        type="number"
                        step="0.5"
                        defaultValue={vecB[r]}
                        onChange={(e) => {
                          if (e.target.value === '' || e.target.value === '-') return;
                          const num = Number(e.target.value);
                          if (Number.isFinite(num)) {
                            setVecB((prev) => prev.map((bv, bi) => (bi === r ? num : bv)));
                            setActiveStepIdx(0);
                          }
                        }}
                        aria-label={`b[${r + 1}]`}
                        className="w-20 px-2 py-1.5 rounded border border-[var(--accent-border)] bg-[var(--bg-elevated)] text-[var(--accent)] font-semibold text-right"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {(mode === 'gauss' || mode === 'gauss-jordan') && safeStep && (
                <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] space-y-3 overflow-x-auto">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[var(--ink-secondary)]">
                      Step {safeStepIdx + 1} / {activeSteps.length}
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
                          setActiveStepIdx((i) => Math.min(activeSteps.length - 1, i + 1))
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

                  {mode === 'gauss-jordan' && safeStep.inverse && (
                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <div className="text-[11px] font-mono text-[var(--ink-muted)] mb-1">
                        Right-Half Augmented Inverse Block [→ A⁻¹]:
                      </div>
                      <table className="w-full text-right text-xs font-mono tabular-nums">
                        <tbody>
                          {safeStep.inverse.map((row, r) => (
                            <tr key={r}>
                              {row.map((val, c) => (
                                <td key={c} className="py-1 px-1.5 text-[var(--fn-sky)]">
                                  {Math.abs(val) < 1e-10 ? '0.0000' : val.toFixed(4)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {mode === 'lu' && (
                <div className="p-4 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 text-[11px] font-mono">
                      {([
                        ['doolittle', 'Doolittle (lᵢᵢ=1)'],
                        ['crout', 'Crout (uᵢᵢ=1)'],
                        ['cholesky', 'Cholesky (LLᵀ)'],
                      ] as const).map(([v, lbl]) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setLuVariant(v)}
                          className={`px-2 py-1 rounded ${
                            luVariant === v
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                              : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {luVariant === 'cholesky' ? (
                    linearResult.choleskyL ? (
                      <div>
                        <div className="text-xs font-mono font-semibold text-[var(--converged)] mb-2">
                          Cholesky Lower Factor L (A = L·Lᵀ)
                        </div>
                        <table className="w-full text-right text-xs font-mono tabular-nums">
                          <tbody>
                            {linearResult.choleskyL.map((row, r) => (
                              <tr key={r}>
                                {row.map((v, c) => (
                                  <td key={c} className="py-1.5 px-2">
                                    {v.toFixed(4)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-3 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] text-xs font-mono text-[var(--danger)] space-y-2">
                        <p>{linearResult.choleskyError}</p>
                        <p className="text-[var(--ink-secondary)]">
                          Tip: Click &ldquo;Load Symmetric SPD (Cholesky)&rdquo; above to test a valid symmetric positive-definite matrix!
                        </p>
                      </div>
                    )
                  ) : (
                    <>
                      {linearResult.luWarning && (
                        <div className="p-2 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[11px] font-mono text-[var(--danger)]">
                          {linearResult.luWarning}
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs font-mono font-semibold text-[var(--accent)] mb-2">
                            Lower Matrix L ({luVariant === 'doolittle' ? 'lᵢᵢ = 1' : 'Crout'})
                          </div>
                          <table className="w-full text-right text-xs font-mono tabular-nums">
                            <tbody>
                              {(luVariant === 'doolittle' ? linearResult.L : linearResult.croutL).map(
                                (row, r) => (
                                  <tr key={r}>
                                    {row.map((v, c) => (
                                      <td key={c} className="py-1 px-1.5">
                                        {v.toFixed(3)}
                                      </td>
                                    ))}
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                        <div>
                          <div className="text-xs font-mono font-semibold text-[var(--converged)] mb-2">
                            Upper Matrix U ({luVariant === 'crout' ? 'uᵢᵢ = 1' : 'Doolittle'})
                          </div>
                          <table className="w-full text-right text-xs font-mono tabular-nums">
                            <tbody>
                              {(luVariant === 'doolittle' ? linearResult.U : linearResult.croutU).map(
                                (row, r) => (
                                  <tr key={r}>
                                    {row.map((v, c) => (
                                      <td key={c} className="py-1 px-1.5">
                                        {v.toFixed(3)}
                                      </td>
                                    ))}
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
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
                        if (Number.isFinite(v)) {
                          setPowerA((prev) =>
                            prev.map((row, ri) =>
                              row.map((cell, ci) => (ri === r && ci === c ? v : cell))
                            )
                          );
                        }
                      }}
                      aria-label={`Power A[${r + 1},${c + 1}]`}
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
                    <th className="py-1.5 pr-3">Dominant &lambda;ₖ</th>
                    <th className="py-1.5 pr-3">Normalized Vector vₖ</th>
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
