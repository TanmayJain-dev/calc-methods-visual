'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  Cpu,
} from 'lucide-react';
import { MethodTopic } from '../lib/methodsData';
import {
  parseUserFunction,
  buildTaylorApproximation,
  decodeIEEE754,
  evaluateCancellationSeries,
  recommendMethodsForEquation,
  solveBisection,
  solveNewtonRaphson,
  solveSecant,
  solveGoldenSection,
  solveSteepestDescent2D,
  solveNelderMead2D,
  solveQuadrature,
  evalLagrange,
  evalLagrangeBasis,
  buildForwardDiffTable,
  buildDividedDiffTable,
  evalLinearSpline,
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

const RUNGE_POINTS: Point2D[] = [
  { x: -1.0, y: 0.0385 },
  { x: -0.6, y: 0.1 },
  { x: -0.2, y: 0.5 },
  { x: 0.2, y: 0.5 },
  { x: 0.6, y: 0.1 },
  { x: 1.0, y: 0.0385 },
];

function sampleKnotsForTopic(topic: MethodTopic): Point2D[] {
  if (topic.id === 'newton-forward-backward') {
    const xs = [0, 0.5, 1.0, 1.5, 2.0];
    return xs.map((x) => ({ x, y: Number(Math.sin(x).toFixed(4)) }));
  }
  if (topic.id === 'lagrange-divided-difference') {
    const xs = [-1.0, -0.3, 0.4, 1.2];
    return xs.map((x) => ({ x, y: Number(Math.cos(x).toFixed(4)) }));
  }
  return RUNGE_POINTS;
}

function getDefaultViewport(topic: MethodTopic) {
  if (topic.id === 'bisection') return { xMin: 0.5, xMax: 4.0, yMin: -12, yMax: 10 };
  if (topic.id === 'newton-raphson') return { xMin: -1.0, xMax: 4.0, yMin: -8, yMax: 12 };
  if (topic.id === 'secant') return { xMin: -0.5, xMax: 2.0, yMin: -1.5, yMax: 1.8 };
  if (topic.visualizerType === 'plot-quadrature') {
    if (topic.id === 'gaussian-quadrature') return { xMin: -1.35, xMax: 1.35, yMin: -0.3, yMax: 1.35 };
    return { xMin: -0.35, xMax: 1.45, yMin: -0.25, yMax: 1.35 };
  }
  if (topic.visualizerType === 'plot-interp') {
    if (topic.id === 'newton-forward-backward') return { xMin: -0.3, xMax: 2.3, yMin: -0.4, yMax: 1.4 };
    if (topic.id === 'lagrange-divided-difference') return { xMin: -1.4, xMax: 1.6, yMin: -0.5, yMax: 1.4 };
    return { xMin: -1.35, xMax: 1.35, yMin: -0.45, yMax: 1.35 };
  }
  if (topic.visualizerType === 'taylor-error') return { xMin: -3.8, xMax: 3.8, yMin: -2.2, yMax: 2.2 };
  if (topic.visualizerType === 'optimization') return { xMin: -6, xMax: 6, yMin: -3.5, yMax: 3.5 };
  return { xMin: -2.0, xMax: 4.5, yMin: -6.0, yMax: 8.0 };
}

const SUB_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const toSub = (n: number) =>
  String(n)
    .split('')
    .map((ch) => SUB_DIGITS[Number(ch)] ?? ch)
    .join('');

export function InteractiveVisualizer({ topic, onSelectTopic }: InteractiveVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [expr, setExpr] = useState<string>(topic.defaultExpr || 'x^3 - 2*x - 5');
  const [step, setStep] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [raceMode, setRaceMode] = useState<boolean>(false);
  const [canvasTick, setCanvasTick] = useState<number>(0);

  // Root / Quadrature / Taylor params
  const [paramA, setParamA] = useState<number>(topic.id === 'bisection' ? 2.0 : 0.0);
  const [paramB, setParamB] = useState<number>(topic.id === 'bisection' ? 3.0 : 1.0);
  const [seedX0, setSeedX0] = useState<number>(2.5);
  const [seedX1, setSeedX1] = useState<number>(1.0);
  const [quadN, setQuadN] = useState<number>(4);
  const [quadMode, setQuadMode] = useState<'trapezoidal' | 'simpson13'>('simpson13');
  const [gaussPts, setGaussPts] = useState<1 | 2 | 3>(2);
  const [taylorDegree, setTaylorDegree] = useState<number>(3);
  const [taylorCenter, setTaylorCenter] = useState<number>(0);

  // IEEE-754 & Cancellation Lab state (Topic 1.2)
  const [ieeeInput, setIeeeInput] = useState<string>('752.6835');

  // Optimization Lab state (Topic 1.6)
  const [optMode, setOptMode] = useState<'steepest' | 'golden' | 'nelder'>('steepest');
  const [sdStart, setSdStart] = useState<Point2D>({ x: 5, y: 1 });
  const [goldenExpr, setGoldenExpr] = useState<string>('x^2 + 54/x');
  const [goldenA, setGoldenA] = useState<number>(0.5);
  const [goldenB, setGoldenB] = useState<number>(5.0);

  // Interpolation knots & modes
  const [knots, setKnots] = useState<Point2D[]>(() => sampleKnotsForTopic(topic));
  const [showSpline, setShowSpline] = useState<boolean>(true);
  const [showLinearSpline, setShowLinearSpline] = useState<boolean>(false);
  const [showLagrange, setShowLagrange] = useState<boolean>(true);
  const [showLagrangeBasis, setShowLagrangeBasis] = useState<boolean>(false);
  const [evalX, setEvalX] = useState<number>(0.4);

  // Viewport (pan + zoom)
  const [view, setView] = useState(() => getDefaultViewport(topic));
  const viewRef = useRef(view);
  viewRef.current = view;

  const [hoverCoords, setHoverCoords] = useState<Point2D | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStateRef = useRef<{
    mode: 'none' | 'pan' | 'pinch' | 'x0' | 'a' | 'b' | 'knot' | 'sd0';
    knotIdx?: number;
    startX: number;
    startY: number;
    origDist?: number;
    origMidX?: number;
    origMidY?: number;
    origView: { xMin: number; xMax: number; yMin: number; yMax: number };
  }>({ mode: 'none', startX: 0, startY: 0, origView: getDefaultViewport(topic) });

  // Reset defaults cleanly on topic switch
  useEffect(() => {
    activePointersRef.current.clear();
    dragStateRef.current.mode = 'none';
    setIsPlaying(false);
    setHoveredRow(null);
    setRaceMode(false);
    setExpr(topic.defaultExpr || 'x^3 - 2*x - 5');
    setView(getDefaultViewport(topic));

    if (topic.id === 'bisection') {
      setParamA(2.0);
      setParamB(3.0);
      setStep(4);
    } else if (topic.id === 'newton-raphson') {
      setSeedX0(2.8);
      setStep(4);
    } else if (topic.id === 'secant') {
      setSeedX0(0.0);
      setSeedX1(1.0);
      setStep(4);
    } else if (topic.visualizerType === 'plot-quadrature') {
      setParamA(topic.id === 'gaussian-quadrature' ? -1.0 : 0.0);
      setParamB(1.0);
      setQuadN(4);
      setStep(4);
    } else if (topic.visualizerType === 'plot-interp') {
      setKnots(sampleKnotsForTopic(topic));
      setShowLagrange(topic.id !== 'splines');
      setShowSpline(true);
      setShowLinearSpline(topic.id === 'splines');
      setShowLagrangeBasis(topic.id === 'lagrange-divided-difference');
      setEvalX(topic.id === 'newton-forward-backward' ? 0.5 : 0.4);
    } else if (topic.visualizerType === 'taylor-error') {
      setTaylorDegree(3);
      setTaylorCenter(0);
    } else if (topic.visualizerType === 'optimization') {
      setStep(4);
      setSdStart({ x: 5, y: 1 });
      setOptMode('steepest');
    }
  }, [topic]);

  // Adjust optimization viewport when switching submode
  useEffect(() => {
    if (topic.visualizerType !== 'optimization') return;
    if (optMode === 'golden') {
      setView({ xMin: 0.2, xMax: 5.5, yMin: 15, yMax: 120 });
    } else {
      setView({ xMin: -6, xMax: 6, yMin: -3.5, yMax: 3.5 });
    }
  }, [optMode, topic.visualizerType]);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((s) => (s < 7 ? s + 1 : 0));
    }, 850);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Native non-passive wheel & touch listeners so zooming/pinching stays locked to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const curr = viewRef.current;

      const worldX = curr.xMin + (px / rect.width) * (curr.xMax - curr.xMin);
      const worldY = curr.yMax - (py / rect.height) * (curr.yMax - curr.yMin);

      // Proportional zoom handles both mouse wheel ticks and smooth trackpad pinch
      const rawFactor = Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      const origSpanX = curr.xMax - curr.xMin;
      const origSpanY = curr.yMax - curr.yMin;
      const minScale = Math.max(0.05 / origSpanX, 0.05 / origSpanY);
      const maxScale = Math.min(500 / origSpanX, 1000 / origSpanY);
      const factor = Math.min(maxScale, Math.max(minScale, rawFactor));

      setView({
        xMin: worldX + (curr.xMin - worldX) * factor,
        xMax: worldX + (curr.xMax - worldX) * factor,
        yMin: worldY + (curr.yMin - worldY) * factor,
        yMax: worldY + (curr.yMax - worldY) * factor,
      });
    };

    // Guard iOS Safari / Android Chrome against hijacking multi-touch pinch or canvas drag
    const handleNativeTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };
    const handleNativeGesture = (e: Event) => {
      e.preventDefault();
    };

    canvas.addEventListener('wheel', handleNativeWheel, { passive: false });
    canvas.addEventListener('touchmove', handleNativeTouchMove, { passive: false });
    canvas.addEventListener('gesturestart', handleNativeGesture, { passive: false } as AddEventListenerOptions);
    canvas.addEventListener('gesturechange', handleNativeGesture, { passive: false } as AddEventListenerOptions);
    return () => {
      canvas.removeEventListener('wheel', handleNativeWheel);
      canvas.removeEventListener('touchmove', handleNativeTouchMove);
      canvas.removeEventListener('gesturestart', handleNativeGesture);
      canvas.removeEventListener('gesturechange', handleNativeGesture);
    };
  }, []);

  // ResizeObserver keeps canvas razor-sharp on window resize / mobile rotation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => {
      setCanvasTick((t) => t + 1);
    });
    obs.observe(canvas);
    return () => obs.disconnect();
  }, []);

  const parsedFn = useMemo(() => parseUserFunction(expr), [expr]);
  const taylorApprox = useMemo(
    () =>
      topic.visualizerType === 'taylor-error' && parsedFn.valid
        ? buildTaylorApproximation(expr, taylorCenter, taylorDegree)
        : null,
    [topic.visualizerType, parsedFn.valid, expr, taylorCenter, taylorDegree]
  );

  const ieeeBreakdown = useMemo(() => {
    const num = Number(ieeeInput);
    return decodeIEEE754(Number.isFinite(num) ? num : 0);
  }, [ieeeInput]);

  const cancellationRows = useMemo(
    () => (topic.id === 'ieee754-errors' ? evaluateCancellationSeries() : []),
    [topic.id]
  );

  const recommendations = useMemo(
    () =>
      topic.visualizerType === 'plot-root'
        ? recommendMethodsForEquation(parsedFn, view.xMin, view.xMax)
        : { brackets: [], recommendations: [] },
    [parsedFn, topic.visualizerType, view.xMin, view.xMax]
  );

  const bisectionResult = useMemo(
    () =>
      topic.id === 'bisection' || raceMode ? solveBisection(parsedFn, paramA, paramB, 10) : null,
    [parsedFn, paramA, paramB, topic.id, raceMode]
  );

  const newtonResult = useMemo(
    () =>
      topic.id === 'newton-raphson' || raceMode ? solveNewtonRaphson(parsedFn, seedX0, 8) : null,
    [parsedFn, seedX0, topic.id, raceMode]
  );

  const secantResult = useMemo(
    () => (topic.id === 'secant' || raceMode ? solveSecant(parsedFn, seedX0, seedX1, 8) : null),
    [parsedFn, seedX0, seedX1, topic.id, raceMode]
  );

  const parsedGoldenFn = useMemo(() => parseUserFunction(goldenExpr), [goldenExpr]);
  const goldenSteps = useMemo(
    () =>
      topic.visualizerType === 'optimization' && optMode === 'golden'
        ? solveGoldenSection(parsedGoldenFn, goldenA, goldenB, 7)
        : [],
    [topic.visualizerType, optMode, parsedGoldenFn, goldenA, goldenB]
  );

  const sdSteps = useMemo(
    () =>
      topic.visualizerType === 'optimization' && optMode === 'steepest'
        ? solveSteepestDescent2D(sdStart.x, sdStart.y, 7)
        : [],
    [topic.visualizerType, optMode, sdStart]
  );

  const nmFrames = useMemo(
    () =>
      topic.visualizerType === 'optimization' && optMode === 'nelder' ? solveNelderMead2D(8) : [],
    [topic.visualizerType, optMode]
  );

  const quadResult = useMemo(
    () =>
      topic.visualizerType === 'plot-quadrature' && parsedFn.valid
        ? solveQuadrature(parsedFn, paramA, paramB, quadN)
        : null,
    [parsedFn, paramA, paramB, quadN, topic.visualizerType]
  );

  const sortedKnots = useMemo(() => [...knots].sort((a, b) => a.x - b.x), [knots]);
  const splineSegments = useMemo(
    () => (topic.visualizerType === 'plot-interp' ? computeNaturalCubicSpline(sortedKnots) : []),
    [sortedKnots, topic.visualizerType]
  );

  const forwardDiffTable = useMemo(
    () => (topic.id === 'newton-forward-backward' ? buildForwardDiffTable(sortedKnots) : []),
    [topic.id, sortedKnots]
  );

  const dividedDiffTable = useMemo(
    () => (topic.id === 'lagrange-divided-difference' ? buildDividedDiffTable(sortedKnots) : []),
    [topic.id, sortedKnots]
  );

  const toScreen = useCallback(
    (x: number, y: number, w: number, h: number) => ({
      px: ((x - view.xMin) / (view.xMax - view.xMin)) * w,
      py: ((view.yMax - y) / (view.yMax - view.yMin)) * h,
    }),
    [view]
  );

  const toWorld = useCallback(
    (px: number, py: number, w: number, h: number): Point2D => ({
      x: view.xMin + (px / w) * (view.xMax - view.xMin),
      y: view.yMax - (py / h) * (view.yMax - view.yMin),
    }),
    [view]
  );

  const handleBreakIt = () => {
    if (!topic.breakPreset) return;
    setExpr(topic.breakPreset.expr);
    if (topic.breakPreset.a !== undefined) setParamA(topic.breakPreset.a);
    if (topic.breakPreset.b !== undefined) setParamB(topic.breakPreset.b);
    if (topic.breakPreset.x0 !== undefined) setSeedX0(topic.breakPreset.x0);
    if (topic.breakPreset.x1 !== undefined) setSeedX1(topic.breakPreset.x1);
    setStep(5);
    setView({ xMin: -2.2, xMax: 4.2, yMin: -6, yMax: 8 });
  };

  const startPinchFromActive = () => {
    const pts = Array.from(activePointersRef.current.values());
    if (pts.length < 2) return;
    const [p1, p2] = pts;
    const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    dragStateRef.current = {
      mode: 'pinch',
      startX: midX,
      startY: midY,
      origDist: dist,
      origMidX: midX,
      origMidY: midY,
      origView: { ...viewRef.current },
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    activePointersRef.current.set(e.pointerId, { x: px, y: py });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture failures on synthetic/unsupported events
    }

    // Two or more fingers -> switch immediately into smooth pinch-zoom + midpoint pan
    if (activePointersRef.current.size >= 2) {
      startPinchFromActive();
      return;
    }

    const hitRadius = e.pointerType === 'mouse' ? 16 : 30;
    const currView = viewRef.current;

    if (topic.visualizerType === 'plot-interp') {
      for (let i = 0; i < knots.length; i++) {
        const s = toScreen(knots[i].x, knots[i].y, w, h);
        if (Math.hypot(px - s.px, py - s.py) < hitRadius) {
          dragStateRef.current = { mode: 'knot', knotIdx: i, startX: px, startY: py, origView: { ...currView } };
          return;
        }
      }
    }

    if (topic.visualizerType === 'optimization' && optMode === 'steepest') {
      const s = toScreen(sdStart.x, sdStart.y, w, h);
      if (Math.hypot(px - s.px, py - s.py) < hitRadius) {
        dragStateRef.current = { mode: 'sd0', startX: px, startY: py, origView: { ...currView } };
        return;
      }
    }

    if (topic.id === 'newton-raphson' || topic.id === 'secant') {
      const s = toScreen(seedX0, 0, w, h);
      if (Math.hypot(px - s.px, py - s.py) < hitRadius) {
        dragStateRef.current = { mode: 'x0', startX: px, startY: py, origView: { ...currView } };
        return;
      }
    }

    if (topic.id === 'bisection' || topic.visualizerType === 'plot-quadrature') {
      const sa = toScreen(paramA, 0, w, h);
      const sb = toScreen(paramB, 0, w, h);
      if (Math.hypot(px - sa.px, py - sa.py) < hitRadius) {
        dragStateRef.current = { mode: 'a', startX: px, startY: py, origView: { ...currView } };
        return;
      }
      if (Math.hypot(px - sb.px, py - sb.py) < hitRadius) {
        dragStateRef.current = { mode: 'b', startX: px, startY: py, origView: { ...currView } };
        return;
      }
    }

    dragStateRef.current = { mode: 'pan', startX: px, startY: py, origView: { ...currView } };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: px, y: py });
    }

    if (e.pointerType === 'mouse') {
      const world = toWorld(px, py, w, h);
      setHoverCoords(world);
    }

    // Two-finger pinch zoom + simultaneous midpoint pan
    if (activePointersRef.current.size >= 2) {
      if (dragStateRef.current.mode !== 'pinch') {
        startPinchFromActive();
        return;
      }
      const ds = dragStateRef.current;
      const pts = Array.from(activePointersRef.current.values());
      const [p1, p2] = pts;
      const currDist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const currMidX = (p1.x + p2.x) / 2;
      const currMidY = (p1.y + p2.y) / 2;

      const origSpanX = ds.origView.xMax - ds.origView.xMin;
      const origSpanY = ds.origView.yMax - ds.origView.yMin;
      const rawScale = (ds.origDist || currDist) / currDist;
      const minScale = Math.max(0.05 / origSpanX, 0.05 / origSpanY);
      const maxScale = Math.min(500 / origSpanX, 1000 / origSpanY);
      const scale = Math.min(maxScale, Math.max(minScale, rawScale));

      const nextSpanX = origSpanX * scale;
      const nextSpanY = origSpanY * scale;
      const origMidX = ds.origMidX ?? currMidX;
      const origMidY = ds.origMidY ?? currMidY;

      const anchorWorldX = ds.origView.xMin + (origMidX / w) * origSpanX;
      const anchorWorldY = ds.origView.yMax - (origMidY / h) * origSpanY;
      const nextXMin = anchorWorldX - (currMidX / w) * nextSpanX;
      const nextYMax = anchorWorldY + (currMidY / h) * nextSpanY;

      setView({
        xMin: nextXMin,
        xMax: nextXMin + nextSpanX,
        yMin: nextYMax - nextSpanY,
        yMax: nextYMax,
      });
      return;
    }

    const ds = dragStateRef.current;
    if (ds.mode === 'none' || ds.mode === 'pinch') return;

    const world = toWorld(px, py, w, h);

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
    } else if (ds.mode === 'sd0') {
      setSdStart({ x: Number(world.x.toFixed(2)), y: Number(world.y.toFixed(2)) });
    } else if (ds.mode === 'knot' && ds.knotIdx !== undefined) {
      setKnots((prev) =>
        prev.map((pt, idx) => {
          if (idx !== ds.knotIdx) return pt;
          let nextX = Number(world.x.toFixed(2));
          // Prevent overlapping x with any other knot to keep Lagrange & splines well-posed
          const tooClose = prev.some((other, oi) => oi !== idx && Math.abs(other.x - nextX) < 0.06);
          if (tooClose) nextX = pt.x;
          return { x: nextX, y: Number(world.y.toFixed(3)) };
        })
      );
    }
  };

  const handlePointerUpOrCancel = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (e) {
      activePointersRef.current.delete(e.pointerId);
      if (canvas) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released
        }
      }
    } else {
      activePointersRef.current.clear();
    }

    // Seamless handoff if one finger lifts at the end of a 2-finger pinch
    if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      dragStateRef.current = {
        mode: 'pan',
        startX: remaining.x,
        startY: remaining.y,
        origView: { ...viewRef.current },
      };
    } else if (activePointersRef.current.size === 0) {
      dragStateRef.current.mode = 'none';
    }
  };

  const zoomBy = (factor: number) => {
    setView((v) => {
      const cx = (v.xMin + v.xMax) / 2;
      const cy = (v.yMin + v.yMax) / 2;
      const nextSpanX = (v.xMax - v.xMin) * factor;
      if (nextSpanX < 0.05 || nextSpanX > 500) return v;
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

    ctx.fillStyle = '#0E131B';
    ctx.fillRect(0, 0, width, height);

    const mapX = (x: number) => ((x - view.xMin) / (view.xMax - view.xMin)) * width;
    const mapY = (y: number) => ((view.yMax - y) / (view.yMax - view.yMin)) * height;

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
      if (taylorApprox) {
        drawCurve(taylorApprox.evaluate, '#FB923C', 2.2, [6, 4]);
        const ca = mapX(taylorCenter);
        const cy = mapY(parsedFn.valid ? parsedFn.evaluate(taylorCenter) : 0);
        if (Number.isFinite(cy)) {
          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(ca, cy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FB923C';
        ctx.font = '11px monospace';
        ctx.fillText(`Taylor P${toSub(taylorDegree)}(x) centered at a = ${taylorCenter}`, 14, 22);
      }
    }

    /* --- MODE 2: ROOT FINDING --- */
    if (topic.visualizerType === 'plot-root' && parsedFn.valid) {
      drawCurve(parsedFn.evaluate, '#38BDF8', 2.6);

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
            ctx.fillText(`m${toSub(s.n)} = ${s.m.toFixed(4)}`, pm + 8, Math.max(20, xAxisY - 14));
          }
        }
      }

      if (newtonResult && newtonResult.steps.length > 0) {
        const visibleCount = Math.min(step + 1, newtonResult.steps.length);
        for (let i = 0; i < visibleCount; i++) {
          const s = newtonResult.steps[i];
          const isFocus = hoveredRow !== null ? hoveredRow === i : i === visibleCount - 1;
          const px = mapX(s.xn);
          const py = mapY(s.fxn);
          const pxNext = mapX(s.xNext);

          ctx.strokeStyle = isFocus ? 'rgba(148,163,184,0.75)' : 'rgba(148,163,184,0.25)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(px, xAxisY);
          ctx.lineTo(px, py);
          ctx.stroke();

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
            ctx.fillText(`x${toSub(s.n + 1)} = ${s.xNext.toFixed(5)}`, Math.max(8, pxNext - 52), Math.min(height - 10, xAxisY + 26));
          }
        }
      }

      if (secantResult && secantResult.steps.length > 0 && (topic.id === 'secant' || raceMode)) {
        const visibleCount = Math.min(step + 1, secantResult.steps.length);
        for (let i = 0; i < visibleCount; i++) {
          const s = secantResult.steps[i];
          const isFocus = hoveredRow !== null ? hoveredRow === i : i === visibleCount - 1;
          ctx.strokeStyle = isFocus ? '#E879F9' : 'rgba(232, 121, 249, 0.35)';
          ctx.lineWidth = isFocus ? 2 : 1;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(mapX(s.xPrev), mapY(s.fPrev));
          ctx.lineTo(mapX(s.xCurr), mapY(s.fCurr));
          ctx.lineTo(mapX(s.xNext), xAxisY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#E879F9';
          ctx.beginPath();
          ctx.arc(mapX(s.xNext), xAxisY, isFocus ? 5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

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
        ctx.fillText(`drag x₀=${seedX0.toFixed(2)}`, sx0 - 28, Math.max(14, xAxisY - 14));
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
          ctx.fillText(`${lbl}=${val.toFixed(2)}`, sx - 16, Math.min(height - 8, xAxisY + 22));
        }
      }
    }

    /* --- MODE 3: QUADRATURE & ROMBERG --- */
    if (topic.visualizerType === 'plot-quadrature' && parsedFn.valid) {
      const a = Math.min(paramA, paramB);
      const b = Math.max(paramA, paramB);
      const h = (b - a) / quadN;

      if (topic.id === 'gaussian-quadrature') {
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

        const mid = (a + b) / 2;
        const half = (b - a) / 2;
        const tNodes =
          gaussPts === 1
            ? [0]
            : gaussPts === 2
            ? [-1 / Math.sqrt(3), 1 / Math.sqrt(3)]
            : [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];

        tNodes.forEach((t, i) => {
          const nx = mid + half * t;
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
        // Draw shaded Trapezoids or Simpson 1/3 Parabolas
        if (quadMode === 'trapezoidal' || quadN % 2 !== 0) {
          for (let i = 0; i < quadN; i++) {
            const x0 = a + i * h;
            const x1 = a + (i + 1) * h;
            const y0 = parsedFn.evaluate(x0);
            const y1 = parsedFn.evaluate(x1);
            ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
            ctx.beginPath();
            ctx.moveTo(mapX(x0), xAxisY);
            ctx.lineTo(mapX(x0), mapY(y0));
            ctx.lineTo(mapX(x1), mapY(y1));
            ctx.lineTo(mapX(x1), xAxisY);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#FB923C';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(mapX(x0), mapY(y0));
            ctx.lineTo(mapX(x1), mapY(y1));
            ctx.stroke();
          }
        } else {
          for (let i = 0; i < quadN; i += 2) {
            const x0 = a + i * h;
            const x1 = a + (i + 1) * h;
            const x2 = a + (i + 2) * h;
            const pts3: Point2D[] = [
              { x: x0, y: parsedFn.evaluate(x0) },
              { x: x1, y: parsedFn.evaluate(x1) },
              { x: x2, y: parsedFn.evaluate(x2) },
            ];
            ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
            ctx.beginPath();
            ctx.moveTo(mapX(x0), xAxisY);
            for (let s = 0; s <= 24; s++) {
              const sx = x0 + (s / 24) * (x2 - x0);
              ctx.lineTo(mapX(sx), mapY(evalLagrange(pts3, sx)));
            }
            ctx.lineTo(mapX(x2), xAxisY);
            ctx.closePath();
            ctx.fill();
          }
        }

        drawCurve(parsedFn.evaluate, '#38BDF8', 2.6);
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 1.2;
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

    /* --- MODE 4: INTERPOLATION & SPLINES --- */
    if (topic.visualizerType === 'plot-interp') {
      if (parsedFn.valid) drawCurve(parsedFn.evaluate, 'rgba(148,163,184,0.45)', 1.5, [4, 4]);
      if (showLagrangeBasis && sortedKnots.length > 0) {
        const colors = ['#A78BFA', '#F472B6', '#FBBF24', '#60A5FA', '#34D399', '#F87171'];
        sortedKnots.forEach((_, idx) => {
          drawCurve(
            (x) => evalLagrangeBasis(sortedKnots, idx, x),
            colors[idx % colors.length],
            1.2,
            [3, 3]
          );
        });
      }
      if (showLinearSpline && sortedKnots.length > 1) {
        drawCurve((x) => evalLinearSpline(sortedKnots, x), '#FBBF24', 1.8, [5, 3]);
      }
      if (showLagrange) {
        drawCurve((x) => evalLagrange(sortedKnots, x), '#FB923C', 2.2);
      }
      if (showSpline && splineSegments.length > 0) {
        drawCurve((x) => evalNaturalCubicSpline(splineSegments, x), '#34D399', 2.5);
      }

      // Query point x*
      const qy = showSpline && splineSegments.length > 0 ? evalNaturalCubicSpline(splineSegments, evalX) : evalLagrange(sortedKnots, evalX);
      if (Number.isFinite(qy)) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(mapX(evalX), xAxisY);
        ctx.lineTo(mapX(evalX), mapY(qy));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(mapX(evalX), mapY(qy), 5, 0, Math.PI * 2);
        ctx.fill();
      }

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
        ctx.fillText(`P${toSub(idx)}`, px + 8, py - 6);
      });
    }

    /* --- MODE 5: OPTIMIZATION (1D GOLDEN / 2D STEEPEST DESCENT / NELDER-MEAD) --- */
    if (topic.visualizerType === 'optimization') {
      if (optMode === 'golden' && parsedGoldenFn.valid) {
        drawCurve(parsedGoldenFn.evaluate, '#38BDF8', 2.6);
        if (goldenSteps.length > 0) {
          const s = goldenSteps[Math.min(step, goldenSteps.length - 1)];
          const pa = mapX(s.a);
          const pb = mapX(s.b);
          ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
          ctx.fillRect(pa, 0, pb - pa, height);
          for (const [vx, lbl, col] of [
            [s.x1, 'x₁', '#FB923C'],
            [s.x2, 'x₂', '#34D399'],
          ] as [number, string, string][]) {
            const pvx = mapX(vx);
            const pvy = mapY(parsedGoldenFn.evaluate(vx));
            ctx.strokeStyle = col;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(pvx, height);
            ctx.lineTo(pvx, pvy);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(pvx, pvy, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText(`${lbl}=${vx.toFixed(2)}`, pvx + 5, pvy - 8);
          }
        }
      } else {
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

        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();

        if (optMode === 'steepest') {
          const maxIdx = Math.min(step, Math.max(0, sdSteps.length - 2));
          for (let i = 0; i <= maxIdx && i + 1 < sdSteps.length; i++) {
            const p1 = sdSteps[i];
            const p2 = sdSteps[i + 1];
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

          // Draggable X0 handle
          const sx0 = mapX(sdStart.x);
          const sy0 = mapY(sdStart.y);
          ctx.fillStyle = '#FB923C';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx0, sy0, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#F8FAFC';
          ctx.font = '10px monospace';
          ctx.fillText(`drag X₀(${sdStart.x.toFixed(1)}, ${sdStart.y.toFixed(1)})`, sx0 + 10, sy0 - 8);
        } else if (optMode === 'nelder' && nmFrames.length > 0) {
          const fr = nmFrames[Math.min(step, nmFrames.length - 1)];
          ctx.strokeStyle = '#FB923C';
          ctx.fillStyle = 'rgba(251, 146, 60, 0.18)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(mapX(fr.best.x), mapY(fr.best.y));
          ctx.lineTo(mapX(fr.good.x), mapY(fr.good.y));
          ctx.lineTo(mapX(fr.worst.x), mapY(fr.worst.y));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (const [pt, lbl, col] of [
            [fr.best, 'B', '#34D399'],
            [fr.good, 'G', '#38BDF8'],
            [fr.worst, 'W', '#F87171'],
          ] as [Point2D, string, string][]) {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(mapX(pt.x), mapY(pt.y), 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText(lbl, mapX(pt.x) + 6, mapY(pt.y) - 6);
          }
          ctx.fillStyle = '#F8FAFC';
          ctx.font = '11px monospace';
          ctx.fillText(`Simplex Step ${fr.k}: ${fr.action}`, 14, 22);
        }
      }
    }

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
    canvasTick,
    parsedFn,
    taylorApprox,
    taylorCenter,
    taylorDegree,
    topic.id,
    topic.visualizerType,
    step,
    hoveredRow,
    raceMode,
    bisectionResult,
    newtonResult,
    secantResult,
    paramA,
    paramB,
    seedX0,
    quadN,
    quadMode,
    gaussPts,
    knots,
    sortedKnots,
    showLagrange,
    showSpline,
    showLinearSpline,
    showLagrangeBasis,
    evalX,
    splineSegments,
    optMode,
    sdStart,
    sdSteps,
    parsedGoldenFn,
    goldenSteps,
    nmFrames,
    hoverCoords,
  ]);

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent)]" />
              <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                Interactive Graph &amp; Step-by-Step Solver
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5 flex items-center gap-1.5">
              <Move className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" />
              Drag to pan, scroll over canvas to zoom, or drag orange dots directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {topic.breakPreset && (
              <button
                type="button"
                onClick={handleBreakIt}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] hover:opacity-90 text-xs font-mono font-semibold flex items-center gap-1.5 transition-opacity"
                title={topic.breakPreset.description}
              >
                <Flame className="w-3.5 h-3.5" />
                Break It
              </button>
            )}

            {topic.visualizerType === 'plot-root' && (
              <button
                type="button"
                onClick={() => setRaceMode((r) => !r)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors ${
                  raceMode
                    ? 'border-[var(--converged)] bg-[var(--converged-soft)] text-[var(--converged)]'
                    : 'border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                {raceMode ? 'Comparing Methods' : 'Compare Speeds'}
              </button>
            )}

            <div className="inline-flex items-center rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 shadow-xs">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="p-1.5 rounded-md text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                aria-label="Step Back"
                title="Previous step"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setStep((s) => (s < 7 ? s + 1 : 0))}
                className="px-3 py-1 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-semibold text-xs transition-colors flex items-center gap-1"
              >
                Next Step
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                  isPlaying
                    ? 'text-[var(--converged)] bg-[var(--converged-soft)]'
                    : 'text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Auto'}
              </button>
            </div>
          </div>
        </div>

        {/* Expression Input + Live KaTeX Preview */}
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

        {/* Optimization Sub-Mode Tabs */}
        {topic.visualizerType === 'optimization' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5 text-xs font-mono">
              {([
                ['steepest', '2D Steepest Descent'],
                ['golden', '1D Golden Section'],
                ['nelder', '2D Nelder-Mead Simplex'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setOptMode(key);
                    setStep(4);
                  }}
                  className={`px-3 py-1.5 rounded-[4px] transition-colors ${
                    optMode === key
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {optMode === 'golden' && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span>f(x) =</span>
                <input
                  type="text"
                  value={goldenExpr}
                  onChange={(e) => setGoldenExpr(e.target.value)}
                  className="w-36 px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]"
                />
                <span>[a, b]:</span>
                <input
                  type="number"
                  step="0.5"
                  value={goldenA}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setGoldenA(n);
                  }}
                  className="w-16 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]"
                />
                <input
                  type="number"
                  step="0.5"
                  value={goldenB}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setGoldenB(n);
                  }}
                  className="w-16 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]"
                />
              </div>
            )}
          </div>
        )}

        {/* Contextual Parameters */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums pt-1">
          {(topic.id === 'bisection' || topic.visualizerType === 'plot-quadrature' || raceMode) && (
            <>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                a:
                <input
                  type="number"
                  step="0.25"
                  value={paramA}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setParamA(n);
                  }}
                  className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </label>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                b:
                <input
                  type="number"
                  step="0.25"
                  value={paramB}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setParamB(n);
                  }}
                  className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </label>
            </>
          )}

          {(topic.id === 'newton-raphson' || topic.id === 'secant' || raceMode) && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              x₀:
              <input
                type="number"
                step="0.1"
                value={seedX0}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setSeedX0(n);
                }}
                className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </label>
          )}

          {(topic.id === 'secant' || raceMode) && (
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              x₁:
              <input
                type="number"
                step="0.1"
                value={seedX1}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setSeedX1(n);
                }}
                className="w-20 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
              />
            </label>
          )}

          {topic.visualizerType === 'plot-quadrature' && topic.id !== 'gaussian-quadrature' && (
            <>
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
              <div className="inline-flex rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5">
                <button
                  type="button"
                  onClick={() => setQuadMode('trapezoidal')}
                  className={`px-2 py-0.5 rounded ${
                    quadMode === 'trapezoidal'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  Trapezoids
                </button>
                <button
                  type="button"
                  onClick={() => setQuadMode('simpson13')}
                  className={`px-2 py-0.5 rounded ${
                    quadMode === 'simpson13'
                      ? 'bg-[var(--converged)] text-white'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  Simpson Parabolas
                </button>
              </div>
            </>
          )}

          {topic.id === 'gaussian-quadrature' && (
            <div className="inline-flex rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] p-0.5">
              {([1, 2, 3] as const).map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => setGaussPts(pts)}
                  className={`px-2.5 py-1 rounded ${
                    gaussPts === pts
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {pts}-Point Gauss
                </button>
              ))}
            </div>
          )}

          {topic.visualizerType === 'taylor-error' && (
            <>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                Degree n = {taylorDegree}:
                <input
                  type="range"
                  min={1}
                  max={7}
                  step={1}
                  value={taylorDegree}
                  onChange={(e) => setTaylorDegree(Number(e.target.value))}
                  className="accent-[var(--accent)]"
                />
              </label>
              <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
                Center a:
                <input
                  type="number"
                  step="0.5"
                  value={taylorCenter}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setTaylorCenter(n);
                  }}
                  className="w-16 px-2 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                />
              </label>
            </>
          )}

          {topic.visualizerType === 'plot-interp' && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-[var(--accent)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLagrange}
                  onChange={(e) => setShowLagrange(e.target.checked)}
                />
                Lagrange Polynomial
              </label>
              <label className="flex items-center gap-1.5 text-[var(--converged)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSpline}
                  onChange={(e) => setShowSpline(e.target.checked)}
                />
                Natural Cubic Spline
              </label>
              <label className="flex items-center gap-1.5 text-amber-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLinearSpline}
                  onChange={(e) => setShowLinearSpline(e.target.checked)}
                />
                Linear Spline
              </label>
              <label className="flex items-center gap-1.5 text-purple-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLagrangeBasis}
                  onChange={(e) => setShowLagrangeBasis(e.target.checked)}
                />
                Basis Lᵢ(x)
              </label>
              <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
                Evaluate at x* = {evalX.toFixed(2)}:
                <input
                  type="range"
                  min={sortedKnots[0]?.x ?? -1}
                  max={sortedKnots[sortedKnots.length - 1]?.x ?? 1}
                  step={0.05}
                  value={evalX}
                  onChange={(e) => setEvalX(Number(e.target.value))}
                  className="accent-[var(--accent)] w-24"
                />
              </label>
              <button
                type="button"
                onClick={() => setKnots(sampleKnotsForTopic(topic))}
                className="px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Reset Knots
              </button>
            </div>
          )}
        </div>

        {/* Method Recommender */}
        {topic.visualizerType === 'plot-root' && recommendations.recommendations.length > 0 && (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[11px] text-[var(--ink-muted)] flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              Solvable with:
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

      {/* Interactive Plot Canvas */}
      <div className="p-4 sm:p-5 bg-[var(--bg-workspace)] space-y-4">
        <div
          style={{ viewTransitionName: 'cm-plot-stage' }}
          className="rounded-md overflow-hidden border border-[var(--plot-border)] bg-[var(--plot-bg)]"
        >
          <div className="px-3 sm:px-4 py-2 bg-[var(--plot-header)] border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span className="text-slate-300">
              Domain [{view.xMin.toFixed(1)}, {view.xMax.toFixed(1)}] &middot;{' '}
              {hoverCoords ? (
                `Cursor (${hoverCoords.x.toFixed(2)}, ${hoverCoords.y.toFixed(2)})`
              ) : (
                <>
                  <span className="sm:hidden">Pinch to zoom · Drag to pan</span>
                  <span className="hidden sm:inline">Scroll to zoom · Drag to pan</span>
                </>
              )}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => zoomBy(0.8)}
                className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-slate-800/70 sm:bg-transparent hover:bg-slate-800 text-slate-200 active:scale-95 transition-transform"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1.25)}
                className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-slate-800/70 sm:bg-transparent hover:bg-slate-800 text-slate-200 active:scale-95 transition-transform"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView(getDefaultViewport(topic))}
                className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-slate-800/70 sm:bg-transparent hover:bg-slate-800 text-slate-200 active:scale-95 transition-transform"
                title="Reset Viewport"
                aria-label="Reset Viewport"
              >
                <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') {
                handlePointerUpOrCancel(e);
                setHoverCoords(null);
              }
            }}
            style={{ touchAction: 'none' }}
            className="w-full h-[300px] sm:h-[360px] block cursor-crosshair touch-none select-none"
          />
        </div>

        {/* Taylor Expansion Formula Display (Topic 1.1) */}
        {topic.id === 'taylor-rolle-mvt' && taylorApprox && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="text-xs font-mono font-semibold text-[var(--ink-primary)]">
              Live Taylor Polynomial Approximation around a = {taylorCenter}:
            </div>
            <div className="px-3 py-2 rounded bg-[var(--formula-bg)] border border-[var(--border-subtle)] overflow-x-auto text-[var(--formula-ink)]">
              <MathView math={`P_{${taylorDegree}}(x) = ${taylorApprox.polyTex}`} block />
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong className="text-[var(--accent)]">What this means:</strong> Matching derivatives up to order{' '}
              <code className="mx-0.5 px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono font-semibold text-[var(--ink-primary)]">
                n = {taylorDegree}
              </code>{' '}
              at{' '}
              <code className="mx-0.5 px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono font-semibold text-[var(--ink-primary)]">
                a = {taylorCenter}
              </code>{' '}
              locks the orange polynomial onto the blue curve near <code className="font-mono font-semibold">a</code>; raising{' '}
              <code className="font-mono font-semibold">n</code> widens the accurate zone.
            </p>
          </div>
        )}

        {/* IEEE-754 32-Bit Inspector & Cancellation Table (Topic 1.2) */}
        {topic.id === 'ieee754-errors' && (
          <div className="space-y-4">
            <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[var(--ink-primary)]">
                  <Cpu className="w-4 h-4 text-[var(--accent)]" />
                  IEEE-754 Single-Precision (32-bit) Bit Inspector
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span>Decimal Value:</span>
                  <input
                    type="text"
                    value={ieeeInput}
                    onChange={(e) => setIeeeInput(e.target.value)}
                    className="w-32 px-2.5 py-1 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)]">
                  <div className="text-[11px] text-[var(--danger)]">Sign (1 bit)</div>
                  <div className="text-base font-bold tracking-widest mt-0.5">{ieeeBreakdown.signBit}</div>
                </div>
                <div className="p-2.5 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)]">
                  <div className="text-[11px] text-[var(--accent)]">
                    Exponent (8 bits, bias 127 → e = {ieeeBreakdown.unbiasedExponent})
                  </div>
                  <div className="text-base font-bold tracking-widest mt-0.5">{ieeeBreakdown.exponentBits}</div>
                </div>
                <div className="p-2.5 rounded border border-[var(--converged-border)] bg-[var(--converged-soft)]">
                  <div className="text-[11px] text-[var(--converged)]">Mantissa / Fraction (23 bits)</div>
                  <div className="text-xs sm:text-sm font-bold tracking-wider mt-1 break-all">
                    {ieeeBreakdown.mantissaBits}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--ink-secondary)]">
                <span>Hex Word: <strong>{ieeeBreakdown.hex}</strong></span>
                <span>Stored 32-bit Float: <strong>{ieeeBreakdown.stored32}</strong></span>
                <span>Rounding Error: <strong className="text-[var(--accent)]">{ieeeBreakdown.absError.toExponential(3)}</strong></span>
              </div>
            </div>

            <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5 overflow-x-auto">
              <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
                Catastrophic Cancellation Live Demo: 1 − cos(x) vs. 2 sin²(x/2) in 32-bit Float
              </div>
              <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                    <th className="py-2 pr-3">x</th>
                    <th className="py-2 pr-3">Exact (64-bit)</th>
                    <th className="py-2 pr-3 text-[var(--danger)]">Direct 1 − cos(x) (32-bit)</th>
                    <th className="py-2 pr-3 text-[var(--converged)]">Stable 2 sin²(x/2) (32-bit)</th>
                    <th className="py-2 text-[var(--danger)]">Naive Rel. Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {cancellationRows.map((r) => (
                    <tr key={r.x}>
                      <td className="py-2 pr-3">{r.x}</td>
                      <td className="py-2 pr-3">{r.exact64.toExponential(5)}</td>
                      <td className="py-2 pr-3 text-[var(--danger)]">{r.naive32.toExponential(5)}</td>
                      <td className="py-2 pr-3 text-[var(--converged)] font-semibold">{r.stable32.toExponential(5)}</td>
                      <td className="py-2 text-[var(--danger)] font-semibold">
                        {(r.naiveRelErr * 100).toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Race Mode Side-by-Side Comparison Table */}
        {raceMode && bisectionResult && newtonResult && secantResult && (
          <div className="rounded-md border border-[var(--converged-border)] bg-[var(--bg-surface)] p-4 space-y-3 overflow-x-auto">
            <div className="text-xs font-mono font-semibold text-[var(--converged)]">
              Convergence Speed Race (Same Equation, Step-by-Step Comparison)
            </div>
            <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3">Iter</th>
                  <th className="py-2 pr-3">Bisection xₘ</th>
                  <th className="py-2 pr-3 text-[var(--converged)]">Newton xₙ₊₁</th>
                  <th className="py-2 text-purple-400">Secant xₙ₊₁</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{idx + 1}</td>
                    <td className="py-1.5 pr-3">
                      {bisectionResult.steps[idx] ? bisectionResult.steps[idx].m.toFixed(6) : '—'}
                    </td>
                    <td className="py-1.5 pr-3 text-[var(--converged)] font-semibold">
                      {newtonResult.steps[idx] ? newtonResult.steps[idx].xNext.toFixed(6) : '—'}
                    </td>
                    <td className="py-1.5 text-purple-400">
                      {secantResult.steps[idx] ? secantResult.steps[idx].xNext.toFixed(6) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Live Convergence Tables (Root Finding) */}
        {topic.id === 'bisection' && bisectionResult && !raceMode && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-primary)]">
                Live Bisection Table (hover row to highlight)
              </span>
              <span className={bisectionResult.converged ? 'text-[var(--converged)]' : 'text-[var(--danger)]'}>
                {bisectionResult.status}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              <strong className="text-[var(--accent)]">What this means:</strong> Each step splits [a, b] in half and keeps only the side where f(x) changes sign.
            </p>
            {bisectionResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse min-w-[460px]">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">a</th>
                      <th className="py-2 pr-3">b</th>
                      <th className="py-2 pr-3">Midpoint xₘ</th>
                      <th className="py-2 pr-3">f(xₘ)</th>
                      <th className="py-2">Error |eₙ|</th>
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
                        <td className="py-2 pr-3">{row.a.toFixed(4)}</td>
                        <td className="py-2 pr-3">{row.b.toFixed(4)}</td>
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">{row.m.toFixed(5)}</td>
                        <td className="py-2 pr-3">{row.fm.toFixed(4)}</td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {topic.id === 'newton-raphson' && newtonResult && !raceMode && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-primary)]">
                Live Newton-Raphson Table (hover row to highlight tangent)
              </span>
              <span className={newtonResult.converged ? 'text-[var(--converged)]' : 'text-[var(--danger)]'}>
                {newtonResult.status}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              <strong className="text-[var(--accent)]">What this means:</strong> Each tangent intercept roughly doubles the number of accurate decimal digits.
            </p>
            {newtonResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse min-w-[460px]">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">xₙ</th>
                      <th className="py-2 pr-3">f(xₙ)</th>
                      <th className="py-2 pr-3">f&apos;(xₙ)</th>
                      <th className="py-2 pr-3">xₙ₊₁</th>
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
                        <td className="py-2 pr-3">{row.xn.toFixed(5)}</td>
                        <td className="py-2 pr-3">{row.fxn.toFixed(4)}</td>
                        <td className="py-2 pr-3">{row.dfxn.toFixed(4)}</td>
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">{row.xNext.toFixed(5)}</td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {topic.id === 'secant' && secantResult && !raceMode && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-[var(--ink-primary)]">Live Secant Iteration Table</span>
              <span className={secantResult.converged ? 'text-[var(--converged)]' : 'text-[var(--danger)]'}>
                {secantResult.status}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              <strong className="text-[var(--accent)]">What this means:</strong> Connects the last two guesses by a straight chord to hit the x-axis without calculus.
            </p>
            {secantResult.steps.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse min-w-[420px]">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">xₙ₋₁</th>
                      <th className="py-2 pr-3">xₙ</th>
                      <th className="py-2 pr-3">xₙ₊₁</th>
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
                        <td className="py-2 pr-3 text-[var(--converged)] font-semibold">{row.xNext.toFixed(5)}</td>
                        <td className="py-2 text-[var(--accent)]">{row.error.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Optimization Tables */}
        {topic.visualizerType === 'optimization' && optMode === 'steepest' && sdSteps.length > 0 && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5 overflow-x-auto">
            <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
              Steepest Descent Steps on f(x, y) = 0.5x² + 2.5y² from X₀ = ({sdStart.x.toFixed(2)}, {sdStart.y.toFixed(2)})
            </div>
            <table className="w-full text-left text-xs font-mono tabular-nums border-collapse min-w-[460px]">
              <thead>
                <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3">k</th>
                  <th className="py-2 pr-3">xₖ</th>
                  <th className="py-2 pr-3">yₖ</th>
                  <th className="py-2 pr-3">&nabla;f = (x, 5y)</th>
                  <th className="py-2 pr-3">Optimal &alpha;ₖ</th>
                  <th className="py-2">f(Xₖ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {sdSteps.map((s) => (
                  <tr key={s.k}>
                    <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{s.k}</td>
                    <td className="py-1.5 pr-3">{s.x.toFixed(4)}</td>
                    <td className="py-1.5 pr-3">{s.y.toFixed(4)}</td>
                    <td className="py-1.5 pr-3">({s.gx.toFixed(3)}, {s.gy.toFixed(3)})</td>
                    <td className="py-1.5 pr-3 text-[var(--accent)]">{s.alpha.toFixed(4)}</td>
                    <td className="py-1.5 text-[var(--converged)] font-semibold">{s.fVal.toFixed(5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {topic.visualizerType === 'optimization' && optMode === 'golden' && goldenSteps.length > 0 && (
          <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5 overflow-x-auto">
            <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
              Golden Section 1D Minimization Log (&tau; = 0.618034)
            </div>
            <table className="w-full text-left text-xs font-mono tabular-nums border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3">k</th>
                  <th className="py-2 pr-3">[a, b]</th>
                  <th className="py-2 pr-3">x₁</th>
                  <th className="py-2 pr-3">x₂</th>
                  <th className="py-2 pr-3">f(x₁) vs f(x₂)</th>
                  <th className="py-2">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {goldenSteps.map((s) => (
                  <tr key={s.k}>
                    <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{s.k}</td>
                    <td className="py-1.5 pr-3">[{s.a.toFixed(3)}, {s.b.toFixed(3)}]</td>
                    <td className="py-1.5 pr-3">{s.x1.toFixed(3)}</td>
                    <td className="py-1.5 pr-3">{s.x2.toFixed(3)}</td>
                    <td className="py-1.5 pr-3">{s.fx1.toFixed(2)} vs {s.fx2.toFixed(2)}</td>
                    <td className="py-1.5 text-[var(--converged)]">{s.decision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Interpolation Live Tables & Evaluation Readout */}
        {topic.visualizerType === 'plot-interp' && (
          <div className="space-y-4">
            <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
                <span>Evaluated at x* = <strong>{evalX.toFixed(2)}</strong>:</span>
                <span>Lagrange P(x*) = <strong className="text-[var(--accent)]">{evalLagrange(sortedKnots, evalX).toFixed(4)}</strong></span>
                <span>Cubic Spline S(x*) = <strong className="text-[var(--converged)]">{evalNaturalCubicSpline(splineSegments, evalX).toFixed(4)}</strong></span>
                {parsedFn.valid && (
                  <span>True f(x*) = <strong>{parsedFn.evaluate(evalX).toFixed(4)}</strong></span>
                )}
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                <strong className="text-[var(--accent)]">What this means:</strong> Drag orange points up/down and watch P(x*) bend through every point while Spline S(x*) avoids edge spikes.
              </p>
            </div>

            {topic.id === 'newton-forward-backward' && forwardDiffTable.length > 0 && (
              <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2 overflow-x-auto">
                <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
                  Live Forward Difference Table (from current knots)
                </div>
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-1.5 pr-3">xᵢ</th>
                      <th className="py-1.5 pr-3">yᵢ</th>
                      <th className="py-1.5 pr-3">&Delta;y</th>
                      <th className="py-1.5 pr-3">&Delta;&sup2;y</th>
                      <th className="py-1.5">&Delta;&sup3;y</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {sortedKnots.map((pt, r) => (
                      <tr key={r}>
                        <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{pt.x.toFixed(2)}</td>
                        <td className="py-1.5 pr-3">{pt.y.toFixed(4)}</td>
                        <td className="py-1.5 pr-3 text-[var(--accent)]">
                          {forwardDiffTable[1]?.[r] !== undefined ? forwardDiffTable[1][r].toFixed(4) : ''}
                        </td>
                        <td className="py-1.5 pr-3 text-[var(--converged)]">
                          {forwardDiffTable[2]?.[r] !== undefined ? forwardDiffTable[2][r].toFixed(4) : ''}
                        </td>
                        <td className="py-1.5">
                          {forwardDiffTable[3]?.[r] !== undefined ? forwardDiffTable[3][r].toFixed(4) : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {topic.id === 'lagrange-divided-difference' && dividedDiffTable.length > 0 && (
              <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2 overflow-x-auto">
                <div className="text-xs font-mono font-semibold text-[var(--ink-secondary)]">
                  Live Newton Divided Difference Table (works for uneven spacing)
                </div>
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-1.5 pr-3">xᵢ</th>
                      <th className="py-1.5 pr-3">f[xᵢ]</th>
                      <th className="py-1.5 pr-3">1st Div. Diff</th>
                      <th className="py-1.5 pr-3">2nd Div. Diff</th>
                      <th className="py-1.5">3rd Div. Diff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {sortedKnots.map((pt, r) => (
                      <tr key={r}>
                        <td className="py-1.5 pr-3 text-[var(--ink-muted)]">{pt.x.toFixed(2)}</td>
                        <td className="py-1.5 pr-3">{pt.y.toFixed(4)}</td>
                        <td className="py-1.5 pr-3 text-[var(--accent)]">
                          {dividedDiffTable[1]?.[r] !== undefined ? dividedDiffTable[1][r].toFixed(4) : ''}
                        </td>
                        <td className="py-1.5 pr-3 text-[var(--converged)]">
                          {dividedDiffTable[2]?.[r] !== undefined ? dividedDiffTable[2][r].toFixed(4) : ''}
                        </td>
                        <td className="py-1.5">
                          {dividedDiffTable[3]?.[r] !== undefined ? dividedDiffTable[3][r].toFixed(4) : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Quadrature Comparison + Romberg Table */}
        {topic.visualizerType === 'plot-quadrature' && quadResult && (
          <div className="space-y-4">
            <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="font-semibold text-[var(--ink-primary)]">
                  Live Quadrature Comparison on [{Math.min(paramA, paramB)}, {Math.max(paramA, paramB)}]
                </span>
                <span className="text-[var(--converged)] tabular-nums">
                  Reference Exact &approx; {quadResult.reference.toFixed(6)}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                <strong className="text-[var(--accent)]">What this means:</strong> Compare straight Trapezoidal slices against quadratic Simpson parabolas and optimal Gauss sample points.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs font-mono tabular-nums">
                <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                  <span className="text-[11px] text-[var(--ink-muted)] block">Trapezoidal</span>
                  <span className="font-semibold">{quadResult.trapezoidal.toFixed(6)}</span>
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
                    {quadResult.simpson38 !== null ? quadResult.simpson38.toFixed(6) : 'Needs n % 3=0'}
                  </span>
                </div>
                <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                  <span className="text-[11px] text-[var(--ink-muted)] block">Gauss 1-Pt</span>
                  <span className="font-semibold">{quadResult.gauss1.toFixed(6)}</span>
                </div>
                <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                  <span className="text-[11px] text-[var(--ink-muted)] block">Gauss 2-Pt</span>
                  <span className="font-semibold">{quadResult.gauss2.toFixed(6)}</span>
                </div>
                <div className="p-2.5 rounded border border-[var(--border-main)] bg-[var(--bg-elevated)]">
                  <span className="text-[11px] text-[var(--ink-muted)] block">Gauss 3-Pt</span>
                  <span className="font-semibold text-[var(--converged)]">{quadResult.gauss3.toFixed(6)}</span>
                </div>
              </div>
            </div>

            {topic.id === 'romberg' && quadResult.romberg.length > 0 && (
              <div className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5 overflow-x-auto">
                <div className="text-xs font-mono font-semibold text-[var(--ink-primary)]">
                  Live Romberg Triangular Extrapolation Table
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">
                  <strong className="text-[var(--accent)]">What this means:</strong> Each right-side column combines two Trapezoidal rows to cancel higher-order errors automatically.
                </p>
                <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]">
                      <th className="py-1.5 pr-3">Slices</th>
                      <th className="py-1.5 pr-3">R(j, 0) Trap O(h&sup2;)</th>
                      <th className="py-1.5 pr-3">R(j, 1) O(h&#8308;)</th>
                      <th className="py-1.5 pr-3">R(j, 2) O(h&#8310;)</th>
                      <th className="py-1.5">R(j, 3) O(h&#8312;)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {quadResult.romberg.map((row, j) => (
                      <tr key={j}>
                        <td className="py-1.5 pr-3 text-[var(--ink-muted)]">n = {Math.pow(2, j)}</td>
                        {[0, 1, 2, 3].map((k) => (
                          <td
                            key={k}
                            className={`py-1.5 pr-3 ${
                              j === 3 && k === 3
                                ? 'text-[var(--converged)] font-bold'
                                : row[k] !== undefined
                                ? 'text-[var(--ink-primary)]'
                                : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {row[k] !== undefined ? row[k].toFixed(6) : '—'}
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

        {topic.breakPreset && (
          <div className="text-xs text-[var(--ink-secondary)] flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-[var(--danger)] shrink-0" />
            <RichMathText text={`Failure Case: ${topic.breakPreset.description}`} />
          </div>
        )}
      </div>
    </section>
  );
}
