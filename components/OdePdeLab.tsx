'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Flame, Play, Pause, RotateCcw } from 'lucide-react';
import { parseODEFunction, solveODE } from '../lib/numericalEngine';
import { MathView } from './MathView';

interface OdePdeLabProps {
  mode: 'ode' | 'pde';
  topicId?: string;
  defaultExpr?: string;
}

export function OdePdeLab({ mode, topicId, defaultExpr = 'x + y' }: OdePdeLabProps) {
  const [odeExpr, setOdeExpr] = useState<string>(defaultExpr);
  const [stepH, setStepH] = useState<number>(0.2);
  const [y0, setY0] = useState<number>(1.0);
  const [showMultiStep, setShowMultiStep] = useState<boolean>(topicId === 'predictor-corrector');
  const odeCanvasRef = useRef<HTMLCanvasElement>(null);

  const [pdeType, setPdeType] = useState<'heat' | 'wave' | 'laplace'>('heat');
  const [pdeRunning, setPdeRunning] = useState<boolean>(false);
  const [heatR, setHeatR] = useState<number>(0.4);
  const [pdeTick, setPdeTick] = useState<number>(0);
  const pdeCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setOdeExpr(defaultExpr);
    setShowMultiStep(topicId === 'predictor-corrector');
  }, [defaultExpr, topicId]);

  const parsedODE = useMemo(() => parseODEFunction(odeExpr), [odeExpr]);
  const odeTrajectory = useMemo(
    () => (mode === 'ode' && parsedODE.valid ? solveODE(parsedODE, 0, y0, stepH, 10) : []),
    [mode, parsedODE, y0, stepH]
  );

  useEffect(() => {
    if (!pdeRunning || mode !== 'pde') return;
    const timer = setInterval(() => {
      setPdeTick((t) => (t + 1) % 120);
    }, 60);
    return () => clearInterval(timer);
  }, [pdeRunning, mode]);

  useEffect(() => {
    if (mode !== 'ode') return;
    const canvas = odeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 320;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#0E131B';
    ctx.fillRect(0, 0, w, h);

    const xMin = -0.2;
    const xMax = Math.max(2.2, stepH * 10.5);
    const allY = odeTrajectory
      .flatMap((p) => [p.yEuler, p.yHeun, p.yRK4, p.yABM])
      .filter((v) => Math.abs(v) < 50);
    const yMin = Math.min(-1, ...(allY.length ? allY : [0])) - 0.8;
    const yMax = Math.max(3, ...(allY.length ? allY : [2])) + 0.8;

    const mapX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const mapY = (y: number) => ((yMax - y) / (yMax - yMin)) * h;

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, mapY(0));
    ctx.lineTo(w, mapY(0));
    ctx.moveTo(mapX(0), 0);
    ctx.lineTo(mapX(0), h);
    ctx.stroke();

    if (parsedODE.valid) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 14; gx++) {
        for (let gy = 0; gy <= 8; gy++) {
          const sx = xMin + ((gx + 0.5) / 15) * (xMax - xMin);
          const sy = yMin + ((gy + 0.5) / 9) * (yMax - yMin);
          const slope = parsedODE.evaluate(sx, sy);
          if (!Number.isFinite(slope)) continue;
          const angle = Math.atan(slope * ((xMax - xMin) / (yMax - yMin)) * (h / w));
          const len = 10;
          const px = mapX(sx);
          const py = mapY(sy);
          ctx.beginPath();
          ctx.moveTo(px - Math.cos(angle) * len, py + Math.sin(angle) * len);
          ctx.lineTo(px + Math.cos(angle) * len, py - Math.sin(angle) * len);
          ctx.stroke();
        }
      }
    }

    const drawSeries = (
      key: 'yEuler' | 'yHeun' | 'yRK4' | 'yABM' | 'yMilne',
      color: string,
      dash: number[] = []
    ) => {
      if (odeTrajectory.length === 0) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(dash);
      ctx.beginPath();
      odeTrajectory.forEach((p, idx) => {
        const px = mapX(p.x);
        const py = mapY(Math.max(yMin - 5, Math.min(yMax + 5, p[key])));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = color;
      odeTrajectory.forEach((p) => {
        const px = mapX(p.x);
        const py = mapY(Math.max(yMin - 5, Math.min(yMax + 5, p[key])));
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    drawSeries('yEuler', '#FB923C', [5, 4]);
    drawSeries('yHeun', '#38BDF8');
    drawSeries('yRK4', '#34D399');
    if (showMultiStep) {
      drawSeries('yABM', '#E879F9', [2, 3]);
    }

    ctx.restore();
  }, [mode, parsedODE, odeTrajectory, stepH, showMultiStep]);

  useEffect(() => {
    if (mode !== 'pde') return;
    const canvas = pdeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 300;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#0E131B';
    ctx.fillRect(0, 0, w, h);

    if (pdeType === 'heat') {
      const N = 24;
      let u = Array.from({ length: N }, (_, i) =>
        i === 0 || i === N - 1 ? 0 : Math.sin((Math.PI * i) / (N - 1))
      );
      const steps = Math.min(pdeTick, 45);
      for (let t = 0; t < steps; t++) {
        const next = [...u];
        for (let i = 1; i < N - 1; i++) {
          next[i] = u[i] + heatR * (u[i + 1] - 2 * u[i] + u[i - 1]);
        }
        u = next;
      }

      const pad = 40;
      ctx.strokeStyle = heatR > 0.5 ? '#F87171' : '#FB923C';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      u.forEach((val, i) => {
        const px = pad + (i / (N - 1)) * (w - 2 * pad);
        const clamped = Math.max(-1.5, Math.min(2.0, val));
        const py = h - 60 - clamped * 150;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.fillStyle = heatR > 0.5 ? '#F87171' : '#34D399';
      ctx.font = '12px monospace';
      ctx.fillText(
        heatR > 0.5
          ? `UNSTABLE! r = ${heatR.toFixed(2)} > 0.50 violates Bender-Schmidt stability`
          : `Stable Heat Diffusion: r = ${heatR.toFixed(2)} ≤ 0.50  |  Step t = ${steps}`,
        18,
        26
      );
    } else if (pdeType === 'wave') {
      const pad = 40;
      const t = pdeTick * 0.14;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const frac = i / 120;
        const val =
          Math.sin(Math.PI * frac) * Math.cos(t) +
          0.35 * Math.sin(2 * Math.PI * frac) * Math.cos(2 * t);
        const px = pad + frac * (w - 2 * pad);
        const py = h / 2 - val * 95;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.font = '12px monospace';
      ctx.fillText(`Wave Equation u_tt = c² u_xx  |  CFL λ ≤ 1.0  |  t = ${t.toFixed(2)}`, 18, 26);
    } else {
      const G = 12;
      const grid: number[][] = Array.from({ length: G }, (_, r) =>
        Array.from({ length: G }, (_, c) => {
          if (r === 0) return 100;
          if (r === G - 1) return 0;
          if (c === 0 || c === G - 1) return 50;
          return 25;
        })
      );

      const iters = Math.max(1, pdeTick);
      for (let it = 0; it < iters; it++) {
        for (let r = 1; r < G - 1; r++) {
          for (let c = 1; c < G - 1; c++) {
            grid[r][c] = 0.25 * (grid[r - 1][c] + grid[r + 1][c] + grid[r][c - 1] + grid[r][c + 1]);
          }
        }
      }

      const cell = Math.min(20, (h - 56) / G);
      const startX = (w - cell * G) / 2;
      const startY = 38;
      for (let r = 0; r < G; r++) {
        for (let c = 0; c < G; c++) {
          const temp = grid[r][c] / 100;
          const red = Math.round(251 * temp + 14 * (1 - temp));
          const green = Math.round(146 * temp + 116 * (1 - temp));
          const blue = Math.round(60 * temp + 189 * (1 - temp));
          ctx.fillStyle = `rgb(${red},${green},${blue})`;
          ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
        }
      }
      ctx.fillStyle = '#34D399';
      ctx.font = '12px monospace';
      ctx.fillText(
        `Laplace 5-Point Relaxation  |  Top 100°, Sides 50°, Bottom 0°  |  Iter ${iters}`,
        18,
        24
      );
    }

    ctx.restore();
  }, [mode, pdeType, pdeTick, heatR]);

  if (mode === 'pde') {
    return (
      <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              Interactive PDE Grid Simulator
            </h3>
            <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
              Compare Parabolic (Heat), Hyperbolic (Wave), and Elliptic (Laplace) meshes live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 text-xs font-mono">
              {([
                ['heat', 'Heat (Parabolic)'],
                ['wave', 'Wave (Hyperbolic)'],
                ['laplace', 'Laplace (Elliptic)'],
              ] as const).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setPdeType(k);
                    setPdeTick(0);
                  }}
                  className={`px-2.5 py-1 rounded-[4px] ${
                    pdeType === k
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPdeRunning((r) => !r)}
              className="px-3 py-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium flex items-center gap-1"
            >
              {pdeRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {pdeRunning ? 'Pause' : 'Simulate'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPdeTick(0);
                setPdeRunning(false);
              }}
              className="p-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              aria-label="Reset PDE"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-5 bg-[var(--bg-workspace)] space-y-3">
          {pdeType === 'heat' && (
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                Stability ratio r = &alpha;&Delta;t/&Delta;x&sup2; = {heatR.toFixed(2)}:
                <input
                  type="range"
                  min={0.1}
                  max={0.65}
                  step={0.05}
                  value={heatR}
                  onChange={(e) => {
                    setHeatR(Number(e.target.value));
                    setPdeTick(14);
                  }}
                  className="accent-[var(--accent)]"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setHeatR(0.6);
                  setPdeTick(18);
                }}
                className="px-2.5 py-1 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center gap-1"
              >
                <Flame className="w-3.5 h-3.5" /> Break Stability (r = 0.60)
              </button>
            </div>
          )}

          <div className="rounded-md overflow-hidden border border-[var(--plot-border)] bg-[var(--plot-bg)]">
            <canvas ref={pdeCanvasRef} className="w-full h-[300px] block" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              Interactive ODE Slope Field &amp; Method Comparator
            </h3>
            <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
              Compare Euler, Modified Euler (Heun), Classical RK4, and Adams-Bashforth-Moulton / Milne Predictor-Corrector.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-mono text-[var(--ink-secondary)] cursor-pointer px-2.5 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)]">
              <input
                type="checkbox"
                checked={showMultiStep}
                onChange={(e) => setShowMultiStep(e.target.checked)}
              />
              Show Predictor-Corrector
            </label>
            <button
              type="button"
              onClick={() => {
                setOdeExpr('-4*y');
                setY0(1);
                setStepH(0.6);
              }}
              className="px-3 py-1.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5" />
              Break Euler Stability
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 flex items-center gap-2">
            <label htmlFor="ode-input" className="text-xs font-mono font-semibold text-[var(--ink-secondary)] shrink-0">
              dy/dx =
            </label>
            <input
              id="ode-input"
              type="text"
              value={odeExpr}
              onChange={(e) => setOdeExpr(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] font-mono text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="lg:col-span-3 px-3 py-2 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] text-xs text-[var(--formula-ink)] overflow-x-auto">
            {parsedODE.valid ? (
              <MathView math={`\\frac{dy}{dx} = ${parsedODE.tex}`} />
            ) : (
              <span className="text-[var(--danger)] font-mono">{parsedODE.error}</span>
            )}
          </div>
          <div className="lg:col-span-4 flex items-center gap-3 text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
            <label className="flex items-center gap-2">
              h = {stepH.toFixed(2)}:
              <input
                type="range"
                min={0.05}
                max={0.7}
                step={0.05}
                value={stepH}
                onChange={(e) => setStepH(Number(e.target.value))}
                className="accent-[var(--accent)] w-24"
              />
            </label>
            <label className="flex items-center gap-1.5">
              y(0):
              <input
                type="number"
                step="0.5"
                value={y0}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setY0(n);
                }}
                className="w-16 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="p-5 bg-[var(--bg-workspace)] space-y-4">
        <div className="rounded-md overflow-hidden border border-[var(--plot-border)] bg-[var(--plot-bg)]">
          <div className="px-4 py-2 bg-[var(--plot-header)] border-b border-slate-800/80 flex flex-wrap items-center gap-4 text-[11px] font-mono">
            <span className="text-[#FB923C]">&mdash; Euler O(h)</span>
            <span className="text-[#38BDF8]">&mdash; Modified Euler O(h&sup2;)</span>
            <span className="text-[#34D399]">&mdash; Classical RK4 O(h&#8308;)</span>
            {showMultiStep && <span className="text-[#E879F9]">&mdash; Adams-Bashforth-Moulton (PECE)</span>}
          </div>
          <canvas ref={odeCanvasRef} className="w-full h-[300px] block" />
        </div>

        <div className="overflow-x-auto rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
          <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                <th className="py-2 pr-3">n</th>
                <th className="py-2 pr-3">xₙ</th>
                <th className="py-2 pr-3 text-[var(--accent)]">Euler yₙ</th>
                <th className="py-2 pr-3 text-[var(--fn-sky)]">Modified Euler</th>
                <th className="py-2 pr-3 text-[var(--converged)]">RK4</th>
                {showMultiStep && (
                  <>
                    <th className="py-2 pr-3 text-purple-500">ABM Predictor y^(P)</th>
                    <th className="py-2 pr-3 text-purple-400">ABM Corrector y^(C)</th>
                    <th className="py-2 text-[var(--ink-secondary)]">Milne</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {odeTrajectory.slice(0, 8).map((p) => (
                <tr key={p.n}>
                  <td className="py-2 pr-3 text-[var(--ink-muted)]">{p.n}</td>
                  <td className="py-2 pr-3">{p.x.toFixed(3)}</td>
                  <td className="py-2 pr-3">{p.yEuler.toFixed(4)}</td>
                  <td className="py-2 pr-3">{p.yHeun.toFixed(4)}</td>
                  <td className="py-2 pr-3 text-[var(--converged)] font-semibold">
                    {p.yRK4.toFixed(5)}
                  </td>
                  {showMultiStep && (
                    <>
                      <td className="py-2 pr-3 text-[var(--ink-muted)]">
                        {p.yABMPred !== undefined ? p.yABMPred.toFixed(5) : 'RK4 startup'}
                      </td>
                      <td className="py-2 pr-3 text-purple-400 font-semibold">{p.yABM.toFixed(5)}</td>
                      <td className="py-2">{p.yMilne.toFixed(5)}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
