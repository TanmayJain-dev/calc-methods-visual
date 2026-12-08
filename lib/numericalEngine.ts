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
      error: 'Enter an expression in x, e.g. x^3 - 2*x - 5',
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

    const evalFn = (x: number) => {
      try {
        const v = Number(compiled.evaluate({ x }));
        return Number.isFinite(v) ? v : NaN;
      } catch {
        return NaN;
      }
    };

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
      derivExpr = 'Numerical central difference';
      derivTex = '\\frac{f(x+h)-f(x-h)}{2h}';
      derivEval = (x: number) => {
        const h = 1e-6;
        const v = (evalFn(x + h) - evalFn(x - h)) / (2 * h);
        return Number.isFinite(v) ? v : NaN;
      };
    }

    const testVals = [0, 1, -1, 0.5, 2, 0.25];
    const hasAnyFinite = testVals.some((t) => Number.isFinite(evalFn(t)));
    if (!hasAnyFinite) {
      return {
        valid: false,
        error: 'Expression is undefined on real numbers. Make sure you use variable x.',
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

/* ==================== TAYLOR SERIES BUILDER ==================== */

export interface TaylorResult {
  valid: boolean;
  coeffs: number[];
  polyTex: string;
  evaluate: (x: number) => number;
}

export function buildTaylorApproximation(
  rawExpr: string,
  centerA = 0,
  degree = 3
): TaylorResult {
  const deg = Math.max(0, Math.min(9, Math.floor(degree)));
  try {
    let currNode = parse(rawExpr.trim() || 'sin(x)');
    const coeffs: number[] = [];
    let fact = 1;

    for (let k = 0; k <= deg; k++) {
      if (k > 0) fact *= k;
      const compiled = currNode.compile();
      const val = Number(compiled.evaluate({ x: centerA }));
      coeffs.push(Number.isFinite(val) ? val / fact : 0);
      if (k < deg) {
        currNode = derivative(currNode, 'x');
      }
    }

    const terms: string[] = [];
    coeffs.forEach((c, k) => {
      if (Math.abs(c) < 1e-8) return;
      const absStr = Math.abs(c).toFixed(3).replace(/\.?0+$/, '');
      const sign = c < 0 ? '-' : terms.length > 0 ? '+' : '';
      const xPart =
        k === 0
          ? ''
          : k === 1
          ? centerA === 0
            ? 'x'
            : `(x - ${centerA})`
          : centerA === 0
          ? `x^{${k}}`
          : `(x - ${centerA})^{${k}}`;
      const coeffPart = k === 0 || absStr !== '1' ? absStr : '';
      terms.push(`${sign} ${coeffPart}${xPart}`.trim());
    });

    const polyTex = terms.length > 0 ? terms.join(' ') : '0';

    const evaluate = (x: number) => {
      let sum = 0;
      const dx = x - centerA;
      let pow = 1;
      for (let k = 0; k < coeffs.length; k++) {
        sum += coeffs[k] * pow;
        pow *= dx;
      }
      return sum;
    };

    return { valid: true, coeffs, polyTex, evaluate };
  } catch {
    const fallbackFn = parseUserFunction(rawExpr);
    return {
      valid: false,
      coeffs: [],
      polyTex: 'P_n(x)\\text{ (symbolic derivative unavailable)}',
      evaluate: (x: number) => (fallbackFn.valid ? fallbackFn.evaluate(x) : NaN),
    };
  }
}

/* ==================== IEEE-754 & CATASTROPHIC CANCELLATION ==================== */

export interface IEEE754Breakdown {
  input: number;
  stored32: number;
  absError: number;
  signBit: string;
  exponentBits: string;
  mantissaBits: string;
  biasedExponent: number;
  unbiasedExponent: number;
  hex: string;
  isSpecial: boolean;
}

export function decodeIEEE754(value: number): IEEE754Breakdown {
  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);
  view.setFloat32(0, value, false);
  const uint = view.getUint32(0, false);
  const stored32 = view.getFloat32(0, false);
  const bin = uint.toString(2).padStart(32, '0');
  const signBit = bin[0];
  const exponentBits = bin.slice(1, 9);
  const mantissaBits = bin.slice(9);
  const biasedExponent = parseInt(exponentBits, 2);
  const unbiasedExponent = biasedExponent === 0 ? -126 : biasedExponent - 127;
  const hex = '0x' + uint.toString(16).toUpperCase().padStart(8, '0');
  const isSpecial = biasedExponent === 255;
  const absError = Number.isFinite(value) && Number.isFinite(stored32) ? Math.abs(value - stored32) : 0;

  return {
    input: value,
    stored32,
    absError,
    signBit,
    exponentBits,
    mantissaBits,
    biasedExponent,
    unbiasedExponent,
    hex,
    isSpecial,
  };
}

export interface CancellationRow {
  x: number;
  exact64: number;
  naive32: number;
  stable32: number;
  naiveRelErr: number;
  stableRelErr: number;
}

export function evaluateCancellationSeries(xs = [0.1, 0.01, 0.001, 0.0005, 0.0001]): CancellationRow[] {
  return xs.map((x) => {
    const exact64 = 2 * Math.pow(Math.sin(x / 2), 2);
    const x32 = Math.fround(x);
    const naive32 = Math.fround(1 - Math.fround(Math.cos(x32)));
    const halfSin32 = Math.fround(Math.sin(Math.fround(x32 / 2)));
    const stable32 = Math.fround(2 * Math.fround(halfSin32 * halfSin32));
    const naiveRelErr = exact64 !== 0 ? Math.abs(naive32 - exact64) / Math.abs(exact64) : 0;
    const stableRelErr = exact64 !== 0 ? Math.abs(stable32 - exact64) / Math.abs(exact64) : 0;
    return { x, exact64, naive32, stable32, naiveRelErr, stableRelErr };
  });
}

/* ==================== ODE PARSER ==================== */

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
    const probe = evalFn(0, 1);
    if (!Number.isFinite(probe) && !Number.isFinite(evalFn(1, 1))) {
      return {
        valid: false,
        error: 'ODE evaluates to undefined on real numbers. Use variables x and y.',
        tex,
        evaluate: () => NaN,
      };
    }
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
        : `Derivative available; converges quadratically ($p = 2$) near $x_0 = ${seed}$.`,
      suggestedSeed: seed,
    },
    {
      methodId: 'bisection',
      label: 'Bisection Method',
      status: firstBracket ? 'recommended' : 'unavailable',
      reason: firstBracket
        ? `Guaranteed convergence on sign-change bracket $[${firstBracket[0]}, ${firstBracket[1]}]$.`
        : 'No sign change detected in current view (even root or no real root in view).',
      suggestedBracket: firstBracket,
    },
    {
      methodId: 'secant',
      label: 'Secant Method',
      status: 'recommended',
      reason: `Derivative-free superlinear convergence ($p \\approx 1.618$) using two initial guesses.`,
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
  if (Math.abs(b - a) < 1e-9) {
    return { steps: [], status: 'Bracket endpoints a and b must be distinct.', converged: false };
  }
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
    status: `Reached ${maxIter} iterations: x ≈ ${last?.m.toFixed(6)} (width ${(last?.error * 2).toExponential(2)}).`,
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
  if (!Number.isFinite(x0)) return { steps: [], status: 'Enter a valid number for x₀.', converged: false };
  const steps: NewtonStep[] = [];
  let xCurr = x0;

  for (let n = 0; n < maxIter; n++) {
    const fx = fn.evaluate(xCurr);
    const dfx = fn.evaluateDeriv(xCurr);

    if (!Number.isFinite(fx) || !Number.isFinite(dfx)) {
      return {
        steps,
        status: `Diverged at step ${n}: evaluation became undefined.`,
        converged: false,
      };
    }
    if (Math.abs(dfx) < 1e-10) {
      return {
        steps,
        status: `Stopped at step ${n}: flat tangent f'(${xCurr.toFixed(4)}) ≈ 0 causes division by zero.`,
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
        status: `Diverged at step ${n}: estimate escaped to ${xNext.toExponential(2)}.`,
        converged: false,
      };
    }

    if (error < tol || Math.abs(fn.evaluate(xNext)) < tol) {
      return {
        steps,
        status: `Converged to x ≈ ${xNext.toFixed(6)} in ${n + 1} iterations.`,
        converged: true,
        root: xNext,
      };
    }
    xCurr = xNext;
  }

  const last = steps[steps.length - 1];
  return {
    steps,
    status: `Did not converge after ${maxIter} steps (last x ≈ ${last?.xNext.toFixed(5)} — possible loop or slow root).`,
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
        status: `Stalled at step ${n}: f(xₙ) − f(xₙ₋₁) ≈ 0 (horizontal chord causes division by zero).`,
        converged: false,
      };
    }
    const xNext = xCurr - (fCurr * (xCurr - xPrev)) / denom;
    const error = Math.abs(xNext - xCurr);
    steps.push({ n, xPrev, xCurr, fPrev, fCurr, xNext, error });

    if (error < tol || Math.abs(fn.evaluate(xNext)) < tol) {
      return {
        steps,
        status: `Converged to x ≈ ${xNext.toFixed(6)} in ${n} iterations.`,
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

/* ==================== 1D & 2D OPTIMIZATION SOLVERS ==================== */

export interface GoldenSectionStep {
  k: number;
  a: number;
  b: number;
  x1: number;
  x2: number;
  fx1: number;
  fx2: number;
  width: number;
  decision: string;
}

export function solveGoldenSection(
  fn: ParsedFunction,
  aInit: number,
  bInit: number,
  maxIter = 8
): GoldenSectionStep[] {
  if (!fn.valid) return [];
  let a = Math.min(aInit, bInit);
  let b = Math.max(aInit, bInit);
  if (b - a < 1e-6) return [];

  const tau = (Math.sqrt(5) - 1) / 2; // 0.618034
  const steps: GoldenSectionStep[] = [];

  for (let k = 1; k <= maxIter; k++) {
    const x1 = b - tau * (b - a);
    const x2 = a + tau * (b - a);
    const fx1 = fn.evaluate(x1);
    const fx2 = fn.evaluate(x2);
    const discardRight = fx1 <= fx2;
    steps.push({
      k,
      a,
      b,
      x1,
      x2,
      fx1,
      fx2,
      width: b - a,
      decision: discardRight ? `f(x₁) ≤ f(x₂) → keep [${a.toFixed(3)}, ${x2.toFixed(3)}]` : `f(x₁) > f(x₂) → keep [${x1.toFixed(3)}, ${b.toFixed(3)}]`,
    });
    if (discardRight) b = x2;
    else a = x1;
  }
  return steps;
}

export interface SteepestDescentStep {
  k: number;
  x: number;
  y: number;
  gx: number;
  gy: number;
  alpha: number;
  fVal: number;
}

/**
 * Exact line-search Steepest Descent on f(x, y) = 0.5 x² + 2.5 y² from arbitrary (x0, y0).
 */
export function solveSteepestDescent2D(
  x0: number,
  y0: number,
  maxIter = 7
): SteepestDescentStep[] {
  const steps: SteepestDescentStep[] = [];
  let x = x0;
  let y = y0;

  for (let k = 0; k < maxIter; k++) {
    const gx = x;
    const gy = 5 * y;
    const fVal = 0.5 * x * x + 2.5 * y * y;
    const denom = gx * gx + 5 * gy * gy;
    const alpha = denom > 1e-14 ? (gx * gx + gy * gy) / denom : 0;

    steps.push({ k, x, y, gx, gy, alpha, fVal });
    if (Math.hypot(gx, gy) < 1e-5) break;

    x = x - alpha * gx;
    y = y - alpha * gy;
  }
  return steps;
}

export interface NelderMeadFrame {
  k: number;
  best: Point2D;
  good: Point2D;
  worst: Point2D;
  action: string;
}

export function solveNelderMead2D(maxIter = 8): NelderMeadFrame[] {
  const f = (p: Point2D) => 0.5 * p.x * p.x + 2.5 * p.y * p.y;
  let verts: Point2D[] = [
    { x: 4.5, y: 2.2 },
    { x: 3.2, y: -1.6 },
    { x: 5.1, y: -0.4 },
  ];

  const frames: NelderMeadFrame[] = [];
  for (let k = 0; k < maxIter; k++) {
    verts.sort((a, b) => f(a) - f(b));
    const [B, G, W] = verts;
    const M = { x: 0.5 * (B.x + G.x), y: 0.5 * (B.y + G.y) };
    const R = { x: 2 * M.x - W.x, y: 2 * M.y - W.y };
    let action = 'Reflect W → R';

    if (f(R) < f(B)) {
      const E = { x: M.x + 2 * (R.x - M.x), y: M.y + 2 * (R.y - M.y) };
      if (f(E) < f(R)) {
        verts = [B, G, E];
        action = 'Expand → E';
      } else {
        verts = [B, G, R];
        action = 'Reflect → R';
      }
    } else if (f(R) < f(G)) {
      verts = [B, G, R];
      action = 'Reflect → R';
    } else {
      const C =
        f(R) < f(W)
          ? { x: M.x + 0.5 * (R.x - M.x), y: M.y + 0.5 * (R.y - M.y) }
          : { x: M.x + 0.5 * (W.x - M.x), y: M.y + 0.5 * (W.y - M.y) };
      if (f(C) < f(W)) {
        verts = [B, G, C];
        action = 'Contract → C';
      } else {
        verts = [
          B,
          { x: 0.5 * (B.x + G.x), y: 0.5 * (B.y + G.y) },
          { x: 0.5 * (B.x + W.x), y: 0.5 * (B.y + W.y) },
        ];
        action = 'Shrink toward B';
      }
    }
    const sorted = [...verts].sort((a, b) => f(a) - f(b));
    frames.push({ k: k + 1, best: sorted[0], good: sorted[1], worst: sorted[2], action });
  }
  return frames;
}

/* ==================== QUADRATURE & ROMBERG ==================== */

export interface QuadratureResult {
  trapezoidal: number;
  simpson13: number | null;
  simpson38: number | null;
  gauss1: number;
  gauss2: number;
  gauss3: number;
  reference: number;
  romberg: number[][];
}

export function solveQuadrature(
  fn: ParsedFunction,
  aInit: number,
  bInit: number,
  n: number
): QuadratureResult {
  const a = Math.min(aInit, bInit);
  const b = Math.max(aInit, bInit);
  const safeN = Math.max(2, Math.min(24, Math.floor(n)));
  const h = (b - a) / safeN;

  let trapSum = 0.5 * (fn.evaluate(a) + fn.evaluate(b));
  for (let i = 1; i < safeN; i++) trapSum += fn.evaluate(a + i * h);
  const trapezoidal = trapSum * h;

  let simpson13: number | null = null;
  if (safeN % 2 === 0) {
    let s = fn.evaluate(a) + fn.evaluate(b);
    for (let i = 1; i < safeN; i++) {
      s += (i % 2 === 0 ? 2 : 4) * fn.evaluate(a + i * h);
    }
    simpson13 = (h / 3) * s;
  }

  let simpson38: number | null = null;
  if (safeN % 3 === 0) {
    let s = fn.evaluate(a) + fn.evaluate(b);
    for (let i = 1; i < safeN; i++) {
      s += (i % 3 === 0 ? 2 : 3) * fn.evaluate(a + i * h);
    }
    simpson38 = ((3 * h) / 8) * s;
  }

  const mid = (a + b) / 2;
  const half = (b - a) / 2;
  const gauss1 = half * 2 * fn.evaluate(mid);
  const g2Pt = 1 / Math.sqrt(3);
  const gauss2 = half * (fn.evaluate(mid - half * g2Pt) + fn.evaluate(mid + half * g2Pt));
  const g3Pt = Math.sqrt(3 / 5);
  const gauss3 =
    half *
    ((5 / 9) * fn.evaluate(mid - half * g3Pt) +
      (8 / 9) * fn.evaluate(mid) +
      (5 / 9) * fn.evaluate(mid + half * g3Pt));

  const refN = 200;
  const refH = (b - a) / refN;
  let refS = fn.evaluate(a) + fn.evaluate(b);
  for (let i = 1; i < refN; i++) {
    refS += (i % 2 === 0 ? 2 : 4) * fn.evaluate(a + i * refH);
  }
  const reference = (refH / 3) * refS;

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

  return { trapezoidal, simpson13, simpson38, gauss1, gauss2, gauss3, reference, romberg: R };
}

/* ==================== INTERPOLATION, DIFFERENCE TABLES & SPLINES ==================== */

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
        if (Math.abs(denom) < 1e-8) continue;
        term *= (x - points[j].x) / denom;
      }
    }
    sum += term;
  }
  return sum;
}

export function evalLagrangeBasis(points: Point2D[], i: number, x: number): number {
  let prod = 1;
  for (let j = 0; j < points.length; j++) {
    if (i !== j) {
      const denom = points[i].x - points[j].x;
      if (Math.abs(denom) < 1e-8) continue;
      prod *= (x - points[j].x) / denom;
    }
  }
  return prod;
}

export function buildForwardDiffTable(points: Point2D[]): number[][] {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  const cols: number[][] = [sorted.map((p) => p.y)];
  for (let k = 1; k < n; k++) {
    const prev = cols[k - 1];
    const next: number[] = [];
    for (let i = 0; i < prev.length - 1; i++) {
      next.push(prev[i + 1] - prev[i]);
    }
    cols.push(next);
  }
  return cols;
}

export function buildDividedDiffTable(points: Point2D[]): number[][] {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  const cols: number[][] = [sorted.map((p) => p.y)];
  for (let k = 1; k < n; k++) {
    const prev = cols[k - 1];
    const next: number[] = [];
    for (let i = 0; i < prev.length - 1; i++) {
      const dx = sorted[i + k].x - sorted[i].x;
      next.push(Math.abs(dx) > 1e-8 ? (prev[i + 1] - prev[i]) / dx : 0);
    }
    cols.push(next);
  }
  return cols;
}

export function evalLinearSpline(rawPoints: Point2D[], x: number): number {
  const pts = [...rawPoints].sort((a, b) => a.x - b.x);
  if (pts.length === 0) return NaN;
  if (pts.length === 1) return pts[0].y;
  if (x <= pts[0].x) {
    const dx = Math.max(1e-6, pts[1].x - pts[0].x);
    return pts[0].y + ((pts[1].y - pts[0].y) / dx) * (x - pts[0].x);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    if (x <= pts[i + 1].x || i === pts.length - 2) {
      const dx = Math.max(1e-6, pts[i + 1].x - pts[i].x);
      return pts[i].y + ((pts[i + 1].y - pts[i].y) / dx) * (x - pts[i].x);
    }
  }
  return NaN;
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
  for (let i = 0; i < n; i++) h.push(Math.max(0.02, pts[i + 1].x - pts[i].x));

  const alpha: number[] = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    alpha[i] =
      (3 / h[i]) * (pts[i + 1].y - pts[i].y) - (3 / h[i - 1]) * (pts[i].y - pts[i - 1].y);
  }

  const l = new Array(n + 1).fill(1);
  const mu = new Array(n + 1).fill(0);
  const z = new Array(n + 1).fill(0);

  for (let i = 1; i < n; i++) {
    l[i] = 2 * (h[i - 1] + h[i]) - h[i - 1] * mu[i - 1];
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
  inverse?: number[][];
  pivotRow?: number;
}

export interface LinearSystemResult {
  solution: number[] | null;
  inverseMatrix?: number[][] | null;
  steps: EliminationStep[];
  L: number[][];
  U: number[][];
  croutL: number[][];
  croutU: number[][];
  choleskyL: number[][] | null;
  choleskyError?: string;
  luWarning?: string;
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

  // Doolittle LU (l_ii = 1)
  const L: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  const U: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  let luWarning: string | undefined;

  for (let i = 0; i < n; i++) {
    for (let k = i; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
      U[i][k] = AInit[i][k] - sum;
    }
    if (Math.abs(U[i][i]) < 1e-12) {
      luWarning = `Zero diagonal U[${i + 1},${i + 1}] = 0: unpivoted LU factorization fails unless rows are swapped.`;
    }
    for (let k = i + 1; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
      L[k][i] = Math.abs(U[i][i]) > 1e-12 ? (AInit[k][i] - sum) / U[i][i] : 0;
    }
  }

  // Crout LU (u_ii = 1)
  const croutL: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const croutU: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  for (let j = 0; j < n; j++) {
    for (let i = j; i < n; i++) {
      let sum = 0;
      for (let k = 0; k < j; k++) sum += croutL[i][k] * croutU[k][j];
      croutL[i][j] = AInit[i][j] - sum;
    }
    for (let i = j + 1; i < n; i++) {
      let sum = 0;
      for (let k = 0; k < j; k++) sum += croutL[j][k] * croutU[k][i];
      croutU[j][i] = Math.abs(croutL[j][j]) > 1e-12 ? (AInit[j][i] - sum) / croutL[j][j] : 0;
    }
  }

  // Cholesky A = L * L^T (requires Symmetric Positive Definite)
  let choleskyL: number[][] | null = Array.from({ length: n }, () => new Array(n).fill(0));
  let choleskyError: string | undefined;

  let isSymmetric = true;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(AInit[i][j] - AInit[j][i]) > 1e-7) isSymmetric = false;
    }
  }

  if (!isSymmetric) {
    choleskyL = null;
    choleskyError = 'Matrix A is NOT symmetric (A ≠ Aᵀ). Cholesky requires a Symmetric Positive Definite matrix.';
  } else {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = 0;
        for (let k = 0; k < j; k++) sum += choleskyL[i][k] * choleskyL[j][k];
        if (i === j) {
          const val = AInit[i][i] - sum;
          if (val <= 1e-12) {
            choleskyL = null;
            choleskyError = `Matrix is NOT positive definite (radicand at (${i + 1},${i + 1}) is ${val.toFixed(3)} ≤ 0).`;
            break;
          }
          choleskyL[i][j] = Math.sqrt(val);
        } else {
          choleskyL[i][j] = (AInit[i][j] - sum) / choleskyL[j][j];
        }
      }
      if (!choleskyL) break;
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
        croutL,
        croutU,
        choleskyL,
        choleskyError,
        luWarning,
        warning: `Zero pivot encountered at A[${k + 1},${k + 1}]. Enable Partial Pivoting or check if matrix is singular.`,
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

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * x[j];
    x[i] = sum / A[i][i];
  }

  return { solution: x, steps, L, U, croutL, croutU, choleskyL, choleskyError, luWarning, warning };
}

export function solveGaussJordan(
  AInit: number[][],
  bInit: number[],
  usePivoting = true
): { solution: number[] | null; inverse: number[][] | null; steps: EliminationStep[]; warning?: string } {
  const n = AInit.length;
  const A = AInit.map((r) => [...r]);
  const b = [...bInit];
  const inv = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );

  const steps: EliminationStep[] = [
    {
      description: 'Initial Augmented Matrix [A | b | I]',
      matrix: A.map((r) => [...r]),
      rhs: [...b],
      inverse: inv.map((r) => [...r]),
    },
  ];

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
        [inv[k], inv[maxRow]] = [inv[maxRow], inv[k]];
        steps.push({
          description: `Partial Pivot: Swap R${k + 1} ↔ R${maxRow + 1}`,
          matrix: A.map((r) => [...r]),
          rhs: [...b],
          inverse: inv.map((r) => [...r]),
          pivotRow: k,
        });
      }
    }

    const pivot = A[k][k];
    if (Math.abs(pivot) < 1e-14) {
      return {
        solution: null,
        inverse: null,
        steps,
        warning: `Zero pivot at (${k + 1},${k + 1}) — matrix is singular and has no inverse.`,
      };
    }

    if (Math.abs(pivot - 1) > 1e-12) {
      for (let j = 0; j < n; j++) {
        A[k][j] /= pivot;
        inv[k][j] /= pivot;
      }
      b[k] /= pivot;
      steps.push({
        description: `Normalize pivot row: R${k + 1} ← R${k + 1} / ${pivot.toFixed(4)}`,
        matrix: A.map((r) => [...r]),
        rhs: [...b],
        inverse: inv.map((r) => [...r]),
        pivotRow: k,
      });
    }

    for (let i = 0; i < n; i++) {
      if (i === k || Math.abs(A[i][k]) < 1e-14) continue;
      const factor = A[i][k];
      for (let j = 0; j < n; j++) {
        A[i][j] -= factor * A[k][j];
        inv[i][j] -= factor * inv[k][j];
      }
      b[i] -= factor * b[k];
      steps.push({
        description: `Zero (${i + 1},${k + 1}): R${i + 1} ← R${i + 1} − (${factor.toFixed(4)})·R${k + 1}`,
        matrix: A.map((r) => [...r]),
        rhs: [...b],
        inverse: inv.map((r) => [...r]),
        pivotRow: k,
      });
    }
  }

  return { solution: b, inverse: inv, steps };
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

/* ==================== ODE SOLVERS (INCLUDING PREDICTOR-CORRECTOR) ==================== */

export interface ODETrajectoryPoint {
  n: number;
  x: number;
  yEuler: number;
  yHeun: number;
  yRK4: number;
  yABM: number;
  yABMPred?: number;
  yMilne: number;
}

const clampODE = (v: number) => (!Number.isFinite(v) || Math.abs(v) > 1e5 ? Math.sign(v || 1) * 1e5 : v);

export function solveODE(
  fn: ParsedODEFunction,
  x0: number,
  y0: number,
  h: number,
  stepsCount = 10
): ODETrajectoryPoint[] {
  if (!fn.valid) return [];
  const safeH = Math.max(0.01, Math.min(2.0, h));

  const rk4Step = (x: number, y: number) => {
    const k1 = fn.evaluate(x, y);
    const k2 = fn.evaluate(x + safeH / 2, y + (safeH / 2) * k1);
    const k3 = fn.evaluate(x + safeH / 2, y + (safeH / 2) * k2);
    const k4 = fn.evaluate(x + safeH, y + safeH * k3);
    return clampODE(y + (safeH / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
  };

  const pts: ODETrajectoryPoint[] = [
    { n: 0, x: x0, yEuler: y0, yHeun: y0, yRK4: y0, yABM: y0, yMilne: y0 },
  ];

  let x = x0;
  let yE = y0;
  let yH = y0;
  let yR = y0;

  const xs: number[] = [x0];
  const abmY: number[] = [y0];
  const abmF: number[] = [fn.evaluate(x0, y0)];
  const milneY: number[] = [y0];
  const milneF: number[] = [fn.evaluate(x0, y0)];

  for (let n = 1; n <= stepsCount; n++) {
    // 1. Euler
    const fE = fn.evaluate(x, yE);
    yE = clampODE(yE + safeH * fE);

    // 2. Modified Euler (Heun)
    const fH1 = fn.evaluate(x, yH);
    const yPredH = yH + safeH * fH1;
    const fH2 = fn.evaluate(x + safeH, yPredH);
    yH = clampODE(yH + (safeH / 2) * (fH1 + fH2));

    // 3. Classical RK4
    yR = rk4Step(x, yR);

    const nextX = Number((x + safeH).toFixed(6));
    xs.push(nextX);

    // 4. Adams-Bashforth-Moulton (4-step PECE, bootstrapped with RK4 for n=1..3)
    let yABMVal = yR;
    let yABMPredVal: number | undefined;
    if (n <= 3) {
      yABMVal = yR;
      abmY.push(yABMVal);
      abmF.push(fn.evaluate(nextX, yABMVal));
    } else {
      const f0 = abmF[n - 1];
      const f1 = abmF[n - 2];
      const f2 = abmF[n - 3];
      const f3 = abmF[n - 4];
      const yPred = clampODE(abmY[n - 1] + (safeH / 24) * (55 * f0 - 59 * f1 + 37 * f2 - 9 * f3));
      const fPred = fn.evaluate(nextX, yPred);
      const yCorr = clampODE(abmY[n - 1] + (safeH / 24) * (9 * fPred + 19 * f0 - 5 * f1 + f2));
      yABMPredVal = yPred;
      yABMVal = yCorr;
      abmY.push(yCorr);
      abmF.push(fn.evaluate(nextX, yCorr));
    }

    // 5. Milne's Predictor-Corrector (bootstrapped with RK4 for n=1..3)
    let yMilneVal = yR;
    if (n <= 3) {
      yMilneVal = yR;
      milneY.push(yMilneVal);
      milneF.push(fn.evaluate(nextX, yMilneVal));
    } else {
      const yPredM = clampODE(
        milneY[n - 4] + ((4 * safeH) / 3) * (2 * milneF[n - 3] - milneF[n - 2] + 2 * milneF[n - 1])
      );
      const fPredM = fn.evaluate(nextX, yPredM);
      const yCorrM = clampODE(
        milneY[n - 2] + (safeH / 3) * (milneF[n - 2] + 4 * milneF[n - 1] + fPredM)
      );
      yMilneVal = yCorrM;
      milneY.push(yCorrM);
      milneF.push(fn.evaluate(nextX, yCorrM));
    }

    x = nextX;
    pts.push({
      n,
      x,
      yEuler: yE,
      yHeun: yH,
      yRK4: yR,
      yABM: yABMVal,
      yABMPred: yABMPredVal,
      yMilne: yMilneVal,
    });
  }

  return pts;
}
