'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Flame,
  Sparkles,
  GitCompare,
  Move,
} from 'lucide-react';
import { MethodTopic } from '../lib/methodsData';
import {
  parseUserFunction,
  recommendMethodsForEquation,
  solveBisection,
  solveNewtonRaphson,
  solveSecant,
  solveQuadrature,
  evalLagrange,
  computeNaturalCubicSpline,
  evalNaturalCubicSpline,
  Point2D,
} from '../lib/numericalEngine';
import { MathView } from './MathView';
import { RichMathText } from './RichMathText';

interface InteractiveVisualizerProps {
  topic: MethodTopic;
  onSelectTopic?: (topicId: string) => void;
}

const DEFAULT_INTERP_POINTS: Point2D[] = [
  { x: -1.0, y: 0.0385 },
  { x: -0.6, y: 0.1 },
  { x: -0.2, y: 0.5 },
  { x: 0.2, y: 0.5 },
  { x: 0.6, y: 0.1 },
  { x: 1.0, y: 0.0385 },
];

export function InteractiveVisualizer({ topic, onSelectTopic }: InteractiveVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Expression & parameters
  const [expr, setExpr] = useState<string>(topic.defaultExpr || 'x^3 - 2*x - 5');
  const [step, setStep] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [raceMode, setRaceMode] = useState<boolean>(false);

  // Root / Quadrature parameters
  const [paramA, setParamA] = useState<number>(topic.id === 'bisection' ? 2.0 : 0.0);
  const [paramB, setParamB] = useState<number>(topic.id === 'bisection' ? 3.0 : 1.0);
  const [seedX0, setSeedX0] = useState<number>(2.5);
  const [seedX1, setSeedX1] = useState<number>(1.0);
  const [quadN, setQuadN] = useState<number>(4);
  const [taylorDegree, setTaylorDegree] = useState<number>(3);

  // Interpolation knots (draggable on canvas!)
  const [knots, setKnots] = useState<Point2D[]>(DEFAULT_INTERP_POINTS);
  const [showSpline, setShowSpline] = useState<boolean>(true);
  const [showLagrange, setShowLagrange] = useState<boolean>(true);

  // Desmos-style Viewport (pan + zoom)
  const [view, setView] = useState({ xMin: -2.0, xMax: 4.5, yMin: -6.0, yMax: 8.0 });
  const [hoverCoords, setHoverCoords] = useState<Point2D | null>(null);
  const dragStateRef = useRef<{
    mode: 'none' | 'pan' | 'x0' | 'a' | 'b' | 'knot';
    knotIdx?: number;
    startX: number;
    startY: number;
    origView: { xMin: number; xMax: number; yMin: number; yMax: number };
  }>({ mode: 'none', startX: 0, startY: 0, origView: { xMin: -2, xMax: 4.5, yMin: -6, yMax: 8 } });

  // Reset defaults cleanly whenever active topic changes
  useEffect(() => {
    setIsPlaying(false);
    setHoveredRow(null);
    setRaceMode(false);
    setExpr(topic.defaultExpr || 'x^3 - 2*x - 5');

    if (topic.id === 'bisection') {
      setParamA(2.0);
      setParamB(3.0);
      setStep(4);
      setView({ xMin: 0.5, xMax: 4.0, yMin: -12, yMax: 10 });
    } else if (topic.id === 'newton-raphson') {
      setSeedX0(2.8);
      setStep(4);
      setView({ xMin: -1.0, xMax: 4.0, yMin: -8, yMax: 12 });
    } else if (topic.id === 'secant') {
      setSeedX0(0.0);
      setSeedX1(1.0);
      setStep(4);
      setView({ xMin: -0.5, xMax: 2.0, yMin: -1.5, yMax: 1.8 });
    } else if (topic.visualizerType === 'desmos-quadrature') {
      setParamA(0.0);
      setParamB(1.0);
      setQuadN(4);
      setStep(4);
      setView({ xMin: -0.4, xMax: 1.6, yMin: -0.3, yMax: 1.4 });
    } else if (topic.visualizerType === 'desmos-interp') {
      setKnots(DEFAULT_INTERP_POINTS);
      setShowLagrange(true);
      setShowSpline(true);
      setView({ xMin: -1.35, xMax: 1.35, yMin: -0.45, yMax: 1.35 });
    } else if (topic.visualizerType === 'taylor-error') {
      setTaylorDegree(3);
      setView({ xMin: -4.0, xMax: 4.0, yMin: -2.2, yMax: 2.2 });
    } else if (topic.visualizerType === 'optimization') {
      setStep(4);
      setView({ xMin: -6, xMax: 6, yMin: -3.5, yMax: 3.5 });
    }
  }, [topic.id, topic.defaultExpr, topic.visualizerType]);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((s) => (s < 7 ? s + 1 : 0));
    }, 850);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const parsedFn = useMemo(() => parseUserFunction(expr), [expr]);
  const recommendations = useMemo(
    () =>
      topic.visualizerType === 'desmos-root'
        ? recommendMethodsForEquation(parsedFn, view.xMin, view.xMax)
        : { brackets: [], recommendations: [] },
    [parsedFn, topic.visualizerType, view.xMin, view.xMax]
  );

  // Live Numerical Solutions
  const bisectionResult = useMemo(
    () =>
      topic.id === 'bisection' || raceMode
        ? solveBisection(parsedFn, paramA, paramB, 10)
        : null,
    [parsedFn, paramA, paramB, topic.id, raceMode]
  );

  const newtonResult = useMemo(
    () =>
      topic.id === 'newton-raphson' || raceMode
        ? solveNewtonRaphson(parsedFn, seedX0, 8)
        : null,
    [parsedFn, seedX0, topic.id, raceMode]
  );

  const secantResult = useMemo(
    () => (topic.id === 'secant' ? solveSecant(parsedFn, seedX0, seedX1, 8) : null),
    [parsedFn, seedX0, seedX1, topic.id]
  );

  const quadResult = useMemo(
    () =>
      topic.visualizerType === 'desmos-quadrature' && parsedFn.valid
        ? solveQuadrature(parsedFn, paramA, paramB, quadN)
        : null,
    [parsedFn, paramA, paramB, quadN, topic.visualizerType]
  );

  const splineSegments = useMemo(
    () => (topic.visualizerType === 'desmos-interp' ? computeNaturalCubicSpline(knots) : []),
    [knots, topic.visualizerType]
  );

  // Coordinate conversions
  const toScreen = (x: number, y: number, w: number, h: number) => ({
    px: ((x - view.xMin) / (view.xMax - view.xMin)) * w,
    py: ((view.yMax - y) / (view.yMax - view.yMin)) * h,
  });

  const toWorld = (px: number, py: number, w: number, h: number): Point2D => ({
    x: view.xMin + (px / w) * (view.xMax - view.xMin),
    y: view.yMax - (py / h) * (view.yMax - view.yMin),
  });

  // Apply "Break It" preset
  const handleBreakIt = () => {
    if (!topic.breakPreset) return;
    setExpr(topic.breakPreset.expr);
    if (topic.breakPreset.a !== undefined) setParamA(topic.breakPreset.a);
    if (topic.breakPreset.b !== undefined) setParamB(topic.breakPreset.b);
    if (topic.breakPreset.x0 !== undefined) setSeedX0(topic.breakPreset.x0);
    if (topic.breakPreset.x1 !== undefined) setSeedX1(topic.breakPreset.x1);
    setStep(5);
    setView({ xMin: -2.5, xMax: 4.5, yMin: -6, yMax: 8 });
  };

  // Pointer interactions (Desmos pan + draggable handles)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    // Check draggable knots in Interpolation mode
    if (topic.visualizerType === 'desmos-interp') {
      for (let i = 0; i < knots.length; i++) {
        const s = toScreen(knots[i].x, knots[i].y, w, h);
        if (Math.hypot(px - s.px, py - s.py) < 14) {
          dragStateRef.current = { mode: 'knot', knotIdx: i, startX: px, startY: py, origView: { ...view } };
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
    }

    // Check draggable x0 handle in Newton / Secant
    if (topic.id === 'newton-raphson' || topic.id === 'secant') {
      const s = toScreen(seedX0, 0, w, h);
      if (Math.hypot(px - s.px, py - s.py) < 15) {
        dragStateRef.current = { mode: 'x0', startX: px, startY: py, origView: { ...view } };
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Check draggable [a, b] handles in Bisection / Quadrature
    if (topic.id === 'bisection' || topic.visualizerType === 'desmos-quadrature') {
      const sa = toScreen(paramA, 0, w, h);
      const sb = toScreen(paramB, 0, w, h);
      if (Math.hypot(px - sa.px, py - sa.py) < 14) {
        dragStateRef.current = { mode: 'a', startX: px, startY: py, origView: { ...view } };
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (Math.hypot(px - sb.px, py - sb.py) < 14) {
        dragStateRef.current = { mode: 'b', startX: px, startY: py, origView: { ...view } };
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Default: smooth Desmos pan
    dragStateRef.current = { mode: 'pan', startX: px, startY: py, origView: { ...view } };
    canvas.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    const world = toWorld(px, py, w, h);
    setHoverCoords(world);

    const ds = dragStateRef.current;
    if (ds.mode === 'none') return;

    if (ds.mode === 'pan') {
      const dxWorld = ((px - ds.startX) / w) * (ds.origView.xMax - ds.origView.xMin);
      const dyWorld = ((py - ds.startY) / h) * (ds.origView.yMax - ds.origView.yMin);
      setView({
        xMin: ds.origView.xMin - dxWorld,
        xMax: ds.origView.xMax - dxWorld,
        yMin: ds.origView.yMin + dyWorld,
        yMax: ds.origView.yMax + dyWorld,
      });
    } else if (ds.mode === 'x0') {
      setSeedX0(Number(world.x.toFixed(2)));
    } else if (ds.mode === 'a') {
      setParamA(Number(world.x.toFixed(2)));
    } else if (ds.mode === 'b') {
      setParamB(Number(world.x.toFixed(2)));
    } else if (ds.mode === 'knot' && ds.knotIdx !== undefined) {
      setKnots((prev) =>
        prev.map((pt, idx) =>
          idx === ds.knotIdx
            ? { x: Number(world.x.toFixed(2)), y: Number(world.y.toFixed(3)) }
            : pt
        )
      );
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.mode = 'none';
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const world = toWorld(px, py, rect.width, rect.height);
    const factor = e.deltaY > 0 ? 1.12 : 0.89;
    setView((v) => ({
      xMin: world.x + (v.xMin - world.x) * factor,
      xMax: world.x + (v.xMax - world.x) * factor,
      yMin: world.y + (v.yMin - world.y) * factor,
      yMax: world.y + (v.yMax - world.y) * factor,
    }));
  };

  const zoomBy = (factor: number) => {
    setView((v) => {
      const cx = (v.xMin + v.xMax) / 2;
      const cy = (v.yMin + v.yMax) / 2;
      return {
        xMin: cx + (v.xMin - cx) * factor,
        xMax: cx + (v.xMax - cx) * factor,
        yMin: cy + (v.yMin - cy) * factor,
        yMax: cy + (v.yMax - cy) * factor,
      };
    });
  };

  /* ==================== 60 FPS CANVAS RENDER LOOP ==================== */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const width = canvas.clientWidth || 760;
    const height = canvas.clientHeight || 360;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Inset Chalkboard Canvas (#0E131B)
    ctx.fillStyle = '#0E131B';
    ctx.fillRect(0, 0, width, height);

    const mapX = (x: number) => ((x - view.xMin) / (view.xMax - view.xMin)) * width;
    const mapY = (y: number) => ((view.yMax - y) / (view.yMax - view.yMin)) * height;

    // Adaptive Desmos-style Gridlines
    const niceStep = (range: number) => {
      const raw = range / 8;
      const pow10 = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, raw))));
      const norm = raw / pow10;
      if (norm < 1.5) return pow10;
      if (norm < 3.5) return 2 * pow10;
      if (norm < 7.5) return 5 * pow10;
      return 10 * pow10;
    };

    const stepX = niceStep(view.xMax - view.xMin);
    const stepY = niceStep(view.yMax - view.yMin);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748B';
    ctx.font = '10px monospace';

    const startGridX = Math.ceil(view.xMin / stepX) * stepX;
    for (let gx = startGridX; gx <= view.xMax; gx += stepX) {
      const px = mapX(gx);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
      if (Math.abs(gx) > 1e-9) {
        const axisY = Math.min(Math.max(mapY(0), 14), height - 16);
        ctx.fillText(Number(gx.toFixed(2)).toString(), px + 3, axisY + 12);
      }
    }

    const startGridY = Math.ceil(view.yMin / stepY) * stepY;
    for (let gy = startGridY; gy <= view.yMax; gy += stepY) {
      const py = mapY(gy);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
      if (Math.abs(gy) > 1e-9) {
        const axisX = Math.min(Math.max(mapX(0), 6), width - 34);
        ctx.fillText(Number(gy.toFixed(2)).toString(), axisX + 5, py - 3);
      }
    }

    // Main Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    const xAxisY = mapY(0);
    const yAxisX = mapX(0);
    if (xAxisY >= 0 && xAxisY <= height) {
      ctx.beginPath();
      ctx.moveTo(0, xAxisY);
      ctx.lineTo(width, xAxisY);
      ctx.stroke();
    }
    if (yAxisX >= 0 && yAxisX <= width) {
      ctx.beginPath();
      ctx.moveTo(yAxisX, 0);
      ctx.lineTo(yAxisX, height);
      ctx.stroke();
    }

    // Helper: draw smooth curve
    const drawCurve = (fn: (x: number) => number, color: string, lw = 2.4, dash: number[] = []) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let penDown = false;
      const samples = Math.min(600, Math.floor(width * 1.2));
      for (let i = 0; i <= samples; i++) {
        const x = view.xMin + (i / samples) * (view.xMax - view.xMin);
        const y = fn(x);
        if (!Number.isFinite(y) || Math.abs(y) > 1e5) {
          penDown = false;
          continue;
        }
        const px = mapX(x);
        const py = mapY(y);
        if (!penDown) {
          ctx.moveTo(px, py);
          penDown = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    /* --- MODE 1: TAYLOR SERIES & ERROR --- */
    if (topic.visualizerType === 'taylor-error') {
      if (parsedFn.valid) drawCurve(parsedFn.evaluate, '#38BDF8', 2.6);
      // Taylor approximation around a = 0 for sin(x) or 1 - cos(x)
      const taylorSin = (x: number, deg: number) => {
        let sum = 0;
        let fact = 1;
        for (let k = 0; k <= deg; k++) {
          if (k > 0) fact *= k;
          if (k % 2 === 1) {
            const sign = ((k - 1) / 2) % 2 === 0 ? 1 : -1;
            sum += (sign * Math.pow(x, k)) / fact;
          }
        }
        return sum;
      };
      const taylorOneMinusCos = (x: number, deg: number) => {
        let sum = 0;
        let fact = 1;
        for (let k = 1; k <= deg; k++) {
          fact *= k;
          if (k % 2 === 0) {
            const sign = (k / 2) % 2 === 1 ? 1 : -1;
            sum += (sign * Math.pow(x, k)) / fact;
          }
        }
        return sum;
      };
      const approxFn =
        topic.id === 'ieee754-errors'
          ? (x: number) => taylorOneMinusCos(x, Math.max(2, taylorDegree))
          : (x: number) => taylorSin(x, taylorDegree);

      drawCurve(approxFn, '#FB923C', 2, [6, 4]);
      ctx.fillStyle = '#FB923C';
      ctx.font = '11px monospace';
      ctx.fillText(`Taylor Polynomial P_${taylorDegree}(x)`, 14, 22);
    }

    /* --- MODE 2: ROOT FINDING (BISECTION / NEWTON / SECANT + RACE) --- */
    if (topic.visualizerType === 'desmos-root' && parsedFn.valid) {
      drawCurve(parsedFn.evaluate, '#38BDF8', 2.6);

      // Draw Bisection overlays
      if (bisectionResult && bisectionResult.steps.length > 0) {
        const visibleCount = Math.min(step + 1, bisectionResult.steps.length);
        for (let i = 0; i < visibleCount; i++) {
          const s = bisectionResult.steps[i];
          const isFocus = hoveredRow !== null ? hoveredRow === i : i === visibleCount - 1;
          const pa = mapX(s.a);
          const pb = mapX(s.b);
          const pm = mapX(s.m);

          if (isFocus) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.13)';
            ctx.fillRect(pa, 0, pb - pa, height);
            ctx.strokeStyle = '#FB923C';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(pa, 0);
            ctx.lineTo(pa, height);
            ctx.moveTo(pb, 0);
            ctx.lineTo(pb, height);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.fillStyle = isFocus ? '#34D399' : 'rgba(52, 211, 153, 0.45)';
          ctx.beginPath();
          ctx.arc(pm, xAxisY, isFocus ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();

          if (isFocus) {
            ctx.fillStyle = '#34D399';
            ctx.font = '11px monospace';
            ctx.fillText(`m_${s.n} = ${s.m.toFixed(4)}`, pm + 8, xAxisY - 10);
          }
        }
      }

      // Draw Newton-Raphson tangents
      if (newtonResult && newtonResult.steps.length > 0) {
        const visibleCount = Math.min(step + 1, newtonResult.steps.length);
        for (let i = 0; i < visibleCount; i++) {
          const s = newtonResult.steps[i];
          const isFocus = hoveredRow !== null ? hoveredRow === i : i === visibleCount - 1;
          const px = mapX(s.xn);
          const py = mapY(s.fxn);
          const pxNext = mapX(s.xNext);

          // Vertical projection
          ctx.strokeStyle = isFocus ? 'rgba(148,163,184,0.75)' : 'rgba(148,163,184,0.25)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(px, xAxisY);
          ctx.lineTo(px, py);
          ctx.stroke();

          // Tangent line
          ctx.strokeStyle = isFocus ? '#FB923C' : 'rgba(251, 146, 60, 0.35)';
          ctx.lineWidth = isFocus ? 2.2 : 1.2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(pxNext, xAxisY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#FB923C';
          ctx.beginPath();
          ctx.arc(px, py, isFocus ? 5 : 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(pxNext, xAxisY, isFocus ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();

          if (isFocus) {
            ctx.fillStyle = '#34D399';
            ctx.font = '11px monospace';
            ctx.fillText(`x_${s.n + 1} = ${s.xNext.toFixed(5)}`, pxNext + 8, xAxisY + 16);
          }
        }
      }

      // Draw Secant chords
      if (secantResult && secantResult.steps.length > 0) {
        const visibleCount = Math.min(step + 1, secantResult.steps.length);
        for (let i = 0; i < visibleCount; i++) {
          const s = secantResult.steps[i];
          const isFocus = hoveredRow !== null ? hoveredRow === i : i === visibleCount - 1;
          const p0x = mapX(s.xPrev);
          const p0y = mapY(s.fPrev);
          const p1x = mapX(s.xCurr);
          const p1y = mapY(s.fCurr);
          const p2x = mapX(s.xNext);

          ctx.strokeStyle = isFocus ? '#FB923C' : 'rgba(251, 146, 60, 0.35)';
          ctx.lineWidth = isFocus ? 2 : 1;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.lineTo(p2x, xAxisY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(p2x, xAxisY, isFocus ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draggable Handles on X-axis
      if (topic.id === 'newton-raphson' || topic.id === 'secant') {
        const sx0 = mapX(seedX0);
        ctx.fillStyle = '#FB923C';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx0, xAxisY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '10px monospace';
        ctx.fillText(`drag x₀=${seedX0.toFixed(2)}`, sx0 - 26, xAxisY - 12);
      }

      if (topic.id === 'bisection') {
        for (const [val, lbl] of [
          [paramA, 'a'],
          [paramB, 'b'],
        ] as [number, string][]) {
          const sx = mapX(val);
          ctx.fillStyle = '#FB923C';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, xAxisY, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#F8FAFC';
          ctx.font = '10px monospace';
          ctx.fillText(`${lbl}=${val.toFixed(2)}`, sx - 16, xAxisY + 22);
        }
      }
    }

    /* --- MODE 3: QUADRATURE & ROMBERG --- */
    if (topic.visualizerType === 'desmos-quadrature' && parsedFn.valid) {
      const a = Math.min(paramA, paramB);
      const b = Math.max(paramA, paramB);
      const h = (b - a) / quadN;

      // Shaded area
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.moveTo(mapX(a), xAxisY);
      for (let i = 0; i <= 120; i++) {
        const x = a + (i / 120) * (b - a);
        ctx.lineTo(mapX(x), mapY(parsedFn.evaluate(x)));
      }
      ctx.lineTo(mapX(b), xAxisY);
      ctx.closePath();
      ctx.fill();

      drawCurve(parsedFn.evaluate, '#38BDF8', 2.6);

      // Draw slices or Gauss nodes
      if (topic.id === 'gaussian-quadrature') {
        const mid = (a + b) / 2;
        const half = (b - a) / 2;
        const nodes = [-1 / Math.sqrt(3), 1 / Math.sqrt(3)].map((t) => mid + half * t);
        nodes.forEach((nx, i) => {
          const ny = parsedFn.evaluate(nx);
          ctx.strokeStyle = '#FB923C';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(mapX(nx), xAxisY);
          ctx.lineTo(mapX(nx), mapY(ny));
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(mapX(nx), mapY(ny), 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#34D399';
          ctx.font = '11px monospace';
          ctx.fillText(`G${i + 1}(${nx.toFixed(3)})`, mapX(nx) - 24, mapY(ny) - 10);
        });
      } else {
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 1.4;
        for (let i = 0; i <= quadN; i++) {
          const xi = a + i * h;
          const yi = parsedFn.evaluate(xi);
          ctx.beginPath();
          ctx.moveTo(mapX(xi), xAxisY);
          ctx.lineTo(mapX(xi), mapY(yi));
          ctx.stroke();

          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(mapX(xi), mapY(yi), 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    /* --- MODE 4: INTERPOLATION & SPLINES (RUNGE VS CUBIC SPLINE) --- */
    if (topic.visualizerType === 'desmos-interp') {
      if (parsedFn.valid) drawCurve(parsedFn.evaluate, 'rgba(148,163,184,0.45)', 1.5, [4, 4]);
      if (showLagrange) {
        drawCurve((x) => evalLagrange(knots, x), '#FB923C', 2.2);
      }
      if (showSpline && splineSegments.length > 0) {
        drawCurve((x) => evalNaturalCubicSpline(splineSegments, x), '#34D399', 2.5);
      }

      // Draggable Knots
      knots.forEach((pt, idx) => {
        const px = mapX(pt.x);
        const py = mapY(pt.y);
        ctx.fillStyle = '#38BDF8';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '10px monospace';
        ctx.fillText(`P${idx}`, px + 8, py - 6);
      });
    }

    /* --- MODE 5: 2D OPTIMIZATION (STEEPEST DESCENT CONTOURS) --- */
    if (topic.visualizerType === 'optimization') {
      const cx = mapX(0);
      const cy = mapY(0);
      const pxPerUnitX = width / (view.xMax - view.xMin);
      const pxPerUnitY = height / (view.yMax - view.yMin);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.3;
      for (let c = 2; c <= 20; c += 3) {
        const rx = Math.sqrt(2 * c) * pxPerUnitX;
        const ry = Math.sqrt((2 / 5) * c) * pxPerUnitY;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const pts = [
        { x: 5, y: 1 },
        { x: 3.3333, y: -0.6667 },
        { x: 1.1111, y: 0.2222 },
        { x: 0.7407, y: -0.1481 },
        { x: 0.2469, y: 0.0494 },
        { x: 0.0823, y: -0.0165 },
        { x: 0.0274, y: 0.0055 },
      ];

      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      const maxIdx = Math.min(step, pts.length - 2);
      for (let i = 0; i <= maxIdx; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        ctx.strokeStyle = i === maxIdx ? '#FB923C' : 'rgba(251, 146, 60, 0.55)';
        ctx.lineWidth = i === maxIdx ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(mapX(p1.x), mapY(p1.y));
        ctx.lineTo(mapX(p2.x), mapY(p2.y));
        ctx.stroke();

        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(mapX(p1.x), mapY(p1.y), 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hover Crosshair
    if (hoverCoords) {
      const hx = mapX(hoverCoords.x);
      const hy = mapY(hoverCoords.y);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, 0);
      ctx.lineTo(hx, height);
      ctx.moveTo(0, hy);
      ctx.lineTo(width, hy);
      ctx.stroke();
    }

    ctx.restore();
  }, [
    view,
    parsedFn,
    topic.id,
    topic.visualizerType,
    step,
    hoveredRow,
    bisectionResult,
    newtonResult,
    secantResult,
    paramA,
    paramB,
    seedX0,
    quadN,
    taylorDegree,
    knots,
    showLagrange,
    showSpline,
    splineSegments,
    hoverCoords,
  ]);

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Interactive Expression & Controls Bar */}
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
              Interactive Desmos-Style Sandbox
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 flex items-center gap-1.5">
              <Move className="w-3 h-3" />
              Drag to pan, scroll to zoom, and drag orange points directly on the graph.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {topic.breakPreset && (
              <button
                type="button"
                onClick={handleBreakIt}
                className="px-3 py-1.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] hover:opacity-90 text-xs font-mono font-medium flex items-center gap-1.5 transition-opacity"
                title={topic.breakPreset.description}
              >
                <Flame className="w-3.5 h-3.5" />
                Break It
              </button>
            )}

            {topic.visualizerType === 'desmos-root' && (
              <button
                type="button"
                onClick={() => setRaceMode((r) => !r)}
                className={`px-3 py-1.5 rounded-md border text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  raceMode
                    ? 'border-[var(--converged)] bg-[var(--converged-soft)] text-[var(--converged)]'
                    : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                {raceMode ? 'Racing: Bisection vs Newton' : 'Race Methods'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="p-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              aria-label="Step Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => (s < 7 ? s + 1 : 0))}
              className="px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-medium text-xs transition-colors flex items-center gap-1"
            >
              Step (n &rarr; n+1)
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-2.5 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-xs font-medium flex items-center gap-1"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Auto'}
            </button>
          </div>
        </div>

        {/* Arbitrary Equation Input + Live KaTeX Preview */}
        {topic.visualizerType !== 'optimization' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-6 flex items-center gap-2">
              <label
                htmlFor="equation-input"
                className="text-xs font-mono font-semibold text-[var(--ink-secondary)] shrink-0"
              >
                f(x) =
              </label>
              <input
                id="equation-input"
                type="text"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                placeholder="e.g. x^3 - 2*x - 5 or cos(x) - x"
                className="w-full px-3 py-2 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] font-mono text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="lg:col-span-6 px-3.5 py-2 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs overflow-x-auto">
              {parsedFn.valid ? (
                <>
                  <span className="text-[var(--formula-ink)]">
                    <MathView math={`f(x) = ${parsedFn.tex}`} />
                  </span>
                  {parsedFn.derivTex && (
                    <span className="text-[var(--ink-muted)] border-l border-[var(--border-subtle)] pl-2.5">
                      <MathView math={`f'(x) = ${parsedFn.derivTex}`} />
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[var(--danger)] font-mono">{parsedFn.error}</span>
              )}
            </div>
          </div>
        )}

        {/* Contextual Sliders & Controls */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums pt-1">
          {(topic.id === 'bisection' || topic.visualizerType === 'desmos-quadrature' || raceMode) && (
            <>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                a:
                <input
                  type="number"
                  step="0.25"
                  value={paramA}
                  onChange={(e) => setParamA(Number(e.target.value))}
                  className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </label>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                b:
                <input
                  type="number"
                  step="0.25"
                  value={paramB}
                  onChange={(e) => setParamB(Number(e.target.value))}
                  className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </label>
            </>
          )}

          {(topic.id === 'newton-raphson' || topic.id === 'secant' || raceMode) && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              x&#8320;:
              <input
                type="number"
                step="0.1"
                value={seedX0}
                onChange={(e) => setSeedX0(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </label>
          )}

          {topic.id === 'secant' && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              x&#8321;:
              <input
                type="number"
                step="0.1"
                value={seedX1}
                onChange={(e) => setSeedX1(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </label>
          )}

          {topic.visualizerType === 'desmos-quadrature' && topic.id !== 'gaussian-quadrature' && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              Slices n = {quadN}:
              <input
                type="range"
                min={2}
                max={18}
                step={1}
                value={quadN}
                onChange={(e) => setQuadN(Number(e.target.value))}
                className="accent-[var(--accent)]"
              />
            </label>
          )}

          {topic.visualizerType === 'taylor-error' && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              Taylor Degree n = {taylorDegree}:
              <input
                type="range"
                min={1}
                max={11}
                step={2}
                value={taylorDegree}
                onChange={(e) => setTaylorDegree(Number(e.target.value))}
                className="accent-[var(--accent)]"
              />
            </label>
          )}

          {topic.visualizerType === 'desmos-interp' && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-[var(--accent)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLagrange}
                  onChange={(e) => setShowLagrange(e.target.checked)}
                />
                Lagrange Polynomial (Orange)
              </label>
              <label className="flex items-center gap-1.5 text-[var(--converged)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSpline}
                  onChange={(e) => setShowSpline(e.target.checked)}
                />
                Natural Cubic Spline (Emerald)
              </label>
              <button
                type="button"
                onClick={() => setKnots(DEFAULT_INTERP_POINTS)}
                className="px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Reset Knots
              </button>
            </div>
          )}
        </div>

        {/* Auto Method Recommender for Arbitrary Root Equations */}
        {topic.visualizerType === 'desmos-root' && recommendations.recommendations.length > 0 && (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[11px] text-[var(--ink-muted)] flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              Solvable via:
            </span>
            {recommendations.recommendations.map((rec) => (
              <button
                key={rec.methodId}
                type="button"
                onClick={() => {
                  if (rec.suggestedBracket) {
                    setParamA(rec.suggestedBracket[0]);
                    setParamB(rec.suggestedBracket[1]);
                  }
                  if (rec.suggestedSeed !== undefined) setSeedX0(rec.suggestedSeed);
                  onSelectTopic?.(rec.methodId);
                }}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors ${
                  rec.status === 'recommended'
                    ? 'border-[var(--converged-border)] bg-[var(--converged-soft)] text-[var(--converged)]'
                    : rec.status === 'caution'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
                }`}
                title={rec.reason}
              >
                {rec.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inset Chalkboard Canvas */}
      <div className="p-4 sm:p-5 bg-[var(--bg-workspace)] space-y-4">
        <div className="rounded-md overflow-hidden border border-[var(--plot-border)] bg-[var(--plot-bg)]">
          <div className="px-4 py-2 bg-[var(--plot-header)] border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-slate-400">
              Domain [{view.xMin.toFixed(1)}, {view.xMax.toFixed(1)}] &middot;{' '}
              {hoverCoords
                ? `Cursor (${hoverCoords.x.toFixed(2)}, ${hoverCoords.y.toFixed(2)})`
                : '60 FPS Interactive Canvas'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => zoomBy(0.8)}
                className="p-1 rounded hover:bg-slate-800 text-slate-300"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1.25)}
                className="p-1 rounded hover:bg-slate-800 text-slate-300"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView({ xMin: -2.0, xMax: 4.5, yMin: -6.0, yMax: 8.0 })}
                className="p-1 rounded hover:bg-slate-800 text-slate-300"
                title="Reset Viewport"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              handlePointerUp();
              setHoverCoords(null);
            }}
            onWheel={handleWheel}
            className="w-full h-[300px] sm:h-[360px] block cursor-crosshair touch-none"
          />
        </div>

        {/* Live Auto-Generated Convergence / Quadrature Tables (Bidirectionally Coupled!) */}
        {topic.id === 'bisection' && bisectionResult && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-secondary)]">
                Live Bisection Convergence Table (hover any row to highlight on graph)
              </span>
              <span
                className={
                  bisectionResult.converged ? 'text-[var(--converged)]' : 'text-[var(--accent)]'
                }
              >
                {bisectionResult.status}
              </span>
            </div>
            {bisectionResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">a</th>
                      <th className="py-2 pr-3">b</th>
                      <th className="py-2 pr-3">Midpoint x_m</th>
                      <th className="py-2 pr-3">f(x_m)</th>
                      <th className="py-2">Error |e_n|</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {bisectionResult.steps.map((row, idx) => (
                      <tr
                        key={row.n}
                        onMouseEnter={() => setHoveredRow(idx)}
                        onMouseLeave={() => setHoveredRow(null)}
                        className={`cursor-pointer transition-colors ${
                          hoveredRow === idx ? 'bg-[var(--accent-soft)]' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 text-[var(--ink-muted)]">{row.n}</td>
                        <td className="py-2 pr-3">{row.a.toFixed(5)}</td>
                        <td className="py-2 pr-3">{row.b.toFixed(5)}</td>
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">
                          {row.m.toFixed(6)}
                        </td>
                        <td className="py-2 pr-3">{row.fm.toFixed(5)}</td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {topic.id === 'newton-raphson' && newtonResult && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-secondary)]">
                Live Quadratic Convergence Log (hover any row to highlight tangent)
              </span>
              <span
                className={
                  newtonResult.converged ? 'text-[var(--converged)]' : 'text-[var(--danger)]'
                }
              >
                {newtonResult.status}
              </span>
            </div>
            {newtonResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">x_n</th>
                      <th className="py-2 pr-3">f(x_n)</th>
                      <th className="py-2 pr-3">f&apos;(x_n)</th>
                      <th className="py-2 pr-3">x_&#123;n+1&#125;</th>
                      <th className="py-2">Error |&Delta;x|</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {newtonResult.steps.map((row, idx) => (
                      <tr
                        key={row.n}
                        onMouseEnter={() => setHoveredRow(idx)}
                        onMouseLeave={() => setHoveredRow(null)}
                        className={`cursor-pointer transition-colors ${
                          hoveredRow === idx ? 'bg-[var(--accent-soft)]' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 text-[var(--ink-muted)]">{row.n}</td>
                        <td className="py-2 pr-3">{row.xn.toFixed(6)}</td>
                        <td className="py-2 pr-3">{row.fxn.toFixed(5)}</td>
                        <td className="py-2 pr-3">{row.dfxn.toFixed(5)}</td>
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">
                          {row.xNext.toFixed(6)}
                        </td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {topic.id === 'secant' && secantResult && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-secondary)]">
                Live Secant Convergence Log
              </span>
              <span
                className={
                  secantResult.converged ? 'text-[var(--converged)]' : 'text-[var(--danger)]'
                }
              >
                {secantResult.status}
              </span>
            </div>
            {secantResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">x_&#123;n-1&#125;</th>
                      <th className="py-2 pr-3">x_n</th>
                      <th className="py-2 pr-3">x_&#123;n+1&#125;</th>
                      <th className="py-2">Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {secantResult.steps.map((row, idx) => (
                      <tr
                        key={row.n}
                        onMouseEnter={() => setHoveredRow(idx)}
                        onMouseLeave={() => setHoveredRow(null)}
                        className={`cursor-pointer transition-colors ${
                          hoveredRow === idx ? 'bg-[var(--accent-soft)]' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 text-[var(--ink-muted)]">{row.n}</td>
                        <td className="py-2 pr-3">{row.xPrev.toFixed(5)}</td>
                        <td className="py-2 pr-3">{row.xCurr.toFixed(5)}</td>
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">
                          {row.xNext.toFixed(6)}
                        </td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {topic.visualizerType === 'desmos-quadrature' && quadResult && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-secondary)]">
                Live Quadrature Comparison on [{Math.min(paramA, paramB)}, {Math.max(paramA, paramB)}]
              </span>
              <span className="text-[var(--converged)] tabular-nums">
                Reference Exact &approx; {quadResult.reference.toFixed(6)}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono tabular-nums">
              <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Trapezoidal</span>
                <span className="font-semibold text-[var(--ink-primary)]">
                  {quadResult.trapezoidal.toFixed(6)}
                </span>
              </div>
              <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Simpson 1/3</span>
                <span className="font-semibold text-[var(--converged)]">
                  {quadResult.simpson13 !== null ? quadResult.simpson13.toFixed(6) : 'Needs even n'}
                </span>
              </div>
              <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Simpson 3/8</span>
                <span className="font-semibold text-[var(--accent)]">
                  {quadResult.simpson38 !== null ? quadResult.simpson38.toFixed(6) : 'Needs n % 3 = 0'}
                </span>
              </div>
              <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Gauss 2-Pt</span>
                <span className="font-semibold text-[var(--ink-primary)]">
                  {quadResult.gauss2.toFixed(6)}
                </span>
              </div>
              <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Gauss 3-Pt</span>
                <span className="font-semibold text-[var(--converged)]">
                  {quadResult.gauss3.toFixed(6)}
                </span>
              </div>
            </div>
          </div>
        )}

        {topic.breakPreset && (
          <div className="text-xs text-[var(--ink-muted)] flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-[var(--danger)] shrink-0" />
            <RichMathText text={`Failure Lab: ${topic.breakPreset.description}`} />
          </div>
        )}
      </div>
    </section>
  );
}
