'use client';

import React, { useEffect, useRef } from 'react';

export type HeroDemoMode = 'newton' | 'simpson' | 'rk4';

export interface CanvasTelemetry {
  equation: string;
  metricLabel: string;
  metricValue: string;
  errorLabel: string;
  errorValue: string;
  hint: string;
}

interface ConvergenceCanvasProps {
  mode: HeroDemoMode;
  onTelemetryChange?: (telemetry: CanvasTelemetry) => void;
}

const F_NEWTON = (x: number) => x * x * x - 2 * x - 5;
const DF_NEWTON = (x: number) => 3 * x * x - 2;
const F_SIMPSON = (x: number) => 1 / (1 + x * x);

export function ConvergenceCanvas({ mode, onTelemetryChange }: ConvergenceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerXRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    pointerXRef.current = null;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let startTime = performance.now();
    let lastTelemetryStamp = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const drawGrid = (
      w: number,
      h: number,
      xMin: number,
      xMax: number,
      yMin: number,
      yMax: number,
      toPxX: (x: number) => number,
      toPxY: (y: number) => number,
      xStep: number,
      yStep: number
    ) => {
      ctx.save();
      ctx.lineWidth = 1;

      const xStart = Math.ceil(xMin / xStep) * xStep;
      for (let gx = xStart; gx <= xMax + 1e-6; gx += xStep) {
        const px = toPxX(gx);
        ctx.strokeStyle = Math.abs(gx) < 1e-6 ? 'rgba(148, 163, 184, 0.30)' : 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();
      }

      const yStart = Math.ceil(yMin / yStep) * yStep;
      for (let gy = yStart; gy <= yMax + 1e-6; gy += yStep) {
        const py = toPxY(gy);
        ctx.strokeStyle = Math.abs(gy) < 1e-6 ? 'rgba(148, 163, 184, 0.34)' : 'rgba(148, 163, 184, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }

      // Subtle axis labels
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.textAlign = 'center';
      for (let gx = xStart; gx <= xMax + 1e-6; gx += xStep) {
        if (Math.abs(gx) < 1e-6) continue;
        const px = toPxX(gx);
        const y0 = Math.min(h - 16, Math.max(18, toPxY(0) + 14));
        ctx.fillText(Number(gx.toFixed(1)).toString(), px, y0);
      }
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      resize();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);

      // Clean dark plotting theater background
      ctx.fillStyle = '#080C12';
      ctx.fillRect(0, 0, w, h);

      const elapsed = prefersReduced ? 4.2 : (now - startTime) / 1000;

      if (mode === 'newton') {
        const xMin = 0.5;
        const xMax = 3.35;
        const yMin = -6.5;
        const yMax = 18.5;
        const padX = 28;
        const padY = 24;
        const toPxX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * (w - padX * 2);
        const toPxY = (y: number) => h - padY - ((y - yMin) / (yMax - yMin)) * (h - padY * 2);

        drawGrid(w, h, xMin, xMax, yMin, yMax, toPxX, toPxY, 0.5, 5);

        // Compute iterates from initial guess
        const baseX0 =
          pointerXRef.current !== null
            ? pointerXRef.current
            : prefersReduced
            ? 3.05
            : 2.85 + Math.sin(elapsed * 0.45) * 0.35;

        const pts: number[] = [baseX0];
        let curr = baseX0;
        for (let i = 0; i < 4; i++) {
          const df = DF_NEWTON(curr);
          if (Math.abs(df) < 1e-5) break;
          curr = curr - F_NEWTON(curr) / df;
          pts.push(curr);
        }

        // Draw cubic curve
        ctx.save();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const steps = 160;
        for (let s = 0; s <= steps; s++) {
          const x = xMin + (s / steps) * (xMax - xMin);
          const py = toPxY(F_NEWTON(x));
          if (s === 0) ctx.moveTo(toPxX(x), py);
          else ctx.lineTo(toPxX(x), py);
        }
        ctx.stroke();
        ctx.restore();

        // Cycle progress across 4 iterations cleanly
        const cycle = prefersReduced ? 4 : (elapsed * 0.72) % 4.8;
        const activeSteps = Math.min(pts.length - 1, Math.floor(cycle) + 1);
        const zeroY = toPxY(0);

        for (let i = 0; i < activeSteps; i++) {
          const xk = pts[i];
          const xNext = pts[i + 1];
          const fk = F_NEWTON(xk);
          const frac = i === activeSteps - 1 && !prefersReduced ? Math.min(1, cycle - Math.floor(cycle)) : 1;

          const pxk = toPxX(xk);
          const pyk = toPxY(fk);
          const pxNext = toPxX(xNext);

          // Vertical rise to curve
          ctx.strokeStyle = i === 0 ? 'rgba(251, 146, 60, 0.7)' : 'rgba(251, 146, 60, 0.45)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pxk, zeroY);
          ctx.lineTo(pxk, zeroY + (pyk - zeroY) * Math.min(1, frac * 2.2));
          ctx.stroke();
          ctx.setLineDash([]);

          // Tangent segment from curve down to next axis intercept
          if (frac > 0.35 || i < activeSteps - 1) {
            const tProgress = i === activeSteps - 1 && !prefersReduced ? Math.min(1, (frac - 0.35) / 0.65) : 1;
            const tx = pxk + (pxNext - pxk) * tProgress;
            const ty = pyk + (zeroY - pyk) * tProgress;

            ctx.strokeStyle = i === activeSteps - 1 ? '#FB923C' : 'rgba(251, 146, 60, 0.45)';
            ctx.lineWidth = i === activeSteps - 1 ? 2.2 : 1.5;
            ctx.beginPath();
            ctx.moveTo(pxk, pyk);
            ctx.lineTo(tx, ty);
            ctx.stroke();

            // Endpoint dot
            if (tProgress > 0.95) {
              ctx.fillStyle = i === pts.length - 2 ? '#34D399' : '#FB923C';
              ctx.beginPath();
              ctx.arc(pxNext, zeroY, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Curve contact point
          ctx.fillStyle = i === 0 ? '#FB923C' : '#F8FAFC';
          ctx.beginPath();
          ctx.arc(pxk, pyk, i === 0 ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Exact root beacon at x* = 2.09455
        const rootX = 2.09455148;
        const pRootX = toPxX(rootX);
        const pulse = prefersReduced ? 0.5 : (elapsed * 1.4) % 1;
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.55 * (1 - pulse)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pRootX, zeroY, 6 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(pRootX, zeroY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Label x0 handle on x-axis
        const pX0 = toPxX(baseX0);
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.arc(pX0, zeroY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`x₀=${baseX0.toFixed(2)}`, Math.min(w - 36, Math.max(36, pX0)), zeroY + 18);

        if (now - lastTelemetryStamp > 90 && onTelemetryChange) {
          lastTelemetryStamp = now;
          const idx = Math.min(pts.length - 1, activeSteps);
          const xLatest = pts[idx];
          const err = Math.abs(xLatest - rootX);
          onTelemetryChange({
            equation: 'f(x) = x³ − 2x − 5',
            metricLabel: `x${idx} estimate`,
            metricValue: xLatest.toFixed(4),
            errorLabel: '|x − x*|',
            errorValue: err.toFixed(4),
            hint: 'Drag across curve to move x₀',
          });
        }
      } else if (mode === 'simpson') {
        const xMin = -0.15;
        const xMax = 2.15;
        const yMin = -0.12;
        const yMax = 1.22;
        const padX = 28;
        const padY = 24;
        const toPxX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * (w - padX * 2);
        const toPxY = (y: number) => h - padY - ((y - yMin) / (yMax - yMin)) * (h - padY * 2);

        drawGrid(w, h, xMin, xMax, yMin, yMax, toPxX, toPxY, 0.5, 0.25);

        const a = 0;
        const b = 2;
        const nStrips = 6;
        const hStep = (b - a) / nStrips;
        const zeroY = toPxY(0);
        const revealCount = prefersReduced
          ? nStrips
          : Math.min(nStrips, Math.floor(((elapsed * 1.1) % (nStrips + 2.5)) + 0.6));

        // Shaded parabolic strips
        for (let i = 0; i < revealCount; i++) {
          const x0 = a + i * hStep;
          const x1 = x0 + hStep;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(251, 146, 60, 0.14)';
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(251, 146, 60, 0.45)';
          ctx.lineWidth = 1.2;

          ctx.beginPath();
          ctx.moveTo(toPxX(x0), zeroY);
          const sub = 18;
          for (let s = 0; s <= sub; s++) {
            const xs = x0 + (s / sub) * hStep;
            ctx.lineTo(toPxX(xs), toPxY(F_SIMPSON(xs)));
          }
          ctx.lineTo(toPxX(x1), zeroY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Main smooth curve on top
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let s = 0; s <= 140; s++) {
          const x = xMin + (s / 140) * (xMax - xMin);
          const py = toPxY(F_SIMPSON(x));
          if (s === 0) ctx.moveTo(toPxX(x), py);
          else ctx.lineTo(toPxX(x), py);
        }
        ctx.stroke();

        // Sample nodes
        for (let i = 0; i <= nStrips; i++) {
          const xi = a + i * hStep;
          ctx.fillStyle = i % 2 === 0 ? '#34D399' : '#FB923C';
          ctx.beginPath();
          ctx.arc(toPxX(xi), toPxY(F_SIMPSON(xi)), 4, 0, Math.PI * 2);
          ctx.fill();
        }

        if (now - lastTelemetryStamp > 90 && onTelemetryChange) {
          lastTelemetryStamp = now;
          let sum = F_SIMPSON(a) + F_SIMPSON(b);
          for (let i = 1; i < nStrips; i++) {
            sum += (i % 2 === 0 ? 2 : 4) * F_SIMPSON(a + i * hStep);
          }
          const approx = (hStep / 3) * sum;
          const exact = Math.atan(2);
          onTelemetryChange({
            equation: '∫₀² (1 + x²)⁻¹ dx',
            metricLabel: 'Simpson 1/3 (n=6)',
            metricValue: approx.toFixed(4),
            errorLabel: 'True error',
            errorValue: Math.abs(approx - exact).toFixed(4),
            hint: 'Weights: 1 · 4 · 2 · 4 · 2 · 4 · 1',
          });
        }
      } else {
        // RK4 slope field + integral curve for dy/dx = 0.6x - 0.35y
        const xMin = -0.2;
        const xMax = 3.4;
        const yMin = -0.2;
        const yMax = 3.4;
        const padX = 28;
        const padY = 24;
        const toPxX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * (w - padX * 2);
        const toPxY = (y: number) => h - padY - ((y - yMin) / (yMax - yMin)) * (h - padY * 2);

        drawGrid(w, h, xMin, xMax, yMin, yMax, toPxX, toPxY, 0.5, 0.5);

        const slope = (x: number, y: number) => 0.65 * x - 0.35 * y;

        // Direction field ticks
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = 1.2;
        for (let gx = 0; gx <= 3.2; gx += 0.32) {
          for (let gy = 0.1; gy <= 3.1; gy += 0.32) {
            const m = slope(gx, gy);
            const len = 0.095;
            const ang = Math.atan(m);
            const dx = Math.cos(ang) * len;
            const dy = Math.sin(ang) * len;
            ctx.beginPath();
            ctx.moveTo(toPxX(gx - dx), toPxY(gy - dy));
            ctx.lineTo(toPxX(gx + dx), toPxY(gy + dy));
            ctx.stroke();
          }
        }

        // Compute RK4 path from y(0) = startY
        const startY =
          pointerXRef.current !== null
            ? Math.max(0.2, Math.min(3.0, pointerXRef.current))
            : 2.1;
        const hRk = 0.2;
        const pts: Array<{ x: number; y: number }> = [{ x: 0, y: startY }];
        let cx = 0;
        let cy = startY;
        for (let i = 0; i < 16; i++) {
          const k1 = slope(cx, cy);
          const k2 = slope(cx + hRk / 2, cy + (hRk * k1) / 2);
          const k3 = slope(cx + hRk / 2, cy + (hRk * k2) / 2);
          const k4 = slope(cx + hRk, cy + hRk * k3);
          cy = cy + (hRk / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
          cx = cx + hRk;
          pts.push({ x: cx, y: cy });
        }

        const prog = prefersReduced ? pts.length - 1 : ((elapsed * 4.5) % (pts.length + 3));
        const maxIdx = Math.min(pts.length - 1, Math.floor(prog));

        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= maxIdx; i++) {
          const px = toPxX(pts[i].x);
          const py = toPxY(pts[i].y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        for (let i = 0; i <= maxIdx; i += 2) {
          ctx.fillStyle = i === maxIdx || i === maxIdx - 1 ? '#34D399' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(toPxX(pts[i].x), toPxY(pts[i].y), i === 0 ? 5.5 : 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        if (now - lastTelemetryStamp > 90 && onTelemetryChange) {
          lastTelemetryStamp = now;
          const tail = pts[Math.max(0, maxIdx)];
          onTelemetryChange({
            equation: "y' = 0.65x − 0.35y",
            metricLabel: `y(${tail.x.toFixed(1)}) RK4`,
            metricValue: tail.y.toFixed(4),
            errorLabel: 'Step h',
            errorValue: '0.2000',
            hint: 'Drag vertically to move y(0)',
          });
        }
      }

      ctx.restore();
      if (!prefersReduced) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [mode, onTelemetryChange]);

  const updatePointerValue = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const padX = 28;
    const padY = 24;
    if (mode === 'newton') {
      const relX = Math.max(0.05, Math.min(0.95, (clientX - rect.left - padX) / Math.max(1, rect.width - padX * 2)));
      const xVal = 0.5 + relX * (3.35 - 0.5);
      // Avoid zero-slope stationary point neighborhood near sqrt(2/3)
      const clamped = Math.abs(xVal - 0.8165) < 0.12 ? 1.15 : xVal;
      pointerXRef.current = clamped;
    } else if (mode === 'rk4') {
      const relY = 1 - Math.max(0.05, Math.min(0.95, (clientY - rect.top - padY) / Math.max(1, rect.height - padY * 2)));
      const yVal = 0.2 + relY * 2.8;
      pointerXRef.current = yVal;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updatePointerValue(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        updatePointerValue(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        isDraggingRef.current = false;
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released
        }
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
      }}
      className="w-full h-full block touch-none cursor-crosshair select-none"
      aria-label="Interactive numerical convergence curve preview"
    />
  );
}
