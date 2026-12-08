export interface WorkedProblem {
  difficulty: 'Core' | 'Standard' | 'Challenge';
  marks: string;
  question: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface RecallCard {
  formulaTex: string;
  order: string;
  geometry: string;
  whenToUse: string;
  topMistake: string;
}

export interface BreakPreset {
  label: string;
  description: string;
  expr: string;
  a?: number;
  b?: number;
  x0?: number;
  x1?: number;
  h?: number;
}

export type VisualizerType =
  | 'taylor-error'
  | 'desmos-root'
  | 'optimization'
  | 'desmos-interp'
  | 'desmos-quadrature'
  | 'linear-algebra'
  | 'ode-lab'
  | 'pde-lab';

export interface MethodTopic {
  id: string;
  unit: 1 | 2 | 3 | 4;
  badge: string;
  title: string;
  category: string;
  orderOfConvergence: string;
  visualizerType: VisualizerType;
  defaultExpr?: string;
  intuition: string;
  summary: string;
  formulaTex: string;
  theorySections: { heading: string; body: string }[];
  derivation: {
    title: string;
    steps: { title: string; latex: string; explanation: string }[];
  };
  recallCard: RecallCard;
  breakPreset?: BreakPreset;
  examPitfalls: string[];
  workedProblems: WorkedProblem[];
}

export const UNIT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Unit 1: Errors, Roots & Optimization',
  2: 'Unit 2: Interpolation & Integration',
  3: 'Unit 3: Linear Systems, Eigenvalues & Splines',
  4: 'Unit 4: Ordinary & Partial Differential Equations',
};

export const TOPICS: MethodTopic[] = [
  /* ===================== UNIT 1 ===================== */
  {
    id: 'taylor-rolle-mvt',
    unit: 1,
    badge: '1.1',
    title: "Taylor Series, Rolle's & Mean Value Theorems",
    category: 'Foundations of Numerical Analysis',
    orderOfConvergence: 'Truncation $O(h^{n+1})$',
    visualizerType: 'taylor-error',
    defaultExpr: 'sin(x)',
    intuition:
      'Every numerical algorithm replaces a hard curved function with a simple polynomial — Taylor series tells us exactly how much error that shortcut introduces.',
    summary:
      "Taylor's theorem approximates smooth functions near $x = a$ with polynomials and bounds the leftover truncation error using Rolle's Theorem and the Mean Value Theorem.",
    formulaTex:
      'f(x) = \\sum_{k=0}^{n} \\frac{f^{(k)}(a)}{k!}(x - a)^k + R_n(x), \\quad R_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x - a)^{n+1}',
    theorySections: [
      {
        heading: "Rolle's Theorem & Mean Value Theorem (MVT)",
        body: "If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$ with $f(a)=f(b)$, Rolle's Theorem guarantees at least one stationary point $c \\in (a,b)$ where $f'(c)=0$. Tilting the secant line gives the Mean Value Theorem: $f'(c) = \\frac{f(b)-f(a)}{b-a}$, which is the 1st-order foundation of Taylor's remainder term.",
      },
      {
        heading: 'Why Numerical Analysts Obsess Over $R_n(x)$',
        body: 'Computers cannot sum infinite series. Cutting a Taylor expansion after $n$ terms creates **truncation error** $R_n(x)$. Knowing $R_n(x) = O(h^{n+1})$ lets us prove the exact accuracy of finite differences, Newton-Raphson, Simpson integration, and Runge-Kutta solvers.',
      },
    ],
    derivation: {
      title: "Lagrange Remainder $R_n(x)$ via Rolle's Theorem",
      steps: [
        {
          title: 'Define the polynomial approximation error',
          latex: 'E(t) = f(x) - P_n(t) - K(x - t)^{n+1}',
          explanation:
            'Choose constant $K$ so that $E(a) = 0$. Since $P_n(x) = f(x)$ at $t = x$, we also have $E(x) = 0$.',
        },
        {
          title: "Apply Rolle's Theorem on $[a, x]$",
          latex: "E'(\\xi) = 0 \\implies -\\frac{f^{(n+1)}(\\xi)}{n!}(x-\\xi)^n + K(n+1)(x-\\xi)^n = 0",
          explanation:
            'Differentiating $P_n(t)$ telescopes all lower terms, leaving only the $(n+1)$-th derivative.',
        },
        {
          title: 'Solve for $K$ to get the Lagrange Remainder',
          latex: 'K = \\frac{f^{(n+1)}(\\xi)}{(n+1)!} \\implies R_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-a)^{n+1}',
          explanation:
            'This exact formula bounds the maximum truncation error for any step size $h = x - a$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'f(a+h) = f(a) + h f\'(a) + \\frac{h^2}{2!}f\'\'(a) + \\dots',
      order: 'Truncation $O(h^{n+1})$',
      geometry: 'Osculating polynomial kissing the curve at $x = a$ with matching slope & curvature.',
      whenToUse: 'Whenever deriving error bounds or approximating transcendental functions near a point.',
      topMistake: 'Evaluating $\\xi$ at $a$ instead of maximizing $|f^{(n+1)}(\\xi)|$ over the entire interval $[a, x]$.',
    },
    examPitfalls: [
      'Forgetting that $R_n(x)$ requires the $(n+1)$-th derivative evaluated at an unknown $\\xi \\in (a, x)$.',
      'Applying MVT or Taylor expansion across a discontinuity or sharp corner where $f\'(x)$ does not exist.',
    ],
    workedProblems: [
      {
        difficulty: 'Core',
        marks: '5 Marks',
        question:
          'Expand $f(x) = e^x$ around $a = 0$ up to degree $n = 3$ and bound the truncation error on $[0, 0.5]$.',
        solutionSteps: [
          'All derivatives satisfy $f^{(k)}(0) = e^0 = 1$, giving $P_3(x) = 1 + x + \\frac{x^2}{2} + \\frac{x^3}{6}$.',
          'At $x = 0.5$: $P_3(0.5) = 1 + 0.5 + 0.125 + 0.02083 = 1.64583$.',
          'Lagrange remainder: $|R_3(0.5)| = \\frac{e^\\xi}{4!}(0.5)^4 \\le \\frac{e^{0.5}}{24}(0.0625) \\approx 0.00429$.',
        ],
        finalAnswer: '$P_3(0.5) = 1.6458$, error bound $\\le 0.0043$',
      },
    ],
  },
  {
    id: 'ieee754-errors',
    unit: 1,
    badge: '1.2',
    title: 'IEEE-754 Arithmetic, Errors & Catastrophic Cancellation',
    category: 'Computer Arithmetic & Stability',
    orderOfConvergence: 'Machine $\\epsilon \\approx 2.22 \\times 10^{-16}$',
    visualizerType: 'taylor-error',
    defaultExpr: '1 - cos(x)',
    intuition:
      'Computers store numbers in finite binary bits — subtracting two nearly equal numbers wipes out your accurate digits and leaves pure rounding noise.',
    summary:
      'Covers absolute, relative, and percentage errors, IEEE-754 floating-point format (sign, biased exponent, mantissa), and algebraic reformulations that prevent catastrophic cancellation.',
    formulaTex:
      'E_a = |x - \\bar{x}|, \\quad E_r = \\frac{|x - \\bar{x}|}{|x|}, \\quad 1 - \\cos x = 2\\sin^2\\!\\left(\\frac{x}{2}\\right)',
    theorySections: [
      {
        heading: 'IEEE-754 Floating-Point Representation',
        body: 'Single precision (32-bit) uses **1 sign bit**, **8 exponent bits** (bias $127$), and **23 mantissa bits** (~7 decimal digits). Double precision (64-bit) uses **1 sign**, **11 exponent** (bias $1023$), and **52 mantissa bits** (~16 decimal digits, machine epsilon $\\epsilon = 2^{-52} \\approx 2.22 \\times 10^{-16}$).',
      },
      {
        heading: 'Catastrophic Cancellation & Stable Reformulation',
        body: 'When $x = 10^{-4}$, $\\cos(x) \\approx 0.999999995$. Subtracting $1 - \\cos(x)$ cancels the leading 8 digits, amplifying relative error massively. Rewriting via $2\\sin^2(x/2)$ or rationalizing $\\sqrt{x+1}-\\sqrt{x} = \\frac{1}{\\sqrt{x+1}+\\sqrt{x}}$ turns dangerous subtraction into safe addition.',
      },
    ],
    derivation: {
      title: 'Eliminating Loss of Significance in $1 - \\cos x$',
      steps: [
        {
          title: 'Identify near-equal subtraction',
          latex: 'f(x) = 1 - \\cos x \\quad (x \\to 0)',
          explanation: 'As $x \\to 0$, $\\cos x \\to 1$, so significant mantissa bits cancel out.',
        },
        {
          title: 'Apply Half-Angle Identity',
          latex: '1 - \\cos x = 2\\sin^2\\!\\left(\\frac{x}{2}\\right)',
          explanation: 'No subtraction occurs; full 16-digit IEEE-754 precision is preserved.',
        },
        {
          title: 'Alternative Conjugate Multiplication',
          latex: '1 - \\cos x = \\frac{(1 - \\cos x)(1 + \\cos x)}{1 + \\cos x} = \\frac{\\sin^2 x}{1 + \\cos x}',
          explanation: 'Denominator adds two positive numbers near $1$, eliminating cancellation.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'E_r = \\frac{|x - \\bar{x}|}{|x|}, \\quad \\epsilon_{\\text{double}} = 2^{-52}',
      order: '64-bit: ~15–17 significant digits',
      geometry: 'Floating-point numbers get sparser as $|x|$ grows larger.',
      whenToUse: 'Whenever subtracting nearly equal quantities or solving $ax^2+bx+c=0$ with $b^2 \\gg 4ac$.',
      topMistake: 'Using $\\frac{-b + \\sqrt{b^2-4ac}}{2a}$ when $b > 0$ instead of rationalizing to $\\frac{-2c}{b + \\sqrt{b^2-4ac}}$.',
    },
    examPitfalls: [
      'Confusing Absolute Error $|x - \\bar{x}|$ with Relative Error $|x - \\bar{x}| / |x|$.',
      'Forgetting the implicit leading $1.$ bit in normalized IEEE-754 mantissas.',
    ],
    workedProblems: [
      {
        difficulty: 'Core',
        marks: '5 Marks',
        question:
          'Avoid loss of significance in $f(x) = \\sqrt{x^2 + 1} - x$ for $x = 10^4$ using 4-digit floating-point arithmetic.',
        solutionSteps: [
          'Direct form: $\\sqrt{10^8 + 1} - 10^4 \\approx 10^4 - 10^4 = 0$ (100% relative error!).',
          'Multiply by conjugate: $f(x) = \\frac{(\\sqrt{x^2+1}-x)(\\sqrt{x^2+1}+x)}{\\sqrt{x^2+1}+x} = \\frac{1}{\\sqrt{x^2+1}+x}$.',
          'Substitute $x = 10^4$: $f(10^4) \\approx \\frac{1}{10^4 + 10^4} = 5.000 \\times 10^{-5}$.',
        ],
        finalAnswer: '$f(10^4) \\approx 5.000 \\times 10^{-5}$ (full 4-digit accuracy)',
      },
    ],
  },
  {
    id: 'bisection',
    unit: 1,
    badge: '1.3',
    title: 'Bisection Method (Interval Halving)',
    category: 'Root Finding (Bracketing)',
    orderOfConvergence: 'Linear ($p = 1$)',
    visualizerType: 'desmos-root',
    defaultExpr: 'x^3 - 4*x - 9',
    intuition:
      'Like binary search for continuous functions: if $f(a)$ and $f(b)$ have opposite signs, a root is trapped between them — cut the interval in half every step.',
    summary:
      'A rock-solid bracketing method grounded in the Intermediate Value Theorem. It is guaranteed to converge whenever $f$ is continuous and $f(a)\\cdot f(b) < 0$, halving the error bound every iteration.',
    formulaTex:
      'x_m = \\frac{a + b}{2}, \\quad |e_n| \\le \\frac{b - a}{2^n}, \\quad n \\ge \\left\\lceil \\frac{\\ln((b-a)/\\varepsilon)}{\\ln 2} \\right\\rceil',
    theorySections: [
      {
        heading: 'Intermediate Value Theorem Guarantee',
        body: 'If $f(x)$ is continuous on $[a,b]$ and $f(a)\\cdot f(b) < 0$, the graph must cross the $x$-axis at least once. Evaluating $f(x_m)$ at the midpoint $x_m = (a+b)/2$ tells us which half still traps the sign change.',
      },
      {
        heading: 'Predictable Iteration Count',
        body: 'Because the bracket shrinks by exactly $\\frac{1}{2}$ every step, we can compute the exact number of iterations $n$ required for tolerance $\\varepsilon$ **before running a single step**: $n \\ge \\log_2\\!\\left(\\frac{b-a}{\\varepsilon}\\right)$. Roughly $3.32$ iterations gain 1 decimal digit.',
      },
    ],
    derivation: {
      title: 'Derivation of Required Iteration Bound $n$',
      steps: [
        {
          title: 'Bracket width after $n$ halvings',
          latex: '|e_n| \\le \\frac{b_0 - a_0}{2^n}',
          explanation: 'Each iteration discards exactly half the current interval.',
        },
        {
          title: 'Impose error tolerance $\\varepsilon$',
          latex: '\\frac{b_0 - a_0}{2^n} \\le \\varepsilon \\implies 2^n \\ge \\frac{b_0 - a_0}{\\varepsilon}',
          explanation: 'Rearrange to isolate $2^n$ on the left.',
        },
        {
          title: 'Take logarithms',
          latex: 'n \\ge \\frac{\\ln(b_0 - a_0) - \\ln(\\varepsilon)}{\\ln 2}',
          explanation: 'Round up to the next integer to guarantee $|e_n| \\le \\varepsilon$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'x_m = \\frac{a+b}{2}, \\quad n \\ge \\log_2\\!\\left(\\frac{b-a}{\\varepsilon}\\right)',
      order: 'Linear ($p = 1$, ratio $0.5$)',
      geometry: 'Vertical bracket walls closing in on the $x$-axis crossing.',
      whenToUse: 'When reliability matters more than speed, or to get a safe starting seed for Newton.',
      topMistake: 'Trying to bracket an even-multiplicity root like $(x-2)^2 = 0$ where $f(x)$ never changes sign.',
    },
    breakPreset: {
      label: 'Break Bisection: Even Root (x - 2)²',
      description: 'Touches the x-axis at x = 2 without changing sign — f(a)·f(b) is never negative!',
      expr: '(x - 2)^2',
      a: 1,
      b: 3,
    },
    examPitfalls: [
      'Forgetting to check $f(a)\\cdot f(b) < 0$ before starting iteration 1.',
      'Leaving calculator in DEGREE mode for $\\sin(x)$ or $\\cos(x)$ equations.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question:
          'Find a real root of $f(x) = x^3 - 4x - 9 = 0$ on $[2, 3]$ up to 4 iterations using Bisection.',
        solutionSteps: [
          'Check signs: $f(2) = -9 < 0$, $f(3) = +6 > 0 \\implies$ root lies in $[2, 3]$.',
          'Iter 1: $x_1 = 2.5000$, $f(2.5) = -3.3750 < 0 \\implies [2.5, 3.0]$.',
          'Iter 2: $x_2 = 2.7500$, $f(2.75) = +0.7969 > 0 \\implies [2.5, 2.75]$.',
          'Iter 3: $x_3 = 2.6250$, $f(2.625) = -1.4121 < 0 \\implies [2.625, 2.75]$.',
          'Iter 4: $x_4 = 2.6875$, $f(2.6875) = -0.3376 < 0 \\implies [2.6875, 2.75]$.',
        ],
        finalAnswer: '$x_4 = 2.6875$ (true root $\\approx 2.7065$)',
      },
    ],
  },
  {
    id: 'newton-raphson',
    unit: 1,
    badge: '1.4',
    title: 'Newton-Raphson Method',
    category: 'Root Finding (Open Method)',
    orderOfConvergence: 'Quadratic ($p = 2$)',
    visualizerType: 'desmos-root',
    defaultExpr: 'x^3 - 2*x - 5',
    intuition:
      'Slide down the tangent line at your current guess until it hits the $x$-axis — each step roughly doubles the number of correct decimal digits.',
    summary:
      'Uses the first-order Taylor tangent approximation $y = f(x_n) + f\'(x_n)(x - x_n)$ to jump rapidly to a root. Achieves quadratic convergence ($p = 2$) for simple roots when $f\'(r) \\ne 0$.',
    formulaTex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}, \\quad e_{n+1} \\approx \\frac{f\'\'(r)}{2 f\'(r)} e_n^2',
    theorySections: [
      {
        heading: 'Why Quadratic Convergence Is Blazingly Fast',
        body: 'If your error is $e_0 = 10^{-1}$, the next steps shrink as $10^{-2} \\to 10^{-4} \\to 10^{-8} \\to 10^{-16}$. In just 4 iterations Newton-Raphson hits full 64-bit precision — where Bisection would need 50+ steps.',
      },
      {
        heading: 'When Newton-Raphson Breaks',
        body: 'Because it divides by $f\'(x_n)$, starting near a local extremum ($f\'(x_n) \\approx 0$) launches the tangent line miles away. It can also cycle indefinitely (e.g., $x^3 - 2x + 2$ from $x_0 = 0$) or slow to linear convergence at multiple roots ($f\'(r)=0$).',
      },
    ],
    derivation: {
      title: 'Proof of Quadratic Convergence ($p = 2$)',
      steps: [
        {
          title: 'Expand $f(r) = 0$ around $x_n$ via Taylor Series',
          latex: '0 = f(r) = f(x_n) + f\'(x_n)(r - x_n) + \\frac{f\'\'(\\xi)}{2}(r - x_n)^2',
          explanation: 'Let $e_n = x_n - r$, so $r - x_n = -e_n$.',
        },
        {
          title: 'Divide through by $f\'(x_n)$',
          latex: '0 = \\frac{f(x_n)}{f\'(x_n)} - e_n + \\frac{f\'\'(\\xi)}{2 f\'(x_n)} e_n^2',
          explanation: 'Recall that $e_{n+1} = x_{n+1} - r = e_n - \\frac{f(x_n)}{f\'(x_n)}$.',
        },
        {
          title: 'Isolate $e_{n+1}$',
          latex: 'e_{n+1} = \\frac{f\'\'(\\xi)}{2 f\'(x_n)} e_n^2 \\implies |e_{n+1}| \\approx C |e_n|^2',
          explanation: 'Error squares at every iteration — order of convergence $p = 2$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}',
      order: 'Quadratic ($p = 2$) for simple roots',
      geometry: 'Tangent line at $(x_n, f(x_n))$ intersecting the $x$-axis at $x_{n+1}$.',
      whenToUse: 'When $f\'(x)$ is easy to compute and you have a decent initial guess $x_0$.',
      topMistake: 'Picking $x_0$ where $f\'(x_0) = 0$ (flat tangent shoots to $\\infty$).',
    },
    breakPreset: {
      label: 'Break Newton: Infinite 0 ↔ 1 Cycle',
      description: 'Starting x³ - 2x + 2 at x₀ = 0 traps Newton in an endless 0 → 1 → 0 → 1 loop!',
      expr: 'x^3 - 2*x + 2',
      x0: 0,
    },
    examPitfalls: [
      'Using an incorrect derivative $f\'(x)$ — always differentiate carefully before tabulating.',
      'Forgetting that $f\'(x_n) = 0$ invalidates the step.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Compute $\\sqrt[3]{24}$ correct to 4 decimal places using Newton-Raphson starting at $x_0 = 3.0$.',
        solutionSteps: [
          'Set $f(x) = x^3 - 24 = 0$, so $f\'(x) = 3x^2$ and $x_{n+1} = x_n - \\frac{x_n^3 - 24}{3x_n^2}$.',
          'Iter 0: $x_0 = 3.0000 \\implies x_1 = 3 - \\frac{3}{27} = 2.8889$.',
          'Iter 1: $x_1 = 2.8889 \\implies x_2 = 2.8889 - \\frac{0.1102}{25.0371} = 2.8845$.',
          'Iter 2: $x_2 = 2.8845 \\implies x_3 = 2.8845 - \\frac{0.0001}{24.9609} = 2.8845$.',
        ],
        finalAnswer: '$\\sqrt[3]{24} \\approx 2.8845$',
      },
    ],
  },
  {
    id: 'secant',
    unit: 1,
    badge: '1.5',
    title: 'Secant Method',
    category: 'Root Finding (Derivative-Free)',
    orderOfConvergence: 'Superlinear ($p \\approx 1.618$)',
    visualizerType: 'desmos-root',
    defaultExpr: 'x - exp(-x)',
    intuition:
      'Newton-Raphson without calculus: approximate the tangent slope using a straight chord through the last two points.',
    summary:
      'Replaces the analytical derivative $f\'(x_n)$ with the finite-difference secant slope $\\frac{f(x_n)-f(x_{n-1})}{x_n - x_{n-1}}$. Requires only 1 function evaluation per step and converges at the Golden Ratio order $p = \\phi \\approx 1.618$.',
    formulaTex: 'x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}',
    theorySections: [
      {
        heading: 'Why Secant Often Beats Newton in Efficiency',
        body: 'Each Newton step needs two evaluations ($f$ and $f\'$), whereas Secant reuses $f(x_{n-1})$ and needs only **one** new evaluation per iteration. Its efficiency index $1.618^1 > 2^{1/2} \\approx 1.414$ makes it faster per function call when derivatives are expensive.',
      },
      {
        heading: 'Secant vs. Regula Falsi',
        body: 'Unlike Regula Falsi (which enforces bracketing $f(a)f(b)<0$), Secant always keeps the two most recent points $(x_{n-1}, x_n)$. This avoids one-sided stagnation and boosts convergence from linear to superlinear.',
      },
    ],
    derivation: {
      title: 'Golden Ratio Convergence Order ($p = \\frac{1+\\sqrt{5}}{2}$)',
      steps: [
        {
          title: 'Secant error recurrence',
          latex: '|e_{n+1}| \\approx C |e_n| \\cdot |e_{n-1}|',
          explanation: 'Error depends on the product of the two preceding errors.',
        },
        {
          title: 'Assume asymptotic power law $|e_{n+1}| = A |e_n|^p$',
          latex: 'A |e_n|^p = C |e_n| \\cdot (|e_n|/A)^{1/p} \\implies p = 1 + \\frac{1}{p}',
          explanation: 'Equate exponents of $|e_n|$ on both sides.',
        },
        {
          title: 'Solve characteristic quadratic',
          latex: 'p^2 - p - 1 = 0 \\implies p = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618',
          explanation: 'Superlinear convergence — faster than Bisection, nearly as fast as Newton.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'x_{n+1} = \\frac{x_{n-1}f(x_n) - x_n f(x_{n-1})}{f(x_n) - f(x_{n-1})}',
      order: 'Superlinear ($p = \\phi \\approx 1.618$)',
      geometry: 'Secant chord connecting $(x_{n-1}, f(x_{n-1}))$ and $(x_n, f(x_n))$ extended to the $x$-axis.',
      whenToUse: 'When $f\'(x)$ is messy, expensive, or only black-box function values are available.',
      topMistake: 'Choosing two seeds with $f(x_0) = f(x_1)$, causing division by zero on step 1.',
    },
    breakPreset: {
      label: 'Break Secant: Horizontal Chord f(x₀) = f(x₁)',
      description: 'On x² - 4 with x₀ = -1 and x₁ = 1, f(-1) = f(1) = -3 produces a horizontal chord and division by zero.',
      expr: 'x^2 - 4',
      x0: -1,
      x1: 1,
    },
    examPitfalls: [
      'Subtracting nearly equal values $f(x_n) - f(x_{n-1})$ near the root — keep at least 5 decimal places.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Perform 3 iterations of the Secant method for $f(x) = x - e^{-x} = 0$ with $x_0 = 0, x_1 = 1$.',
        solutionSteps: [
          '$f(0) = -1.0000$, $f(1) = 1 - e^{-1} = 0.6321$.',
          '$x_2 = 1 - 0.6321\\frac{1-0}{0.6321 - (-1)} = 0.6127$, $f(x_2) = 0.0708$.',
          '$x_3 = 0.6127 - 0.0708\\frac{0.6127 - 1}{0.0708 - 0.6321} = 0.5638$, $f(x_3) = -0.0052$.',
          '$x_4 = 0.5638 - (-0.0052)\\frac{0.5638 - 0.6127}{-0.0052 - 0.0708} = 0.5671$.',
        ],
        finalAnswer: '$x_4 \\approx 0.5671$',
      },
    ],
  },
  {
    id: 'optimization-unconstrained',
    unit: 1,
    badge: '1.6',
    title: 'Unconstrained Optimization: Golden Section, Steepest Descent & Nelder-Mead',
    category: '1D & Multivariate Minimization',
    orderOfConvergence: 'Linear / Quadratic (Newton)',
    visualizerType: 'optimization',
    defaultExpr: '0.5*x^2 + 2.5*y^2',
    intuition:
      'In 1D, shrink a valley interval by the Golden Ratio without re-evaluating old points; in 2D, walk straight downhill along $-\\nabla f$ or tumble a simplex triangle downhill.',
    summary:
      'Covers 1D derivative-free minimization (Fibonacci & Golden Section Search, reducing interval by $\\tau \\approx 0.618$ per step), 1D Newton optimization ($x_{k+1} = x_k - f\'/f\'\'$), and multivariate minimization via Steepest Descent and the derivative-free Nelder-Mead Simplex algorithm.',
    formulaTex:
      '\\mathbf{X}_{k+1} = \\mathbf{X}_k - \\alpha_k \\nabla f(\\mathbf{X}_k), \\quad \\tau = \\frac{\\sqrt{5} - 1}{2} \\approx 0.6180',
    theorySections: [
      {
        heading: '1D Minimization: Golden Section & Fibonacci Search',
        body: 'For a unimodal function on $[a,b]$, place two interior probes at $x_1 = b - \\tau(b-a)$ and $x_2 = a + \\tau(b-a)$ where $\\tau = 0.618$. Because $\\tau^2 = 1 - \\tau$, one interior point is **reused** in the next bracket, cutting function evaluations in half. Fibonacci search uses ratios $F_{n-k}/F_n$ for the optimal fixed-$N$ bracket reduction.',
      },
      {
        heading: 'Steepest Descent & Orthogonal Zig-Zag',
        body: 'The negative gradient $-\\nabla f(\\mathbf{X}_k)$ points in the steepest local descent direction. Using exact line search $\\alpha_k = \\arg\\min_\\alpha f(\\mathbf{X}_k - \\alpha \\nabla f(\\mathbf{X}_k))$ makes consecutive steps strictly **orthogonal** ($\\nabla f(\\mathbf{X}_{k+1}) \\cdot \\nabla f(\\mathbf{X}_k) = 0$), which zig-zags slowly down narrow elliptical valleys.',
      },
      {
        heading: 'Nelder-Mead Simplex (Derivative-Free)',
        body: 'Maintains a simplex of $n+1$ vertices (a triangle in 2D) ordered Best ($B$), Good ($G$), Worst ($W$). At each step it reflects $W$ across the centroid $M$ of the other vertices, then applies **Expansion** (if better than $B$), **Contraction** (if still poor), or **Shrink** toward $B$.',
      },
    ],
    derivation: {
      title: 'Orthogonality of Consecutive Steepest Descent Steps',
      steps: [
        {
          title: 'Exact line search optimality condition',
          latex: '\\frac{d}{d\\alpha} f(\\mathbf{X}_k - \\alpha \\nabla f(\\mathbf{X}_k)) = 0',
          explanation: 'Step length $\\alpha_k$ minimizes $f$ along the current ray.',
        },
        {
          title: 'Apply multivariate Chain Rule',
          latex: '-\\nabla f(\\mathbf{X}_{k+1})^T \\nabla f(\\mathbf{X}_k) = 0',
          explanation: 'The new gradient at $\\mathbf{X}_{k+1}$ is perpendicular to the previous gradient.',
        },
      ],
    },
    recallCard: {
      formulaTex: '\\mathbf{X}_{k+1} = \\mathbf{X}_k - \\alpha_k \\nabla f(\\mathbf{X}_k)',
      order: 'Golden Section: $0.618^n$ | Steepest Descent: Linear',
      geometry: 'Orthogonal $90^\\circ$ zig-zag steps crossing elliptical level contours.',
      whenToUse: 'Golden Section for noisy 1D; Steepest Descent when $\\nabla f$ is known; Nelder-Mead when no derivatives exist.',
      topMistake: 'Using a fixed step $\\alpha$ too large in Steepest Descent, causing divergence out of the valley.',
    },
    examPitfalls: [
      'Forgetting the negative sign in $-\\nabla f$ (positive gradient maximizes instead of minimizes!).',
      'Confusing Golden Section $\\tau = 0.618$ with $1 - \\tau = 0.382$ when placing $x_1$ and $x_2$.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question:
          'Perform one exact Steepest Descent step on $f(x,y) = 0.5x^2 + 2.5y^2$ starting from $\\mathbf{X}_0 = (5, 1)$.',
        solutionSteps: [
          'Gradient: $\\nabla f(x,y) = (x, 5y) \\implies \\nabla f(5,1) = (5, 5)$.',
          'Ray: $\\mathbf{X}(\\alpha) = (5 - 5\\alpha, 1 - 5\\alpha)$.',
          'Minimize $\\phi(\\alpha) = 0.5(5-5\\alpha)^2 + 2.5(1-5\\alpha)^2$: setting $\\phi\'(\\alpha)=0$ gives $\\alpha_0 = \\frac{1}{3}$.',
          'Update: $\\mathbf{X}_1 = (5 - \\frac{5}{3}, 1 - \\frac{5}{3}) = (3.3333, -0.6667)$.',
        ],
        finalAnswer: '$\\mathbf{X}_1 = (3.3333, -0.6667)$',
      },
    ],
  },

  /* ===================== UNIT 2 ===================== */
  {
    id: 'interp-error-runge',
    unit: 2,
    badge: '2.1',
    title: "Polynomial Interpolation Error & Runge's Phenomenon",
    category: 'Interpolation Theory',
    orderOfConvergence: 'Error $\\propto \\frac{f^{(n+1)}(\\xi)}{(n+1)!}\\prod(x-x_i)$',
    visualizerType: 'desmos-interp',
    defaultExpr: '1 / (1 + 25*x^2)',
    intuition:
      'Fitting a single high-degree polynomial through too many evenly spaced points makes the curve whip violently near the edges — that is Runge\'s Phenomenon.',
    summary:
      'Establishes uniqueness of the degree-$n$ interpolating polynomial through $n+1$ distinct nodes, derives the exact interpolation remainder, and visually demonstrates why higher degree does not always mean higher accuracy.',
    formulaTex:
      'f(x) - P_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!} \\prod_{i=0}^{n}(x - x_i)',
    theorySections: [
      {
        heading: 'Uniqueness & Error Structure',
        body: 'Regardless of whether you build $P_n(x)$ using Lagrange, Newton Forward, or Divided Differences, the resulting degree-$n$ polynomial through $n+1$ distinct points is **mathematically unique**. Its error depends on both the $(n+1)$-th derivative and the nodal polynomial $\\omega(x) = \\prod_{i=0}^n(x-x_i)$.',
      },
      {
        heading: "Runge's Phenomenon & How to Defeat It",
        body: 'For $f(x) = \\frac{1}{1+25x^2}$ on $[-1, 1]$, equally spaced nodes cause $\\omega(x)$ to blow up near $x = \\pm 1$. Two cures exist: cluster nodes near the edges (**Chebyshev nodes**) or switch to piecewise **Natural Cubic Splines** (Unit 3).',
      },
    ],
    derivation: {
      title: 'Interpolation Error Formula',
      steps: [
        {
          title: 'Construct auxiliary function vanishing at $n+2$ points',
          latex: 'g(t) = f(t) - P_n(t) - K\\prod_{i=0}^{n}(t - x_i)',
          explanation: 'Choose $K$ so $g(x) = 0$; $g$ also vanishes at $x_0, \\dots, x_n$.',
        },
        {
          title: "Apply Rolle's Theorem $n+1$ times",
          latex: 'g^{(n+1)}(\\xi) = f^{(n+1)}(\\xi) - 0 - K(n+1)! = 0',
          explanation: 'Since $\\deg(P_n) \\le n$, its $(n+1)$-th derivative is zero.',
        },
        {
          title: 'Solve for $K$',
          latex: 'f(x) - P_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!}\\prod_{i=0}^{n}(x - x_i)',
          explanation: 'Shows error is zero at every node and largest where $|\\prod(x-x_i)|$ peaks.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'E_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!}\\prod_{i=0}^n (x - x_i)',
      order: 'Exact for polynomials of degree $\\le n$',
      geometry: 'Wild edge oscillations on evenly spaced high-degree fits vs. calm splines.',
      whenToUse: 'To bound interpolation accuracy or decide between global polynomials and splines.',
      topMistake: 'Assuming adding more equally spaced nodes always improves accuracy.',
    },
    examPitfalls: [
      'Extrapolating outside $[x_0, x_n]$ — error $\\prod(x-x_i)$ explodes rapidly outside the data range.',
    ],
    workedProblems: [
      {
        difficulty: 'Core',
        marks: '5 Marks',
        question: 'Bound the linear interpolation error for $f(x) = \\sin(x)$ on $[0, 0.2]$.',
        solutionSteps: [
          'For linear interpolation ($n=1$): $|E_1(x)| \\le \\frac{h^2}{8}\\max|f\'\'(\\xi)|$.',
          'Here $h = 0.2$ and $|f\'\'(x)| = |-\\sin x| \\le \\sin(0.2) \\approx 0.1987$.',
          '$|E_1(x)| \\le \\frac{0.04}{8}(0.1987) = 0.000994$.',
        ],
        finalAnswer: '$|E_1(x)| \\le 9.94 \\times 10^{-4}$',
      },
    ],
  },
  {
    id: 'newton-forward-backward',
    unit: 2,
    badge: '2.2',
    title: 'Finite Differences & Gregory-Newton Forward / Backward',
    category: 'Equal-Interval Interpolation',
    orderOfConvergence: 'Exact for degree $\\le n$',
    visualizerType: 'desmos-interp',
    defaultExpr: 'sin(x)',
    intuition:
      'When data points are evenly spaced by step $h$, finite differences act like discrete derivatives — use Forward near the start of the table and Backward near the end.',
    summary:
      'Defines forward ($\\Delta$), backward ($\\nabla$), and shift ($E = 1 + \\Delta$) operators, constructs finite difference tables, and applies Gregory-Newton Forward and Backward interpolation formulas.',
    formulaTex:
      'y(x_0 + uh) = y_0 + u\\Delta y_0 + \\frac{u(u-1)}{2!}\\Delta^2 y_0 + \\dots, \\quad u = \\frac{x - x_0}{h}',
    theorySections: [
      {
        heading: 'Difference & Shift Operators',
        body: 'The forward difference is $\\Delta y_i = y_{i+1} - y_i$, the backward difference is $\\nabla y_i = y_i - y_{i-1}$, and the shift operator satisfies $E y_i = y_{i+1} = (1 + \\Delta)y_i$. For any polynomial of degree $n$, its $n$-th difference is constant and all $(n+1)$-th differences vanish.',
      },
      {
        heading: 'Forward vs. Backward Sign Rule',
        body: 'Use **Gregory-Newton Forward** with $u = \\frac{x - x_0}{h}$ and **minus** factors $u(u-1)(u-2)$ near the top of a table. Use **Gregory-Newton Backward** with $v = \\frac{x - x_n}{h}$ and **plus** factors $v(v+1)(v+2)$ near the bottom of a table.',
      },
    ],
    derivation: {
      title: 'Deriving Newton Forward from Shift Operator $E$',
      steps: [
        {
          title: 'Express $y(x_0 + uh)$ via $E^u$',
          latex: 'y(x_0 + uh) = E^u y_0 = (1 + \\Delta)^u y_0',
          explanation: 'Shifting by $u$ steps applies the operator $E$ $u$ times.',
        },
        {
          title: 'Apply Generalized Binomial Theorem',
          latex: '(1 + \\Delta)^u y_0 = \\left(1 + u\\Delta + \\frac{u(u-1)}{2!}\\Delta^2 + \\dots\\right) y_0',
          explanation: 'Expands directly into the Gregory-Newton Forward formula.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'y = y_0 + u\\Delta y_0 + \\frac{u(u-1)}{2!}\\Delta^2 y_0 + \\dots',
      order: 'Requires uniform spacing $h = x_{i+1} - x_i$',
      geometry: 'Builds a polynomial from the leading diagonal (Forward) or trailing diagonal (Backward).',
      whenToUse: 'Equal-interval tables: Forward near $x_0$, Backward near $x_n$.',
      topMistake: 'Using $(v-1)(v-2)$ instead of $(v+1)(v+2)$ in Newton Backward.',
    },
    examPitfalls: [
      'Applying Gregory-Newton to unequally spaced $x$-values — use Lagrange or Divided Differences instead.',
      'Reversing subtraction order in difference columns (always bottom minus top: $y_{i+1} - y_i$).',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Given $(0, 1), (1, 2), (2, 1), (3, 10)$, estimate $y(0.5)$ using Newton Forward.',
        solutionSteps: [
          'Step $h = 1$, $u = (0.5 - 0)/1 = 0.5$.',
          'Forward differences from $y_0 = 1$: $\\Delta y_0 = 1$, $\\Delta^2 y_0 = -2$, $\\Delta^3 y_0 = 12$.',
          '$y(0.5) = 1 + 0.5(1) + \\frac{0.5(-0.5)}{2}(-2) + \\frac{0.5(-0.5)(-1.5)}{6}(12) = 1 + 0.5 + 0.25 + 0.75 = 2.5$.',
        ],
        finalAnswer: '$y(0.5) = 2.5000$',
      },
    ],
  },
  {
    id: 'lagrange-divided-difference',
    unit: 2,
    badge: '2.3',
    title: "Lagrange & Newton's Divided Differences",
    category: 'Unequal-Interval Interpolation',
    orderOfConvergence: 'Unique degree-$n$ polynomial',
    visualizerType: 'desmos-interp',
    defaultExpr: 'cos(x)',
    intuition:
      'Build custom "switch" polynomials $L_i(x)$ that equal $1$ at node $x_i$ and $0$ at every other node — works for any uneven spacing.',
    summary:
      "Constructs the unique interpolating polynomial for arbitrarily spaced data using either Lagrange basis polynomials $L_i(x)$ or Newton's recursive Divided Difference table $f[x_0, \\dots, x_k]$.",
    formulaTex:
      'P_n(x) = \\sum_{i=0}^{n} y_i L_i(x), \\quad L_i(x) = \\prod_{\\substack{j=0 \\\\ j \\ne i}}^{n} \\frac{x - x_j}{x_i - x_j}',
    theorySections: [
      {
        heading: 'Lagrange Basis (Cardinal Property)',
        body: 'Each basis function satisfies the Kronecker delta property $L_i(x_j) = \\delta_{ij}$ ($1$ at $x_i$, $0$ elsewhere). Thus $P_n(x_k) = y_k$ automatically. Ideal for one-off evaluations, though adding a new data point forces recomputing every term.',
      },
      {
        heading: "Newton's Divided Differences (Incremental)",
        body: 'Defined recursively by $f[x_i, x_{i+1}] = \\frac{y_{i+1}-y_i}{x_{i+1}-x_i}$ and $f[x_0,\\dots,x_k] = \\frac{f[x_1,\\dots,x_k] - f[x_0,\\dots,x_{k-1}]}{x_k - x_0}$. Unlike Lagrange, adding a new node simply appends one extra term without discarding prior work.',
      },
    ],
    derivation: {
      title: 'Cardinal Property of Lagrange Basis',
      steps: [
        {
          title: 'Vanish at all nodes $x_j \\ne x_i$',
          latex: 'N_i(x) = \\prod_{j \\ne i}(x - x_j)',
          explanation: 'Product has roots at every node except $x_i$.',
        },
        {
          title: 'Normalize to $1$ at $x = x_i$',
          latex: 'L_i(x) = \\frac{N_i(x)}{N_i(x_i)} = \\prod_{j \\ne i}\\frac{x - x_j}{x_i - x_j}',
          explanation: 'Guarantees $L_i(x_i) = 1$ and $L_i(x_j) = 0$ for $j \\ne i$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'f[x_0, x_1, x_2] = \\frac{f[x_1, x_2] - f[x_0, x_1]}{x_2 - x_0}',
      order: 'Works for arbitrary uneven spacing',
      geometry: 'Weighted blend of basis curves that pass strictly through every dragged knot.',
      whenToUse: 'Whenever $x$-values are unequally spaced (or for inverse interpolation).',
      topMistake: 'Using $x_2 - x_1$ instead of the outer span $x_2 - x_0$ in second divided differences.',
    },
    examPitfalls: [
      'Dividing by adjacent $x_{i+1}-x_i$ instead of the outermost span $x_{i+k}-x_i$ in $k$-th divided differences.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Use Lagrange interpolation on $(0, 1), (1, 3), (3, 55)$ to find $y(2)$.',
        solutionSteps: [
          '$L_0(2) = \\frac{(2-1)(2-3)}{(0-1)(0-3)} = -\\frac{1}{3}$.',
          '$L_1(2) = \\frac{(2-0)(2-3)}{(1-0)(1-3)} = +1$.',
          '$L_2(2) = \\frac{(2-0)(2-1)}{(3-0)(3-1)} = +\\frac{1}{3}$.',
          '$y(2) = 1(-\\frac{1}{3}) + 3(1) + 55(\\frac{1}{3}) = 21$.',
        ],
        finalAnswer: '$y(2) = 21.0000$',
      },
    ],
  },
  {
    id: 'newton-cotes',
    unit: 2,
    badge: '2.4',
    title: "Newton-Cotes: Trapezoidal, Simpson's 1/3 & 3/8",
    category: 'Numerical Integration',
    orderOfConvergence: 'Trap $O(h^2)$ | Simpson $O(h^4)$',
    visualizerType: 'desmos-quadrature',
    defaultExpr: '1 / (1 + x^2)',
    intuition:
      'Slice the area under a curve into strips: straight tops give the Trapezoidal rule, while curved parabolic arches (Simpson 1/3) slash the error by orders of magnitude.',
    summary:
      "Integrates interpolating polynomials over equally spaced slices: Trapezoidal (linear, $O(h^2)$), Simpson's 1/3 (parabolic, $O(h^4)$, requires even $n$), and Simpson's 3/8 (cubic, $O(h^4)$, requires $n$ divisible by 3).",
    formulaTex:
      'I_{\\text{S1/3}} = \\frac{h}{3}\\left[y_0 + y_n + 4\\sum_{\\text{odd}} y_i + 2\\sum_{\\text{even}} y_i\\right], \\quad E \\approx -\\frac{(b-a)h^4}{180}f^{(4)}(\\xi)',
    theorySections: [
      {
        heading: 'Trapezoidal Rule ($O(h^2)$)',
        body: 'Connects consecutive ordinates with straight lines: $I_T = \\frac{h}{2}[y_0 + y_n + 2(y_1 + \\dots + y_{n-1})]$. Halving $h$ cuts the error by $4\\times$.',
      },
      {
        heading: "Simpson's 1/3 & 3/8 Rules ($O(h^4)$)",
        body: "Simpson's 1/3 fits parabolas across pairs of intervals ($n$ **must be even**) and unexpectedly integrates cubics exactly (degree of precision 3!) due to symmetry. Simpson's 3/8 fits cubics across triples ($n$ **multiple of 3**) with weights `1, 3, 3, 2, 3, 3, ..., 1`.",
      },
    ],
    derivation: {
      title: "Why Simpson's 1/3 Has $O(h^4)$ Accuracy",
      steps: [
        {
          title: 'Integrate quadratic on $[-h, h]$',
          latex: '\\int_{-h}^{h} P_2(x)\\,dx = \\frac{h}{3}(y_{-1} + 4y_0 + y_1)',
          explanation: 'Standard 3-point Newton-Cotes formula.',
        },
        {
          title: 'Symmetry cancels the cubic error term',
          latex: '\\int_{-h}^{h} x^3\\,dx = 0 \\implies E = -\\frac{h^5}{90}f^{(4)}(\\xi)',
          explanation: 'Because $x^3$ is odd on $[-h, h]$, Simpson 1/3 gets one bonus order of accuracy for free.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'I_{\\text{S1/3}} = \\frac{h}{3}[(y_0+y_n) + 4\\sum y_{\\text{odd}} + 2\\sum y_{\\text{even}}]',
      order: 'Trap: $O(h^2)$ | Simpson 1/3 & 3/8: $O(h^4)$',
      geometry: 'Shaded vertical strips capped by straight lines (Trap) vs. smooth parabolas (Simpson).',
      whenToUse: 'Use Simpson 1/3 for smooth curves with even $n$; combine with 3/8 when $n$ is odd.',
      topMistake: "Applying Simpson's 1/3 when $n$ is odd (or confusing number of points $n+1$ with subintervals $n$).",
    },
    examPitfalls: [
      'Using Simpson 1/3 with odd $n$ — split into Simpson 1/3 + Simpson 3/8 (or Trapezoidal) instead.',
      'Forgetting that $y_0$ and $y_n$ are NOT multiplied by 2 or 4.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Evaluate $\\int_0^1 \\frac{1}{1+x^2}\\,dx$ with $n = 4$ using Simpson\'s 1/3 rule.',
        solutionSteps: [
          '$h = 0.25$; ordinates: $y_0 = 1$, $y_1 = 0.9412$, $y_2 = 0.8000$, $y_3 = 0.6400$, $y_4 = 0.5000$.',
          '$I = \\frac{0.25}{3}[(1 + 0.5) + 4(0.9412 + 0.6400) + 2(0.8000)]$.',
          '$I = \\frac{0.25}{3}[1.5 + 6.3248 + 1.6] = 0.7854$ (exact $\\pi/4 = 0.785398$).',
        ],
        finalAnswer: '$I \\approx 0.7854$',
      },
    ],
  },
  {
    id: 'romberg',
    unit: 2,
    badge: '2.5',
    title: 'Romberg Integration (Richardson Extrapolation)',
    category: 'Accelerated Quadrature',
    orderOfConvergence: '$O(h^2) \\to O(h^4) \\to O(h^6) \\to O(h^{2k+2})$',
    visualizerType: 'desmos-quadrature',
    defaultExpr: '1 / (1 + x^2)',
    intuition:
      'Combine two cheap Trapezoidal estimates ($h$ and $h/2$) in the exact ratio that cancels their $O(h^2)$ error — magically jumping to $O(h^4)$, $O(h^6)$, and beyond.',
    summary:
      'Applies Richardson Extrapolation recursively to the Composite Trapezoidal rule, building a triangular tableau $R(j, k)$ that eliminates successive even powers of $h$ in the Euler-Maclaurin error expansion.',
    formulaTex:
      'R(j, k) = \\frac{4^k R(j, k-1) - R(j-1, k-1)}{4^k - 1}',
    theorySections: [
      {
        heading: 'The Magic of Euler-Maclaurin',
        body: 'The Trapezoidal error contains only **even** powers of $h$: $I = T(h) + c_1 h^2 + c_2 h^4 + c_3 h^6 + \\dots$. Computing $T(h/2)$ shrinks the $h^2$ term by $4$, so $\\frac{4T(h/2) - T(h)}{3}$ cancels $c_1 h^2$ completely — reproducing Simpson\'s 1/3 rule automatically!',
      },
    ],
    derivation: {
      title: 'Eliminating $O(h^2)$ via Richardson Extrapolation',
      steps: [
        {
          title: 'Write error for step $h$ and $h/2$',
          latex: 'I = T(h) + c_1 h^2 + O(h^4), \\quad I = T(h/2) + \\frac{c_1 h^2}{4} + O(h^4)',
          explanation: 'Halving $h$ divides the leading error term by $4$.',
        },
        {
          title: 'Cancel $c_1 h^2$',
          latex: 'I = \\frac{4 T(h/2) - T(h)}{3} + O(h^4)',
          explanation: 'Repeating with $4^k$ cancels $O(h^{2k})$ at column $k$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'R(j,k) = \\frac{4^k R(j,k-1) - R(j-1,k-1)}{4^k - 1}',
      order: 'Column $k$ has error $O(h^{2k+2})$',
      geometry: 'Triangular tableau upgrading coarse trapezoids into ultra-accurate estimates.',
      whenToUse: 'Smooth integrands where you want high accuracy with minimal function evaluations.',
      topMistake: 'Using $4$ instead of $4^k$ (i.e. $16$ for $k=2$, $64$ for $k=3$) in higher columns.',
    },
    examPitfalls: [
      'Dividing by $3$ in column $k=2$ instead of $4^2 - 1 = 15$.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Use Romberg integration with $h = 0.5, 0.25, 0.125$ for $\\int_0^1 \\frac{dx}{1+x^2}$.',
        solutionSteps: [
          'Trapezoidal column: $R(0,0) = 0.7750$, $R(1,0) = 0.7828$, $R(2,0) = 0.7848$.',
          'Column $k=1$ ($\\div 3$): $R(1,1) = \\frac{4(0.7828)-0.7750}{3} = 0.7854$, $R(2,1) = 0.7854$.',
          'Column $k=2$ ($\\div 15$): $R(2,2) = \\frac{16(0.785467)-0.785399}{15} = 0.785398$.',
        ],
        finalAnswer: '$R(2,2) = 0.785398$',
      },
    ],
  },
  {
    id: 'gaussian-quadrature',
    unit: 2,
    badge: '2.6',
    title: 'Gaussian Quadrature (Gauss-Legendre)',
    category: 'Optimal-Node Integration',
    orderOfConvergence: 'Exact for degree $\\le 2n - 1$',
    visualizerType: 'desmos-quadrature',
    defaultExpr: 'exp(-x^2)',
    intuition:
      'Instead of forcing equally spaced points, choose BOTH the sample locations $t_i$ and weights $w_i$ optimally — just 2 points integrate any cubic polynomial with zero error!',
    summary:
      'Achieves maximum polynomial degree of precision ($2n - 1$ using only $n$ evaluations) by placing nodes at the roots of Legendre polynomials $P_n(t)$ on $[-1, 1]$ and mapping $[a, b]$ via an affine change of variables.',
    formulaTex:
      '\\int_a^b f(x)\\,dx = \\frac{b-a}{2} \\sum_{i=1}^{n} w_i\\, f\\!\\left(\\frac{b-a}{2}t_i + \\frac{a+b}{2}\\right)',
    theorySections: [
      {
        heading: '2-Point & 3-Point Gauss-Legendre Constants',
        body: 'For $n = 2$: $t = \\pm \\frac{1}{\\sqrt{3}} \\approx \\pm 0.57735$, weights $w_1 = w_2 = 1$ (exact up to degree $3$). For $n = 3$: $t = 0, \\pm\\sqrt{\\frac{3}{5}} \\approx \\pm 0.77460$ with weights $w = \\frac{8}{9}, \\frac{5}{9}, \\frac{5}{9}$ (exact up to degree $5$).',
      },
      {
        heading: 'Mandatory Interval Transformation',
        body: 'Standard tables live on $[-1, 1]$. For any $[a, b]$, substitute $x = \\frac{b-a}{2}t + \\frac{a+b}{2}$ and multiply the entire sum by the **Jacobian** $dx = \\frac{b-a}{2}\\,dt$.',
      },
    ],
    derivation: {
      title: '2-Point Gauss-Legendre Derivation',
      steps: [
        {
          title: 'Enforce exactness on $1, t, t^2, t^3$ over $[-1, 1]$',
          latex: 'w_1 + w_2 = 2, \\quad w_1 t_1 + w_2 t_2 = 0, \\quad w_1 t_1^2 + w_2 t_2^2 = \\frac{2}{3}',
          explanation: 'Four unknowns ($w_1, w_2, t_1, t_2$) satisfy four exact integral equations.',
        },
        {
          title: 'Solve symmetrically',
          latex: 'w_1 = w_2 = 1, \\quad t_1 = -\\frac{1}{\\sqrt{3}}, \\quad t_2 = +\\frac{1}{\\sqrt{3}}',
          explanation: 'Matches the roots of Legendre polynomial $P_2(t) = \\frac{1}{2}(3t^2 - 1)$.',
        },
      ],
    },
    recallCard: {
      formulaTex: '\\int_{-1}^{1} f(t)\\,dt \\approx f(-1/\\sqrt{3}) + f(1/\\sqrt{3})',
      order: 'Exact for degree $\\le 2n - 1$',
      geometry: 'Strategic interior evaluation nodes — never touches endpoints $a$ or $b$.',
      whenToUse: 'Smooth integrals or integrands with endpoint singularities (since endpoints are never evaluated!).',
      topMistake: 'Forgetting to multiply by the Jacobian $\\frac{b-a}{2}$ after mapping $[a, b] \\to [-1, 1]$.',
    },
    examPitfalls: [
      'Omitting the $\\frac{b-a}{2}$ Jacobian scaling factor when limits are not $[-1, 1]$.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Evaluate $\\int_0^1 \\frac{dx}{1+x^2}$ using 2-point Gaussian Quadrature.',
        solutionSteps: [
          'Map $[0,1] \\to [-1,1]$: $x = 0.5t + 0.5$, $dx = 0.5\\,dt$.',
          'Nodes: $x_1 = 0.5(1 - 0.57735) = 0.21132$, $x_2 = 0.5(1 + 0.57735) = 0.78868$.',
          '$I = 0.5[f(0.21132) + f(0.78868)] = 0.5[0.95726 + 0.61652] = 0.7869$.',
        ],
        finalAnswer: '$I \\approx 0.7869$ (exact $\\approx 0.7854$)',
      },
    ],
  },

  /* ===================== UNIT 3 ===================== */
  {
    id: 'gauss-elimination-pivoting',
    unit: 3,
    badge: '3.1',
    title: 'Gauss Elimination, Partial Pivoting & Conditioning',
    category: 'Direct Linear Solvers',
    orderOfConvergence: 'Effort $\\approx \\frac{n^3}{3}$ flops',
    visualizerType: 'linear-algebra',
    intuition:
      'Zero out everything below the diagonal to form an upper triangle, then back-substitute — and ALWAYS swap the largest row into the pivot to avoid dividing by near-zero.',
    summary:
      'Solves $A\\mathbf{x} = \\mathbf{b}$ in two phases (Forward Elimination + Back Substitution), analyzes computational effort $O(n^3/3)$, and demonstrates why Partial Pivoting is essential for numerical stability.',
    formulaTex:
      'm_{ik} = \\frac{a_{ik}}{a_{kk}}, \\quad R_i \\leftarrow R_i - m_{ik} R_k, \\quad \\text{Flops} \\approx \\frac{n^3}{3}',
    theorySections: [
      {
        heading: 'Why Partial Pivoting Saves You from Disaster',
        body: 'If a diagonal pivot $a_{kk} = 10^{-12}$, the multiplier $m_{ik} = a_{ik}/a_{kk} \\sim 10^{12}$ floods the rest of the matrix and obliterates significant digits. **Partial Pivoting** scans column $k$ below row $k$ and swaps the row with the largest $|a_{ik}|$ into the pivot slot, guaranteeing $|m_{ik}| \\le 1$.',
      },
      {
        heading: 'Existence & Ill-Conditioning',
        body: 'A unique solution exists iff $\\det(A) \\ne 0$. Even when $\\det(A) \\ne 0$, a huge condition number $\\kappa(A) = \\|A\\|\\|A^{-1}\\|$ means tiny input perturbations cause huge output swings (nearly parallel planes).',
      },
    ],
    derivation: {
      title: 'Computational Effort of Gauss Elimination',
      steps: [
        {
          title: 'Count multiplications at step $k$',
          latex: '\\sum_{k=1}^{n-1} (n - k)(n - k + 1) \\approx \\sum_{m=1}^{n} m^2 = \\frac{n(n+1)(2n+1)}{6}',
          explanation: 'Each elimination step updates an $(n-k) \\times (n-k)$ submatrix.',
        },
        {
          title: 'Leading asymptotic cost',
          latex: '\\text{Multiplications} \\approx \\frac{n^3}{3}, \\quad \\text{Back-substitution} \\approx \\frac{n^2}{2}',
          explanation: 'Forward elimination dominates; back substitution is $O(n^2)$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'R_i \\leftarrow R_i - \\frac{a_{ik}}{a_{kk}} R_k',
      order: '$\\frac{n^3}{3}$ flops (faster than Gauss-Jordan)',
      geometry: 'Row operations tilt planes until they align with coordinate axes.',
      whenToUse: 'Standard general-purpose solver for dense $A\\mathbf{x} = \\mathbf{b}$ systems.',
      topMistake: 'Forgetting to apply the same row operation or row swap to the right-hand side vector $\\mathbf{b}$.',
    },
    examPitfalls: [
      'Dividing by a tiny pivot without swapping rows first.',
      'Forgetting to swap entries in $\\mathbf{b}$ when swapping rows of $A$.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Solve $2x + y - z = 8$, $-3x - y + 2z = -11$, $-2x + y + 2z = -3$ using Gauss Elimination.',
        solutionSteps: [
          'Eliminate $x$: $R_2 \\leftarrow R_2 + 1.5 R_1$, $R_3 \\leftarrow R_3 + R_1 \\implies 0.5y + 0.5z = 1$, $2y + z = 5$.',
          'Eliminate $y$: $R_3 \\leftarrow R_3 - 4 R_2 \\implies -z = 1 \\implies z = -1$.',
          'Back-substitute: $0.5y - 0.5 = 1 \\implies y = 3$; $2x + 3 - (-1) = 8 \\implies x = 2$.',
        ],
        finalAnswer: '$\\mathbf{x} = (2, 3, -1)^T$',
      },
    ],
  },
  {
    id: 'gauss-jordan',
    unit: 3,
    badge: '3.2',
    title: 'Gauss-Jordan Elimination',
    category: 'Direct Linear Solvers',
    orderOfConvergence: 'Effort $\\approx \\frac{n^3}{2}$ flops',
    visualizerType: 'linear-algebra',
    intuition:
      'Eliminate BOTH below AND above every pivot so $A$ becomes the identity matrix $I$ — no back-substitution needed, and you get $A^{-1}$ for free.',
    summary:
      'Extends Gauss elimination to Reduced Row Echelon Form (RREF). While it takes ~50% more flops ($n^3/2$ vs $n^3/3$) than Gauss Elimination for a single $\\mathbf{b}$, it directly computes $A^{-1}$ by augmenting $[A \\mid I] \\to [I \\mid A^{-1}]$.',
    formulaTex: '[A \\mid \\mathbf{b}] \\xrightarrow{\\text{RREF}} [I \\mid \\mathbf{x}], \\qquad [A \\mid I] \\xrightarrow{\\text{RREF}} [I \\mid A^{-1}]',
    theorySections: [
      {
        heading: 'Effort Trade-off vs. Gauss Elimination',
        body: 'Because every column eliminates all $n-1$ off-diagonal entries instead of just the entries below the diagonal, Gauss-Jordan requires $\\approx \\frac{n^3}{2}$ multiplications ($1.5\\times$ Gauss Elimination). Use it when explicitly computing $A^{-1}$.',
      },
    ],
    derivation: {
      title: 'Matrix Inversion via Augmented RREF',
      steps: [
        {
          title: 'Represent row operations as elementary matrix product $E$',
          latex: 'E [A \\mid I] = [EA \\mid E]',
          explanation: 'Applying the exact same row ops to $A$ and $I$ multiplies both by $E$.',
        },
        {
          title: 'When left block reaches $I$, $E = A^{-1}$',
          latex: 'EA = I \\implies E = A^{-1} \\implies [I \\mid A^{-1}]',
          explanation: 'The right block automatically contains the exact inverse.',
        },
      ],
    },
    recallCard: {
      formulaTex: '[A \\mid I] \\to [I \\mid A^{-1}]',
      order: '$\\frac{n^3}{2}$ flops ($1.5\\times$ Gauss Elimination)',
      geometry: 'Diagonalizes the system completely into $x_1 = c_1, x_2 = c_2, x_3 = c_3$.',
      whenToUse: 'When you explicitly need $A^{-1}$ or small hand-solved systems.',
      topMistake: 'Forgetting to normalize each pivot row by dividing by $a_{kk}$.',
    },
    examPitfalls: [
      'Choosing Gauss-Jordan over LU factorization when solving for multiple right-hand sides.',
    ],
    workedProblems: [
      {
        difficulty: 'Core',
        marks: '5 Marks',
        question: 'Compare the arithmetic cost of Gauss Elimination vs. Gauss-Jordan for $n = 100$.',
        solutionSteps: [
          'Gauss Elimination: $\\approx n^3/3 = 10^6 / 3 \\approx 3.33 \\times 10^5$ multiplications.',
          'Gauss-Jordan: $\\approx n^3/2 = 10^6 / 2 = 5.00 \\times 10^5$ multiplications.',
          'Ratio: Gauss-Jordan performs $50\\%$ more floating-point operations.',
        ],
        finalAnswer: 'Gauss Elimination is $1.5\\times$ faster ($3.33 \\times 10^5$ vs $5.00 \\times 10^5$ flops)',
      },
    ],
  },
  {
    id: 'lu-cholesky',
    unit: 3,
    badge: '3.3',
    title: 'LU Factorization: Doolittle, Crout & Cholesky',
    category: 'Matrix Factorization',
    orderOfConvergence: 'Factor $O(n^3/3)$, Solve $O(n^2)$',
    visualizerType: 'linear-algebra',
    intuition:
      'Factor $A = LU$ once, then solve for ANY number of new right-hand sides $\\mathbf{b}$ in lightning-fast $O(n^2)$ time via forward and backward substitution.',
    summary:
      'Decomposes $A$ into lower ($L$) and upper ($U$) triangular factors: Doolittle ($L$ unit diagonal), Crout ($U$ unit diagonal), and Cholesky ($A = LL^T$ for symmetric positive-definite matrices, cutting work in half!).',
    formulaTex:
      'A = LU \\implies L\\mathbf{y} = \\mathbf{b} \\text{ (forward)}, \\quad U\\mathbf{x} = \\mathbf{y} \\text{ (backward)}',
    theorySections: [
      {
        heading: 'Doolittle vs. Crout vs. Cholesky',
        body: '- **Doolittle**: $L$ has $1$s on its diagonal ($l_{ii} = 1$); $U$ matches Gauss Elimination.\n- **Crout**: $U$ has $1$s on its diagonal ($u_{ii} = 1$).\n- **Cholesky**: Requires $A$ to be **Symmetric Positive Definite (SPD)** ($A = A^T$, $\\mathbf{x}^TA\\mathbf{x}>0$). Factors $A = LL^T$ using only $\\frac{n^3}{6}$ flops — half the cost of LU and no pivoting needed!',
      },
    ],
    derivation: {
      title: 'Doolittle Recurrence Relations',
      steps: [
        {
          title: 'Expand $(LU)_{ik} = a_{ik}$ for upper matrix $U$',
          latex: 'u_{ik} = a_{ik} - \\sum_{j=1}^{i-1} l_{ij} u_{jk} \\quad (k \\ge i)',
          explanation: 'Uses $l_{ii} = 1$ to solve directly for each row of $U$.',
        },
        {
          title: 'Solve for column of $L$',
          latex: 'l_{ki} = \\frac{1}{u_{ii}}\\left(a_{ki} - \\sum_{j=1}^{i-1} l_{kj} u_{ji}\\right) \\quad (k > i)',
          explanation: 'Each entry of $L$ is identical to the Gauss Elimination multiplier $m_{ki}$.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'A = LU \\quad (\\text{SPD: } A = LL^T, \\; l_{ii} = \\sqrt{a_{ii} - \\sum l_{ij}^2})',
      order: 'LU: $\\frac{n^3}{3}$ | Cholesky: $\\frac{n^3}{6}$',
      geometry: 'Splits linear solve into two trivial triangular cascades.',
      whenToUse: 'Whenever solving $A\\mathbf{x} = \\mathbf{b}_1, \\mathbf{b}_2, \\dots$ with the same $A$.',
      topMistake: 'Attempting Cholesky on a non-symmetric or indefinite matrix (square root of a negative number!).',
    },
    examPitfalls: [
      'Mixing up Doolittle ($l_{ii}=1$) and Crout ($u_{ii}=1$) diagonal conventions.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Find the Cholesky factor $L$ ($A = LL^T$) for $A = \\begin{pmatrix} 4 & 2 \\\\ 2 & 5 \\end{pmatrix}$.',
        solutionSteps: [
          '$l_{11} = \\sqrt{a_{11}} = \\sqrt{4} = 2$.',
          '$l_{21} = a_{21}/l_{11} = 2/2 = 1$.',
          '$l_{22} = \\sqrt{a_{22} - l_{21}^2} = \\sqrt{5 - 1} = 2$.',
        ],
        finalAnswer: '$L = \\begin{pmatrix} 2 & 0 \\\\ 1 & 2 \\end{pmatrix}$',
      },
    ],
  },
  {
    id: 'power-method',
    unit: 3,
    badge: '3.4',
    title: 'Eigenvalue Problem: Power Method',
    category: 'Iterative Eigenvalue Solver',
    orderOfConvergence: 'Linear, ratio $|\\lambda_2 / \\lambda_1|$',
    visualizerType: 'linear-algebra',
    intuition:
      'Multiply a starting vector by $A$ over and over — the component along the strongest eigenvector stretches fastest and eventually dominates every other direction.',
    summary:
      'Iteratively computes the dominant (largest magnitude) eigenvalue $\\lambda_1$ and its eigenvector $\\mathbf{v}_1$ by repeated matrix-vector multiplication and normalization.',
    formulaTex:
      '\\mathbf{y}_{k+1} = A\\mathbf{x}_k, \\quad \\lambda^{(k+1)} = \\max_i |(y_{k+1})_i|, \\quad \\mathbf{x}_{k+1} = \\frac{\\mathbf{y}_{k+1}}{\\lambda^{(k+1)}}',
    theorySections: [
      {
        heading: 'Why Normalization Matters & Convergence Rate',
        body: 'Writing $\\mathbf{x}_0 = c_1\\mathbf{v}_1 + c_2\\mathbf{v}_2 + \\dots$, after $k$ multiplications $A^k\\mathbf{x}_0 = \\lambda_1^k\\left[c_1\\mathbf{v}_1 + c_2(\\lambda_2/\\lambda_1)^k\\mathbf{v}_2 + \\dots\\right]$. Normalizing prevents floating-point overflow. Convergence speed depends directly on $|\\lambda_2/\\lambda_1|$: well-separated eigenvalues converge fast; close eigenvalues converge slowly.',
      },
    ],
    derivation: {
      title: 'Why $A^k\\mathbf{x}_0$ Aligns With $\\mathbf{v}_1$',
      steps: [
        {
          title: 'Expand initial vector in eigenbasis',
          latex: '\\mathbf{x}_0 = \\sum_{i=1}^{n} c_i \\mathbf{v}_i \\quad (c_1 \\ne 0)',
          explanation: 'Assumes $A$ has a complete eigenbasis with $|\\lambda_1| > |\\lambda_2| \\ge \\dots$.',
        },
        {
          title: 'Apply $A^k$ and factor out $\\lambda_1^k$',
          latex: 'A^k \\mathbf{x}_0 = \\lambda_1^k \\left(c_1\\mathbf{v}_1 + \\sum_{i=2}^{n} c_i \\left(\\frac{\\lambda_i}{\\lambda_1}\\right)^k \\mathbf{v}_i\\right)',
          explanation: 'As $k \\to \\infty$, every $(\\lambda_i / \\lambda_1)^k \\to 0$, leaving pure $\\mathbf{v}_1$.',
        },
      ],
    },
    recallCard: {
      formulaTex: '\\mathbf{x}_{k+1} = \\frac{A\\mathbf{x}_k}{\\|A\\mathbf{x}_k\\|_\\infty}',
      order: 'Linear with ratio $|\\lambda_2/\\lambda_1|$',
      geometry: 'Vector rotates step-by-step until it locks onto the principal stretch axis of $A$.',
      whenToUse: 'Finding the largest eigenvalue of huge sparse matrices (e.g., Google PageRank!).',
      topMistake: 'Forgetting to normalize at each step (overflow) or picking $\\mathbf{x}_0$ orthogonal to $\\mathbf{v}_1$.',
    },
    examPitfalls: [
      'Dropping the negative sign when the largest-magnitude entry of $A\\mathbf{x}_k$ is negative.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Perform 3 Power Method iterations on $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ with $\\mathbf{x}_0 = (1, 0)^T$.',
        solutionSteps: [
          'Iter 1: $A\\mathbf{x}_0 = (2, 1)^T = 2(1, 0.5)^T \\implies \\lambda^{(1)} = 2$.',
          'Iter 2: $A(1, 0.5)^T = (2.5, 2)^T = 2.5(1, 0.8)^T \\implies \\lambda^{(2)} = 2.5$.',
          'Iter 3: $A(1, 0.8)^T = (2.8, 2.6)^T = 2.8(1, 0.9286)^T \\implies \\lambda^{(3)} = 2.8$ (approaching $\\lambda_1 = 3$, $\\mathbf{v}_1 = (1,1)^T$).',
        ],
        finalAnswer: '$\\lambda^{(3)} = 2.8$, converging to $\\lambda_1 = 3$',
      },
    ],
  },
  {
    id: 'splines',
    unit: 3,
    badge: '3.5',
    title: 'Spline Approximation: Linear, Quadratic, Natural Cubic & B-Splines',
    category: 'Piecewise Curve Fitting',
    orderOfConvergence: 'Natural Cubic: $O(h^4)$',
    visualizerType: 'desmos-interp',
    defaultExpr: '1 / (1 + 25*x^2)',
    intuition:
      'Instead of one brittle high-degree polynomial, stitch flexible low-degree cubic pieces together with matching slope and curvature — just like a draftsman\'s wooden spline.',
    summary:
      'Replaces oscillatory global polynomials with smooth piecewise polynomials: Linear ($C^0$), Quadratic ($C^1$), Natural Cubic Splines ($C^2$ with $S\'\'(x_0) = S\'\'(x_n) = 0$), and locally supported B-Splines.',
    formulaTex:
      'S_i(x) = a_i + b_i(x-x_i) + c_i(x-x_i)^2 + d_i(x-x_i)^3, \\quad S\'\'(x_0) = S\'\'(x_n) = 0',
    theorySections: [
      {
        heading: 'Why Natural Cubic Splines Are the Gold Standard',
        body: 'Each interval $[x_i, x_{i+1}]$ gets its own cubic $S_i(x)$ (4 unknowns $\\implies 4n$ total). Matching values ($2n$), first derivatives ($n-1$), and second derivatives ($n-1$) at interior knots leaves 2 degrees of freedom — setting $S\'\'(x_0)=S\'\'(x_n)=0$ gives the **Natural Cubic Spline**, which minimizes total bending energy $\\int [S\'\'(x)]^2 dx$ and forms a fast **tridiagonal** linear system.',
      },
      {
        heading: 'B-Splines (Local Control)',
        body: 'Basis splines (B-splines) are non-zero only over a small local window of knots. Moving one control point only reshapes the curve locally — the backbone of CAD, fonts, and computer graphics.',
      },
    ],
    derivation: {
      title: 'Tridiagonal System for Cubic Spline Curvatures $c_i$',
      steps: [
        {
          title: 'Enforce $C^2$ continuity at interior knot $x_i$',
          latex: 'h_{i-1} c_{i-1} + 2(h_{i-1}+h_i)c_i + h_i c_{i+1} = 3\\left(\\frac{y_{i+1}-y_i}{h_i} - \\frac{y_i-y_{i-1}}{h_{i-1}}\\right)',
          explanation: 'Produces a strictly diagonally dominant tridiagonal matrix.',
        },
        {
          title: 'Apply Natural Boundary Conditions',
          latex: 'c_0 = 0, \\quad c_n = 0',
          explanation: 'Solved in $O(n)$ time via the Thomas algorithm.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'S_i(x) = a_i + b_i\\Delta x + c_i\\Delta x^2 + d_i\\Delta x^3 \\; (C^2)',
      order: 'Global error $O(h^4)$, zero Runge oscillation',
      geometry: 'Silky-smooth curve with continuous position, slope, and curvature across every knot.',
      whenToUse: 'Fitting $5+$ data points smoothly without edge blow-up.',
      topMistake: 'Forgetting the 2 boundary conditions ($S\'\'(x_0)=S\'\'(x_n)=0$ for natural splines).',
    },
    examPitfalls: [
      'Confusing Natural ($S\'\'=0$ at ends) with Clamped ($S\'$ specified at ends) boundary conditions.',
    ],
    workedProblems: [
      {
        difficulty: 'Core',
        marks: '5 Marks',
        question: 'How many unknown coefficients and continuity equations define a Natural Cubic Spline on 5 knots ($n = 4$ intervals)?',
        solutionSteps: [
          '4 cubic segments $\\times$ 4 coefficients = $16$ unknowns.',
          'Interpolation at endpoints of each segment: $2(4) = 8$ equations.',
          'Interior $C^1$ and $C^2$ matching at 3 interior knots: $3 + 3 = 6$ equations.',
          'Natural boundary conditions $S\'\'(x_0) = S\'\'(x_4) = 0$: $2$ equations. Total = $16$.',
        ],
        finalAnswer: '$16$ unknowns matched by $16$ linear equations',
      },
    ],
  },

  /* ===================== UNIT 4 ===================== */
  {
    id: 'ode-single-step',
    unit: 4,
    badge: '4.1',
    title: "Single-Step ODEs: Picard, Taylor & Euler / Modified Euler",
    category: 'Ordinary Differential Equations',
    orderOfConvergence: 'Euler $O(h)$ | Modified Euler $O(h^2)$',
    visualizerType: 'ode-lab',
    defaultExpr: 'x + y',
    intuition:
      'Follow the slope field arrows step by step: Euler walks in straight segments of size $h$, while Modified Euler (Heun) averages the start and end slopes to bend with the curve.',
    summary:
      "Solves Initial Value Problems $y' = f(x, y),\\; y(x_0) = y_0$ using Picard's successive integration, Taylor series expansion, Euler's first-order method ($O(h)$), and Modified Euler / Heun's method ($O(h^2)$).",
    formulaTex:
      'y_{n+1}^{\\text{Euler}} = y_n + h f(x_n, y_n), \\qquad y_{n+1}^{\\text{Heun}} = y_n + \\frac{h}{2}\\left[f(x_n, y_n) + f(x_{n+1}, y_n + hf(x_n, y_n))\\right]',
    theorySections: [
      {
        heading: "Picard's & Taylor Series Methods",
        body: "**Picard's method** converts the ODE into an integral recurrence $y^{(k+1)}(x) = y_0 + \\int_{x_0}^x f(t, y^{(k)}(t))\\,dt$ (great for theory, painful for complex integrands). **Taylor's method** differentiates $y' = f(x,y)$ repeatedly to build $y_{n+1} = y_n + hy_n' + \\frac{h^2}{2!}y_n'' + \\dots$.",
      },
      {
        heading: "Euler vs. Modified Euler (Heun's Method)",
        body: "Euler uses only the left-endpoint slope, so global error is $O(h)$ and large $h$ causes wild overshoot. **Modified Euler** predicts $\\tilde{y}_{n+1} = y_n + hf(x_n, y_n)$, evaluates the slope at the predicted point, and averages the two slopes — slashing error to $O(h^2)$.",
      },
    ],
    derivation: {
      title: 'Local Truncation Error of Euler vs. Heun',
      steps: [
        {
          title: 'Expand true solution $y(x_n + h)$',
          latex: 'y(x_n + h) = y_n + h y_n\' + \\frac{h^2}{2}y_n\'\' + O(h^3)',
          explanation: 'Euler keeps only $y_n + h y_n\'$, leaving local error $O(h^2)$ and global error $O(h)$.',
        },
        {
          title: 'Average slopes in Heun',
          latex: 'y_{n+1} = y_n + \\frac{h}{2}(k_1 + k_2) \\implies \\text{Global Error } O(h^2)',
          explanation: 'Matches the Taylor series through the $h^2$ term without computing analytical partial derivatives.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'y_{n+1} = y_n + h f(x_n, y_n)',
      order: 'Euler: $O(h)$ | Modified Euler: $O(h^2)$',
      geometry: 'Polygonal path stepping along slope-field arrows.',
      whenToUse: 'Quick conceptual baseline; use RK4 for actual accuracy.',
      topMistake: 'Choosing step size $h$ too large for stiff/decaying ODEs (e.g. $y\' = -2y$ destabilizes when $h > 1$).',
    },
    breakPreset: {
      label: 'Break Euler Stability: y\' = -4y with h = 0.6',
      description: 'When |1 + hλ| > 1 (here 1 - 2.4 = -1.4), Euler oscillates and explodes while RK4 stays smooth!',
      expr: '-4*y',
      h: 0.6,
    },
    examPitfalls: [
      'Forgetting to update BOTH $x_{n+1} = x_n + h$ and $\\tilde{y}_{n+1}$ in the corrector slope of Modified Euler.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Solve $y\' = x + y$, $y(0) = 1$ at $x = 0.2$ with $h = 0.1$ using Euler\'s method.',
        solutionSteps: [
          'Step 1 ($x_0 = 0, y_0 = 1$): $y_1 = 1 + 0.1(0 + 1) = 1.1000$.',
          'Step 2 ($x_1 = 0.1, y_1 = 1.1$): $y_2 = 1.1 + 0.1(0.1 + 1.1) = 1.2200$.',
        ],
        finalAnswer: '$y(0.2) \\approx 1.2200$ (exact $2e^{0.2}-1.2 = 1.2428$)',
      },
    ],
  },
  {
    id: 'runge-kutta',
    unit: 4,
    badge: '4.2',
    title: 'Runge-Kutta Methods (RK2 & Classical RK4)',
    category: 'High-Order Single-Step ODEs',
    orderOfConvergence: 'RK4 Global Error $O(h^4)$',
    visualizerType: 'ode-lab',
    defaultExpr: 'y - x^2 + 1',
    intuition:
      'Sample the slope four times per step — start, two midpoints, and end — and take a Simpson-style weighted average $(k_1 + 2k_2 + 2k_3 + k_4)/6$ for extraordinary accuracy.',
    summary:
      'The workhorse of scientific computing. Classical 4th-order Runge-Kutta (RK4) matches the 4th-order Taylor expansion using only 4 evaluations of $f(x, y)$ per step — zero analytical derivatives required.',
    formulaTex:
      'y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)',
    theorySections: [
      {
        heading: 'The Four Slopes of RK4',
        body: '- $k_1 = f(x_n, y_n)$ (slope at start)\n- $k_2 = f(x_n + \\frac{h}{2}, y_n + \\frac{h}{2}k_1)$ (first midpoint slope)\n- $k_3 = f(x_n + \\frac{h}{2}, y_n + \\frac{h}{2}k_2)$ (refined midpoint slope)\n- $k_4 = f(x_n + h, y_n + hk_3)$ (endpoint slope)\nNotice how when $f(x,y)$ depends only on $x$, RK4 reduces identically to **Simpson\'s 1/3 Rule**!',
      },
    ],
    derivation: {
      title: 'Connection Between RK4 and Simpson 1/3',
      steps: [
        {
          title: 'Set $f(x,y) = g(x)$ independent of $y$',
          latex: 'k_1 = g(x_n), \\quad k_2 = k_3 = g(x_n + h/2), \\quad k_4 = g(x_n + h)',
          explanation: 'Midpoint slopes coincide when $f$ is purely a function of $x$.',
        },
        {
          title: 'Substitute into RK4 update',
          latex: 'y_{n+1} - y_n = \\frac{h}{6}\\left[g(x_n) + 4g(x_n + h/2) + g(x_n + h)\\right]',
          explanation: 'Exact Simpson 1/3 quadrature over $[x_n, x_n + h]$ with error $O(h^5)$ local / $O(h^4)$ global.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)',
      order: 'Global $O(h^4)$ (halving $h$ cuts error $16\\times$!)',
      geometry: 'Weighted blend of 4 tangent probes hugging the exact solution curve tightly.',
      whenToUse: 'Default choice for non-stiff ODEs whenever high accuracy is needed.',
      topMistake: 'Forgetting to multiply $k_1, k_2, k_3$ by $h/2$ or $h$ inside $y_n + \\dots$ (or doubling $h$ when defining $k_i = hf$).',
    },
    examPitfalls: [
      'Mixing conventions: either define $k_i = f(\\dots)$ and multiply by $h/6$ at the end, OR $k_i = h f(\\dots)$ and divide by $6$ at the end — never both!',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'Use RK4 with $h = 0.2$ to find $y(0.2)$ for $y\' = x + y$, $y(0) = 1$.',
        solutionSteps: [
          '$k_1 = 0 + 1 = 1.0000$.',
          '$k_2 = 0.1 + (1 + 0.1 \\cdot 1) = 1.2000$.',
          '$k_3 = 0.1 + (1 + 0.1 \\cdot 1.2) = 1.2200$.',
          '$k_4 = 0.2 + (1 + 0.2 \\cdot 1.22) = 1.4440$.',
          '$y(0.2) = 1 + \\frac{0.2}{6}(1 + 2.4 + 2.44 + 1.444) = 1.2428$ (matches exact $1.242805$!).',
        ],
        finalAnswer: '$y(0.2) = 1.2428$',
      },
    ],
  },
  {
    id: 'predictor-corrector',
    unit: 4,
    badge: '4.3',
    title: 'Multi-Step Predictor-Corrector: Adams-Bashforth & Milne',
    category: 'Multi-Step ODE Solvers',
    orderOfConvergence: 'Global Error $O(h^4)$',
    visualizerType: 'ode-lab',
    defaultExpr: 'x + y',
    intuition:
      'Why throw away past slopes? Reuse the last 4 computed points to extrapolate (Predict) $y_{n+1}$, then refine it with an implicit integral (Correct) — cutting work to just 2 evaluations per step.',
    summary:
      'Multi-step ODE methods require 4 starting points (typically generated by RK4), then march forward cheaply using a Predictor-Corrector pair: Adams-Bashforth-Moulton (strongly stable) or Milne-Simpson (can suffer weak instability on decaying ODEs).',
    formulaTex:
      'y_{n+1}^{(P)} = y_n + \\frac{h}{24}(55f_n - 59f_{n-1} + 37f_{n-2} - 9f_{n-3})',
    theorySections: [
      {
        heading: 'Adams-Bashforth-Moulton (4th Order)',
        body: 'Predicts using the explicit 4-step **Adams-Bashforth** formula above, then corrects using the implicit **Adams-Moulton** formula: $y_{n+1}^{(C)} = y_n + \\frac{h}{24}(9f_{n+1}^{(P)} + 19f_n - 5f_{n-1} + f_{n-2})$. The difference $|y^{(C)} - y^{(P)}|$ also gives a free real-time error estimate!',
      },
      {
        heading: "Milne's Method & Stability Warning",
        body: "Milne's predictor is $y_{n+1}^{(P)} = y_{n-3} + \\frac{4h}{3}(2f_{n-2} - f_{n-1} + 2f_n)$ and corrector is Simpson's rule $y_{n+1}^{(C)} = y_{n-1} + \\frac{h}{3}(f_{n-1} + 4f_n + f_{n+1}^{(P)})$. While simple, Milne's method can exhibit parasitic oscillation when $\\partial f / \\partial y < 0$.",
      },
    ],
    derivation: {
      title: 'Why Predictor-Corrector Pairs Are $2\\times$ Faster Than RK4',
      steps: [
        {
          title: 'Integrate interpolating polynomial through past slopes',
          latex: 'y_{n+1} - y_n = \\int_{x_n}^{x_{n+1}} P_3(x)\\,dx',
          explanation: 'Extrapolating $P_3$ gives Adams-Bashforth; including $f_{n+1}$ gives Adams-Moulton.',
        },
        {
          title: 'Function evaluation count',
          latex: '\\text{RK4: } 4\\text{ evals/step} \\quad \\text{vs.} \\quad \\text{ABM (PECE): } 2\\text{ evals/step}',
          explanation: 'Reusing stored $f_{n-1}, f_{n-2}, f_{n-3}$ halves the cost per step.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'y_{n+1}^{(C)} = y_n + \\frac{h}{24}(9f_{n+1} + 19f_n - 5f_{n-1} + f_{n-2})',
      order: 'Global $O(h^4)$ using only 2 evals/step',
      geometry: 'Fits a smooth cubic through 4 historical slopes to project the next step.',
      whenToUse: 'Long ODE integrations where $f(x, y)$ is expensive to evaluate.',
      topMistake: 'Starting a multi-step method without first computing $y_1, y_2, y_3$ via RK4 or Taylor.',
    },
    examPitfalls: [
      'Using Euler to generate the starting values $y_1, y_2, y_3$ — low-order startup error ruins the $O(h^4)$ multi-step accuracy.',
    ],
    workedProblems: [
      {
        difficulty: 'Challenge',
        marks: '5 Marks',
        question: 'Why are multi-step methods not self-starting, and how do we initialize them?',
        solutionSteps: [
          '4-step formulas (Adams-Bashforth / Milne) need $y_0, y_1, y_2, y_3$ and their slopes $f_0, f_1, f_2, f_3$ before computing $y_4$.',
          'An IVP only supplies $(x_0, y_0)$.',
          'Therefore, we compute $y_1, y_2, y_3$ using a single-step $O(h^4)$ method like **RK4** or Taylor series.',
        ],
        finalAnswer: 'Initialize $y_1, y_2, y_3$ with RK4, then switch to Adams-Bashforth-Moulton.',
      },
    ],
  },
  {
    id: 'pde-finite-difference',
    unit: 4,
    badge: '4.4',
    title: 'Partial Differential Equations: Parabolic, Hyperbolic & Elliptic',
    category: 'Finite Difference PDE Solvers',
    orderOfConvergence: 'CFL / Stability Governed',
    visualizerType: 'pde-lab',
    intuition:
      'Discretize space and time into a mesh grid — every interior cell updates from its immediate neighbors to simulate heat diffusion, vibrating waves, or steady-state fields.',
    summary:
      'Classifies 2nd-order linear PDEs via $B^2 - 4AC$ and solves them with Finite Difference stencils: Parabolic Heat Equation (Bender-Schmidt / Crank-Nicolson), Hyperbolic Wave Equation, and Elliptic Laplace/Poisson Equation (Liebmann Relaxation).',
    formulaTex:
      '\\underbrace{u_t = \\alpha u_{xx}}_{\\text{Parabolic (Heat)}}, \\qquad \\underbrace{u_{tt} = c^2 u_{xx}}_{\\text{Hyperbolic (Wave)}}, \\qquad \\underbrace{u_{xx} + u_{yy} = 0}_{\\text{Elliptic (Laplace)}}',
    theorySections: [
      {
        heading: 'Classification via Discriminant $B^2 - 4AC$',
        body: 'For $A u_{xx} + B u_{xy} + C u_{yy} + \\dots = 0$: **$B^2 - 4AC < 0$** is **Elliptic** (steady-state Laplace/Poisson, boundary-value problem), **$B^2 - 4AC = 0$** is **Parabolic** (Heat diffusion), and **$B^2 - 4AC > 0$** is **Hyperbolic** (Wave propagation).',
      },
      {
        heading: 'Finite Difference Stencils & Stability',
        body: '- **Heat (Explicit Bender-Schmidt)**: $u_i^{j+1} = u_i^j + r(u_{i+1}^j - 2u_i^j + u_{i-1}^j)$ where $r = \\alpha\\Delta t/\\Delta x^2$. Stable ONLY if $r \\le \\frac{1}{2}$ (for $r = \\frac{1}{2}$, it simplifies to the neighbor average $u_i^{j+1} = \\frac{1}{2}(u_{i-1}^j + u_{i+1}^j)$!).\n- **Wave**: $u_i^{j+1} = 2u_i^j - u_i^{j-1} + \\lambda^2(u_{i+1}^j - 2u_i^j + u_{i-1}^j)$, requires CFL condition $\\lambda = c\\Delta t/\\Delta x \\le 1$.\n- **Laplace (5-Point Stencil)**: Every interior node is the average of its 4 compass neighbors: $u_{i,j} = \\frac{1}{4}(u_{i+1,j} + u_{i-1,j} + u_{i,j+1} + u_{i,j-1})$.',
      },
    ],
    derivation: {
      title: 'Standard 5-Point Stencil for Laplace Equation',
      steps: [
        {
          title: 'Replace $u_{xx}$ and $u_{yy}$ with central differences ($\\Delta x = \\Delta y = h$)',
          latex: '\\frac{u_{i+1,j} - 2u_{i,j} + u_{i-1,j}}{h^2} + \\frac{u_{i,j+1} - 2u_{i,j} + u_{i,j-1}}{h^2} = 0',
          explanation: 'Second-order accurate $O(h^2)$ discretization.',
        },
        {
          title: 'Solve for center node $u_{i,j}$',
          latex: 'u_{i,j} = \\frac{1}{4}\\left(u_{i+1,j} + u_{i-1,j} + u_{i,j+1} + u_{i,j-1}\\right)',
          explanation: 'Iterating this update across the grid (Liebmann method) relaxes smoothly to steady state.',
        },
      ],
    },
    recallCard: {
      formulaTex: 'u_{i,j} = \\frac{1}{4}(u_{i+1,j}+u_{i-1,j}+u_{i,j+1}+u_{i,j-1})',
      order: 'Explicit Heat: $r \\le 0.5$ | Wave: $\\lambda \\le 1$',
      geometry: 'Heat diffuses smoothly, Waves oscillate, Laplace settles into a soap-film equilibrium.',
      whenToUse: 'Modeling temperature, acoustics, electrostatics, and fluid flow on discretized meshes.',
      topMistake: 'Violating $r = \\alpha\\Delta t / \\Delta x^2 \\le 0.5$ in explicit heat equation — causes checkerboard blow-up!',
    },
    examPitfalls: [
      'Confusing the sign of $B^2 - 4AC$ (< 0 Elliptic, = 0 Parabolic, > 0 Hyperbolic).',
      'Forgetting that Crank-Nicolson is unconditionally stable for all $r > 0$, unlike explicit Bender-Schmidt.',
    ],
    workedProblems: [
      {
        difficulty: 'Standard',
        marks: '5 Marks',
        question: 'For a square plate with boundary temperatures Top $= 100^\\circ$, Left $= 50^\\circ$, Right $= 50^\\circ$, Bottom $= 0^\\circ$, find the steady-state temperature at the single center node.',
        solutionSteps: [
          'Apply the 5-point Laplace stencil at the center node:',
          '$u_{\\text{center}} = \\frac{1}{4}(u_{\\text{top}} + u_{\\text{bottom}} + u_{\\text{left}} + u_{\\text{right}}) = \\frac{1}{4}(100 + 0 + 50 + 50) = 50^\\circ$.',
        ],
        finalAnswer: '$u_{\\text{center}} = 50^\\circ$',
      },
    ],
  },
];
