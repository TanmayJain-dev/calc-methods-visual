export type ExamModeId = 'midterm-60' | 'endterm-180' | 'quick-25';

export interface ExamDataTable {
  headers: string[];
  rows: string[][];
}

export interface PracticeQuestion {
  id: string;
  qno: string;
  section: string;
  unitNum: 1 | 2 | 3 | 4;
  marks: number;
  source: string;
  kind: 'numerical' | 'proof';
  prompt: string;
  table?: ExamDataTable;
  answerHint?: string;
  expectedNumeric?: number;
  tolerance?: number;
  modelFormula: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface ExamPaperSet {
  id: string;
  mode: ExamModeId;
  title: string;
  subtitle: string;
  durationMinutes: number;
  totalMarks: number;
  instructions: string;
  questions: PracticeQuestion[];
}

export const PRACTICE_EXAM_SETS: ExamPaperSet[] = [
  // =========================================================
  // 1. 60-MINUTE MID-TERM TEST (SET A: SEP 2025 PATTERN)
  // =========================================================
  {
    id: 'midterm-sep2025',
    mode: 'midterm-60',
    title: '60-Min Mid-Term Mock — Set A (Sep 2025 Pattern)',
    subtitle: 'Units 1 & 2 · Q1 Compulsory (10M) + 2 Full Multi-Part Problems (20M)',
    durationMinutes: 60,
    totalMarks: 30,
    instructions:
      'Time: 60 Minutes | Max Marks: 30. Attempt Q1 (all 4 parts) and both Section B problems. Show step-by-step iterations to 4 decimal places; keep calculator in RAD mode for trig equations.',
    questions: [
      {
        id: 'mt-a-1a',
        qno: '1(a)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 1,
        marks: 2.5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          "Apply **Rolle's Theorem** to $f(x) = \\frac{\\sin x}{e^x}$ on $(0, \\pi)$ and find the exact decimal value of $c \\in (0, \\pi)$ where $f'(c) = 0$.",
        answerHint: 'Decimal value of c in radians (4 decimals)',
        expectedNumeric: 0.7854,
        tolerance: 0.005,
        modelFormula: "$f'(x) = e^{-x}(\\cos x - \\sin x) = 0 \\implies \\tan c = 1$",
        solutionSteps: [
          '**Check conditions:** $f(x)$ is continuous on $[0, \\pi]$ and differentiable on $(0, \\pi)$, with $f(0) = 0$ and $f(\\pi) = 0$.',
          "**Differentiate:** $f'(x) = e^{-x}(\\cos x - \\sin x) = 0$. Since $e^{-x} > 0$, $\\cos c = \\sin c \\implies \\tan c = 1$.",
          '**Solve in $(0, \\pi)$:** $c = \\pi/4 \\approx 0.7854$.',
        ],
        finalAnswer: '$c = \\pi/4 \\approx 0.7854$',
      },
      {
        id: 'mt-a-1b',
        qno: '1(b)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 2,
        marks: 2.5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          'Evaluate $\\Delta^3[(1 - x)(1 - 2x)(1 - 3x)]$ when the interval of differencing is $h = 1$.',
        answerHint: 'Exact signed integer',
        expectedNumeric: -36,
        tolerance: 0.01,
        modelFormula: '$\\Delta^n(a_n x^n + \\dots + a_0) = a_n \\cdot n! \\cdot h^n$',
        solutionSteps: [
          '**Expand leading term:** $(-x)(-2x)(-3x) = -6x^3$, so degree $n = 3$ and $a_3 = -6$.',
          '**Apply theorem:** $\\Delta^3 P_3(x) = (-6) \\cdot 3! \\cdot (1)^3 = (-6)(6)(1) = -36$.',
        ],
        finalAnswer: '$-36$',
      },
      {
        id: 'mt-a-1c',
        qno: '1(c)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 1,
        marks: 2.5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          'Compute $\\sqrt[3]{24}$ correct to 4 decimal places using **Newton-Raphson** starting from $x_0 = 3$.',
        answerHint: '4 decimal places',
        expectedNumeric: 2.8845,
        tolerance: 0.001,
        modelFormula: '$x_{n+1} = x_n - \\frac{x_n^3 - 24}{3x_n^2} = \\frac{1}{3}\\left(2x_n + \\frac{24}{x_n^2}\\right)$',
        solutionSteps: [
          '**Iter 1 ($x_0 = 3$):** $x_1 = \\frac{1}{3}(6 + 24/9) = 2.8889$.',
          '**Iter 2:** $x_2 = \\frac{1}{3}(2(2.8889) + 24/8.3457) = 2.8845$.',
          '**Iter 3:** $x_3 = 2.8845$ (converged to 4 decimal places).',
        ],
        finalAnswer: '$2.8845$',
      },
      {
        id: 'mt-a-1d',
        qno: '1(d)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 2,
        marks: 2.5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          "Evaluate $\\int_0^6 \\frac{dx}{1 + x^2}$ using **Simpson's 1/3 Rule** with $n = 6$ ($h = 1$).",
        answerHint: '4 decimal places',
        expectedNumeric: 1.3662,
        tolerance: 0.002,
        modelFormula: '$I \\approx \\frac{h}{3}[(y_0 + y_6) + 4(y_1 + y_3 + y_5) + 2(y_2 + y_4)]$',
        solutionSteps: [
          '**Ordinates ($h = 1$):** $y_0 = 1, y_1 = 0.5, y_2 = 0.2, y_3 = 0.1, y_4 = 0.05882, y_5 = 0.03846, y_6 = 0.02703$.',
          '**Substitute:** $I \\approx \\frac{1}{3}[(1 + 0.02703) + 4(0.5 + 0.1 + 0.03846) + 2(0.2 + 0.05882)] = \\frac{4.09851}{3} = 1.3662$.',
        ],
        finalAnswer: '$1.3662$',
      },
      {
        id: 'mt-a-2a',
        qno: '2(a)',
        section: 'Section B • Unit 1 Full Numerical',
        unitNum: 1,
        marks: 5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          'Find the real root of $x^3 - 2x - 5 = 0$ correct to **3 decimal places** using the **Secant Method** starting from $x_0 = 2, x_1 = 3$.',
        answerHint: '3 decimal places (e.g. 2.095)',
        expectedNumeric: 2.0946,
        tolerance: 0.002,
        modelFormula: '$x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}$',
        solutionSteps: [
          '**Check signs:** $f(2) = -1, f(3) = 16$.',
          '**Iter 1:** $x_2 = 3 - 16(3-2)/(16 - (-1)) = 2.0588$ ($f(x_2) = -0.3908$).',
          '**Iter 2:** $x_3 = 2.0588 - (-0.3908)(2.0588 - 3)/(-0.3908 - 16) = 2.0813$ ($f(x_3) = -0.1472$).',
          '**Iter 3 & 4:** $x_4 = 2.0948$, $x_5 = 2.0946 \\implies$ root $= 2.095$.',
        ],
        finalAnswer: '$2.0946$ ($2.095$ to 3 dec. places)',
      },
      {
        id: 'mt-a-2b',
        qno: '2(b)',
        section: 'Section B • Unit 1 Optimization',
        unitNum: 1,
        marks: 5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          "Find the minimum value $f_{\\min}$ of $f(x) = 0.25 x^4 - x^2 - 5x + 1$ in $[0, 3]$ using **Newton's Minimization Method** starting from $x_0 = 2.0$ ($\\epsilon = 0.01$).",
        answerHint: 'Enter f_min value (negative decimal)',
        expectedNumeric: -9.0481,
        tolerance: 0.02,
        modelFormula: "$x_{k+1} = x_k - \\frac{f'(x_k)}{f''(x_k)}, \\quad f'(x) = x^3 - 2x - 5, \\quad f''(x) = 3x^2 - 2$",
        solutionSteps: [
          '**Derivatives:** $f\'(x) = x^3 - 2x - 5$ and $f\'\'(x) = 3x^2 - 2$.',
          '**Iter 1 ($x_0 = 2$):** $x_1 = 2 - (-1)/10 = 2.1000$.',
          '**Iter 2 ($x_1 = 2.1$):** $f\'(2.1) = 0.061, f\'\'(2.1) = 11.23 \\implies x_2 = 2.1 - 0.061/11.23 = 2.0946$ ($|\\Delta x| = 0.0054 < 0.01$).',
          '**Evaluate $f_{\\min}$:** $f(2.0946) = 0.25(2.0946)^4 - (2.0946)^2 - 5(2.0946) + 1 = -9.0481$.',
        ],
        finalAnswer: '$x^* = 2.0946, \\quad f_{\\min} = -9.0481$',
      },
      {
        id: 'mt-a-3a',
        qno: '3(a)',
        section: 'Section B • Unit 2 Interpolation',
        unitNum: 2,
        marks: 5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          'Using **Newton Forward Interpolation** on cumulative counts, estimate the number of students obtaining marks **between 40 and 45**:',
        table: {
          headers: ['Marks Range', '30–40', '40–50', '50–60', '60–70', '70–80'],
          rows: [['No. of Students', '31', '42', '51', '35', '31']],
        },
        answerHint: 'Number of students (rounded or 2 decimals, e.g. 16.87 or 17)',
        expectedNumeric: 16.87,
        tolerance: 0.5,
        modelFormula: '$u = \\frac{45 - 40}{10} = 0.5, \\quad y(45) - y(40)$',
        solutionSteps: [
          '**Cumulative frequencies (below $x$):** $y(40)=31, y(50)=73, y(60)=124, y(70)=159, y(80)=190$.',
          '**Forward diffs at $x_0 = 40$:** $\\Delta y_0 = 42, \\Delta^2 y_0 = 9, \\Delta^3 y_0 = -25, \\Delta^4 y_0 = 37$.',
          '**Interpolate at $x = 45$ ($u = 0.5$):** $y(45) = 31 + 0.5(42) - 0.125(9) + 0.0625(-25) - 0.03906(37) = 47.87$.',
          '**Between 40 and 45:** $47.87 - 31 = 16.87 \\approx 17$ students.',
        ],
        finalAnswer: '$16.87 \\approx 17$ students',
      },
      {
        id: 'mt-a-3b',
        qno: '3(b)',
        section: 'Section B • Unit 2 Integration',
        unitNum: 2,
        marks: 5,
        source: 'Sep 2025 Mid-Term',
        kind: 'numerical',
        prompt:
          "Evaluate $\\int_0^1 \\frac{dx}{1 + x}$ correct to **3 decimal places** using **Romberg's Method** ($h = 0.5, 0.25, 0.125$).",
        answerHint: '4 decimal places',
        expectedNumeric: 0.6931,
        tolerance: 0.001,
        modelFormula: '$R_{j,k} = \\frac{4^k R_{j,k-1} - R_{j-1,k-1}}{4^k - 1}$',
        solutionSteps: [
          '**Trapezoidal values:** $T(0.5) = 0.70833, T(0.25) = 0.69702, T(0.125) = 0.69412$.',
          '**Col 1 ($O(h^4)$):** $R_{1,1} = \\frac{4(0.69702)-0.70833}{3} = 0.69325$; $R_{2,1} = \\frac{4(0.69412)-0.69702}{3} = 0.69315$.',
          '**Col 2 ($O(h^6)$):** $R_{2,2} = \\frac{16(0.69315)-0.69325}{15} = 0.69315$ ($= \\ln 2$).',
        ],
        finalAnswer: '$0.6931$ ($0.693$ to 3 decimal places)',
      },
    ],
  },

  // =========================================================
  // 2. 60-MINUTE MID-TERM TEST (SET B: OCT/NOV 2024 PATTERN)
  // =========================================================
  {
    id: 'midterm-oct2024',
    mode: 'midterm-60',
    title: '60-Min Mid-Term Mock — Set B (Oct/Nov 2024 Pattern)',
    subtitle: 'Units 1 & 2 · Error Bounds, Steepest Descent, Divided Diffs & Backward Interp',
    durationMinutes: 60,
    totalMarks: 30,
    instructions:
      'Time: 60 Minutes | Max Marks: 30. Attempt Q1 (compulsory) and both Section B problems. Compute tables clearly to 4 decimals.',
    questions: [
      {
        id: 'mt-b-1a',
        qno: '1(a)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 1,
        marks: 2.5,
        source: 'Oct 2024 Mid-Term',
        kind: 'proof',
        prompt:
          "State **Rolle's Theorem** and **Lagrange's Mean Value Theorem (LMVT)**, and prove that Rolle's Theorem is a special case of LMVT.",
        modelFormula: "$f'(c) = \\frac{f(b) - f(a)}{b - a}$",
        solutionSteps: [
          "**Rolle's Theorem:** Requires $f$ continuous on $[a,b]$, differentiable on $(a,b)$, AND $f(a)=f(b) \\implies \\exists c \\in (a,b): f'(c)=0$.",
          "**LMVT:** Requires $f$ continuous on $[a,b]$ and differentiable on $(a,b) \\implies \\exists c \\in (a,b): f'(c) = \\frac{f(b)-f(a)}{b-a}$.",
          "**Special Case Proof:** Impose $f(a) = f(b)$ directly into LMVT's formula; then $f(b)-f(a) = 0 \\implies f'(c) = 0$.",
        ],
        finalAnswer: 'Proved: $f(a) = f(b)$ reduces LMVT directly to Rolle’s Theorem.',
      },
      {
        id: 'mt-b-1b',
        qno: '1(b)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 1,
        marks: 2.5,
        source: 'Nov 2024 Supp Mid-Term',
        kind: 'numerical',
        prompt:
          'How many iterations of the **Bisection Method** are needed to guarantee error $\\le 0.5 \\times 10^{-3}$ (3 decimal places) for $x e^x = 1$ in $[0, 1]$?',
        answerHint: 'Integer iteration count n',
        expectedNumeric: 11,
        tolerance: 1,
        modelFormula: '$n \\ge \\frac{\\ln(b - a) - \\ln(\\epsilon)}{\\ln 2}$',
        solutionSteps: [
          '**Substitute:** $b - a = 1 - 0 = 1$, tolerance $\\epsilon = 0.5 \\times 10^{-3} = 0.0005$.',
          '**Compute:** $2^n \\ge 2000 \\implies n \\ge \\frac{\\ln 2000}{\\ln 2} = 10.9658 \\implies n = 11$ iterations.',
        ],
        finalAnswer: '$n = 11$ iterations',
      },
      {
        id: 'mt-b-1c',
        qno: '1(c)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 2,
        marks: 2.5,
        source: 'Oct 2024 Mid-Term',
        kind: 'numerical',
        prompt:
          "Evaluate $\\int_0^1 \\frac{dx}{1 + x^2}$ up to 4 decimal places using **Simpson's 1/3 Rule** with $n = 4$.",
        answerHint: '4 decimal places',
        expectedNumeric: 0.7854,
        tolerance: 0.0005,
        modelFormula: '$I \\approx \\frac{h}{3}[(y_0 + y_4) + 4(y_1 + y_3) + 2 y_2], \\quad h = 0.25$',
        solutionSteps: [
          '**Ordinates:** $y_0 = 1, y_1 = 0.94118, y_2 = 0.80000, y_3 = 0.69231, y_4 = 0.50000$.',
          '**Sum:** $I \\approx \\frac{0.25}{3}[1.5 + 4(1.63349) + 1.6] = \\frac{0.25}{3}(9.63396) = 0.7854$.',
        ],
        finalAnswer: '$0.7854$ ($= \\pi/4$)',
      },
      {
        id: 'mt-b-1d',
        qno: '1(d)',
        section: 'Section A • Compulsory Short Questions',
        unitNum: 2,
        marks: 2.5,
        source: 'Oct 2024 Mid-Term',
        kind: 'numerical',
        prompt:
          'Compute $\\int_{-1}^1 \\frac{dx}{1 + x^2}$ using the **3-Point Gauss-Legendre Quadrature Formula** ($t = \\pm\\sqrt{0.6}, w=5/9$; $t=0, w=8/9$).',
        answerHint: '4 decimal places',
        expectedNumeric: 1.5833,
        tolerance: 0.001,
        modelFormula: '$I \\approx \\frac{5}{9} f(-\\sqrt{0.6}) + \\frac{8}{9} f(0) + \\frac{5}{9} f(\\sqrt{0.6})$',
        solutionSteps: [
          '**Evaluate:** $f(0) = 1$, $f(\\pm\\sqrt{0.6}) = \\frac{1}{1 + 0.6} = 0.6250$.',
          '**Weighted sum:** $I_3 = \\frac{8}{9}(1) + \\frac{10}{9}(0.625) = \\frac{57}{36} = 1.5833$.',
        ],
        finalAnswer: '$1.5833$',
      },
      {
        id: 'mt-b-2a',
        qno: '2(a)',
        section: 'Section B • Unit 1 Multivariate Optimization',
        unitNum: 1,
        marks: 5,
        source: 'Oct 2024 Mid-Term',
        kind: 'numerical',
        prompt:
          'Apply **3 iterations of Steepest Descent** to $f(x_1, x_2) = 0.5 x_1^2 + 2.5 x_2^2$ starting from $X_1 = (5, 1)^T$. Enter the objective value $f(X_4)$ after 3 steps.',
        answerHint: 'Value of f(X_4) after 3 iterations',
        expectedNumeric: 1.3169,
        tolerance: 0.01,
        modelFormula: '$\\nabla f = (x_1, 5x_2)^T, \\quad \\alpha_k = \\frac{g_1^2 + g_2^2}{g_1^2 + 5 g_2^2}$',
        solutionSteps: [
          '**Iter 1:** $\\nabla f_1 = (5, 5)^T, \\alpha_1 = 50/150 = 1/3 \\implies X_2 = (3.3333, -0.6667)^T$.',
          '**Iter 2:** $\\nabla f_2 = (10/3, -10/3)^T, \\alpha_2 = 1/3 \\implies X_3 = (2.2222, 0.4444)^T$.',
          '**Iter 3:** $\\nabla f_3 = (20/9, 20/9)^T, \\alpha_3 = 1/3 \\implies X_4 = (1.4815, -0.2963)^T$.',
          '**Evaluate:** $f(X_4) = 0.5(1.4815)^2 + 2.5(-0.2963)^2 = 1.3169$.',
        ],
        finalAnswer: '$X_4 = (1.4815, -0.2963)^T, \\quad f(X_4) = 1.3169$',
      },
      {
        id: 'mt-b-2b',
        qno: '2(b)',
        section: 'Section B • Unit 1 Root Finding',
        unitNum: 1,
        marks: 5,
        source: 'Nov 2024 Supp Mid-Term',
        kind: 'numerical',
        prompt:
          'Find the positive root of $\\cos x - x e^x = 0$ in $[0, 1]$ correct to **4 decimal places** using **Newton-Raphson** from $x_0 = 0.5$.',
        answerHint: '4 decimal places',
        expectedNumeric: 0.5178,
        tolerance: 0.001,
        modelFormula: '$x_{n+1} = x_n - \\frac{\\cos x_n - x_n e^{x_n}}{-\\sin x_n - (1 + x_n)e^{x_n}}$',
        solutionSteps: [
          '**Iter 1 ($x_0 = 0.5$):** $f(0.5) = 0.05322, f\'(0.5) = -2.9525 \\implies x_1 = 0.51803$.',
          '**Iter 2:** $x_2 = 0.51776$.',
          '**Iter 3:** $x_3 = 0.51776 \\implies 0.5178$.',
        ],
        finalAnswer: '$0.5178$',
      },
      {
        id: 'mt-b-3a',
        qno: '3(a)',
        section: 'Section B • Unit 2 Divided Differences',
        unitNum: 2,
        marks: 5,
        source: 'Oct 2024 Mid-Term',
        kind: 'numerical',
        prompt:
          "Given $f(5) = 150, f(7) = 392, f(11) = 1452, f(13) = 2366, f(17) = 5202$, find $f(9)$ using **Newton's Divided Difference Formula**.",
        answerHint: 'Exact integer value of f(9)',
        expectedNumeric: 810,
        tolerance: 0.5,
        modelFormula: '$P(x) = f[x_0] + (x-x_0)f[x_0,x_1] + (x-x_0)(x-x_1)f[x_0,x_1,x_2] + \\dots$',
        solutionSteps: [
          '**1st DD:** $f[5,7]=121, f[7,11]=265, f[11,13]=457, f[13,17]=709$.',
          '**2nd DD:** $f[5,7,11]=24, f[7,11,13]=32, f[11,13,17]=42$.',
          '**3rd DD:** Constant $= 1$ ($4$th DD $= 0$).',
          '**Evaluate at 9:** $150 + 4(121) + (4)(2)(24) + (4)(2)(-2)(1) = 150 + 484 + 192 - 16 = 810$.',
        ],
        finalAnswer: '$f(9) = 810$',
      },
      {
        id: 'mt-b-3b',
        qno: '3(b)',
        section: 'Section B • Unit 2 Backward Interpolation',
        unitNum: 2,
        marks: 5,
        source: 'Nov 2024 Supp Mid-Term',
        kind: 'numerical',
        prompt:
          "Use **Newton's Backward Difference Interpolation** on the data below to estimate $f(0.35)$:",
        table: {
          headers: ['x', '0.1', '0.2', '0.3', '0.4', '0.5'],
          rows: [['f(x)', '1.40', '1.56', '1.76', '2.00', '2.28']],
        },
        answerHint: '4 decimal places',
        expectedNumeric: 1.875,
        tolerance: 0.001,
        modelFormula: '$v = \\frac{x - 0.5}{0.1} = -1.5, \\quad P(x) = y_n + v\\nabla y_n + \\frac{v(v+1)}{2!}\\nabla^2 y_n$',
        solutionSteps: [
          '**Backward diffs at $x_n = 0.5$:** $\\nabla y_n = 0.28, \\nabla^2 y_n = 0.04, \\nabla^3 y_n = 0$.',
          '**Substitute $v = -1.5$:** $f(0.35) = 2.28 + (-1.5)(0.28) + \\frac{(-1.5)(-0.5)}{2}(0.04) = 2.28 - 0.42 + 0.015 = 1.8750$.',
        ],
        finalAnswer: '$f(0.35) = 1.8750$',
      },
    ],
  },

  // =========================================================
  // 3. 3-HOUR END-TERM FULL EXAM (DEC 2025 – JAN 2026 SET, 60M)
  // =========================================================
  {
    id: 'endterm-dec2025',
    mode: 'endterm-180',
    title: '3-Hour End-Term Full Exam — Set 1 (Dec 2025 Pattern · 60 Marks)',
    subtitle: 'All 4 Units · Q1 Compulsory (20M) + Units I, II, III, IV Full Problems (40M)',
    durationMinutes: 180,
    totalMarks: 60,
    instructions:
      'Time: 3 Hours (180 Minutes) | Max Marks: 60. Attempt Q1 (4 parts × 5 = 20 Marks) and 1 full 10-Mark question from each of Units I–IV. Show full derivations, tables, matrices, and 4-decimal answers.',
    questions: [
      {
        id: 'et1-1a',
        qno: '1(a)',
        section: 'Section A • Q1 Compulsory (All 4 Units)',
        unitNum: 1,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'proof',
        prompt:
          'Prove mathematically that the **Newton-Raphson Method** has **Quadratic Convergence** ($p = 2$) for a simple root $\\alpha$.',
        modelFormula: "$e_{n+1} \\approx \\frac{f''(\\alpha)}{2f'(\\alpha)} e_n^2$",
        solutionSteps: [
          'Let $x_n = \\alpha + e_n$ where $f(\\alpha) = 0, f\'(\\alpha) \\ne 0$.',
          'Taylor expand: $f(x_n) = e_n f\'(\\alpha) + \\frac{1}{2}e_n^2 f\'\'(\\alpha) + O(e_n^3)$ and $f\'(x_n) = f\'(\\alpha) + e_n f\'\'(\\alpha) + O(e_n^2)$.',
          'Substitute into $e_{n+1} = e_n - f(x_n)/f\'(x_n) = \\frac{\\frac{1}{2}e_n^2 f\'\'(\\alpha) + O(e_n^3)}{f\'(\\alpha) + e_n f\'\'(\\alpha)} \\implies |e_{n+1}| \\propto |e_n|^2$.',
        ],
        finalAnswer: 'Proved quadratic convergence ($p = 2$).',
      },
      {
        id: 'et1-1b',
        qno: '1(b)',
        section: 'Section A • Q1 Compulsory (All 4 Units)',
        unitNum: 2,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          'Compute $I = \\int_{-2}^2 e^{-x^2}\\,dx$ using **3-Point Gaussian Quadrature** ($t = \\pm\\sqrt{0.6}, w = 5/9$; $t = 0, w = 8/9$).',
        answerHint: '4 decimal places',
        expectedNumeric: 1.9794,
        tolerance: 0.002,
        modelFormula: '$x = 2t \\implies dx = 2\\,dt \\implies I = 2\\int_{-1}^1 e^{-4t^2}\\,dt$',
        solutionSteps: [
          'Transform $[-2, 2] \\to [-1, 1]$ via $x = 2t, dx = 2\\,dt$.',
          'Apply 3-point weights: $I \\approx 2\\left[\\frac{8}{9} e^0 + \\frac{10}{9} e^{-4(0.6)}\\right] = 2[0.88889 + 1.11111(0.090718)] = 1.9794$.',
        ],
        finalAnswer: '$1.9794$',
      },
      {
        id: 'et1-1c',
        qno: '1(c)',
        section: 'Section A • Q1 Compulsory (All 4 Units)',
        unitNum: 3,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'proof',
        prompt:
          'Check whether $f(x) = x^2+1$ on $[0,1]$, $2x^2$ on $[1,2]$, and $5x-2$ on $[2,3]$ forms a valid **Spline**. Verify continuity and differentiability at $x = 1$ and $x = 2$.',
        modelFormula: 'A quadratic spline requires $C^0$ AND $C^1$ continuity at every interior knot.',
        solutionSteps: [
          '**$C^0$ check:** $f(1^-)=2=f(1^+)$ and $f(2^-)=8=f(2^+)$ (continuous!).',
          "**$C^1$ check:** At $x=1$, $f'(1^-)=2 \\ne f'(1^+)=4$; at $x=2$, $f'(2^-)=8 \\ne f'(2^+)=5$.",
          '**Conclusion:** Degrees also mix quadratic and linear, so $C^1$ fails — NOT a quadratic spline.',
        ],
        finalAnswer: '$C^0$ piecewise continuous, NOT a $C^1$ quadratic spline.',
      },
      {
        id: 'et1-1d',
        qno: '1(d)',
        section: 'Section A • Q1 Compulsory (All 4 Units)',
        unitNum: 4,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          "Using **Modified Euler's Method** ($h = 0.1$), compute $y(0.2)$ correct to 4 decimal places for $y' = y + e^x, y(0) = 0$.",
        answerHint: '4 decimal places',
        expectedNumeric: 0.2449,
        tolerance: 0.001,
        modelFormula: '$y_{n+1}^{(c)} = y_n + \\frac{h}{2}\\left[f(x_n, y_n) + f(x_{n+1}, y_{n+1}^{(p)})\\right]$',
        solutionSteps: [
          '**Step 1 ($x=0.1$):** $y_1^{(p)} = 0.1$; iterating corrector twice stabilizes at $y_1 = 0.11080$.',
          '**Step 2 ($x=0.2$):** $f_1 = 1.21597 \\implies y_2^{(p)} = 0.23240$; corrector passes yield $y_2 = 0.24488 \\approx 0.2449$.',
        ],
        finalAnswer: '$y(0.2) = 0.2449$',
      },
      {
        id: 'et1-2a',
        qno: '2(a)',
        section: 'Unit I • Errors & Loss of Significance',
        unitNum: 1,
        marks: 6,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          'Evaluate $f(x) = 1 - \\cos x$ at $x = 0.1$ using a **cancellation-free modified formula** and report the 4-significant-digit result.',
        answerHint: 'Value near 0.004996 (enter 0.004996)',
        expectedNumeric: 0.004996,
        tolerance: 0.00002,
        modelFormula: '$1 - \\cos x = 2\\sin^2(x/2)$',
        solutionSteps: [
          '**Why direct fails:** Direct 4-digit gives $1 - 0.9950 = 0.0050$, losing 3 digits.',
          '**Modified stable form:** $2\\sin^2(0.05) = 2(0.049979)^2 = 0.0049958 \\approx 0.4996 \\times 10^{-2}$.',
        ],
        finalAnswer: '$0.4996 \\times 10^{-2}$ ($0.004996$)',
      },
      {
        id: 'et1-2b',
        qno: '2(b)',
        section: 'Unit I • Mean Value Theorem',
        unitNum: 1,
        marks: 4,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          "Verify **Lagrange's Mean Value Theorem** for $f(x) = \\frac{1}{3}x^3 + 2x$ on $[0, 3]$ and compute $c \\in (0, 3)$.",
        answerHint: 'Decimal value of c (4 decimals)',
        expectedNumeric: 1.7321,
        tolerance: 0.002,
        modelFormula: "$f'(c) = c^2 + 2 = \\frac{f(3) - f(0)}{3 - 0}$",
        solutionSteps: [
          'Endpoint values: $f(0) = 0$ and $f(3) = 9 + 6 = 15 \\implies (15 - 0)/3 = 5$.',
          'Solve $c^2 + 2 = 5 \\implies c = \\sqrt{3} \\approx 1.7321 \\in (0, 3)$.',
        ],
        finalAnswer: '$c = \\sqrt{3} \\approx 1.7321$',
      },
      {
        id: 'et1-3a',
        qno: '3(a)',
        section: 'Unit II • Numerical Integration Bounds',
        unitNum: 2,
        marks: 6,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          'How many uniform subintervals $n$ are required to compute $\\int_0^\\pi e^{\\cos x}\\,dx$ via the **Composite Trapezoidal Rule** with absolute error $< 0.5 \\times 10^{-3}$?',
        answerHint: 'Minimum integer n',
        expectedNumeric: 119,
        tolerance: 1,
        modelFormula: '$|E_T| \\le \\frac{(b-a)^3}{12 n^2} \\max |f\'\'(x)|$',
        solutionSteps: [
          "Differentiate: $f''(x) = (\\sin^2 x - \\cos x)e^{\\cos x}$, max $|f''(x)| = e = 2.71828$ at $x=0$.",
          'Inequality: $\\frac{\\pi^3 e}{12 n^2} < 0.0005 \\implies n^2 > 14047.3 \\implies n \\ge 119$.',
        ],
        finalAnswer: '$n = 119$ subintervals',
      },
      {
        id: 'et1-3b',
        qno: '3(b)',
        section: 'Unit II • Divided Differences',
        unitNum: 2,
        marks: 4,
        source: 'Dec 2025 End-Term',
        kind: 'proof',
        prompt:
          'For $f(x) = 1/x^2$, derive closed-form algebraic expressions for Newton divided differences $[a, b]$ and $[a, b, c]$.',
        modelFormula: '$[a, b] = \\frac{1/b^2 - 1/a^2}{b - a}, \\quad [a, b, c] = \\frac{[b, c] - [a, b]}{c - a}$',
        solutionSteps: [
          '$[a, b] = \\frac{a^2 - b^2}{a^2 b^2 (b - a)} = -\\frac{a + b}{a^2 b^2}$.',
          '$[a, b, c] = \\frac{-\\frac{b+c}{b^2 c^2} + \\frac{a+b}{a^2 b^2}}{c - a} = \\frac{ab + bc + ca}{a^2 b^2 c^2}$.',
        ],
        finalAnswer: '$[a,b] = -\\frac{a+b}{a^2 b^2}$, $\\quad [a,b,c] = \\frac{ab+bc+ca}{a^2 b^2 c^2}$',
      },
      {
        id: 'et1-4a',
        qno: '4(a)',
        section: 'Unit III • Eigenvalues (Power Method)',
        unitNum: 3,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          'Find the dominant eigenvalue $\\lambda_1$ of $A = \\begin{pmatrix} 2 & -1 & 0 \\\\ -1 & 2 & -1 \\\\ 0 & -1 & 2 \\end{pmatrix}$ starting from $X^{(0)} = [1, 0, 0]^T$ using the **Power Method**.',
        answerHint: 'Dominant eigenvalue (4 decimals)',
        expectedNumeric: 3.4142,
        tolerance: 0.01,
        modelFormula: '$Y_k = A X^{(k-1)}, \\quad \\lambda^{(k)} = \\max_i |Y_{k,i}|$',
        solutionSteps: [
          '**Steps:** $Y_1 = [2,-1,0]^T \\to 2[1,-0.5,0]^T$; $Y_2 = 2.5[1,-0.8,0.2]^T$; $Y_3 = 2.8[1,-1,0.4286]^T$.',
          '**Limit:** Converges to $2 + \\sqrt{2} = 3.4142$ with eigenvector $[-0.7071, 1, -0.7071]^T$.',
        ],
        finalAnswer: '$\\lambda_1 = 3.4142$',
      },
      {
        id: 'et1-4b',
        qno: '4(b)',
        section: 'Unit III • Cholesky Factorization',
        unitNum: 3,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          'Compute the **Cholesky lower triangular factor $L$** ($A = L L^T$) for $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 8 & 22 \\\\ 3 & 22 & 82 \\end{pmatrix}$. Enter the final bottom-right diagonal element $L_{33}$.',
        answerHint: 'Integer value of L_33',
        expectedNumeric: 3,
        tolerance: 0.01,
        modelFormula: '$L_{ii} = \\sqrt{a_{ii} - \\sum_{k<i} L_{ik}^2}, \\quad L_{ij} = \\frac{1}{L_{jj}}\\left(a_{ij} - \\sum_{k<j} L_{ik}L_{jk}\\right)$',
        solutionSteps: [
          'Col 1: $L_{11}=1, L_{21}=2, L_{31}=3$.',
          'Col 2: $L_{22} = \\sqrt{8 - 4} = 2$, $L_{32} = (22 - 6)/2 = 8$.',
          'Col 3: $L_{33} = \\sqrt{82 - 3^2 - 8^2} = \\sqrt{9} = 3$.',
        ],
        finalAnswer: '$L = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 2 & 0 \\\\ 3 & 8 & 3 \\end{pmatrix}$, $L_{33} = 3$',
      },
      {
        id: 'et1-5a',
        qno: '5(a)',
        section: 'Unit IV • Taylor & Runge-Kutta ODE',
        unitNum: 4,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          "Use **4th-Order Runge-Kutta (RK4)** with $h = 0.1$ on $\\frac{dx}{dt} = t + x^2, x(0) = 1$ to compute $x(0.2)$.",
        answerHint: '4 decimal places',
        expectedNumeric: 1.2736,
        tolerance: 0.001,
        modelFormula: '$x_{n+1} = x_n + \\frac{1}{6}(k_1 + 2k_2 + 2k_3 + k_4)$',
        solutionSteps: [
          '**Step 1 ($t=0 \\to 0.1$):** $k_1=0.1, k_2=0.11525, k_3=0.11686, k_4=0.13474 \\implies x(0.1) = 1.11649$.',
          '**Step 2 ($t=0.1 \\to 0.2$):** $k_1=0.13466, k_2=0.15362, k_3=0.15587, k_4=0.17822 \\implies x(0.2) = 1.2736$.',
        ],
        finalAnswer: '$x(0.2) = 1.2736$',
      },
      {
        id: 'et1-5b',
        qno: '5(b)',
        section: 'Unit IV • Milne Multi-Step ODE',
        unitNum: 4,
        marks: 5,
        source: 'Dec 2025 End-Term',
        kind: 'numerical',
        prompt:
          "Solve $\\frac{dy}{dx} = x - y^2, y(0) = 0$ on $[0, 1]$ ($h = 0.2$) using **Picard starters** ($y_1=0.0200, y_2=0.0795, y_3=0.1761$) followed by **Milne's Predictor-Corrector** to find $y(1.0)$.",
        answerHint: '4 decimal places',
        expectedNumeric: 0.4555,
        tolerance: 0.002,
        modelFormula: "$y_4^{(p)} = y_0 + \\frac{4h}{3}(2f_1 - f_2 + 2f_3), \\quad y_4^{(c)} = y_2 + \\frac{h}{3}(f_2 + 4f_3 + f_4^{(p)})$",
        solutionSteps: [
          '**Slopes:** $f_1=0.1996, f_2=0.3937, f_3=0.5690$.',
          '**At $x=0.8$:** Predictor $0.3049 \\implies$ Corrector $y_4 = 0.3046$ ($f_4 = 0.7072$).',
          '**At $x=1.0$:** Predictor $0.4554 \\implies$ Corrector $y_5 = 0.4555$.',
        ],
        finalAnswer: '$y(0.8) = 0.3046, \\quad y(1.0) = 0.4555$',
      },
    ],
  },

  // =========================================================
  // 4. 3-HOUR END-TERM FULL EXAM (DEC 2024 / JAN 2024 SET, 60M)
  // =========================================================
  {
    id: 'endterm-dec2024',
    mode: 'endterm-180',
    title: '3-Hour End-Term Full Exam — Set 2 (Dec 2024 / Jan 2024 · 60 Marks)',
    subtitle: 'All 4 Units · IEEE-754, Secant, Romberg, Gauss-Jordan, Cholesky & Laplace Mesh',
    durationMinutes: 180,
    totalMarks: 60,
    instructions:
      'Time: 3 Hours (180 Minutes) | Max Marks: 60. Complete all compulsory Q1 parts and Unit I–IV numericals with complete intermediate steps.',
    questions: [
      {
        id: 'et2-1a',
        qno: '1(a)',
        section: 'Section A • Q1 Compulsory',
        unitNum: 1,
        marks: 5,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Decode the 32-bit IEEE-754 single-precision machine word $[\\text{45DE4000}]_{16}$ to its exact decimal number.',
        answerHint: 'Exact decimal value',
        expectedNumeric: 7112,
        tolerance: 0.1,
        modelFormula: '$(-1)^s \\times (1 + f) \\times 2^{E - 127}$',
        solutionSteps: [
          '**Binary:** `0 10001011 10111100100000000000000`.',
          '**Sign & Exp:** $s=0$, $E = 139 \\implies e = 139 - 127 = 12$.',
          '**Mantissa:** $1 + 1/2 + 1/8 + 1/16 + 1/32 + 1/64 + 1/512 = 1.736328125$.',
          '**Multiply:** $1.736328125 \\times 2^{12} = 7112$.',
        ],
        finalAnswer: '$7112$',
      },
      {
        id: 'et2-1b',
        qno: '1(b)',
        section: 'Section A • Q1 Compulsory',
        unitNum: 1,
        marks: 5,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Using the **Secant Method**, find a root of $x \\sin x - 3 \\cos x = 0$ in $(0.0, 1.8)$ correct to **2 decimal places** (use RAD mode!).',
        answerHint: '2 decimal places in radians',
        expectedNumeric: 1.19,
        tolerance: 0.015,
        modelFormula: '$x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}$',
        solutionSteps: [
          '$x_0 = 0 (f=-3)$, $x_1 = 1.8 (f=2.4345) \\implies x_2 = 0.9937 (f=-0.8042)$.',
          '$x_3 = 1.1939 (f=0.0059)$, $x_4 = 1.1924 \\implies 1.19$.',
        ],
        finalAnswer: '$1.19$ rad',
      },
      {
        id: 'et2-1c',
        qno: '1(c)',
        section: 'Section A • Q1 Compulsory',
        unitNum: 2,
        marks: 5,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Compute $\\int_0^1 \\frac{\\sin x}{x}\\,dx$ by **Composite Trapezoidal Rule** using 6 uniform points ($n=5, h=0.2$, taking $\\frac{\\sin 0}{0} = 1$).',
        answerHint: '4 decimal places',
        expectedNumeric: 0.9451,
        tolerance: 0.001,
        modelFormula: '$I \\approx \\frac{0.2}{2}[y_0 + 2(y_1+y_2+y_3+y_4) + y_5]$',
        solutionSteps: [
          'Ordinates: $1.0, 0.99335, 0.97355, 0.94107, 0.89670, 0.84147$.',
          '$I \\approx 0.1[1 + 2(3.80467) + 0.84147] = 0.94508 \\approx 0.9451$.',
        ],
        finalAnswer: '$0.9451$',
      },
      {
        id: 'et2-1d',
        qno: '1(d)',
        section: 'Section A • Q1 Compulsory',
        unitNum: 3,
        marks: 5,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Find the excluded value of $\\lambda$ so that $x + y + 4z = 1$, $x + 2y - 2z = 1$, $\\lambda x + y + z = 1$ **fails** to have a unique solution.',
        answerHint: 'Decimal value of lambda',
        expectedNumeric: 0.7,
        tolerance: 0.01,
        modelFormula: '$\\det(A) = 0 \\implies 7 - 10\\lambda = 0$',
        solutionSteps: [
          'Expand $\\det(A) = 1(2+2) - 1(1+2\\lambda) + 4(1-2\\lambda) = 7 - 10\\lambda$.',
          'Unique solution exists iff $\\det(A) \\ne 0 \\implies \\lambda \\ne 0.7$.',
        ],
        finalAnswer: '$\\lambda = 0.7$ (unique for all $\\lambda \\ne 0.7$)',
      },
      {
        id: 'et2-2',
        qno: '2',
        section: 'Unit I • Multivariate Newton & Fibonacci',
        unitNum: 1,
        marks: 10,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Using **Multivariate Newton Method**, minimize $f(x_1, x_2) = 4x_1^2 + x_2^2 - 2x_1 x_2$ starting at $x^{(0)} = [1, 1]^T$. Enter $f_{\\min}$.',
        answerHint: 'Minimum value f_min',
        expectedNumeric: 0,
        tolerance: 0.01,
        modelFormula: '$x^{(1)} = x^{(0)} - H^{-1}\\nabla f(x^{(0)})$',
        solutionSteps: [
          '$\\nabla f = [8x_1 - 2x_2, 2x_2 - 2x_1]^T$, $H = \\begin{pmatrix} 8 & -2 \\\\ -2 & 2 \\end{pmatrix}$.',
          'At $x^{(0)} = [1, 1]^T$: $\\nabla f = [6, 0]^T$, $H^{-1} = \\frac{1}{12}\\begin{pmatrix} 2 & 2 \\\\ 2 & 8 \\end{pmatrix}$.',
          '$x^{(1)} = [1, 1]^T - [1, 1]^T = [0, 0]^T \\implies f_{\\min} = 0$.',
        ],
        finalAnswer: '$x^* = [0, 0]^T, \\quad f_{\\min} = 0$',
      },
      {
        id: 'et2-3',
        qno: '3',
        section: 'Unit II • Forward Interpolation & Error',
        unitNum: 2,
        marks: 10,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          "Using **Newton Forward Interpolation**, evaluate $Y(4.60)$ from the table below ($h = 1, x_0 = 1$):",
        table: {
          headers: ['X', '1.0', '2.0', '3.0', '4.0', '5.0', '6.0'],
          rows: [['Y', '7.0', '13.0', '21.0', '32.0', '48.0', '70.0']],
        },
        answerHint: '4 decimal places',
        expectedNumeric: 40.8903,
        tolerance: 0.01,
        modelFormula: '$u = 3.60, \\quad Y(4.60) = y_0 + u\\Delta y_0 + \\frac{u(u-1)}{2!}\\Delta^2 y_0 + \\dots$',
        solutionSteps: [
          'Forward diffs at $x_0 = 1$: $\\Delta y_0=6, \\Delta^2 y_0=2, \\Delta^3 y_0=1, \\Delta^4 y_0=1, \\Delta^5 y_0=-2$.',
          'Sum terms at $u=3.6$: $7 + 21.60 + 9.36 + 2.496 + 0.3744 + 0.0599 = 40.8903$.',
        ],
        finalAnswer: '$Y(4.60) = 40.8903$',
      },
      {
        id: 'et2-4',
        qno: '4',
        section: 'Unit III • Cholesky Linear Solver',
        unitNum: 3,
        marks: 10,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Solve $25x + 15y - 5z = 35$, $15x + 18y = 33$, $-5x + 11z = 6$ using **Cholesky Factorization**. Enter the value of $x + y + z$.',
        answerHint: 'Sum x + y + z (exact integer)',
        expectedNumeric: 3,
        tolerance: 0.01,
        modelFormula: '$A = L L^T \\implies L Y = B \\implies L^T X = Y$',
        solutionSteps: [
          'Cholesky $L = \\begin{pmatrix} 5 & 0 & 0 \\\\ 3 & 3 & 0 \\\\ -1 & 1 & 3 \\end{pmatrix}$.',
          'Solve $L Y = [35, 33, 6]^T \\implies Y = [7, 4, 3]^T$.',
          'Solve $L^T X = Y \\implies x=1, y=1, z=1 \\implies x+y+z = 3$.',
        ],
        finalAnswer: '$x=1, y=1, z=1 \\implies x+y+z = 3$',
      },
      {
        id: 'et2-5',
        qno: '5',
        section: 'Unit IV • Elliptic PDE (Laplace 5-Point Mesh)',
        unitNum: 4,
        marks: 10,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Solve $u_{xx} + u_{yy} = 0$ on a $4\\times 4$ grid ($9$ interior nodes) with top/bottom boundaries $[0, 500, 1000, 500, 0]$ and left/right boundaries $[0, 1000, 1000, 1000, 0]$. Enter the **center node** temperature $u_5$.',
        answerHint: 'Exact center value u_5',
        expectedNumeric: 875,
        tolerance: 0.5,
        modelFormula: '$4 A - 2 B = 1500, \\quad 3 B - 2 A = 1000$',
        solutionSteps: [
          'By complete left-right and top-bottom reflection symmetry, the 4 corner interior nodes equal $A$, and all edge-middle & center nodes equal $B$.',
          'Solving $2A - B = 750$ and $3B - 2A = 1000 \\implies 2B = 1750 \\implies B = 875.0$, $A = 812.5$.',
        ],
        finalAnswer: 'Corners $= 812.5$, Edge-Middles & Center $u_5 = 875.0$',
      },
    ],
  },

  // =========================================================
  // 5. QUICK CONCEPT & NUMERICAL DRILL (25 MINS · ALL 4 UNITS)
  // =========================================================
  {
    id: 'quick-drill-25',
    mode: 'quick-25',
    title: '25-Min Rapid Concept & Calculation Drill',
    subtitle: 'Units 1–4 · Fast Numerical Checks & Formula Recall',
    durationMinutes: 25,
    totalMarks: 25,
    instructions:
      'Time: 25 Minutes | Max Marks: 25. Quick calculation & theorem checkpoint covering all four units.',
    questions: [
      {
        id: 'qd-1',
        qno: 'Q1',
        section: 'Unit 1 • Errors',
        unitNum: 1,
        marks: 5,
        source: 'Nov 2022 Mid-Term',
        kind: 'numerical',
        prompt:
          'Round $86.5250$ to 4 significant figures using round-to-even rule, and enter the **percentage error $E_p$** (in %, to 5 decimals).',
        answerHint: 'Percent error value (without % sign, e.g. 0.00578)',
        expectedNumeric: 0.00578,
        tolerance: 0.0005,
        modelFormula: '$E_a = |x - \\tilde{x}|, \\quad E_p = \\frac{E_a}{|x|} \\times 100\\%$',
        solutionSteps: [
          '4 sig. figs with even tie rule gives $86.52$, so $E_a = 0.005$.',
          '$E_p = (0.005 / 86.5250) \\times 100 = 0.00578\\%$.',
        ],
        finalAnswer: '$0.00578\\%$',
      },
      {
        id: 'qd-2',
        qno: 'Q2',
        section: 'Unit 2 • Divided Differences',
        unitNum: 2,
        marks: 5,
        source: 'Jan 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Estimate the missing term $f(3)$ in the equally spaced data $[1, 3, 9, \\text{---}, 81]$ for $x = 0, 1, 2, 3, 4$ assuming $\\Delta^4 y_0 = 0$.',
        answerHint: 'Exact integer value',
        expectedNumeric: 31,
        tolerance: 0.1,
        modelFormula: '$\\Delta^4 y_0 = y_4 - 4y_3 + 6y_2 - 4y_1 + y_0 = 0$',
        solutionSteps: [
          '$81 - 4 y_3 + 6(9) - 4(3) + 1 = 0 \\implies 124 - 4 y_3 = 0 \\implies y_3 = 31$.',
        ],
        finalAnswer: '$f(3) = 31$',
      },
      {
        id: 'qd-3',
        qno: 'Q3',
        section: 'Unit 2 • Gauss Quadrature',
        unitNum: 2,
        marks: 5,
        source: 'Exam Theory',
        kind: 'numerical',
        prompt:
          'How many evaluation points $n$ are required in **Gauss-Legendre Quadrature** to integrate a polynomial of degree $7$ **with zero error**?',
        answerHint: 'Integer n',
        expectedNumeric: 4,
        tolerance: 0.01,
        modelFormula: '$2n - 1 \\ge \\text{degree}$',
        solutionSteps: ['Solve $2n - 1 = 7 \\implies 2n = 8 \\implies n = 4$ points.'],
        finalAnswer: '$n = 4$ points',
      },
      {
        id: 'qd-4',
        qno: 'Q4',
        section: 'Unit 3 • Splines',
        unitNum: 3,
        marks: 5,
        source: 'Dec 2024 End-Term',
        kind: 'numerical',
        prompt:
          'Given data $(1, 3), (2, 7), (4, 21), (8, 73)$, find $f(3)$ using a **Linear Spline**.',
        answerHint: 'Exact integer value',
        expectedNumeric: 14,
        tolerance: 0.01,
        modelFormula: '$S_1(x) = y_1 + \\frac{y_2 - y_1}{x_2 - x_1}(x - x_1)$ on $[2, 4]$',
        solutionSteps: [
          'On $[2, 4]$: $S_1(x) = 7 + \\frac{21 - 7}{4 - 2}(x - 2) = 7x - 7$.',
          'At $x = 3$: $S_1(3) = 7(3) - 7 = 14$.',
        ],
        finalAnswer: '$14$',
      },
      {
        id: 'qd-5',
        qno: 'Q5',
        section: 'Unit 4 • Single-Step ODE',
        unitNum: 4,
        marks: 5,
        source: 'Nov 2024 Mid-Term',
        kind: 'numerical',
        prompt:
          "Use **Euler's Method** in 2 steps ($h = 0.05$) to compute $y(0.10)$ for $\\frac{dy}{dx} = x + y + x y, y(0) = 1$.",
        answerHint: '4 decimal places',
        expectedNumeric: 1.1076,
        tolerance: 0.001,
        modelFormula: '$y_{n+1} = y_n + h(x_n + y_n + x_n y_n)$',
        solutionSteps: [
          '$y_1(0.05) = 1 + 0.05(1) = 1.0500$.',
          '$y_2(0.10) = 1.05 + 0.05(0.05 + 1.05 + 0.0525) = 1.107625 \\approx 1.1076$.',
        ],
        finalAnswer: '$1.1076$',
      },
    ],
  },
];
