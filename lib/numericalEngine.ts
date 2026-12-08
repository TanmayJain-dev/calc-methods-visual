import { parse, derivative, compile } from 'mathjs';

export interface ParsedFunction {
  valid: boolean;
  error?: string;
  expr: string;
  tex: string;
  derivExpr?: string;
  derivTex?: string;
  evaluate: (x: number) => number;
  evaluateDeriv: (x: number) => number;
}

export function parseUserFunction(rawExpr: string): ParsedFunction {
  const expr = rawExpr.trim();
  if (!expr) {
    return {
      valid: false,
      error: 'Enter a mathematical expression in x, e.g. x^3 - 2*x - 5',
      expr: '',
      tex: '',
      evaluate: () => NaN,
      evaluateDeriv: () => NaN,
    };
  }

  try {
    const node = parse(expr);
    const compiled = node.compile();
    const tex = node.toTex({ parenthesis: 'auto' });

    let derivExpr = '';
    let derivTex = '';
    let derivEval: (x: number) => number;

    try {
      const dNode = derivative(node, 'x');
      const dCompiled = dNode.compile();
      derivExpr = dNode.toString();
      derivTex = dNode.toTex({ parenthesis: 'auto' });
      derivEval = (x: number) => {
        try {
          const v = Number(dCompiled.evaluate({ x }));
          return Number.isFinite(v) ? v : NaN;
        } catch {
          return NaN;
        }
      };
    } catch {
      // Fallback to central finite difference if symbolic derivative is unsupported
      derivExpr = 'Numerical central difference';
      derivTex = "\\frac{f(x+h)-f(x-h)}{2h}";
      derivEval = (x: number) => {
        const h = 1e-6;
        const v = (evalFn(x + h) - evalFn(x - h)) / (2 * h);
        return Number.isFinite(v) ? v : NaN;
      };
    }

    const evalFn = (x: number) => {
      try {
        const v = Number(compiled.evaluate({ x }));
        return Number.isFinite(v) ? v : NaN;
      } catch {
        return NaN;
      }
    };

    // Smoke test at a few points
    const testVals = [0, 1, -1, 0.5, 2];
    const hasAnyFinite = testVals.some((t) => Number.isFinite(evalFn(t)));
    if (!hasAnyFinite) {
      return {
        valid: false,
        error: 'Expression evaluates to undefined/NaN on real numbers. Check variable name (use x).',
        expr,
        tex,
        evaluate: () => NaN,
        evaluateDeriv: () => NaN,
      };
    }

    return {
      valid: true,
      expr,
      tex,
      derivExpr,
      derivTex,
      evaluate: evalFn,
      evaluateDeriv: derivEval,
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid mathematical syntax',
      expr,
      tex: expr,
      evaluate: () => NaN,
      evaluateDeriv: () => NaN,
    };
  }
}

export interface ParsedODEFunction {
  valid: boolean;
  error?: string;
  tex: string;
  evaluate: (x: number, y: number) => number;
}

export function parseODEFunction(rawExpr: string): ParsedODEFunction {
  const expr = rawExpr.trim();
  if (!expr) {
    return { valid: false, error: 'Enter f(x, y), e.g. x + y', tex: '', evaluate: () => NaN };
  }
  try {
    const node = parse(expr);
    const compiled = compile(expr);
    const tex = node.toTex({ parenthesis: 'auto' });
    const evalFn = (x: number, y: number) => {
      try {
        const v = Number(compiled.evaluate({ x, y }));
        return Number.isFinite(v) ? v : NaN;
      } catch {
        return NaN;
      }
    };
    evalFn(0, 1);
    return { valid: true, tex, evaluate: evalFn };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid ODE expression',
      tex: expr,
      evaluate: () => NaN,
    };
  }
}

export interface MethodRecommendation {
  methodId: string;
  label: string;
  status: 'recommended' | 'caution' | 'unavailable';
  reason: string;
  suggestedBracket?: [number, number];
  suggestedSeed?: number;
}

export function recommendMethodsForEquation(
  fn: ParsedFunction,
  xMin = -6,
  xMax = 6
): {
  brackets: [number, number][];
  recommendations: MethodRecommendation[];
} {
  if (!fn.valid) return { brackets: [], recommendations: [] };

  const brackets: [number, number][] = [];
  const samples = 240;
  const dx = (xMax - xMin) / samples;
  let prevX = xMin;
  let prevY = fn.evaluate(prevX);

  for (let i = 1; i <= samples; i++) {
    const currX = xMin + i * dx;
    const currY = fn.evaluate(currX);
    if (
      Number.isFinite(prevY) &&
      Number.isFinite(currY) &&
      Math.abs(prevY) < 1e6 &&
      Math.abs(currY) < 1e6 &&
      prevY * currY < 0
    ) {
      brackets.push([Number(prevX.toFixed(2)), Number(currX.toFixed(2))]);
    }
    prevX = currX;
    prevY = currY;
  }

  const firstBracket = brackets[0];
  const seed = firstBracket ? Number(((firstBracket[0] + firstBracket[1]) / 2 + 0.35).toFixed(2)) : 1.5;
  const dfAtSeed = fn.evaluateDeriv(seed);
  const flatDeriv = !Number.isFinite(dfAtSeed) || Math.abs(dfAtSeed) < 1e-4;

  const recommendations: MethodRecommendation[] = [
    {
      methodId: 'newton-raphson',
      label: 'Newton-Raphson',
      status: flatDeriv ? 'caution' : 'recommended',
      reason: flatDeriv
        ? `Derivative $f'(${seed}) \\approx 0$ — tangent may shoot away; pick a steeper seed.`
        : `Symbolic derivative available; converges quadratically ($p = 2$) near $x_0 = ${seed}$.`,
      suggestedSeed: seed,
    },
    {
      methodId: 'bisection',
      label: 'Bisection Method',
      status: firstBracket ? 'recommended' : 'unavailable',
      reason: firstBracket
        ? `Guaranteed convergence on sign-change bracket $[${firstBracket[0]}, ${firstBracket[1]}]$.`
        : 'No sign change detected in $[-6, 6]$ (even-multiplicity root or no real root here).',
      suggestedBracket: firstBracket,
    },
    {
      methodId: 'secant',
      label: 'Secant Method',
      status: 'recommended',
      reason: `Derivative-free superlinear convergence ($p \\approx 1.618$) using two initial points.`,
      suggestedBracket: firstBracket ?? [seed - 0.5, seed + 0.5],
    },
  ];

  return { brackets, recommendations };
}

/* ==================== ROOT FINDING SOLVERS ==================== */

export interface BisectionStep {
  n: number;
  a: number;
  b: number;
  m: number;
  fm: number;
  error: number;
  sign: '+' | '-' | '0';
  nextBracket: [number, number];
}

export function solveBisection(
  fn: ParsedFunction,
  aInit: number,
  bInit: number,
  maxIter = 12,
  tol = 1e-6
): { steps: BisectionStep[]; status: string; converged: boolean; root?: number } {
  if (!fn.valid) return { steps: [], status: 'Invalid function', converged: false };
  let a = Math.min(aInit, bInit);
  let b = Math.max(aInit, bInit);
  const fa0 = fn.evaluate(a);
  const fb0 = fn.evaluate(b);

  if (!Number.isFinite(fa0) || !Number.isFinite(fb0)) {
    return { steps: [], status: 'Function undefined at bracket endpoints.', converged: false };
  }
  if (fa0 * fb0 > 0) {
    return {
      steps: [],
      status: `Invalid bracket: f(${a.toFixed(2)}) = ${fa0.toFixed(3)} and f(${b.toFixed(2)}) = ${fb0.toFixed(3)} have the same sign. Bisection requires f(a)·f(b) < 0.`,
      converged: false,
    };
  }

  const steps: BisectionStep[] = [];
  for (let n = 1; n <= maxIter; n++) {
    const m = (a + b) / 2;
    const fm = fn.evaluate(m);
    const fa = fn.evaluate(a);
    const error = Math.abs(b - a) / 2;
    const sign: '+' | '-' | '0' = fm > 0 ? '+' : fm < 0 ? '-' : '0';

    let nextA = a;
    let nextB = b;
    if (fa * fm < 0) nextB = m;
    else nextA = m;

    steps.push({ n, a, b, m, fm, error, sign, nextBracket: [nextA, nextB] });

    if (Math.abs(fm) < tol || error < tol) {
      return {
        steps,
        status: `Converged to x ≈ ${m.toFixed(6)} in ${n} iterations (|e| < ${tol}).`,
        converged: true,
        root: m,
      };
    }
    a = nextA;
    b = nextB;
  }

  const last = steps[steps.length - 1];
  return {
    steps,
    status: `Reached ${maxIter} iterations: x ≈ ${last?.m.toFixed(6)} (bracket width ${(last?.error * 2).toExponential(2)}).`,
    converged: false,
    root: last?.m,
  };
}

export interface NewtonStep {
  n: number;
  xn: number;
  fxn: number;
  dfxn: number;
  dx: number;
  xNext: number;
  error: number;
}

export function solveNewtonRaphson(
  fn: ParsedFunction,
  x0: number,
  maxIter = 10,
  tol = 1e-6
): { steps: NewtonStep[]; status: string; converged: boolean; root?: number } {
  if (!fn.valid) return { steps: [], status: 'Invalid function', converged: false };
  const steps: NewtonStep[] = [];
  let xCurr = x0;

  for (let n = 0; n < maxIter; n++) {
    const fx = fn.evaluate(xCurr);
    const dfx = fn.evaluateDeriv(xCurr);

    if (!Number.isFinite(fx) || !Number.isFinite(dfx)) {
      return {
        steps,
        status: `Diverged at n = ${n}: evaluation became undefined.`,
        converged: false,
      };
    }
    if (Math.abs(dfx) < 1e-10) {
      return {
        steps,
        status: `Failure at n = ${n}: horizontal tangent f'(${xCurr.toFixed(4)}) ≈ 0 causes division by zero!`,
        converged: false,
      };
    }

    const dx = -fx / dfx;
    const xNext = xCurr + dx;
    const error = Math.abs(dx);

    steps.push({ n, xn: xCurr, fxn: fx, dfxn: dfx, dx, xNext, error });

    if (Math.abs(xNext) > 1e7) {
      return {
        steps,
        status: `Diverged at n = ${n}: iterates escaped to ${xNext.toExponential(2)}.`,
        converged: false,
      };
    }

    if (error < tol || Math.abs(fn.evaluate(xNext)) < tol) {
      return {
        steps,
        status: `Quadratic convergence reached x ≈ ${xNext.toFixed(6)} in ${n + 1} iterations.`,
        converged: true,
        root: xNext,
      };
    }
    xCurr = xNext;
  }

  const last = steps[steps.length - 1];
  return {
    steps,
    status: `Completed ${maxIter} iterations (x ≈ ${last?.xNext.toFixed(6)}). Check for cycling or slow multiplicity convergence.`,
    converged: false,
    root: last?.xNext,
  };
}

export interface SecantStep {
  n: number;
  xPrev: number;
  xCurr: number;
  fPrev: number;
  fCurr: number;
  xNext: number;
  error: number;
}

export function solveSecant(
  fn: ParsedFunction,
  x0Init: number,
  x1Init: number,
  maxIter = 10,
  tol = 1e-6
): { steps: SecantStep[]; status: string; converged: boolean; root?: number } {
  if (!fn.valid) return { steps: [], status: 'Invalid function', converged: false };
  const steps: SecantStep[] = [];
  let xPrev = x0Init;
  let xCurr = x1Init;

  for (let n = 1; n <= maxIter; n++) {
    const fPrev = fn.evaluate(xPrev);
    const fCurr = fn.evaluate(xCurr);
    const denom = fCurr - fPrev;
    if (!Number.isFinite(denom) || Math.abs(denom) < 1e-12) {
      return {
        steps,
        status: `Stalled at n = ${n}: f(x_n) - f(x_{n-1}) ≈ 0 (horizontal secant chord).`,
        converged: false,
      };
    }
    const xNext = xCurr - (fCurr * (xCurr - xPrev)) / denom;
    const error = Math.abs(xNext - xCurr);
    steps.push({ n, xPrev, xCurr, fPrev, fCurr, xNext, error });

    if (error < tol || Math.abs(fn.evaluate(xNext)) < tol) {
      return {
        steps,
        status: `Superlinear convergence reached x ≈ ${xNext.toFixed(6)} in ${n} iterations.`,
        converged: true,
        root: xNext,
      };
    }
    xPrev = xCurr;
    xCurr = xNext;
  }

  const last = steps[steps.length - 1];
  return {
    steps,
    status: `Completed ${maxIter} iterations (x ≈ ${last?.xNext.toFixed(6)}).`,
    converged: false,
    root: last?.xNext,
  };
}

/* ==================== QUADRATURE & ROMBERG ==================== */

export interface QuadratureResult {
  trapezoidal: number;
  simpson13: number | null;
  simpson38: number | null;
  gauss2: number;
  gauss3: number;
  reference: number;
  romberg: number[][];
}

export function solveQuadrature(
  fn: ParsedFunction,
  a: number,
  b: number,
  n: number
): QuadratureResult {
  const safeN = Math.max(2, Math.min(24, Math.floor(n)));
  const h = (b - a) / safeN;

  // Composite Trapezoidal
  let trapSum = 0.5 * (fn.evaluate(a) + fn.evaluate(b));
  for (let i = 1; i < safeN; i++) trapSum += fn.evaluate(a + i * h);
  const trapezoidal = trapSum * h;

  // Composite Simpson 1/3 (requires even n)
  let simpson13: number | null = null;
  if (safeN % 2 === 0) {
    let s = fn.evaluate(a) + fn.evaluate(b);
    for (let i = 1; i < safeN; i++) {
      s += (i % 2 === 0 ? 2 : 4) * fn.evaluate(a + i * h);
    }
    simpson13 = (h / 3) * s;
  }

  // Composite Simpson 3/8 (requires multiple of 3)
  let simpson38: number | null = null;
  if (safeN % 3 === 0) {
    let s = fn.evaluate(a) + fn.evaluate(b);
    for (let i = 1; i < safeN; i++) {
      s += (i % 3 === 0 ? 2 : 3) * fn.evaluate(a + i * h);
    }
    simpson38 = ((3 * h) / 8) * s;
  }

  // 2-Point Gauss-Legendre on [a, b]
  const mid = (a + b) / 2;
  const half = (b - a) / 2;
  const g2Pt = 1 / Math.sqrt(3);
  const gauss2 = half * (fn.evaluate(mid - half * g2Pt) + fn.evaluate(mid + half * g2Pt));

  // 3-Point Gauss-Legendre on [a, b]
  const g3Pt = Math.sqrt(3 / 5);
  const gauss3 =
    half *
    ((5 / 9) * fn.evaluate(mid - half * g3Pt) +
      (8 / 9) * fn.evaluate(mid) +
      (5 / 9) * fn.evaluate(mid + half * g3Pt));

  // High-resolution reference integral (Composite Simpson with 200 slices)
  const refN = 200;
  const refH = (b - a) / refN;
  let refS = fn.evaluate(a) + fn.evaluate(b);
  for (let i = 1; i < refN; i++) {
    refS += (i % 2 === 0 ? 2 : 4) * fn.evaluate(a + i * refH);
  }
  const reference = (refH / 3) * refS;

  // Romberg 4-row table
  const R: number[][] = [];
  for (let j = 0; j < 4; j++) {
    const slices = Math.pow(2, j);
    const hj = (b - a) / slices;
    let sum = 0.5 * (fn.evaluate(a) + fn.evaluate(b));
    for (let i = 1; i < slices; i++) sum += fn.evaluate(a + i * hj);
    R[j] = [sum * hj];
    for (let k = 1; k <= j; k++) {
      const p4 = Math.pow(4, k);
      R[j][k] = (p4 * R[j][k - 1] - R[j - 1][k - 1]) / (p4 - 1);
    }
  }

  return { trapezoidal, simpson13, simpson38, gauss2, gauss3, reference, romberg: R };
}

/* ==================== INTERPOLATION & SPLINES ==================== */

export interface Point2D {
  x: number;
  y: number;
}

export function evalLagrange(points: Point2D[], x: number): number {
  let sum = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    let term = points[i].y;
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        const denom = points[i].x - points[j].x;
        if (Math.abs(denom) < 1e-12) continue;
        term *= (x - points[j].x) / denom;
      }
    }
    sum += term;
  }
  return sum;
}

export interface CubicSplineSegment {
  x0: number;
  x1: number;
  a: number;
  b: number;
  c: number;
  d: number;
}

export function computeNaturalCubicSpline(rawPoints: Point2D[]): CubicSplineSegment[] {
  const pts = [...rawPoints].sort((p, q) => p.x - q.x);
  const n = pts.length - 1;
  if (n < 1) return [];

  const h: number[] = [];
  for (let i = 0; i < n; i++) h.push(Math.max(1e-6, pts[i + 1].x - pts[i].x));

  const alpha: number[] = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    alpha[i] =
      (3 / h[i]) * (pts[i + 1].y - pts[i].y) - (3 / h[i - 1]) * (pts[i].y - pts[i - 1].y);
  }

  const l = new Array(n + 1).fill(1);
  const mu = new Array(n + 1).fill(0);
  const z = new Array(n + 1).fill(0);

  for (let i = 1; i < n; i++) {
    l[i] = 2 * (pts[i + 1].x - pts[i - 1].x) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }

  const c = new Array(n + 1).fill(0);
  const b = new Array(n).fill(0);
  const d = new Array(n).fill(0);

  for (let j = n - 1; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (pts[j + 1].y - pts[j].y) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }

  const segments: CubicSplineSegment[] = [];
  for (let i = 0; i < n; i++) {
    segments.push({ x0: pts[i].x, x1: pts[i + 1].x, a: pts[i].y, b: b[i], c: c[i], d: d[i] });
  }
  return segments;
}

export function evalNaturalCubicSpline(segments: CubicSplineSegment[], x: number): number {
  if (segments.length === 0) return NaN;
  let seg = segments[0];
  for (const s of segments) {
    if (x >= s.x0 && x <= s.x1) {
      seg = s;
      break;
    }
    if (x > s.x1) seg = s;
  }
  const dx = x - seg.x0;
  return seg.a + seg.b * dx + seg.c * dx * dx + seg.d * dx * dx * dx;
}

/* ==================== LINEAR ALGEBRA & EIGENVALUES ==================== */

export interface EliminationStep {
  description: string;
  matrix: number[][];
  rhs: number[];
  pivotRow?: number;
}

export interface LinearSystemResult {
  solution: number[] | null;
  steps: EliminationStep[];
  L: number[][];
  U: number[][];
  warning?: string;
}

export function solveLinearSystem(
  AInit: number[][],
  bInit: number[],
  usePivoting: boolean
): LinearSystemResult {
  const n = AInit.length;
  const A = AInit.map((row) => [...row]);
  const b = [...bInit];
  const steps: EliminationStep[] = [
    {
      description: 'Initial Augmented Matrix [A | b]',
      matrix: A.map((r) => [...r]),
      rhs: [...b],
    },
  ];

  // Doolittle LU on original A (without row swaps for clarity)
  const L: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  const U: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let k = i; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
      U[i][k] = AInit[i][k] - sum;
    }
    for (let k = i + 1; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
      L[k][i] = Math.abs(U[i][i]) > 1e-14 ? (AInit[k][i] - sum) / U[i][i] : 0;
    }
  }

  let warning: string | undefined;

  for (let k = 0; k < n; k++) {
    if (usePivoting) {
      let maxRow = k;
      let maxVal = Math.abs(A[k][k]);
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(A[i][k]) > maxVal) {
          maxVal = Math.abs(A[i][k]);
          maxRow = i;
        }
      }
      if (maxRow !== k) {
        [A[k], A[maxRow]] = [A[maxRow], A[k]];
        [b[k], b[maxRow]] = [b[maxRow], b[k]];
        steps.push({
          description: `Partial Pivot: Swap R${k + 1} ↔ R${maxRow + 1} (largest |a| = ${maxVal.toFixed(4)})`,
          matrix: A.map((r) => [...r]),
          rhs: [...b],
          pivotRow: k,
        });
      }
    }

    if (Math.abs(A[k][k]) < 1e-15) {
      return {
        solution: null,
        steps,
        L,
        U,
        warning: `Zero pivot encountered at A[${k + 1},${k + 1}]. Enable Partial Pivoting or check matrix singularity.`,
      };
    }

    if (!usePivoting && Math.abs(A[k][k]) < 1e-6) {
      warning = `Tiny pivot A[${k + 1},${k + 1}] = ${A[k][k].toExponential(1)} without pivoting amplifies rounding errors!`;
    }

    for (let i = k + 1; i < n; i++) {
      const factor = A[i][k] / A[k][k];
      for (let j = k; j < n; j++) {
        A[i][j] -= factor * A[k][j];
      }
      b[i] -= factor * b[k];
      steps.push({
        description: `Eliminate col ${k + 1}: R${i + 1} ← R${i + 1} − (${factor.toFixed(4)})·R${k + 1}`,
        matrix: A.map((r) => [...r]),
        rhs: [...b],
        pivotRow: k,
      });
    }
  }

  // Back Substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * x[j];
    x[i] = sum / A[i][i];
  }

  return { solution: x, steps, L, U, warning };
}

export interface PowerMethodStep {
  k: number;
  lambda: number;
  vector: number[];
  error: number;
}

export function solvePowerMethod(A: number[][], maxIter = 10): PowerMethodStep[] {
  const n = A.length;
  let v = new Array(n).fill(1);
  let prevLambda = 0;
  const steps: PowerMethodStep[] = [];

  for (let k = 1; k <= maxIter; k++) {
    const Av = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) Av[i] += A[i][j] * v[j];
    }
    const maxAbs = Math.max(...Av.map((val) => Math.abs(val)));
    if (maxAbs < 1e-12) break;
    // Preserve sign of largest-magnitude component
    const domIdx = Av.findIndex((val) => Math.abs(val) === maxAbs);
    const lambda = Av[domIdx];
    const nextV = Av.map((val) => val / lambda);
    const error = k === 1 ? Math.abs(lambda) : Math.abs(lambda - prevLambda);
    steps.push({ k, lambda, vector: nextV, error });
    prevLambda = lambda;
    v = nextV;
  }

  return steps;
}

/* ==================== ODE SOLVERS ==================== */

export interface ODETrajectoryPoint {
  n: number;
  x: number;
  yEuler: number;
  yHeun: number;
  yRK4: number;
}

export function solveODE(
  fn: ParsedODEFunction,
  x0: number,
  y0: number,
  h: number,
  stepsCount = 12
): ODETrajectoryPoint[] {
  if (!fn.valid) return [];
  const pts: ODETrajectoryPoint[] = [{ n: 0, x: x0, yEuler: y0, yHeun: y0, yRK4: y0 }];
  let x = x0;
  let yE = y0;
  let yH = y0;
  let yR = y0;

  for (let n = 1; n <= stepsCount; n++) {
    // Euler
    const fE = fn.evaluate(x, yE);
    yE = yE + h * fE;

    // Modified Euler (Heun's Predictor-Corrector)
    const fH1 = fn.evaluate(x, yH);
    const yPred = yH + h * fH1;
    const fH2 = fn.evaluate(x + h, yPred);
    yH = yH + (h / 2) * (fH1 + fH2);

    // Classical RK4
    const k1 = fn.evaluate(x, yR);
    const k2 = fn.evaluate(x + h / 2, yR + (h / 2) * k1);
    const k3 = fn.evaluate(x + h / 2, yR + (h / 2) * k2);
    const k4 = fn.evaluate(x + h, yR + h * k3);
    yR = yR + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);

    x = Number((x + h).toFixed(6));
    if (!Number.isFinite(yE) || Math.abs(yE) > 1e6) yE = Math.sign(yE || 1) * 1e6;
    if (!Number.isFinite(yH) || Math.abs(yH) > 1e6) yH = Math.sign(yH || 1) * 1e6;
    if (!Number.isFinite(yR) || Math.abs(yR) > 1e6) yR = Math.sign(yR || 1) * 1e6;

    pts.push({ n, x, yEuler: yE, yHeun: yH, yRK4: yR });
  }

  return pts;
}
