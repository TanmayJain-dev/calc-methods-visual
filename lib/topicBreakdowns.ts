export interface FormulaTerm {
  symbol: string;
  meaning: string;
}

export interface TheoryBulletGroup {
  heading: string;
  bullets: string[];
}

export interface TopicBreakdown {
  examDefinition: string;
  formulaSummary: string;
  formulaTerms: FormulaTerm[];
  whatToWrite: string[];
  theoryBullets: TheoryBulletGroup[];
}

export const TOPIC_BREAKDOWNS: Record<string, TopicBreakdown> = {
  'taylor-rolle-mvt': {
    examDefinition:
      'Taylor’s Theorem states that any smooth function $f(x)$ near $x_0$ can be expanded as a polynomial sum $P_n(x)$ using its derivatives at $x_0$, plus a Lagrange remainder term $R_n(x)$ bounding the truncation error.',
    formulaSummary:
      'Build an $n$-th degree curve from the value and slopes at $x_0$, then measure the leftover error at an intermediate point $\\xi$.',
    formulaTerms: [
      { symbol: '$f^{(k)}(x_0)$', meaning: 'The $k$-th derivative evaluated at the anchor point $x_0$ — tells the curve its slope, curvature, and bend.' },
      { symbol: '$(x - x_0)^k / k!$', meaning: 'Distance from $x_0$ raised to power $k$, scaled by $k!$ so each higher derivative stays numerically balanced.' },
      { symbol: '$R_n(x)$', meaning: 'Lagrange Remainder (truncation error) — guarantees the exact error equals the $(n+1)$-th term evaluated at some unknown $\\xi$ between $x_0$ and $x$.' },
    ],
    whatToWrite: [
      '**Step 1 (Rolle / LMVT Check):** Always state and verify continuity on $[a,b]$ and differentiability on $(a,b)$ first before computing $c$.',
      '**Step 2 (Compute Taylor Terms):** Build a clean vertical column of $f(x_0), f\'(x_0), f\'\'(x_0), \\dots$ before substituting into the series.',
      '**Step 3 (Bound Remainder):** Replace $\\xi$ with the endpoint that maximizes $|f^{(n+1)}(\\xi)|$ on the interval to state a numerical error bound.',
    ],
    theoryBullets: [
      {
        heading: 'Why Numerical Analysts Need Taylor Series',
        bullets: [
          '**Foundation of every algorithm:** Newton-Raphson, Euler, Runge-Kutta, and Finite Differences are all derived by keeping 1, 2, or 4 terms of Taylor’s series.',
          '**Local vs. global accuracy:** Near $x_0$, $|x-x_0|$ is tiny so $(x-x_0)^{n+1}$ shrinks rapidly; far from $x_0$, more terms are needed.',
          '**Truncation error:** Dropping terms after degree $n$ introduces a deterministic mathematical error measured by $R_n(x)$.',
        ],
      },
      {
        heading: 'Rolle’s Theorem vs. Lagrange’s MVT',
        bullets: [
          '**Rolle’s Theorem:** Requires $f$ continuous on $[a,b]$, differentiable on $(a,b)$, AND $f(a)=f(b)$ — guarantees a horizontal tangent $f\'(c)=0$.',
          '**Lagrange’s Mean Value Theorem (LMVT):** Drops $f(a)=f(b)$ and guarantees a point $c \\in (a,b)$ whose tangent slope equals the chord slope $\\frac{f(b)-f(a)}{b-a}$.',
          '**Exam Proof Link:** Putting $f(a)=f(b)$ directly into LMVT gives $f\'(c)=0$, proving Rolle’s Theorem is just a special case of LMVT.',
        ],
      },
    ],
  },

  'ieee754-errors': {
    examDefinition:
      'IEEE-754 Single Precision represents real numbers in 32 bits as $(-1)^s \\times (1.M)_2 \\times 2^{E - 127}$, while Absolute ($E_a = |x - \\tilde{x}|$) and Relative ($E_r = E_a / |x|$) errors quantify finite-precision rounding and subtraction loss.',
    formulaSummary:
      'Computes exact numeric distortion caused by chopping/rounding digits or subtracting two nearly equal numbers.',
    formulaTerms: [
      { symbol: '$s$ (1 bit)', meaning: 'Sign bit: `0` gives positive ($+1$), `1` gives negative ($-1$).' },
      { symbol: '$E - 127$ (8 bits)', meaning: 'Exponent shifted by Bias `127` so both tiny fractions and huge powers of 2 fit cleanly.' },
      { symbol: '$1.M$ (23 bits)', meaning: 'Normalized significand with an implicit leading `1.` followed by 23 fractional binary bits.' },
      { symbol: '$E_r = |x - \\tilde{x}| / |x|$', meaning: 'Relative error — measures error as a fraction of true magnitude (drives significant-digit accuracy).' },
    ],
    whatToWrite: [
      '**Absolute vs. Relative:** Write $E_a = |x - \\tilde{x}|$ with units, and $E_r = E_a / |x|$, $E_p = E_r \\times 100\\%$ cleanly.',
      '**IEEE-754 Packing:** Convert decimal $\\to$ binary $\\to$ normalize to $1.M \\times 2^e \\to$ compute biased exponent $E = e + 127 \\to$ write hex.',
      '**Avoid Cancellation:** Never leave $1 - \\cos x$ or $\\sqrt{x+1}-\\sqrt{x}$ unsimplified for small $x$; rationalize or use half-angle identities.',
    ],
    theoryBullets: [
      {
        heading: 'Types of Numerical Errors (Frequent 2.5M Question)',
        bullets: [
          '**Inherent Error:** Already exists in input measurements or physical constants before any calculation begins.',
          '**Truncation Error:** Caused by stopping an infinite series or differential limit early (e.g., Taylor $O(h^2)$).',
          '**Round-off Error:** Caused by finite machine digits (e.g., chopping $\\pi$ after 4 decimals or IEEE-754 24-bit mantissa).',
        ],
      },
      {
        heading: 'Catastrophic Cancellation (Loss of Significance)',
        bullets: [
          '**Why it happens:** Subtracting two almost-equal floating-point numbers wipes out leading matching digits, leaving noisy trailing digits.',
          '**Exam Fix 1 (Trigonometry):** Replace $1 - \\cos x$ with $2\\sin^2(x/2)$ when $x \\approx 0$.',
          '**Exam Fix 2 (Radicals / Quadratics):** Multiply $\\sqrt{b^2 - 4ac}$ differences by conjugates like $\\frac{-2c}{b + \\sqrt{b^2-4ac}}$.',
        ],
      },
    ],
  },

  bisection: {
    examDefinition:
      'Bisection Method (Bolzano’s Method) repeatedly halves a bracketing interval $[a, b]$ where $f(a)\\cdot f(b) < 0$, guaranteeing linear convergence to a simple root using the Intermediate Value Theorem.',
    formulaSummary:
      'Slices the search bracket in half every iteration and keeps whichever sub-half still traps a sign change.',
    formulaTerms: [
      { symbol: '$f(a) \\cdot f(b) < 0$', meaning: 'Bracketing check — proves $f(x)$ flips sign at least once inside $[a, b]$, so a root must lie inside.' },
      { symbol: '$c = (a + b) / 2$', meaning: 'Exact midpoint of the current interval — your newest root estimate.' },
      { symbol: '$n \\ge \\ln(\\frac{b-a}{\\epsilon}) / \\ln 2$', meaning: 'Exact guaranteed iteration formula to push error below tolerance $\\epsilon$ beforehand.' },
    ],
    whatToWrite: [
      '**Step 1 (Establish Bracket):** Evaluate integer values like $f(0), f(1), f(2)$ until opposite signs appear and state IVT.',
      '**Step 2 (Draw Clean Table):** Use columns `Iter | a | b | c=(a+b)/2 | f(c) | Update` rounded to 4 decimals.',
      '**Step 3 (Stopping Rule):** Stop when $|b_n - a_n| < \\epsilon$ or consecutive $c$ values match to required decimal places.',
    ],
    theoryBullets: [
      {
        heading: 'Strengths & Convergence Behavior',
        bullets: [
          '**Guaranteed convergence:** As long as $f(x)$ is continuous and $f(a)f(b) < 0$, Bisection NEVER diverges.',
          '**Rate of convergence ($p=1$):** Linear convergence — error cuts strictly by factor $0.5$ per iteration ($\approx 3.3$ steps per extra decimal digit).',
          '**Exact step prediction:** Unlike Newton or Secant, you know the maximum steps $n$ before doing step 1.',
        ],
      },
      {
        heading: 'Limitations to Mention in Theory Answers',
        bullets: [
          '**Slow speed:** Needs far more iterations than Newton-Raphson for high precision.',
          '**Blind to even-multiplicity roots:** Cannot bracket tangent roots like $(x-2)^2 = 0$ because $f(x)$ never changes sign.',
        ],
      },
    ],
  },

  'newton-raphson': {
    examDefinition:
      'Newton-Raphson Method approximates a root linearly using the tangent line at $x_n$, setting the tangent equal to zero to obtain the quadratically convergent iteration $x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$.',
    formulaSummary:
      'Slides down the local tangent line from $(x_n, f(x_n))$ straight to where that tangent hits the $x$-axis.',
    formulaTerms: [
      { symbol: '$x_n$', meaning: 'Current root estimate along the $x$-axis.' },
      { symbol: '$f(x_n)$', meaning: 'Vertical height away from zero — how far off our current guess still is.' },
      { symbol: '$f\'(x_n)$', meaning: 'Slope of the tangent at $x_n$ — dividing $f(x_n)$ by $f\'(x_n)$ gives the horizontal run back to zero.' },
    ],
    whatToWrite: [
      '**Check Mode First:** Set your scientific calculator to **RAD** if $f(x)$ has $\\sin x, \\cos x, \\tan x$.',
      '**Write Explicit Formula First:** Always differentiate $f\'(x)$ and simplify $x_{n+1} = x_n - f(x_n)/f\'(x_n)$ before plugging numbers.',
      '**Square-Root / Cube-Root Trick:** Convert $\\sqrt[3]{N}$ to $f(x) = x^3 - N = 0$ so $x_{n+1} = \\frac{1}{3}(2x_n + N/x_n^2)$.',
    ],
    theoryBullets: [
      {
        heading: 'Quadratic Convergence (Rate = 2) Proof Core',
        bullets: [
          '**Taylor error link:** Expanding $f(\\alpha) = 0$ around $x_n = \\alpha + e_n$ yields $e_{n+1} \\approx \\frac{f\'\'(\\alpha)}{2f\'(\\alpha)} e_n^2$.',
          '**Doubling digits:** Correct decimal places roughly **double every step** (2 $\\to$ 4 $\\to$ 8 digits), making it the fastest common solver.',
          '**Derivation marks:** Always express $f(x_n) + (\\alpha - x_n)f\'(x_n) + \\frac{1}{2}(\\alpha - x_n)^2 f\'\'(\\xi) = 0$ cleanly.',
        ],
      },
      {
        heading: 'When Newton-Raphson Fails (Exam Favorite)',
        bullets: [
          '**Zero/Near-zero derivative ($f\'(x_n) \\approx 0$):** Tangent becomes horizontal and shoots $x_{n+1}$ out toward infinity.',
          '**Inflection point near root:** Causes alternating oscillations or divergence away from the true root.',
          '**Multiple roots:** Convergence drops from quadratic ($p=2$) down to slow linear ($p=1$).',
        ],
      },
    ],
  },

  secant: {
    examDefinition:
      'Secant Method replaces the exact derivative in Newton-Raphson with a backward difference chord slope across two prior points $x_{n-1}$ and $x_n$, achieving superlinear convergence ($p \\approx 1.618$) without requiring $f\'(x)$.',
    formulaSummary:
      'Draws a straight chord through your last two points and takes its $x$-intercept as the next estimate.',
    formulaTerms: [
      { symbol: '$x_n, x_{n-1}$', meaning: 'Your two most recent root approximations (does not need to bracket opposite signs).' },
      { symbol: '$\\frac{f(x_n) - f(x_{n-1})}{x_n - x_{n-1}}$', meaning: 'Finite-difference chord slope — approximates $f\'(x_n)$ automatically without calculus.' },
      { symbol: '$x_{n+1}$', meaning: 'Where that chord crosses $y=0$, always discarding the oldest point $x_{n-1}$ afterwards.' },
    ],
    whatToWrite: [
      '**Symmetry Formula Check:** Write the combined single-fraction form $x_{n+1} = \\frac{x_{n-1}f(x_n) - x_n f(x_{n-1})}{f(x_n) - f(x_{n-1})}$ to reduce arithmetic errors.',
      '**No Sign Check Update:** Unlike Regula-Falsi, ALWAYS overwrite $(x_{n-1}, x_n) \\leftarrow (x_n, x_{n+1})$ regardless of signs.',
      '**Division Guard:** Verify $f(x_n) \\neq f(x_{n-1})$ before dividing.',
    ],
    theoryBullets: [
      {
        heading: 'Secant vs. Newton vs. Regula-Falsi',
        bullets: [
          '**Golden Ratio Convergence ($p \\approx 1.618$):** Faster than Bisection ($1.0$) and nearly as fast as Newton ($2.0$), using only 1 new $f(x)$ evaluation per step.',
          '**Why skip $f\'(x)$:** Crucial when $f(x)$ comes from black-box simulations or messy implicit equations where analytical derivatives are expensive.',
          '**Regula-Falsi difference:** Regula-Falsi keeps opposite signs locked (guaranteed but $p=1$); Secant blindly shifts forward ($p=1.618$ but can diverge).',
        ],
      },
    ],
  },

  'optimization-unconstrained': {
    examDefinition:
      'Unconstrained optimization locates extreme points where $\\nabla f(X) = 0$ using Golden Section / Fibonacci interval reduction in 1D, Steepest Descent along $-\\nabla f(X_k)$ with exact line search in $n$D, or derivative-free Nelder-Mead simplex moves.',
    formulaSummary:
      'Shrinks 1D uncertainty intervals by Fibonacci/Golden ratios, or steps along the steepest downhill gradient vector until slope hits zero.',
    formulaTerms: [
      { symbol: '$\\tau = (\\sqrt{5}-1)/2$', meaning: 'Golden Ratio ($\approx 0.6180$) — preserves identical bracket geometry so one old point gets reused each step.' },
      { symbol: '$-\\nabla f(X_k)$', meaning: 'Direction of fastest instantaneous decrease at $X_k$ (perpendicular to contour curves).' },
      { symbol: '$\\alpha_k$', meaning: 'Optimal step length found by minimizing $\\phi(\\alpha) = f(X_k - \\alpha \\nabla f_k)$ ($d\\phi/d\\alpha = 0$).' },
    ],
    whatToWrite: [
      '**Golden Section / Fibonacci ($n$ steps):** Compute interior test points $x_1, x_2$, compare $f(x_1)$ vs $f(x_2)$, and drop the higher-value outer end (for minimization).',
      '**Steepest Descent Steps:** (1) Find $\\nabla f(X_k)$, (2) write $X(\\alpha) = X_k - \\alpha\\nabla f_k$, (3) solve $d f(X(\\alpha))/d\\alpha = 0$ for $\\alpha_k$, (4) update $X_{k+1}$.',
      '**1D Newton Minimization:** Iterate $x_{k+1} = x_k - f\'(x_k)/f\'\'(x_k)$ and confirm $f\'\'(x^*) > 0$ for a minimum.',
    ],
    theoryBullets: [
      {
        heading: '1D Search: Fibonacci vs. Golden Section',
        bullets: [
          '**Unimodality assumption:** Both methods strictly assume $f(x)$ has only a single valley inside $[a, b]$.',
          '**Point reuse advantage:** Evaluating $2$ points initially and only $1$ new point per subsequent step halves computational effort.',
          '**Fibonacci advantage:** Requires specifying total steps $n$ upfront ($F_0=1, F_1=1, F_2=2, \\dots$) and achieves optimal interval compression.',
        ],
      },
      {
        heading: 'Multivariate: Steepest Descent & Nelder-Mead',
        bullets: [
          '**Orthogonal zig-zag property:** Exact line search forces consecutive gradients $\\nabla f_{k+1} \\cdot \\nabla f_k = 0$ ($90^\\circ$ turns in narrow valleys).',
          '**Nelder-Mead Simplex:** Moves an $(n+1)$-vertex polygon via Reflection, Expansion, Contraction, and Shrink — zero derivatives required.',
        ],
      },
    ],
  },

  'interp-error-runge': {
    examDefinition:
      'The Polynomial Interpolation Theorem guarantees a unique polynomial $P_n(x)$ of degree $\\le n$ through $n+1$ distinct nodes, with truncation error $E_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!} \\prod_{i=0}^n (x - x_i)$, though high-degree equally spaced fits trigger Runge’s oscillation phenomenon.',
    formulaSummary:
      'Bounds the exact difference between true $f(x)$ and interpolating polynomial $P_n(x)$ using node spacing products.',
    formulaTerms: [
      { symbol: '$\\prod_{i=0}^n (x - x_i)$', meaning: 'Node-product polynomial — automatically vanishes at every known table point $x_i$ and swells near edges.' },
      { symbol: '$f^{(n+1)}(\\xi) / (n+1)!$', meaning: 'Curvature amplitude of degree $n+1$ scaling the node error.' },
      { symbol: '$|x - x_i|$ Bound', meaning: 'For $|x - x_0| < h$, maximizing $|u(1-u)| \\le 1/4$ bounds linear interpolation error below $h^2 M_2 / 8$.' },
    ],
    whatToWrite: [
      '**Uniqueness Proof:** Assume two polynomials $P_n$ and $Q_n$ fit all $n+1$ points; then $D(x)=P_n-Q_n$ of degree $\\le n$ has $n+1$ roots, forcing $D(x) \\equiv 0$.',
      '**Error Bounds Exam Question:** Write $E_n(x)$ explicitly, factor $(n+1)!$, and maximize $|\\omega_{n+1}(x)|$ over the requested sub-interval.',
      '**Runge Fix:** Mention Chebyshev nodes (clustered near endpoints) or Piecewise Cubic Splines instead of high-degree polynomials.',
    ],
    theoryBullets: [
      {
        heading: 'Core Theorems & Edge Behavior',
        bullets: [
          '**Exact polynomial reproduction:** If $f(x)$ itself has degree $\\le n$, $f^{(n+1)} \\equiv 0$ so $E_n(x) = 0$ everywhere.',
          '**Runge’s Phenomenon:** Adding equidistant points on bell-shaped functions (like $\\frac{1}{1+25x^2}$) makes edges oscillate wildly instead of converging.',
          '**Chebyshev Cure:** Concentrating nodes near $-1$ and $+1$ via $x_k = \\cos\\left(\\frac{2k+1}{2n+2}\\pi\\right)$ flattens $\\prod (x-x_k)$ uniformly.',
        ],
      },
    ],
  },

  'newton-forward-backward': {
    examDefinition:
      'Gregory-Newton Forward and Backward interpolation formulas express an $n$-th degree polynomial on equally spaced nodes $x_k = x_0 + kh$ using forward ($\\Delta$) differences near the top of the table or backward ($\\nabla$) differences near the bottom.',
    formulaSummary:
      'Reads stepped diagonals down-right ($\\Delta$) or up-right ($\\nabla$) from a difference table and multiplies them by falling/rising factorials of $u$.',
    formulaTerms: [
      { symbol: '$u = (x - x_0) / h$', meaning: 'Dimensionless normalized distance forward from top anchor $x_0$ (best when $0 \\le u \\le 1$).' },
      { symbol: '$v = (x - x_n) / h$', meaning: 'Dimensionless distance backward from bottom anchor $x_n$ (usually negative, $-1 \\le v \\le 0$).' },
      { symbol: '$\\Delta^k y_0, \\nabla^k y_n$', meaning: 'Finite differences built strictly by subtracting upper/earlier row from lower/later row ($y_{i+1}-y_i$).' },
    ],
    whatToWrite: [
      '**Equal Spacing Check:** Confirm step size $h = x_{i+1} - x_i$ is constant across the whole table first.',
      '**Forward vs. Backward Pick:** Pick **Forward** ($u$) if query $x$ is near the top row; pick **Backward** ($v$) if near the bottom row.',
      '**Difference Table Rule:** Keep careful alignment so every difference sits visually mid-way between its two parent rows; top slanted diagonal = $\\Delta^k y_0$, bottom slanted diagonal = $\\nabla^k y_n$.',
    ],
    theoryBullets: [
      {
        heading: 'Finite Difference & Shift Operators (2–5M Theory)',
        bullets: [
          '**Key Operator Identities:** $E = 1 + \\Delta$, $E^{-1} = 1 - \\nabla$, $E = e^{hD}$, and $\\Delta \\nabla = \\Delta - \\nabla = \\delta^2$.',
          '**Fundamental Difference Theorem:** For an $n$-th degree polynomial $a_n x^n + \\dots$, $\\Delta^n P_n(x) = a_n n! h^n$ (constant) and $\\Delta^{n+1} P_n(x) = 0$.',
          '**Factorial sign rule:** Forward uses **minus** signs $u(u-1)(u-2)\\dots$; Backward uses **plus** signs $v(v+1)(v+2)\\dots$.',
        ],
      },
    ],
  },

  'lagrange-divided-difference': {
    examDefinition:
      'Lagrange and Newton’s Divided Difference formulas interpolate arbitrary unequally spaced data $(x_i, y_i)$: Lagrange sums cardinal basis polynomials $L_i(x)$ directly, whereas Divided Differences build recursive slope ratios invariant under node reordering.',
    formulaSummary:
      'Handles non-uniform tables by weighting each $y_i$ with a switch polynomial ($1$ at $x_i$, $0$ elsewhere) or nested chord slopes.',
    formulaTerms: [
      { symbol: '$L_i(x) = \\prod_{j\\neq i} \\frac{x-x_j}{x_i-x_j}$', meaning: 'Cardinal switch — equals $1$ at $x = x_i$ and drops to $0$ at every other table node $x_j$.' },
      { symbol: '$f[x_i, x_{i+1}]$', meaning: 'First divided difference $(y_{i+1}-y_i)/(x_{i+1}-x_i)$ — generalizes slope when spacing varies.' },
      { symbol: '$f[x_0, \\dots, x_k]$', meaning: 'Higher divided differences dividing difference of previous column by widest span $(x_k - x_0)$.' },
    ],
    whatToWrite: [
      '**Unequal Spacing = Lagrange / Divided Diff:** Never use Newton Forward if $x_{i+1}-x_i$ changes across rows.',
      '**Lagrange Partial Fractions:** Write $L(x)$ for the numerator $3x^2+x+1$ at roots of denominator ($x=1,2,3$), then divide by $(x-1)(x-2)(x-3)$.',
      '**Divided Diff Denominator Guard:** At column $k$, always divide by $(x_{i+k} - x_i)$ (the outer endpoints), NOT adjacent points!',
    ],
    theoryBullets: [
      {
        heading: 'When to Prefer Lagrange vs. Newton Divided Difference',
        bullets: [
          '**Lagrange advantage:** Clean one-shot formula with no table needed; also solves inverse interpolation ($x$ as function of $y$) and partial fraction splits effortlessly.',
          '**Newton Divided Diff advantage:** Modular — adding one new data point simply adds one extra term without recomputing previous coefficients.',
          '**Symmetry theorem:** $f[x_0, x_1, \\dots, x_n] = \\frac{f^{(n)}(\\xi)}{n!}$ and stays unchanged regardless of node order.',
        ],
      },
    ],
  },

  'newton-cotes': {
    examDefinition:
      'Closed Newton-Cotes quadrature approximates $\\int_a^b f(x)\\,dx$ by integrating piecewise polynomial interpolants on $n$ equal sub-intervals of width $h=(b-a)/n$: Trapezoidal ($n=1$ linear, $O(h^2)$), Simpson’s 1/3 ($n=2$ quadratic, $O(h^4)$), and Simpson’s 3/8 ($n=3$ cubic, $O(h^4)$).',
    formulaSummary:
      'Slices $[a, b]$ into equal strips and weights interior points by $2$ (trapezoids), $4,2$ (parabolas), or $3,3,2$ (cubics).',
    formulaTerms: [
      { symbol: '$h = (b-a)/n$', meaning: 'Uniform strip width across all $n$ sub-intervals ($n+1$ total table points $y_0 \\dots y_n$).' },
      { symbol: '$y_0 + y_n$', meaning: 'Endpoint ordinates — appear exactly once in every Newton-Cotes rule.' },
      { symbol: 'Rule Weights', meaning: 'Trapezoidal `[1, 2..2, 1] * h/2`; Simpson 1/3 `[1, 4, 2, 4.., 1] * h/3`; Simpson 3/8 `[1, 3, 3, 2.., 1] * 3h/8`.' },
    ],
    whatToWrite: [
      '**Check $n$ Divisibility First:** Simpson’s 1/3 STRICTLY needs **even $n$** ($n=2,4,6\\dots$); Simpson’s 3/8 STRICTLY needs **$n$ divisible by 3** ($n=3,6,9\\dots$).',
      '**Table Format:** List $i$, $x_i$, and $y_i = f(x_i)$ rounded to **5 decimals** before multiplying weights so final answer stays accurate to 4 decimals.',
      '**Mixed $n$ Question ($n=5$ etc.):** Split into Simpson 1/3 for first 2 intervals + Simpson 3/8 for remaining 3 intervals!',
    ],
    theoryBullets: [
      {
        heading: 'Accuracy Surprise: Why Simpson’s 1/3 Beats Expectations',
        bullets: [
          '**Bonus degree of precision:** Fitted with parabolas (degree 2), yet symmetry cancels the cubic term so Simpson’s 1/3 integrates **cubics ($x^3$) with ZERO error** ($O(h^4)$).',
          '**Error comparison:** Trapezoidal error $= -\\frac{(b-a)h^2}{12}f\'\'(\\xi)$; Simpson 1/3 error $= -\\frac{(b-a)h^4}{180}f^{(4)}(\\xi)$; Simpson 3/8 error $= -\\frac{(b-a)h^4}{80}f^{(4)}(\\xi)$.',
          '**Higher accuracy with smaller $h$:** Halving $h$ cuts Trapezoidal error by $4\\times$, whereas Simpson’s error drops by $16\\times$!',
        ],
      },
    ],
  },

  romberg: {
    examDefinition:
      'Romberg Integration combines repeated Trapezoidal estimates obtained by halving step sizes ($h, h/2, h/4, \\dots$) with Richardson Extrapolation $R(j,k) = \\frac{4^k R(j+1,k-1) - R(j,k-1)}{4^k - 1}$ to cancel even-power $O(h^2), O(h^4), O(h^6)$ error terms.',
    formulaSummary:
      'Extrapolates cheap $O(h^2)$ Trapezoidal estimates diagonally into ultra-accurate $O(h^4)$, $O(h^6)$, and $O(h^8)$ answers.',
    formulaTerms: [
      { symbol: '$R(j, 0) = T(h / 2^j)$', meaning: 'Column 0: standard Trapezoidal rule evaluated at step sizes $h, h/2, h/4, \\dots$.' },
      { symbol: '$4^k$', meaning: 'Elimination multiplier canceling $O(h^{2k})$ error terms ($4$ for first pass $\\to$ Simpson’s 1/3 equivalent, $16$ for second pass $\\to$ Boole’s equivalent, $64$ for third).' },
      { symbol: '$R(j+1, k-1)$', meaning: 'More refined (finer-$h$) neighbor below-left inside the triangular Romberg tableau.' },
    ],
    whatToWrite: [
      '**Step 1 (Trapezoidal Column):** Reuse old interior $y$-points when halving $h$ so $T(h/2) = \\frac{1}{2}T(h) + \\frac{h}{2}\\sum f(\\text{new midpoints})$.',
      '**Step 2 (Build Triangular Table):** Label columns $O(h^2)$, $O(h^4)$ ($\\frac{4 T_{low} - T_{high}}{3}$), $O(h^6)$ ($\\frac{16 S_{low} - S_{high}}{15}$).',
      '**Step 3 (Convergence Check):** Stop when consecutive bottom-diagonal entries agree to the asked decimal places.',
    ],
    theoryBullets: [
      {
        heading: 'Why Richardson Extrapolation Works (Euler-Maclaurin)',
        bullets: [
          '**Only even error powers:** The Euler-Maclaurin expansion proves Trapezoidal error has the shape $c_1 h^2 + c_2 h^4 + c_3 h^6 + \\dots$ (no odd powers!).',
          '**$O(h^2) \\to O(h^4)$ equivalence:** Computing $(4T(h/2) - T(h))/3$ reproduces Simpson’s 1/3 rule algebraically without separately applying Simpson weights.',
          '**Extra efficiency:** Every mesh refinement doubles accuracy order cleanly without discarding prior function evaluations.',
        ],
      },
    ],
  },

  'gaussian-quadrature': {
    examDefinition:
      'Gaussian Quadrature achieves maximum algebraic precision ($2n-1$) using only $n$ function evaluations by picking optimal Legendre polynomial root nodes $t_i \\in [-1, 1]$ and corresponding weights $w_i$ via $\\int_{-1}^1 g(t)\\,dt \\approx \\sum_{i=1}^n w_i g(t_i)$.',
    formulaSummary:
      'Replaces rigid equally spaced sample points with mathematically optimal points inside $[-1, 1]$ to double polynomial exactness.',
    formulaTerms: [
      { symbol: '$t_i$ (Abscissae)', meaning: 'Roots of the $n$-th Legendre polynomial $P_n(t)=0$ (e.g., $\\pm 1/\\sqrt{3} \\approx \\pm 0.57735$ for $n=2$).' },
      { symbol: '$w_i$ (Weights)', meaning: 'Exact weights integrating Lagrange polynomials on $[-1, 1]$ (always sum to interval length $= 2$).' },
      { symbol: '$x = \\frac{b-a}{2}t + \\frac{b+a}{2}$', meaning: 'Mandatory linear map converting general $[a, b]$ limits into $[-1, 1]$, paired with $dx = \\frac{b-a}{2}\\,dt$.' },
    ],
    whatToWrite: [
      '**Transform First if $[a,b] \\neq [-1,1]$:** Write $x = \\frac{b-a}{2}t + \\frac{a+b}{2}$ and $dx = \\frac{b-a}{2}\\,dt$ explicitly — never forget the $\\frac{b-a}{2}$ Jacobian factor!',
      '**Memorize $n=1,2,3$ Constants:** 1-pt: $(0, w=2)$; 2-pt: $(\\pm 0.577350, w=1)$; 3-pt: $(\\pm 0.774597, w=5/9)$ and $(0, w=8/9)$.',
      '**Check Endpoint Symmetry:** Because nodes come in $\\pm t_i$ pairs with equal weights, even functions halve your evaluation work!',
    ],
    theoryBullets: [
      {
        heading: 'Why $n$-Point Gauss Integrates Degree $2n-1$ Exactly',
        bullets: [
          '**Twice the degrees of freedom:** Picking both $n$ nodes AND $n$ weights gives $2n$ free parameters, matching polynomials up to degree $2n-1$ (exact for cubics with just 2 points!).',
          '**Open quadrature benefit:** Since $t_i$ always stay strictly inside $(-1, 1)$ and never touch $\\pm 1$, Gauss quadrature works even when endpoints have integrable singularities.',
          '**Derivation (2-pt):** Match $\\int_{-1}^1 t^k\\,dt = w_1 t_1^k + w_2 t_2^k$ for $k=0,1,2,3 \\implies w_1=w_2=1, t_{1,2}=\\pm 1/\\sqrt{3}$.',
        ],
      },
    ],
  },

  'gauss-elimination-pivoting': {
    examDefinition:
      'Gauss Elimination reduces a linear system $Ax = b$ into upper triangular form $[U \\mid c]$ via systematic row operations and solves for $x$ via back-substitution; Partial Pivoting swaps rows so the largest-magnitude element $|a_{kk}|$ becomes each pivot.',
    formulaSummary:
      'Multiplies pivot row $k$ by $m_{ik} = a_{ik}/a_{kk}$ and subtracts from lower rows to build zeros below the diagonal.',
    formulaTerms: [
      { symbol: '$[A \\mid b]$', meaning: 'Augmented matrix keeping coefficients and right-hand constants locked in step during row operations.' },
      { symbol: '$m_{ik} = a_{ik} / a_{kk}$', meaning: 'Elimination multiplier clearing entry $(i, k)$ below diagonal pivot $a_{kk}$.' },
      { symbol: 'Partial Pivoting', meaning: 'Row swap bringing max $|a_{ik}|$ ($i \\ge k$) to the diagonal so division by tiny/zero pivots never amplifies rounding error.' },
    ],
    whatToWrite: [
      '**Always Pivot on Zero or Tiny Diagonal:** Write `Swap R_k <-> R_j` explicitly whenever $|a_{kk}|$ is zero or smaller than entries below it.',
      '**Preserve Multipliers Clearly:** Annotate every step with `R_i <- R_i - (m_ik) R_k` so partial marks stay intact even if one arithmetic slip occurs.',
      '**Back-Substitute Bottom-Up:** Solve $x_n$ first from the bottom row, then substitute upward cleanly to $x_1$.',
    ],
    theoryBullets: [
      {
        heading: 'Pivoting, Complexity & Ill-Conditioning',
        bullets: [
          '**Why Partial Pivoting is mandatory:** Dividing by tiny $a_{kk} = 10^{-5}$ multiplies rounding noise by $10^5$; pivoting keeps every multiplier $|m_{ik}| \\le 1$.',
          '**Computational cost:** Requires $\\approx \\frac{n^3}{3}$ operations for elimination and only $\\frac{n^2}{2}$ for back-substitution.',
          '**Ill-conditioned matrix signal:** Determinant close to zero relative to row norms (or huge Condition Number $\\kappa(A) = \\|A\\|\\|A^{-1}\\|$) means small input tweaks flip answers wildly.',
        ],
      },
    ],
  },

  'gauss-jordan': {
    examDefinition:
      'Gauss-Jordan Elimination extends Gauss Elimination by clearing entries BOTH above and below every normalized pivot ($1$ on diagonal), transforming $[A \\mid b] \\to [I \\mid x]$ directly or $[A \\mid I] \\to [I \\mid A^{-1}]$ for matrix inversion.',
    formulaSummary:
      'Reduces every column to an identity column (`1` on diagonal, `0` everywhere else) so $x$ or $A^{-1}$ appears ready-made.',
    formulaTerms: [
      { symbol: '$R_k \\leftarrow R_k / a_{kk}$', meaning: 'Normalizes diagonal pivot entry to `1` before clearing above and below.' },
      { symbol: '$[I \\mid x]$', meaning: 'Reduced Row Echelon outcome — solution vector $x$ sits straight in the final column with zero back-substitution.' },
      { symbol: '$[A \\mid I] \\to [I \\mid A^{-1}]$', meaning: 'Standard university exam trick to compute $A^{-1}$ systematically using Gauss-Jordan.' },
    ],
    whatToWrite: [
      '**Normalize Pivot Row First:** Scale $R_k$ so pivot $= 1$ (using exact fractions when integers stay small).',
      '**Clear Full Column at Once:** Zero out BOTH rows above AND rows below pivot $k$ in the same pass.',
      '**For $A^{-1}$ Questions:** Always verify your inverse matrix at the end by checking one row $\\times$ column of $A \\cdot A^{-1} = I$.',
    ],
    theoryBullets: [
      {
        heading: 'Gauss-Jordan vs. Gauss Elimination',
        bullets: [
          '**Operation trade-off:** Gauss-Jordan uses $\\approx \\frac{n^3}{2}$ operations ($50\\%$ more work than Gauss Elimination’s $\\frac{n^3}{3}$) because it clears above the diagonal too.',
          '**Where Gauss-Jordan wins:** Unmatched for computing exact matrix inverses $A^{-1}$ via $[A \\mid I] \\to [I \\mid A^{-1}]$, or solving multiple right-hand sides $b_1, b_2, \\dots$ together.',
        ],
      },
    ],
  },

  'lu-cholesky': {
    examDefinition:
      'LU Factorization decomposes $A = LU$ into lower ($L$) and upper ($U$) triangular factors (Doolittle sets $L_{ii}=1$; Crout sets $U_{ii}=1$), while Symmetric Positive-Definite matrices factor faster into $A = LL^T$ via Cholesky’s method.',
    formulaSummary:
      'Splits matrix $A$ once into $L$ and $U$, turning $Ax = b$ into two instant triangular sweeps: $Ly = b$ then $Ux = y$.',
    formulaTerms: [
      { symbol: '$L$ (Lower)', meaning: 'Lower triangular matrix (ones on diagonal in Doolittle; non-unit diagonal in Crout & Cholesky).' },
      { symbol: '$U$ (Upper)', meaning: 'Upper triangular matrix (echelon upper factor in Doolittle; ones on diagonal in Crout).' },
      { symbol: '$Ly = b \\to Ux = y$', meaning: 'Two-stage triangular solve: forward substitution gets $y$, back substitution gets $x$.' },
    ],
    whatToWrite: [
      '**State Convention Upfront:** Explicitly write `Doolittle: l_ii = 1` or `Crout: u_ii = 1` on your matrix template before solving coefficients.',
      '**Cholesky Shortcut ($A = A^T$):** Check symmetry first; solve $L_{jj} = \\sqrt{a_{jj} - \\sum_{k<j} L_{jk}^2}$ column by column.',
      '**Don’t Stop at $L, U$:** After finding $L$ and $U$, remember to complete BOTH $Ly = b$ and $Ux = y$ to get $x$!',
    ],
    theoryBullets: [
      {
        heading: 'Comparing Doolittle, Crout & Cholesky',
        bullets: [
          '**Doolittle ($L_{ii}=1$):** Mirrors standard Gauss elimination — multipliers $m_{ij}$ fill $L$, remaining upper rows fill $U$.',
          '**Crout ($U_{ii}=1$):** Computes $L$ columns and $U$ rows in alternating dot products; slightly cleaner hand-calculation order.',
          '**Cholesky ($A = LL^T$):** Valid only for symmetric positive-definite matrices; requires HALF the operations ($n^3/6$) and avoids pivoting.',
        ],
      },
    ],
  },

  'power-method': {
    examDefinition:
      'Power Method iteratively multiplies an initial vector $v^{(0)}$ by matrix $A$ and scales by the largest entry ($v^{(k+1)} = \\frac{Av^{(k)}}{\\max |Av^{(k)}|}$) to converge to the dominant eigenvalue $\\lambda_1$ ($|\\lambda_1| > |\\lambda_2|$) and its eigenvector.',
    formulaSummary:
      'Repeatedly multiplying by $A$ stretches every vector along the strongest eigenvector direction until all smaller modes fade away.',
    formulaTerms: [
      { symbol: '$w^{(k)} = A v^{(k)}$', meaning: 'Multiplies matrix $A$ by current unit-scaled vector to amplify the dominant eigenvalue component $\\lambda_1$.' },
      { symbol: '$\\lambda^{(k+1)}$', meaning: 'Largest-magnitude component of $w^{(k)}$ (or Rayleigh quotient) — converges toward dominant eigenvalue $\\lambda_1$.' },
      { symbol: '$v^{(k+1)} = w^{(k)} / \\lambda^{(k+1)}$', meaning: 'Normalizes vector so its biggest element stays `1.0`, stopping numerical overflow.' },
    ],
    whatToWrite: [
      '**Start With $v^{(0)} = [1, 1, 1]^T$ (unless given):** Keep column vectors clear and check matrix multiplication row-by-column.',
      '**Factor Out Largest Entry:** Show `Av^(k) = scale * [normalized vector]` explicitly at every step!',
      '**Inverse Power Trick:** Mention applying Power Method to $A^{-1}$ finds the **smallest** eigenvalue ($1/\\lambda_{min}$).',
    ],
    theoryBullets: [
      {
        heading: 'Why Normalization & Eigenvalue Gap Control Convergence',
        bullets: [
          '**Algebraic reason:** Writing $v^{(0)} = \\sum c_i u_i$ gives $A^k v^{(0)} = \\lambda_1^k [c_1 u_1 + c_2 (\\lambda_2/\\lambda_1)^k u_2 + \\dots]$, which aligns with $u_1$ since $|\\lambda_2/\\lambda_1| < 1$.',
          '**Convergence speed:** Governed strictly by ratio $|\\lambda_2 / \\lambda_1|$ — small ratio means blazing convergence; $|\\lambda_2| \\approx |\\lambda_1|$ means slow drift.',
          '**Shifted Power Method:** To find eigenvalues near a guess $\\mu$, apply inverse power iteration to $(A - \\mu I)^{-1}$.',
        ],
      },
    ],
  },

  splines: {
    examDefinition:
      'A Natural Cubic Spline connects $n+1$ points with $n$ piecewise cubic polynomials $S_i(x)$ matching function values ($C^0$), slopes ($C^1$), and curvatures ($C^2$) across every interior knot while enforcing zero second derivatives at endpoints ($S\'\'(x_0) = S\'\'(x_n) = 0$).',
    formulaSummary:
      'Replaces one rigid wiggly high-degree polynomial with smooth piecewise cubics bent continuously across joints like a flexible drafting strip.',
    formulaTerms: [
      { symbol: '$C^0, C^1, C^2$', meaning: 'Value, slope ($S\'$), and bending curvature ($S\'\'$) match seamlessly across every interior knot $x_i$.' },
      { symbol: '$M_i = S\'\'(x_i)$', meaning: 'Second-derivative bending moments at each knot — solved from a fast tridiagonal linear system.' },
      { symbol: '$M_0 = M_n = 0$', meaning: 'Natural boundary condition — lets both outer ends relax straight without artificial bending torque.' },
    ],
    whatToWrite: [
      '**Count Degrees of Freedom:** Show $4n$ unknowns across $n$ cubics matched by $2n$ point values + $2(n-1)$ $C^1/C^2$ continuity equations + $2$ end conditions.',
      '**Set Up Tridiagonal System for $M_i$:** For equal spacing $h$, write $M_{i-1} + 4M_i + M_{i+1} = \\frac{6}{h^2}(y_{i+1} - 2y_i + y_{i-1})$ directly!',
      '**Clamp vs. Natural:** Always note Clamped Splines fix end slopes $S\'(x_0), S\'(x_n)$, while Natural Splines fix $S\'\'(x_0)=S\'\'(x_n)=0$.',
    ],
    theoryBullets: [
      {
        heading: 'Why Cubic Splines & B-Splines Are Standard in CAD/Graphics',
        bullets: [
          '**Minimum curvature theorem:** Among all twice-differentiable interpolants, the Natural Cubic Spline minimizes total bending energy $\\int (f\'\'(x))^2 dx$.',
          '**B-Splines (Local Control):** Moving one B-spline control point modifies only a small local curve neighborhood instead of disturbing the entire curve.',
        ],
      },
    ],
  },

  'ode-single-step': {
    examDefinition:
      'Single-step ODE solvers march $y\' = f(x, y)$ forward from $(x_0, y_0)$ over step size $h$: Euler’s Method uses one initial slope ($y_{n+1} = y_n + h f(x_n, y_n)$, $O(h)$ global error), whereas Heun’s Method and Modified Euler average start and end slopes for $O(h^2)$ accuracy.',
    formulaSummary:
      'Steps forward across small intervals $h$ using either one fixed tangent slope (Euler) or an average of predicted entry/exit slopes (Heun).',
    formulaTerms: [
      { symbol: '$h = x_{n+1} - x_n$', meaning: 'Step size — smaller $h$ shrinks drift error linearly (Euler) or quadratically (Heun).' },
      { symbol: '$k_1 = f(x_n, y_n)$', meaning: 'Initial slope right at the starting point $(x_n, y_n)$.' },
      { symbol: '$\\frac{1}{2}(k_1 + k_2)$', meaning: 'Average slope in Heun’s method — predicts endpoint height, measures exit slope $k_2$, and averages both.' },
    ],
    whatToWrite: [
      '**Write IVP Explicitly:** Identify $f(x, y)$, $x_0$, $y_0$, step size $h$, and target $x_{end}$ clearly first.',
      '**Euler vs. Modified Euler:** Don’t confuse Euler’s single step $y_{n+1} = y_n + h f_n$ with Heun’s predictor-corrector $y_{n+1}^* = y_n + hf_n$, $y_{n+1} = y_n + \\frac{h}{2}(f_n + f(x_{n+1}, y_{n+1}^*))$.',
      '**Taylor Series Method:** Differentiate $y\' = f(x,y)$ implicitly ($y\'\' = f_x + f_y y\'$) when asked for 3rd/4th-order Taylor ODE expansion.',
    ],
    theoryBullets: [
      {
        heading: 'Local vs. Global Truncation Error',
        bullets: [
          '**Euler’s accuracy ($O(h^2)$ local $\\to$ $O(h)$ global):** Accumulating $O(h^2)$ error over $N = (b-a)/h$ steps loses one power of $h$, leaving $O(h)$ global drift.',
          '**Heun’s improvement ($O(h^2)$ global):** Averaging both endpoint slopes matches the 2nd-order Taylor curve (like Trapezoidal rule for ODEs).',
        ],
      },
    ],
  },

  'runge-kutta': {
    examDefinition:
      'The Classical 4th-Order Runge-Kutta Method (RK4) marches an IVP $y\'=f(x,y)$ forward with $O(h^4)$ global accuracy by computing four weighted slopes across each interval ($k_1$ start, $k_2, k_3$ midpoints, $k_4$ end) without needing analytical partial derivatives.',
    formulaSummary:
      'Samples slopes at start, twice at midpoint, and at end using Simpson-weighted average $\\frac{1}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ multiplied by $h$.',
    formulaTerms: [
      { symbol: '$k_1 = h f(x_n, y_n)$', meaning: 'Increment projected straight from the left endpoint slope.' },
      { symbol: '$k_2, k_3$', meaning: 'Two midpoint slopes at $x_n + h/2$: $k_2$ uses $k_1$, then $k_3$ corrects using $k_2$ for superior centering.' },
      { symbol: '$k_4 = h f(x_n+h, y_n+k_3)$', meaning: 'Increment projected at the right endpoint $x_n+h$ using $k_3$.' },
      { symbol: '$\\frac{1}{6}(k_1 + 2k_2 + 2k_3 + k_4)$', meaning: 'Weighted increment matching Simpson’s 1/3 rule — exact through 4th-order Taylor terms!' },
    ],
    whatToWrite: [
      '**Watch the $h$ Placement:** Check whether your formula writes $k_1 = h\\,f(x_n, y_n)$ (so update adds $+\\frac{1}{6}(\\dots)$) OR $k_1 = f(x_n, y_n)$ (so update multiplies by $h$). Never mix both!',
      '**Keep $x_n + h/2$ Clean:** Pre-compute $x_n + h/2$ and $x_n + h$ before starting $k_1..k_4$ so zero substitution slips happen.',
      '**RK2 Recognition:** Midpoint method ($y_n + k_2$) and Heun’s method ($\frac{k_1+k_2}{2}$) are both 2nd-order Runge-Kutta methods.',
    ],
    theoryBullets: [
      {
        heading: 'Why RK4 Is the Workhorse of Engineering Simulation',
        bullets: [
          '**Zero symbolic derivatives:** Matches 4th-order Taylor method accuracy ($O(h^4)$ global, $O(h^5)$ local) purely via function evaluations.',
          '**Halving $h$ cuts error $16\\times$:** Typically achieves 4–6 accurate decimal digits with step sizes as large as $h=0.1$ or $0.2$.',
          '**Self-starting:** Needs only $(x_n, y_n)$ — routinely used to generate the 3 starter points needed by Adams-Bashforth or Milne.',
        ],
      },
    ],
  },

  'predictor-corrector': {
    examDefinition:
      'Multi-step Predictor-Corrector methods (Adams-Bashforth-Moulton and Milne’s Method) reuse 4 prior equally spaced points to explicitly extrapolate a predicted $y_{n+1}^{(p)}$ and immediately refine it implicitly via a corrector formula ($y_{n+1}^{(c)}$) using only 2 evaluations per step.',
    formulaSummary:
      'Uses history from 4 prior steps to guess $y_{n+1}$, plugs that guess back into $f(x_{n+1}, y_{n+1})$, and corrects it to 4th-order precision.',
    formulaTerms: [
      { symbol: '$y_{n+1}^{(p)}$ (Predictor)', meaning: 'Explicit Adams-Bashforth or Milne extrapolation polynomial over $(x_{n-3} \\dots x_n)$ requiring zero iteration.' },
      { symbol: '$f_{n+1}^{(p)} = f(x_{n+1}, y_{n+1}^{(p)})$', meaning: 'Evaluates slope at predicted endpoint so the implicit corrector can refine it immediately.' },
      { symbol: '$y_{n+1}^{(c)}$ (Corrector)', meaning: 'Implicit Adams-Moulton or Milne Simpson-based update — cuts truncation error ~10× vs predictor.' },
    ],
    whatToWrite: [
      '**Generate Missing Starters First:** If only $(x_0, y_0)$ is given, ALWAYS compute $y_1, y_2, y_3$ via RK4 (or Taylor) before starting Milne or Adams at $y_4$!',
      '**Run Corrector Twice if Needed:** Recompute $f_{n+1}^{(c)}$ and re-apply Corrector formula until digits stabilize to 4 decimal places.',
      '**Formula Check:** Milne Predictor $= y_{n-3} + \\frac{4h}{3}(2f_{n-2}-f_{n-1}+2f_n)$; Milne Corrector $= y_{n-1} + \\frac{h}{3}(f_{n-1}+4f_n+f_{n+1})$.',
    ],
    theoryBullets: [
      {
        heading: 'Adams-Bashforth-Moulton vs. Milne & Error Estimate',
        bullets: [
          '**Half the cost of RK4:** Once primed with 4 starting points, predictor-corrector evaluates $f(x,y)$ only twice per step instead of RK4’s four times.',
          '**Built-in error check:** Comparing $|y_{n+1}^{(c)} - y_{n+1}^{(p)}| / 14$ (Adams) or $/ 29$ (Milne) directly monitors step accuracy in real time.',
          '**Stability winner:** Adams-Bashforth-Moulton is weakly stable everywhere, whereas Milne’s corrector can oscillate spuriously over long integrations.',
        ],
      },
    ],
  },

  'pde-finite-difference': {
    examDefinition:
      'Second-order linear PDEs $Au_{xx} + Bu_{xy} + Cu_{yy} + \\dots = 0$ classify by $B^2 - 4AC$ as Elliptic ($<0$, Laplace/Poisson), Parabolic ($=0$, Heat), or Hyperbolic ($>0$, Wave), and solve on an $(i,j)$ grid using Standard 5-Point Stencils or Crank-Nicolson / Bender-Schmidt schemes.',
    formulaSummary:
      'Turns partial derivatives into simple grid-neighbor differences, updating each point from its top/bottom/left/right neighbors.',
    formulaTerms: [
      { symbol: '$B^2 - 4AC$', meaning: 'PDE discriminant classifying steady-state Elliptic ($<0$), diffusive Parabolic ($=0$), or oscillatory Hyperbolic ($>0$) physics.' },
      { symbol: '$\\lambda = c^2 \\Delta t / \\Delta x^2$', meaning: 'Diffusion stability ratio in Heat equation — explicit Bender-Schmidt requires $\\lambda \\le 0.5$ (and simplifies at $\\lambda = 0.5$).' },
      { symbol: '5-Point / Diagonal Stencil', meaning: 'For Laplace $\\nabla^2 u = 0$, every interior node equals the average of its 4 orthogonal or diagonal neighbors.' },
    ],
    whatToWrite: [
      '**Classify First (2M):** Compute $B^2 - 4AC$ clearly before applying any stencil.',
      '**Laplace Symmetry Exploits:** Use boundary symmetry across vertical/horizontal centerlines to cut Liebmann equations in half, and run 1 diagonal pass first to seed interior estimates!',
      '**Bender-Schmidt Choice:** Check whether $\\Delta t / (c \\Delta x^2)$ equals $0.5$ ($u_{i,j+1} = \\frac{1}{2}(u_{i-1,j}+u_{i+1,j})$); if larger ($\\lambda > 0.5$), mention Crank-Nicolson unconditional stability.',
    ],
    theoryBullets: [
      {
        heading: 'Classification & Numerical Stability',
        bullets: [
          '**Elliptic ($u_{xx}+u_{yy}=0$, Laplace):** Steady-state equilibrium; solved simultaneously on bounded regions via **Liebmann Gauss-Seidel** iteration.',
          '**Parabolic ($u_t = c^2 u_{xx}$, Heat):** Explicit Bender-Schmidt blows up if $\\lambda > 0.5$; **Crank-Nicolson** averages time levels $j$ and $j+1$ for unconditional stability.',
          '**Hyperbolic ($u_{tt} = c^2 u_{xx}$, Wave):** Controlled by CFL condition $c\\Delta t/\\Delta x \\le 1$; simplest explicit stencil arises at $c\\Delta t/\\Delta x = 1$.',
        ],
      },
    ],
  },
};
