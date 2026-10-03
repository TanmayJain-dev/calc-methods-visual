'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';
import { MathView } from './MathView';

interface VisualizerProps {
  methodId: string;
}

export function InteractiveVisualizer({ methodId }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1000);

  // Common algorithm state
  // Bisection: f(x) = x^3 - 4x - 9 in [2, 3]
  // Newton: f(x) = x^3 - 24, x0 = 3.0
  // Secant: f(x) = x - e^-x, x0=0, x1=1
  // Steepest descent: f(x, y) = 0.5x^2 + 2.5y^2 from (5, 1)
  // Simpson 1/3: 1/(1+x^2) in [0, 1]
  // Romberg: 1/(1+x^2) in [0, 1]
  // Gauss: 1/(1+x^2) in [-1, 1]

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setStep((s) => (s < 5 ? s + 1 : 0));
      }, speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Draw background grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw coordinate axes
    const originX = methodId === 'gaussian-quadrature' || methodId === 'steepest-descent' ? width / 2 : 70;
    const originY = height / 2 + 30;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    // X Axis
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.stroke();
    // Y Axis
    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    if (methodId === 'bisection') {
      // f(x) = x^3 - 4x - 9
      const scaleX = 140;
      const scaleY = 6;
      const f = (x: number) => Math.pow(x, 3) - 4 * x - 9;

      // Draw curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px < width; px++) {
        const xVal = (px - originX) / scaleX + 1.5;
        const yVal = f(xVal);
        const py = originY - yVal * scaleY;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Iterations
      let a = 2.0;
      let b = 3.0;
      for (let i = 0; i <= step; i++) {
        const m = (a + b) / 2;
        const fm = f(m);
        // Highlight active interval
        const pa = originX + (a - 1.5) * scaleX;
        const pb = originX + (b - 1.5) * scaleX;
        const pm = originX + (m - 1.5) * scaleX;

        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.fillRect(pa, 0, pb - pa, height);

        // Draw boundaries
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pa, 0); ctx.lineTo(pa, height);
        ctx.moveTo(pb, 0); ctx.lineTo(pb, height);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw midpoint line
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pm, originY - 100); ctx.lineTo(pm, originY + 100);
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(pm, originY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '11px monospace';
        ctx.fillText(`m=${m.toFixed(4)}`, pm - 24, originY - 10);

        if (i < step) {
          if (f(a) * fm < 0) b = m;
          else a = m;
        }
      }
    } else if (methodId === 'newton-raphson') {
      // f(x) = x^3 - 24
      const scaleX = 90;
      const scaleY = 3.5;
      const f = (x: number) => Math.pow(x, 3) - 24;
      const df = (x: number) => 3 * Math.pow(x, 2);

      // Draw curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px < width; px++) {
        const xVal = (px - originX) / scaleX + 1.8;
        const yVal = f(xVal);
        const py = originY - yVal * scaleY;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      let xCurr = 3.3;
      for (let i = 0; i <= step; i++) {
        const fx = f(xCurr);
        const dfx = df(xCurr);
        const xNext = xCurr - fx / dfx;

        const px = originX + (xCurr - 1.8) * scaleX;
        const py = originY - fx * scaleY;
        const pxNext = originX + (xNext - 1.8) * scaleX;

        // Draw vertical projection to curve
        ctx.strokeStyle = '#94a3b8';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px, originY);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw tangent line to x-axis
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(pxNext, originY);
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(pxNext, originY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '11px monospace';
        ctx.fillText(`x${i + 1}=${xNext.toFixed(4)}`, pxNext - 20, originY + 16);

        xCurr = xNext;
      }
    } else if (methodId === 'steepest-descent') {
      // 2D Contour lines: f(x, y) = 0.5 x^2 + 2.5 y^2
      const cx = originX;
      const cy = originY;

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      for (let c = 5; c <= 35; c += 5) {
        ctx.beginPath();
        const rx = Math.sqrt(2 * c) * 35;
        const ry = Math.sqrt((2 / 5) * c) * 35;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Starting point X0 = (5, 1)
      let pts = [
        { x: 5, y: 1 },
        { x: 3.3333, y: -0.6667 },
        { x: 1.1111, y: 0.2222 },
        { x: 0.7407, y: -0.1481 },
        { x: 0.2469, y: 0.0494 },
        { x: 0.0823, y: -0.0165 },
      ];

      for (let i = 0; i <= Math.min(step, pts.length - 2); i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const px1 = cx + p1.x * 35;
        const py1 = cy - p1.y * 35;
        const px2 = cx + p2.x * 35;
        const py2 = cy - p2.y * 35;

        // Draw orthogonal step
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px1, py1);
        ctx.lineTo(px2, py2);
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(px1, py1, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '10px monospace';
        ctx.fillText(`X${i}(${p1.x.toFixed(2)},${p1.y.toFixed(2)})`, px1 + 6, py1 - 6);
      }
    } else {
      // Default: Quadrature / Curve Slices (Simpson / Trapezoidal / Gauss)
      const scaleX = 220;
      const scaleY = 140;
      const f = (x: number) => 1 / (1 + x * x);

      // Shaded area
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      for (let px = originX; px <= originX + scaleX; px++) {
        const xVal = (px - originX) / scaleX;
        const py = originY - f(xVal) * scaleY;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(originX + scaleX, originY);
      ctx.closePath();
      ctx.fill();

      // Curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = 0; px < width; px++) {
        const xVal = (px - originX) / scaleX;
        const py = originY - f(xVal) * scaleY;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Slices depending on step
      const nIntervals = Math.max(2, (step + 1) * 2);
      const h = 1.0 / nIntervals;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;

      for (let i = 0; i <= nIntervals; i++) {
        const xi = i * h;
        const pxi = originX + xi * scaleX;
        const pyi = originY - f(xi) * scaleY;

        ctx.beginPath();
        ctx.moveTo(pxi, originY);
        ctx.lineTo(pxi, pyi);
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(pxi, pyi, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px monospace';
      ctx.fillText(`Intervals n = ${nIntervals}, Step h = ${h.toFixed(3)}`, originX + 10, originY - 120);
    }
  }, [methodId, step]);

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            60 FPS Geometric Canvas Sandbox
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Step through iterations to watch intermediate projections and interval reductions live.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-200 transition"
            title="Step Back"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-3 py-1.5 rounded-lg border border-sky-500/30 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-medium text-xs flex items-center gap-1.5 transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Auto Play'}
          </button>
          <button
            onClick={() => setStep((s) => Math.min(5, s + 1))}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-200 transition"
            title="Next Step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setStep(0);
              setIsPlaying(false);
            }}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 border border-white/5">
            Iteration: {step}
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-lg border border-white/5 bg-[#090d16]">
        <canvas
          ref={canvasRef}
          width={720}
          height={320}
          className="w-full h-[280px] sm:h-[320px] object-cover block"
        />
      </div>

      {/* Live Iteration Metrics */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
        <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-white/5">
          <span className="text-zinc-500 block mb-0.5">Current Step</span>
          <span className="text-white font-medium">Iteration {step}</span>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-white/5">
          <span className="text-zinc-500 block mb-0.5">Convergence Rate</span>
          <span className="text-emerald-400 font-medium">Optimal Order</span>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-white/5">
          <span className="text-zinc-500 block mb-0.5">Exam Rounding</span>
          <span className="text-sky-300 font-medium">4 Decimal Places</span>
        </div>
        <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-white/5">
          <span className="text-zinc-500 block mb-0.5">Active Precision</span>
          <span className="text-amber-300 font-medium">IEEE 754 64-bit</span>
        </div>
      </div>
    </div>
  );
}
