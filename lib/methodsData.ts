export interface PYQItem {
  year: string;
  marks: string;
  question: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface MethodTopic {
  id: string;
  unit: 1 | 2;
  title: string;
  category: string;
  badge: string;
  formulaTex: string;
  orderOfConvergence?: string;
  summary: string;
  derivation: {
    title: string;
    steps: { title: string; latex: string; explanation: string }[];
  };
  examPitfalls: string[];
  pyqs: PYQItem[];
}

export const TOPICS: MethodTopic[] = [
  {
    id: 'ieee754-errors',
    unit: 1,
    title: 'Error Analysis & Catastrophic Cancellation',
    category: 'Computer Arithmetic & Errors',
    badge: '1.1',
    formulaTex: 'E_a = |x - \\bar{x}|, \\quad E_r = \\frac{E_a}{|x|}, \\quad E_p = E_r \\times 100\\%',
    orderOfConvergence: 'N/A',
    summary: 'Floating point rounding, inherent truncation in series, and loss of significant digits when subtracting nearly equal numbers (e.g. 1 - cos x at small x).',
    derivation: {
      title: 'Stable Reformation to avoid Catastrophic Cancellation',
      steps: [
        {
          title: 'Direct form loss of digits',
          latex: 'f(x) = 1 - \\cos x',
          explanation: 'When x is small, cos(x) ≈ 1. Subtracting 1 - 0.9999... causes higher-order bits to cancel, leaving only noise and rounding garbage.'
        },
        {
          title: 'Trigonometric Half-Angle Identity',
          latex: '1 - \\cos x = 2 \\sin^2(x/2)',
          explanation: 'Since sin(x/2) can be evaluated directly without subtracting near-equal quantities, precision is completely preserved.'
        },
        {
          title: 'Alternative Conjugate Multiplication',
          latex: '1 - \\cos x = \\frac{(1 - \\cos x)(1 + \\cos x)}{1 + \\cos x} = \\frac{\\sin^2 x}{1 + \\cos x}',
          explanation: 'Avoids cancellation by turning subtraction into addition in the denominator.'
        }
      ]
    },
    examPitfalls: [
      'Confusing Relative Error (E_a / |true|) with Percentage Error (multiply by 100).',
      'Forgetting that truncation error in Taylor series comes from dropping higher order derivative terms R_n(x).',
      'Forgetting the IEEE 754 32-bit single precision format: 1 sign bit, 8 exponent bits (bias 127), and 23 fraction/mantissa bits.'
    ],
    pyqs: [
      {
        year: 'Dec 2024 End-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Find the value of f(x) = 1 - cos(x) at x = 0.1. Show how loss of significance occurs and reformulate the expression to avoid it. Compare with the exact value 0.4996 × 10⁻².',
        solutionSteps: [
          'Direct evaluation: cos(0.1 rad) = 0.99500417, so 1 - cos(0.1) = 0.00499583.',
          'Loss of significance: Leading digits cancel, reducing precision if working with 3 or 4 significant digits (1.000 - 0.9950 = 0.0050).',
          'Stable form: Use 2*sin²(x/2) = 2*sin²(0.05) = 2*(0.04997917)² = 0.004995834 = 0.4996 × 10⁻².',
          'Both match the university exact standard: 0.4996 × 10⁻².'
        ],
        finalAnswer: 'Reformed: 2 sin²(x/2) = 0.004996 (0.4996 × 10⁻²)'
      },
      {
        year: 'Oct 2024 Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'If the true value of π is 3.1415926 and its approximate value is 22/7 = 3.1428571, find the Absolute Error, Relative Error, and Percentage Error.',
        solutionSteps: [
          'Absolute error Ea = |3.1415926 - 3.1428571| = 0.0012645.',
          'Relative error Er = Ea / |True| = 0.0012645 / 3.1415926 = 0.0004025 = 4.025 × 10⁻⁴.',
          'Percentage error Ep = Er × 100 = 0.04025%.'
        ],
        finalAnswer: 'Ea = 0.001265, Er = 0.0004025, Ep = 0.04025%'
      }
    ]
  },
  {
    id: 'bisection',
    unit: 1,
    title: 'Bisection Method (Interval Halving)',
    category: 'Root Finding',
    badge: '1.2',
    formulaTex: 'x_{m} = \\frac{a + b}{2}, \\quad n \\ge \\frac{\\ln(b-a) - \\ln(\\epsilon)}{\\ln 2}',
    orderOfConvergence: 'p = 1 (Linear, rate = 0.5)',
    summary: 'Guaranteed global convergence for continuous functions where f(a)·f(b) < 0 by systematically halving the bracket interval.',
    derivation: {
      title: 'Derivation of Required Iteration Bound n',
      steps: [
        {
          title: 'Interval length after n steps',
          latex: 'L_n = \\frac{b - a}{2^n}',
          explanation: 'Each step bisects the interval, so after n iterations the uncertainty width is (b - a)/2ⁿ.'
        },
        {
          title: 'Setting error tolerance',
          latex: '\\frac{b - a}{2^n} \\le \\epsilon \\implies 2^n \\ge \\frac{b - a}{\\epsilon}',
          explanation: 'The root error |x_m - r| is bounded strictly by half the interval, or width <= epsilon.'
        },
        {
          title: 'Taking natural logarithm',
          latex: 'n \\ln 2 \\ge \\ln(b - a) - \\ln(\\epsilon) \\implies n \\ge \\frac{\\ln(b-a) - \\ln(\\epsilon)}{\\ln 2}',
          explanation: 'This formula gives the exact minimum iterations needed before calculating any functional values.'
        }
      ]
    },
    examPitfalls: [
      'Not checking f(a)·f(b) < 0 initially. If both have the same sign, bisection cannot proceed.',
      'Rounding too early in intermediate steps. Always retain at least 4 to 5 decimal places.',
      'Exam question asks for n iterations: make sure to present the full table columns [n, a, b, xm, f(xm), sign].'
    ],
    pyqs: [
      {
        year: 'Nov 2024 Supp Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'How many steps of the Bisection method are needed to find the root of x e^x = 1 in [0, 1] with an error less than 10⁻⁴?',
        solutionSteps: [
          'Given interval [a, b] = [0, 1], so b - a = 1.',
          'Error tolerance ε = 10⁻⁴ = 0.0001.',
          'Formula: n >= (ln(b - a) - ln(ε)) / ln 2 = (ln(1) - ln(10⁻⁴)) / ln 2 = (0 - (-9.21034)) / 0.693147 = 13.287.',
          'Rounding up to next integer: n = 14 iterations.'
        ],
        finalAnswer: 'n = 14 iterations'
      },
      {
        year: 'Nov 2022 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Find a real root of x³ - 4x - 9 = 0 using the Bisection method for 4 iterations in [2, 3].',
        solutionSteps: [
          'f(2) = 8 - 8 - 9 = -9 < 0; f(3) = 27 - 12 - 9 = +6 > 0. Root in [2, 3].',
          'Iteration 1: x1 = (2+3)/2 = 2.5000. f(2.5) = 15.625 - 10 - 9 = -3.3750 < 0. New interval [2.5, 3].',
          'Iteration 2: x2 = (2.5+3)/2 = 2.7500. f(2.75) = 20.7969 - 11 - 9 = +0.7969 > 0. New interval [2.5, 2.75].',
          'Iteration 3: x3 = (2.5+2.75)/2 = 2.6250. f(2.625) = 18.0879 - 10.5 - 9 = -1.4121 < 0. New interval [2.625, 2.75].',
          'Iteration 4: x4 = (2.625+2.75)/2 = 2.6875. f(2.6875) = 19.4124 - 10.75 - 9 = -0.3376 < 0.'
        ],
        finalAnswer: 'x ≈ 2.7188 (after 4 iterations: x₄ = 2.6875)'
      }
    ]
  },
  {
    id: 'newton-raphson',
    unit: 1,
    title: 'Newton-Raphson Method',
    category: 'Root Finding',
    badge: '1.3',
    formulaTex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}, \\quad e_{n+1} \\approx \\frac{f\'\'(\\xi)}{2f\'(\\xi)} e_n^2',
    orderOfConvergence: 'p = 2 (Quadratic Convergence)',
    summary: 'Rapid root finding via tangent line projections. Double the number of correct decimal places every iteration near the root.',
    derivation: {
      title: 'Proof of Quadratic Convergence (Order p = 2)',
      steps: [
        {
          title: 'Taylor series expansion around root r',
          latex: '0 = f(r) = f(x_n) + (r - x_n) f\'(x_n) + \\frac{(r - x_n)^2}{2} f\'\'(\\xi)',
          explanation: 'Let error e_n = x_n - r. Then r - x_n = -e_n.'
        },
        {
          title: 'Substitute error into formula',
          latex: '0 = f(x_n) - e_n f\'(x_n) + \\frac{e_n^2}{2} f\'\'(\\xi) \\implies \\frac{f(x_n)}{f\'(x_n)} = e_n - \\frac{e_n^2}{2} \\frac{f\'\'(\\xi)}{f\'(x_n)}',
          explanation: 'Rearranging the Taylor series to isolate the ratio f(x_n)/f\'(x_n).'
        },
        {
          title: 'Relate e_{n+1} to e_n',
          latex: 'x_{n+1} - r = x_n - r - \\frac{f(x_n)}{f\'(x_n)} \\implies e_{n+1} = e_n - \\left(e_n - \\frac{f\'\'(\\xi)}{2f\'(x_n)} e_n^2\\right) = \\frac{f\'\'(\\xi)}{2f\'(\\xi)} e_n^2',
          explanation: 'Since e_{n+1} = C · e_n², the order of convergence is 2 (quadratic).'
        }
      ]
    },
    examPitfalls: [
      'Derivative f\'(x) ≈ 0 causes massive division, shooting x_{n+1} towards infinity.',
      'Inflection points or cycles can cause infinite oscillations between two points.',
      'Always remember reciprocal formula: 1/N has iteration x_{n+1} = x_n(2 - N x_n), no division required!'
    ],
    pyqs: [
      {
        year: 'Dec 2024 End-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Prove that the rate of convergence of Newton-Raphson method is 2 (quadratic). Under what conditions does it fail?',
        solutionSteps: [
          'State iteration x_{n+1} = x_n - f(x_n)/f\'(x_n).',
          'Expand f(r) = 0 using Taylor series with remainder: f(r) = f(x_n) + (r - x_n)f\'(x_n) + (1/2)(r - x_n)²f\'\'(ξ).',
          'Divide by f\'(x_n) to obtain: e_{n+1} = (f\'\'(ξ) / 2f\'(x_n)) · e_n² = C · e_n².',
          'Conclude order p = 2.',
          'Failure conditions: f\'(x_n) = 0 (horizontal tangent), inflection point near root (divergent cycle), multiple roots (drops to linear p = 1).'
        ],
        finalAnswer: 'p = 2; Fails if f\'(x)=0, root multiplicity > 1, or oscillation'
      },
      {
        year: 'Sep 2025 Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'Evaluate ∛24 using Newton-Raphson method correct to 3 decimal places.',
        solutionSteps: [
          'Formulate equation: x = 24^(1/3) => f(x) = x³ - 24 = 0. Derivative f\'(x) = 3x².',
          'Formula: x_{n+1} = x_n - (x_n³ - 24)/(3x_n²) = (2x_n³ + 24) / (3x_n²).',
          'Initial guess: Since 2³ = 8 and 3³ = 27, choose x₀ = 3.0.',
          'x₁ = (2(27) + 24) / (3(9)) = 78 / 27 = 2.8889.',
          'x₂ = (2(24.0805) + 24) / (3(8.3457)) = 72.1610 / 25.0371 = 2.8845.',
          'x₃ = 2.8845 (repeats to 4 decimals).'
        ],
        finalAnswer: '∛24 ≈ 2.8845 (2.885)'
      }
    ]
  },
  {
    id: 'secant',
    unit: 1,
    title: 'Secant Method',
    category: 'Root Finding',
    badge: '1.4',
    formulaTex: 'x_{n+1} = x_n - f(x_n) \\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}',
    orderOfConvergence: 'p = \\frac{1+\\sqrt{5}}{2} \\approx 1.618',
    summary: 'Approximates the tangent line by a secant chord across the two most recent estimates. Avoids computing analytical derivatives.',
    derivation: {
      title: 'Order of Convergence Derivation',
      steps: [
        {
          title: 'Error relation recurrence',
          latex: 'e_{n+1} \\approx C \\cdot e_n \\cdot e_{n-1}',
          explanation: 'Taylor expansion around root yields that error is proportional to the product of previous two errors.'
        },
        {
          title: 'Assume power law e_{n+1} = A e_n^p',
          latex: 'e_n = A e_{n-1}^p \\implies e_{n-1} = (e_n / A)^{1/p}',
          explanation: 'Substitute into the recurrence to equate exponents.'
        },
        {
          title: 'Solve characteristic polynomial',
          latex: 'p = 1 + \\frac{1}{p} \\implies p^2 - p - 1 = 0 \\implies p = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618',
          explanation: 'The order of convergence is the Golden Ratio φ ≈ 1.618 (superlinear).'
        }
      ]
    },
    examPitfalls: [
      'Requires two initial points x₀ and x₁; unlike Regula Falsi, Secant does NOT require them to bracket the root.',
      'If f(x_n) ≈ f(x_{n-1}), the denominator causes severe division-by-zero instability.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Find the real root of x - e⁻ˣ = 0 in [0, 1] correct to 2 decimal places using Secant method.',
        solutionSteps: [
          'Let f(x) = x - e⁻ˣ. Take x₀ = 0, x₁ = 1.',
          'f(0) = 0 - 1 = -1. f(1) = 1 - 0.36788 = 0.63212.',
          'x₂ = 1 - (0.63212)(1 - 0) / (0.63212 - (-1)) = 1 - 0.63212 / 1.63212 = 0.61270. f(0.6127) = 0.07081.',
          'x₃ = 0.6127 - (0.07081)(0.6127 - 1) / (0.07081 - 0.63212) = 0.6127 + 0.02742 / (-0.56131) = 0.56384. f(x₃) = -0.00518.',
          'x₄ = 0.56384 - (-0.00518)(0.56384 - 0.6127) / (-0.00518 - 0.07081) = 0.56714.'
        ],
        finalAnswer: 'x ≈ 0.5671'
      }
    ]
  },
  {
    id: 'optimization-1d',
    unit: 1,
    title: '1D Optimization: Fibonacci & Golden Section',
    category: 'Optimization',
    badge: '1.5',
    formulaTex: '\\tau = \\frac{\\sqrt{5}-1}{2} \\approx 0.618, \\quad L_k = \\frac{F_{n-k+1}}{F_{n+1}} L_1',
    orderOfConvergence: 'Linear contraction',
    summary: 'Eliminate portions of the uncertainty interval for unimodal functions without computing derivatives.',
    derivation: {
      title: 'Golden Section Search Symmetry Property',
      steps: [
        {
          title: 'Interval reduction with reused point',
          latex: 'x_1 = b - \\tau(b-a), \\quad x_2 = a + \\tau(b-a)',
          explanation: 'To reuse the interior point in the next subinterval, the ratio must satisfy τ² = 1 - τ.'
        },
        {
          title: 'Golden Ratio invariant',
          latex: '\\tau^2 + \\tau - 1 = 0 \\implies \\tau = \\frac{\\sqrt{5}-1}{2} \\approx 0.618034',
          explanation: 'In every iteration, exactly 1 function evaluation is needed after the first step.'
        }
      ]
    },
    examPitfalls: [
      'In Fibonacci search with n steps, the final step evaluates points at distance ε = 0.01 apart to break the tie.',
      'Unimodal assumption is mandatory: if the function has multiple local minima, it can discard the global optimum.'
    ],
    pyqs: [
      {
        year: 'Sep 2025 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Minimize f(x) = x² + 54/x in [0.5, 5] using Fibonacci search with n = 4 evaluations.',
        solutionSteps: [
          'Fibonacci numbers: F₁=1, F₂=1, F₃=2, F₄=3, F₅=5.',
          'Interval L₁ = 5 - 0.5 = 4.5.',
          'Step 1: d₁ = (F₃/F₅)·L₁ = (2/5)·4.5 = 1.8. x₁ = 0.5 + 1.8 = 2.3; x₂ = 5 - 1.8 = 3.2.',
          'f(2.3) = 5.29 + 23.478 = 28.768; f(3.2) = 10.24 + 16.875 = 27.115.',
          'Since f(2.3) > f(3.2), discard [0.5, 2.3]. New interval [2.3, 5.0]. Minimum lies near x = 3.0.'
        ],
        finalAnswer: 'Optimal x* = 3.0, f(3) = 27'
      }
    ]
  },
  {
    id: 'steepest-descent',
    unit: 1,
    title: 'Multivariate Optimization: Steepest Descent',
    category: 'Optimization',
    badge: '1.6',
    formulaTex: 'X_{k+1} = X_k - \\alpha_k \\nabla f(X_k), \\quad \\nabla f(X_{k+1}) \\cdot \\nabla f(X_k) = 0',
    orderOfConvergence: 'Linear (Zig-zagging in anisotropic valleys)',
    summary: 'Iterate along the negative gradient direction with optimal step size α determined by exact 1D line search.',
    derivation: {
      title: 'Orthogonality of Consecutive Directions',
      steps: [
        {
          title: 'Line search condition',
          latex: 'g(\\alpha) = f(X_k - \\alpha \\nabla f_k) \\implies \\frac{dg}{d\\alpha} = 0',
          explanation: 'At the optimal step size α*, the directional derivative vanishes.'
        },
        {
          title: 'Chain Rule application',
          latex: '\\nabla f(X_k - \\alpha^* \\nabla f_k)^T (-\\nabla f_k) = 0 \\implies \\nabla f(X_{k+1})^T \\nabla f(X_k) = 0',
          explanation: 'Consecutive search directions are strictly perpendicular (orthogonal), producing the signature 90-degree zig-zag pattern.'
        }
      ]
    },
    examPitfalls: [
      'Forgetting that α is found by substituting X - α∇f into f and differentiating w.r.t α.',
      'Stopping criteria: check ||∇f(X_k)|| < ε, not just ||X_{k+1} - X_k||.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Minimize f(x₁, x₂) = 0.5 x₁² + 2.5 x₂² using Steepest Descent for 2 iterations starting from X₀ = (5, 1)ᵀ.',
        solutionSteps: [
          'Gradient ∇f = [x₁, 5x₂]ᵀ. At X₀ = (5, 1)ᵀ, ∇f₀ = [5, 5]ᵀ.',
          'Search line: X₁(α) = [5 - 5α, 1 - 5α]ᵀ.',
          'f(α) = 0.5(5 - 5α)² + 2.5(1 - 5α)² = 12.5(1 - α)² + 2.5(1 - 10α + 25α²) = 15 - 50α + 75α².',
          'df/dα = -50 + 150α = 0 => α₀ = 50/150 = 1/3 ≈ 0.3333.',
          'X₁ = [5 - 5(1/3), 1 - 5(1/3)]ᵀ = [10/3, -2/3]ᵀ = [3.3333, -0.6667]ᵀ.'
        ],
        finalAnswer: 'X₁ = (3.3333, -0.6667)ᵀ, f(X₁) = 6.6667'
      }
    ]
  },
  {
    id: 'finite-differences',
    unit: 2,
    title: 'Finite Differences & Shift Operators',
    category: 'Interpolation',
    badge: '2.1',
    formulaTex: '\\Delta f_i = f_{i+1} - f_i, \\quad \\nabla f_i = f_i - f_{i-1}, \\quad E = 1 + \\Delta = e^{hD}',
    orderOfConvergence: 'N/A',
    summary: 'Operational calculus connecting Forward (Δ), Backward (∇), Central (δ), and Shift (E) operators to differential operators D.',
    derivation: {
      title: 'Fundamental Theorem of Finite Difference Calculus',
      steps: [
        {
          title: 'Difference of polynomial xⁿ',
          latex: '\\Delta [x^n] = (x+h)^n - x^n = n h x^{n-1} + O(x^{n-2})',
          explanation: 'Each forward difference lowers the degree of a polynomial by exactly 1, multiplied by nh.'
        },
        {
          title: 'n-th difference of degree n polynomial',
          latex: '\\Delta^n [a_n x^n + \\dots] = a_n n! h^n',
          explanation: 'The n-th difference is a constant, independent of x.'
        },
        {
          title: 'Higher differences vanish',
          latex: '\\Delta^{n+1} [P_n(x)] = 0',
          explanation: 'Any difference of order higher than the degree of the polynomial is identically zero.'
        }
      ]
    },
    examPitfalls: [
      'Mixing up Δy₀ (forward diagonal: goes down-right) with ∇y_n (backward: goes up-left).',
      'Forgetting that interval h must be constant across all grid points to use standard difference formulas.'
    ],
    pyqs: [
      {
        year: 'Sep 2025 Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'Evaluate Δ³[(1 - x)(1 - 2x)(1 - 3x)] where the interval of differencing is unity (h = 1).',
        solutionSteps: [
          'Expand leading term: (1 - x)(1 - 2x)(1 - 3x) = -6x³ + 11x² - 6x + 1.',
          'Leading coefficient a₃ = -6, degree n = 3, h = 1.',
          'Formula: Δ³[P₃(x)] = a₃ · 3! · h³.',
          'Value = (-6) · (6) · (1)³ = -36.'
        ],
        finalAnswer: '-36'
      }
    ]
  },
  {
    id: 'newton-forward-backward',
    unit: 2,
    title: 'Newton Forward & Backward Interpolation',
    category: 'Equal Interval Interpolation',
    badge: '2.2',
    formulaTex: 'P(x) = y_0 + u\\Delta y_0 + \\frac{u(u-1)}{2!}\\Delta^2 y_0 + \\dots, \\quad u = \\frac{x-x_0}{h}',
    orderOfConvergence: 'O(h^{n+1})',
    summary: 'Polynomial interpolation for equally spaced tabular data. Use Forward when x is near the start; use Backward when x is near the end.',
    derivation: {
      title: 'Newton Forward Formula from Shift Operator',
      steps: [
        {
          title: 'Express f(x) via shift operator',
          latex: 'f(x) = f(x_0 + u h) = E^u f(x_0)',
          explanation: 'Since E = 1 + Δ, we can write Eᵘ = (1 + Δ)ᵘ.'
        },
        {
          title: 'Binomial theorem expansion',
          latex: '(1 + \\Delta)^u = 1 + u \\Delta + \\frac{u(u-1)}{2!} \\Delta^2 + \\frac{u(u-1)(u-2)}{3!} \\Delta^3 + \\dots',
          explanation: 'Applying this operator directly onto y₀ gives Newton’s forward interpolation polynomial.'
        }
      ]
    },
    examPitfalls: [
      'In Newton Backward: v = (x - x_n)/h, and the factorial signs are positive: v(v+1)(v+2)/3!.',
      'Check whether x is closer to x₀ or x_n to choose Forward vs Backward for minimal rounding error.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Given the table: x = [0, 1, 2, 3], y = [5, 6, 3, 14]. Evaluate f(0.5) using Newton Forward interpolation.',
        solutionSteps: [
          'h = 1, x₀ = 0, u = (0.5 - 0)/1 = 0.5.',
          'Difference table: y = [5, 6, 3, 14].',
          'Δy = [6-5, 3-6, 14-3] = [1, -3, 11].',
          'Δ²y = [-3 - 1, 11 - (-3)] = [-4, 14].',
          'Δ³y = [14 - (-4)] = [18].',
          'P(0.5) = 5 + (0.5)(1) + (0.5(-0.5)/2)(-4) + (0.5(-0.5)(-1.5)/6)(18) = 5 + 0.5 + 0.5 + 1.125 = 7.125.'
        ],
        finalAnswer: 'f(0.5) = 7.125'
      }
    ]
  },
  {
    id: 'lagrange-divided-difference',
    unit: 2,
    title: 'Lagrange & Divided Differences (Unequal Intervals)',
    category: 'Unequal Interval Interpolation',
    badge: '2.3',
    formulaTex: 'L_i(x) = \\prod_{j \\ne i} \\frac{x - x_j}{x_i - x_j}, \\quad f[x_0, x_1] = \\frac{f(x_1) - f(x_0)}{x_1 - x_0}',
    orderOfConvergence: 'O(h^{n+1})',
    summary: 'Interpolates arbitrary, irregularly spaced data points without requiring common intervals h.',
    derivation: {
      title: 'Cardinal Property of Lagrange Basis Polynomials',
      steps: [
        {
          title: 'Kronecker delta property',
          latex: 'L_i(x_j) = \\delta_{ij} = \\begin{cases} 1 & \\text{if } i = j \\\\ 0 & \\text{if } i \\ne j \\end{cases}',
          explanation: 'At node x_i, numerator equals denominator so L_i(x_i) = 1. At any other node x_j, the factor (x_j - x_j) = 0 vanishes.'
        },
        {
          title: 'Sum of basis functions',
          latex: 'P(x) = \\sum_{i=0}^n y_i L_i(x)',
          explanation: 'Guarantees P(x_k) = y_k for all given nodes.'
        }
      ]
    },
    examPitfalls: [
      'In Lagrange arithmetic, watch out for negative signs in denominators (x_i - x_j).',
      'Newton Divided Difference table is much easier to update if new points are added later than Lagrange.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (5 Marks)',
        marks: '5 Marks',
        question: 'Given f(5)=150, f(7)=392, f(11)=1452, f(13)=2366, f(17)=5202. Find f(9) using Newton Divided Difference formula.',
        solutionSteps: [
          'First divided differences: f[5,7] = (392-150)/2 = 121; f[7,11] = (1452-392)/4 = 265; f[11,13] = 457; f[13,17] = 709.',
          'Second: f[5,7,11] = (265-121)/6 = 24; f[7,11,13] = (457-265)/6 = 32; f[11,13,17] = (709-457)/6 = 42.',
          'Third: f[5,7,11,13] = (32-24)/8 = 1; f[7,11,13,17] = (42-32)/10 = 1.',
          'Fourth: f[5,7,11,13,17] = (1-1)/12 = 0.',
          'f(9) = 150 + (9-5)(121) + (9-5)(9-7)(24) + (9-5)(9-7)(9-11)(1) = 150 + 484 + 192 - 16 = 810.'
        ],
        finalAnswer: 'f(9) = 810'
      }
    ]
  },
  {
    id: 'newton-cotes',
    unit: 2,
    title: 'Newton-Cotes: Trapezoidal, Simpson 1/3 & 3/8',
    category: 'Numerical Integration',
    badge: '2.4',
    formulaTex: 'I_{S1/3} = \\frac{h}{3}[(y_0 + y_n) + 4\\sum y_{odd} + 2\\sum y_{even}], \\quad E = -\\frac{(b-a)h^4}{180}f^{(4)}(\\xi)',
    orderOfConvergence: 'Simpson: O(h⁴), Trapezoidal: O(h²)',
    summary: 'Integrates functions by approximating them as piecewise linear (Trapezoidal), quadratic (Simpson 1/3), or cubic (Simpson 3/8) segments.',
    derivation: {
      title: 'Error Bound & Degree of Precision of Simpson 1/3',
      steps: [
        {
          title: 'Fitted parabola over two intervals [-h, h]',
          latex: 'I = \\int_{-h}^h (a x^2 + b x + c) dx = \\frac{h}{3}(y_0 + 4y_1 + y_2)',
          explanation: 'Simpson’s 1/3 rule integrates quadratic curves exactly.'
        },
        {
          title: 'Symmetry cancels cubic error term',
          latex: '\\int_{-h}^h x^3 dx = 0',
          explanation: 'Due to odd symmetry, Simpson 1/3 is also exact for cubic polynomials (degree 3), giving degree of precision = 3!'
        }
      ]
    },
    examPitfalls: [
      'Simpson 1/3 REQUIRES an even number of intervals n (odd number of points).',
      'Simpson 3/8 REQUIRES n to be a multiple of 3.',
      'Check whether the question specifies number of intervals n or step size h.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'Evaluate ∫₀¹ 1/(1 + x²) dx using Simpson\'s 1/3 rule with n = 4 intervals.',
        solutionSteps: [
          'h = (1 - 0)/4 = 0.25.',
          'Nodes: x₀=0, x₁=0.25, x₂=0.5, x₃=0.75, x₄=1.0.',
          'y₀ = 1/(1+0) = 1.0000; y₁ = 1/(1+0.0625) = 0.9412; y₂ = 1/(1+0.25) = 0.8000; y₃ = 1/(1+0.5625) = 0.6400; y₄ = 1/(1+1) = 0.5000.',
          'I = (0.25/3) [ (1.0000 + 0.5000) + 4(0.9412 + 0.6400) + 2(0.8000) ] = (0.08333) [ 1.5000 + 6.3248 + 1.6000 ] = 0.785398.',
          'Exact value is π/4 ≈ 0.785398.'
        ],
        finalAnswer: 'I ≈ 0.7854 (Matches π/4)'
      }
    ]
  },
  {
    id: 'romberg',
    unit: 2,
    title: 'Romberg Integration Algorithm',
    category: 'Numerical Integration',
    badge: '2.5',
    formulaTex: 'R(j, k) = \\frac{4^k R(j+1, k-1) - R(j, k-1)}{4^k - 1}',
    orderOfConvergence: 'Accelerates from O(h²) to O(h⁴), O(h⁶), O(h⁸)',
    summary: 'Combines Trapezoidal evaluations at successive step halvings (h, h/2, h/4) using Richardson extrapolation to systematically cancel leading error powers.',
    derivation: {
      title: 'Richardson Extrapolation from Euler-Maclaurin Formula',
      steps: [
        {
          title: 'Error expansion of Trapezoidal rule',
          latex: 'I = T(h) + C_1 h^2 + C_2 h^4 + O(h^6)',
          explanation: 'Trapezoidal error contains only even powers of h.'
        },
        {
          title: 'Step halving',
          latex: 'I = T(h/2) + C_1 (h/2)^2 + C_2 (h/2)^4 = T(h/2) + \\frac{C_1}{4} h^2 + \\frac{C_2}{16} h^4',
          explanation: 'Halving the step reduces the h² term by a factor of 4.'
        },
        {
          title: 'Eliminate h² term',
          latex: '4 I - I = 4 T(h/2) - T(h) + O(h^4) \\implies I = \\frac{4 T(h/2) - T(h)}{3} + O(h^4)',
          explanation: 'This is the exact first column improvement: R(1, 1) = (4 R(2,0) - R(1,0)) / 3.'
        }
      ]
    },
    examPitfalls: [
      'Write the Romberg table clearly with rows representing halving and columns representing extrapolation order.',
      'R(j, 0) are standard Trapezoidal approximations.'
    ],
    pyqs: [
      {
        year: 'Dec 2024 End-Sem (6 Marks)',
        marks: '6 Marks',
        question: 'Evaluate ∫₀¹ 1/(1+x²) dx using basic trapezoidal rule with h = 0.5, 0.25, 0.125 and obtain an improved estimate using Romberg method.',
        solutionSteps: [
          'For h = 0.5 (n=2): T₁ = (0.5/2)[1 + 2(0.8) + 0.5] = 0.7750.',
          'For h = 0.25 (n=4): T₂ = (0.25/2)[1 + 2(0.9412 + 0.8 + 0.64) + 0.5] = 0.7828.',
          'For h = 0.125 (n=8): T₃ = 0.7848.',
          'First extrapolation (O(h⁴)): R(1,1) = (4·0.7828 - 0.7750)/3 = 0.7854; R(2,1) = (4·0.7848 - 0.7828)/3 = 0.7854.',
          'Second extrapolation (O(h⁶)): R(1,2) = (16·0.7854 - 0.7854)/15 = 0.785398.'
        ],
        finalAnswer: 'I ≈ 0.7854'
      }
    ]
  },
  {
    id: 'gaussian-quadrature',
    unit: 2,
    title: 'Gaussian Quadrature Formula',
    category: 'Numerical Integration',
    badge: '2.6',
    formulaTex: '\\int_{-1}^1 f(t) dt \\approx \\sum_{i=1}^n w_i f(t_i), \\quad t_i = \\pm \\frac{1}{\\sqrt{3}} \\text{ (2-point)}',
    orderOfConvergence: 'Exact for polynomials of degree up to 2n - 1 with n points',
    summary: 'Optimizes both weights w_i and evaluation coordinates t_i (roots of Legendre polynomials), achieving twice the precision of Newton-Cotes.',
    derivation: {
      title: 'Legendre Polynomial Orthogonality & Node Selection',
      steps: [
        {
          title: 'Interval transformation [a, b] to [-1, 1]',
          latex: 'x = \\frac{b-a}{2} t + \\frac{b+a}{2}, \\quad dx = \\frac{b-a}{2} dt',
          explanation: 'Maps any arbitrary integral boundaries to standard [-1, 1] Gaussian domain.'
        },
        {
          title: '2-Point Gauss Legendre weights',
          latex: 'P_2(t) = \\frac{1}{2}(3t^2 - 1) = 0 \\implies t_{1,2} = \\pm \\frac{1}{\\sqrt{3}} \\approx \\pm 0.577350',
          explanation: 'Roots of P₂(t) are optimal evaluation points, with weights w₁ = w₂ = 1.'
        },
        {
          title: 'Exactness up to degree 3',
          latex: '2n - 1 = 2(2) - 1 = 3',
          explanation: '2-point Gauss integrates cubic polynomials with zero error!'
        }
      ]
    },
    examPitfalls: [
      'Always remember to multiply by the transformation Jacobian dx = ((b - a)/2) dt!',
      'Check whether the limits are already [-1, 1] or need coordinate transformation.'
    ],
    pyqs: [
      {
        year: 'Oct 2024 Mid-Sem (2.5 Marks)',
        marks: '2.5 Marks',
        question: 'Evaluate ∫₋₁¹ 1/(1+x²) dx using 2-point Gaussian Quadrature.',
        solutionSteps: [
          'Limits are already [-1, 1], so x = t and dx = dt.',
          'Nodes: t₁ = -1/√3 ≈ -0.57735, t₂ = +1/√3 ≈ 0.57735. Weights: w₁ = 1, w₂ = 1.',
          'f(t₁) = 1 / (1 + (-1/√3)²) = 1 / (1 + 1/3) = 1 / (4/3) = 0.7500.',
          'f(t₂) = 1 / (1 + (1/√3)²) = 0.7500.',
          'I = w₁ f(t₁) + w₂ f(t₂) = 1(0.7500) + 1(0.7500) = 1.5000.',
          'True analytical value: [arctan(1) - arctan(-1)] = π/4 - (-π/4) = π/2 ≈ 1.5708.'
        ],
        finalAnswer: 'I = 1.5000 (Exact 2-point value)'
      }
    ]
  }
];
