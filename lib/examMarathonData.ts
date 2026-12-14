import type { VideoResource } from './topicGuides';

export type MarathonStageId =
  | 'reliability'
  | 'roots'
  | 'optimization'
  | 'reconstruction'
  | 'integration'
  | 'systems'
  | 'eigen'
  | 'odes'
  | 'pdes';

export interface MarathonStage {
  id: MarathonStageId;
  number: string;
  shortTitle: string;
  unit: string;
  title: string;
  storyLink: string;
  topicIds: string[];
  notebookChecklist: string[];
}

export interface FallbackTopicNote {
  plainEnglish: string;
  definition: string;
  formulaTex: string;
  examSteps: string[];
  whenToUse: string;
  topMistake: string;
  videos: VideoResource[];
}

export interface EndTermPaper {
  id: string;
  title: string;
  session: string;
  marks: string;
  questionUrl: string;
  answersUrl: string;
}

export interface EndTermQuestion {
  id: string;
  paperId: string;
  qno: string;
  stageId: MarathonStageId;
  marks: string;
  kind: 'Theory' | 'Numerical' | 'Proof';
  prompt: string;
}

export const MARATHON_STAGES: MarathonStage[] = [
  {
    id: 'reliability',
    number: '01',
    shortTitle: 'Errors & Taylor',
    unit: 'Unit 1',
    title: 'Errors, IEEE-754 & Taylor Series',
    storyLink:
      'Start here: before solving any equation, know how computers lose digits and how Taylor series bounds approximation error.',
    topicIds: ['taylor-rolle-mvt', 'ieee754-errors'],
    notebookChecklist: [
      'Memorize $E_a = |x - \\tilde{x}|$, $E_r = E_a / |x|$, and $E_p = E_r \\times 100\\%$.',
      'For IEEE-754 (32-bit): 1 sign bit, 8 exponent bits (bias $127$), 23 mantissa bits ($1.M$).',
      'Fix cancellation ($1 - \\cos x$ or $\\sqrt{a} - \\sqrt{b}$) with identities/conjugates before plugging numbers.',
    ],
  },
  {
    id: 'roots',
    number: '02',
    shortTitle: 'Root Finding',
    unit: 'Unit 1',
    title: 'Finding Roots of $f(x) = 0$',
    storyLink:
      'Now that you can track error, solve equations $f(x) = 0$ numerically when algebra cannot isolate $x$.',
    topicIds: ['bisection', 'newton-raphson', 'secant'],
    notebookChecklist: [
      'Always verify sign change $f(a)f(b) < 0$ first for Bisection.',
      'Write the formula before the table, keep 4–5 decimal digits in intermediate steps, and state the final rounded root.',
      'Know the convergence order proof: Newton–Raphson is quadratic ($p = 2$), Secant is $1.618$, Bisection is linear ($p = 1$).',
    ],
  },
  {
    id: 'optimization',
    number: '03',
    shortTitle: 'Optimization',
    unit: 'Unit 1',
    title: 'Unconstrained Optimization (Min / Max)',
    storyLink:
      'Instead of finding where $f(x) = 0$, find the input $x$ that gives the minimum cost or maximum output.',
    topicIds: ['optimization-unconstrained'],
    notebookChecklist: [
      '1D on an interval $[a, b]$ without derivatives → Golden Section ($r = 0.618$) or Fibonacci Search.',
      'Multivariable with derivatives → Steepest Descent (gradient) or Newton’s Method (gradient + Hessian $H^{-1}$).',
      'Multivariable without derivatives → Nelder–Mead Simplex (reflect, expand, contract).',
    ],
  },
  {
    id: 'reconstruction',
    number: '04',
    shortTitle: 'Interpolation',
    unit: 'Unit 2',
    title: 'Interpolation, Differences & Splines',
    storyLink:
      'When the exam gives a table of $(x, y)$ readings instead of a formula, reconstruct the missing values cleanly.',
    topicIds: [
      'interp-error-runge',
      'newton-forward-backward',
      'lagrange-divided-difference',
      'splines',
    ],
    notebookChecklist: [
      'Check $x$-spacing first: equal spacing near start → Newton Forward; near end → Newton Backward.',
      'Unequal spacing → Lagrange or Newton Divided Differences.',
      'Always draw the full difference table neatly before substituting into the formula.',
    ],
  },
  {
    id: 'integration',
    number: '05',
    shortTitle: 'Integration',
    unit: 'Unit 2',
    title: 'Numerical Integration (Quadrature)',
    storyLink:
      'Once you have sampled values of a curve, sum them up to compute total area $\\int_a^b f(x)\\,dx$.',
    topicIds: ['newton-cotes', 'romberg', 'gaussian-quadrature'],
    notebookChecklist: [
      'Check $n$: Simpson’s 1/3 needs even $n$; Simpson’s 3/8 needs $n$ divisible by $3$; Trapezoidal works for any $n$.',
      'Romberg = Trapezoidal estimates at $h, h/2, h/4$ refined with denominator $4^j - 1$.',
      'Gaussian Quadrature: transform $[a, b]$ to $[-1, 1]$ first using $x = \\frac{b-a}{2}t + \\frac{a+b}{2}$.',
    ],
  },
  {
    id: 'systems',
    number: '06',
    shortTitle: 'Linear Systems',
    unit: 'Unit 3',
    title: 'Solving Linear Systems $Ax = b$',
    storyLink:
      'Many unknowns linked together form $Ax = b$ — check consistency, protect pivots, and solve step by step.',
    topicIds: ['gauss-elimination-pivoting', 'gauss-jordan', 'lu-cholesky'],
    notebookChecklist: [
      'Consistency test: compare $\\text{rank}(A)$ and $\\text{rank}([A|b])$ for unique, infinite, or no solution.',
      'Partial pivoting: swap rows so the largest $|a_{ik}|$ sits on the pivot before eliminating.',
      'LU (Doolittle: $L_{ii} = 1$, Crout: $U_{ii} = 1$) and Cholesky ($A = LL^T$, symmetric positive definite only).',
    ],
  },
  {
    id: 'eigen',
    number: '07',
    shortTitle: 'Eigenvalues',
    unit: 'Unit 3',
    title: 'Eigenvalues & Power Method',
    storyLink:
      'Beyond solving $Ax = b$, find the dominant eigenvalue and eigenvector of a matrix by repeated multiplication.',
    topicIds: ['power-method'],
    notebookChecklist: [
      'Start with $x^{(0)} = [1, 1, 1]^T$ (or the given vector), multiply $y^{(k)} = A x^{(k-1)}$.',
      'Factor out the largest entry (by magnitude) as $\\lambda^{(k)}$ to normalize $x^{(k)}$.',
      'Stop when successive $\\lambda^{(k)}$ values match to the required decimal places.',
    ],
  },
  {
    id: 'odes',
    number: '08',
    shortTitle: 'ODE Solvers',
    unit: 'Unit 4',
    title: 'Solving ODEs: $y\' = f(x, y)$',
    storyLink:
      'Now the unknown changes step by step from an initial value $y(x_0) = y_0$ — march forward using slopes.',
    topicIds: ['ode-single-step', 'runge-kutta', 'predictor-corrector'],
    notebookChecklist: [
      'Write $f(x, y)$, $x_0$, $y_0$, step size $h$, and target $x$ at the top of your answer.',
      'RK4 is the highest-frequency ODE numerical: compute $k_1, k_2, k_3, k_4$ clearly in order.',
      'Milne’s predictor–corrector needs 4 starting points ($y_0, y_1, y_2, y_3$) before predicting $y_4$.',
    ],
  },
  {
    id: 'pdes',
    number: '09',
    shortTitle: 'PDE Grids',
    unit: 'Unit 4',
    title: 'PDE Classification & Finite Differences',
    storyLink:
      'Final step: extend from 1D time steps to a 2D grid to classify PDEs and solve Laplace / Poisson equations.',
    topicIds: ['pde-finite-difference'],
    notebookChecklist: [
      'Classify $A u_{xx} + B u_{xy} + C u_{yy} + \\dots = 0$ via $B^2 - 4AC$: $<0$ Elliptic, $=0$ Parabolic, $>0$ Hyperbolic.',
      'Always sketch and label the 2D grid with all boundary values before writing equations.',
      'Standard 5-point formula for Laplace ($u_{xx} + u_{yy} = 0$): each interior node is the average of its 4 neighbours.',
    ],
  },
];

export const FALLBACK_TOPIC_NOTES: Record<string, FallbackTopicNote> = {
  bisection: {
    plainEnglish:
      'Trap the root between $a$ and $b$ where $f(a)$ and $f(b)$ have opposite signs, then cut the interval in half every step until you zoom in on the root.',
    definition:
      'The Bisection Method is a bracketing root-finding method: if $f(x)$ is continuous on $[a,b]$ and $f(a)f(b) < 0$, at least one root lies in $(a,b)$. Repeatedly bisecting at $c = (a+b)/2$ and keeping the sign-changing subinterval guarantees linear convergence.',
    formulaTex: 'c = \\frac{a + b}{2}, \\qquad |e_n| \\le \\frac{b - a}{2^n}',
    examSteps: [
      'Write $f(x) = 0$ and verify $f(a)f(b) < 0$ (opposite signs).',
      'Compute midpoint $c = (a + b) / 2$ and evaluate $f(c)$.',
      'If $f(a)f(c) < 0$, set $b = c$; otherwise set $a = c$.',
      'Fill a clean table with columns: Iteration, $a$, $b$, $c$, $f(c)$ until the required tolerance or decimal places match.',
    ],
    whenToUse: 'Guaranteed convergence when an interval $[a, b]$ with opposite signs is given (or to find step count $n$).',
    topMistake: 'Keeping the half where $f$ has the same sign instead of opposite signs, or forgetting $n \\ge \\log_2((b-a)/\\varepsilon)$ for step-count questions.',
    videos: [
      {
        title: 'Bisection Method — Solved Exam Numericals',
        channel: 'YouTube Search',
        tag: 'Optional Revision',
        searchUrl:
          'https://www.youtube.com/results?search_query=bisection+method+numerical+methods+solved+example+engineering',
      },
    ],
  },
  secant: {
    plainEnglish:
      'Like Newton–Raphson, but when $f\'(x)$ is messy or not given: draw a straight line through the last two points $(x_{n-1}, f(x_{n-1}))$ and $(x_n, f(x_n))$ to predict the next root.',
    definition:
      'The Secant Method is an open iterative method for solving $f(x) = 0$ using two starting approximations $x_0, x_1$. It replaces $f\'(x_n)$ in Newton’s formula with the finite-difference slope, achieving superlinear convergence ($p \\approx 1.618$).',
    formulaTex: 'x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}',
    examSteps: [
      'Write $f(x) = 0$, $x_0$, $x_1$, and compute $f(x_0), f(x_1)$.',
      'Write the Secant formula first, then plug in to get $x_2$.',
      'Shift the pair: $(x_0, x_1) \\to (x_1, x_2)$ and repeat in a neat table ($n, x_n, f(x_n)$).',
      'Stop when successive $x_n$ agree to the requested decimal places.',
    ],
    whenToUse: 'When two initial guesses $x_0, x_1$ are given and derivative $f\'(x)$ is not required.',
    topMistake: 'Mixing up $x_n$ and $x_{n-1}$ in the denominator, or using degrees instead of radians for trig functions.',
    videos: [
      {
        title: 'Secant Method — Step-by-Step Numerical',
        channel: 'YouTube Search',
        tag: 'Optional Revision',
        searchUrl:
          'https://www.youtube.com/results?search_query=secant+method+numerical+methods+solved+example',
      },
    ],
  },
  romberg: {
    plainEnglish:
      'Start with rough Trapezoidal rule answers at step sizes $h, h/2, h/4$, then combine them in a triangular table to cancel error terms and jump straight to high accuracy.',
    definition:
      'Romberg Integration combines the Composite Trapezoidal Rule with Richardson Extrapolation across successively halved step sizes ($h, h/2, h/4, \\dots$) to eliminate leading $O(h^{2j})$ error terms.',
    formulaTex:
      'R(k, 0) = T\\!\\left(\\frac{h}{2^k}\\right), \\qquad R(k, j) = R(k, j-1) + \\frac{R(k, j-1) - R(k-1, j-1)}{4^j - 1}',
    examSteps: [
      'Compute Trapezoidal estimates $R(0,0), R(1,0), R(2,0)$ for $h, h/2, h/4$ (or use the values supplied in the question).',
      'Place them in column $j = 0$ of a triangular Romberg table.',
      'Compute column $j = 1$ using denominator $4^1 - 1 = 3$, then column $j = 2$ using $4^2 - 1 = 15$.',
      'Report the bottom-right diagonal entry as the final Romberg estimate.',
    ],
    whenToUse: 'Whenever a question asks to improve Trapezoidal estimates using Romberg / Richardson extrapolation.',
    topMistake: 'Using denominator $3$ for every column instead of $4^j - 1$ ($3, 15, 63, \\dots$).',
    videos: [
      {
        title: 'Romberg Integration — Triangular Table Walkthrough',
        channel: 'YouTube Search',
        tag: 'Optional Revision',
        searchUrl:
          'https://www.youtube.com/results?search_query=romberg+integration+numerical+methods+solved+example',
      },
    ],
  },
  splines: {
    plainEnglish:
      'Instead of one wobbly high-degree polynomial through all points, connect each pair of adjacent points with its own smooth low-degree polynomial (linear or cubic).',
    definition:
      'A spline of degree $k$ is a piecewise polynomial defined on subintervals $[x_i, x_{i+1}]$ that interpolates all data knots and maintains continuity of the function and its derivatives up to order $k-1$ at every interior knot. A natural cubic spline additionally satisfies $S\'\'(x_0) = S\'\'(x_n) = 0$.',
    formulaTex: 'S_i(x) = y_i + \\frac{y_{i+1} - y_i}{x_{i+1} - x_i}(x - x_i) \\quad (\\text{Linear Spline})',
    examSteps: [
      'Sort knots in ascending order and locate the interval $[x_i, x_{i+1}]$ containing the target $x$.',
      'For a linear spline: compute slope $m_i = (y_{i+1}-y_i)/(x_{i+1}-x_i)$ and write $S_i(x)$ on each subinterval.',
      'For a cubic spline / verification question: check continuity of $S$, $S\'$, and $S\'\'$ at every interior knot plus boundary conditions.',
      'Evaluate $S_i(x)$ using only the piece whose interval contains the requested $x$.',
    ],
    whenToUse: 'When asked to build a linear/cubic spline, state cubic spline conditions, or verify if a piecewise polynomial is a spline.',
    topMistake: 'Evaluating the wrong subinterval piece, or forgetting to check $S\'\'(x_i^-) = S\'\'(x_i^+)$ when verifying a cubic spline.',
    videos: [
      {
        title: 'Linear & Cubic Spline Interpolation — Exam Examples',
        channel: 'YouTube Search',
        tag: 'Optional Revision',
        searchUrl:
          'https://www.youtube.com/results?search_query=cubic+spline+interpolation+numerical+methods+solved+example',
      },
    ],
  },
};

export const END_TERM_PAPERS: EndTermPaper[] = [
  {
    id: 'endterm-feb2023',
    title: 'End-Term Examination — February 2023',
    session: 'Feb 2023',
    marks: '75 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Feb2023.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Feb2023_answers.pdf',
  },
  {
    id: 'endterm-jan2024',
    title: 'End-Term Examination — January 2024',
    session: 'Jan 2024',
    marks: '75 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Jan2024.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Jan2024_answers.pdf',
  },
  {
    id: 'endterm-dec2024',
    title: 'End-Term Examination — December 2024',
    session: 'Dec 2024',
    marks: '60 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Dec2024.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Dec2024_answers.pdf',
  },
  {
    id: 'endterm-dec2025',
    title: 'End-Term Examination — December 2025 – January 2026',
    session: 'Dec 2025',
    marks: '60 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Dec2025.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Dec2025_answers.pdf',
  },
];

// Complete index of all sub-questions from the four End-Term papers archived on CalcMethods.
export const END_TERM_QUESTIONS: EndTermQuestion[] = [
  // February 2023
  { id: 'f23-1a', paperId: 'endterm-feb2023', qno: 'Q1(a)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Find significant digits lost when subtracting $37.593621 - 37.584216$.' },
  { id: 'f23-1b', paperId: 'endterm-feb2023', qno: 'Q1(b)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Find bisection steps needed for full single-precision accuracy on a 32-bit computer over $[16, 17]$.' },
  { id: 'f23-1c', paperId: 'endterm-feb2023', qno: 'Q1(c)', stageId: 'integration', marks: '1.5', kind: 'Numerical', prompt: 'Evaluate $\\int_0^{\\pi/2} \\sqrt{\\sin x}\\,dx$ using Simpson’s 1/3 rule with $n=4$.' },
  { id: 'f23-1d', paperId: 'endterm-feb2023', qno: 'Q1(d)', stageId: 'reconstruction', marks: '1.5', kind: 'Numerical', prompt: 'Construct the degree-2 Lagrange polynomial from $f(0)=1, f(1)=3, f(3)=55$.' },
  { id: 'f23-1e', paperId: 'endterm-feb2023', qno: 'Q1(e)', stageId: 'eigen', marks: '1.5', kind: 'Theory', prompt: 'Define eigenvalues of a matrix and state their fundamental properties.' },
  { id: 'f23-1f', paperId: 'endterm-feb2023', qno: 'Q1(f)', stageId: 'reconstruction', marks: '1.5', kind: 'Theory', prompt: 'Define a cubic spline and state the conditions required for cubic-spline interpolation.' },
  { id: 'f23-1g', paperId: 'endterm-feb2023', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Apply Picard’s method through the 2nd iteration to $y\' = x + y^2,\\ y(0) = 1$.' },
  { id: 'f23-1h', paperId: 'endterm-feb2023', qno: 'Q1(h)', stageId: 'pdes', marks: '3', kind: 'Theory', prompt: 'Classify the two given second-order PDEs as hyperbolic, elliptic, or parabolic.' },
  { id: 'f23-2a', paperId: 'endterm-feb2023', qno: 'Q2(a)', stageId: 'roots', marks: '8', kind: 'Numerical', prompt: 'Use Secant on $f(x) = x^5 + x^3 + 3$ with $x_0 = -1, x_1 = 1$; calculate $x_2$.' },
  { id: 'f23-2b', paperId: 'endterm-feb2023', qno: 'Q2(b)', stageId: 'roots', marks: '7', kind: 'Numerical', prompt: 'Use Newton–Raphson on $f(x) = 3x - \\cos x - 1$ from $x_0 = 0.6$; find $x_1, x_2$.' },
  { id: 'f23-3a', paperId: 'endterm-feb2023', qno: 'Q3(a)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Minimize $4x^3 + x^2 - 7x + 14$ on $[0, 1]$ using Golden Section Search.' },
  { id: 'f23-3b', paperId: 'endterm-feb2023', qno: 'Q3(b)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Minimize $x_1 - x_2 + 2x_1^2 + 2x_1x_2 + x_2^2$ using Steepest Descent from $(0, 0)$.' },
  { id: 'f23-4a', paperId: 'endterm-feb2023', qno: 'Q4(a)', stageId: 'reconstruction', marks: '6.5', kind: 'Proof', prompt: 'Prove the shift-operator ($E$) and forward-difference ($\\Delta$) identity for $h = 1$.' },
  { id: 'f23-4b', paperId: 'endterm-feb2023', qno: 'Q4(b)', stageId: 'reconstruction', marks: '8.5', kind: 'Numerical', prompt: 'Construct the divided-difference table & Newton polynomial for 4 data points; find $f(0.5)$.' },
  { id: 'f23-5a', paperId: 'endterm-feb2023', qno: 'Q5(a)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Find subintervals $n$ for composite Trapezoidal rule on $\\int_0^\\pi e^{\\cos x}dx$ with error $< 0.5\\times 10^{-3}$.' },
  { id: 'f23-5b', paperId: 'endterm-feb2023', qno: 'Q5(b)', stageId: 'integration', marks: '9', kind: 'Numerical', prompt: 'Evaluate $\\int_0^1 e^{-x^2}dx$ using Simpson 1/3 and 3/8 rules; find length of correctness.' },
  { id: 'f23-6a', paperId: 'endterm-feb2023', qno: 'Q6(a)', stageId: 'systems', marks: '6', kind: 'Proof', prompt: 'Find parameter $a$ values for unique solution, no solution, and infinitely many solutions.' },
  { id: 'f23-6b', paperId: 'endterm-feb2023', qno: 'Q6(b)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Solve the ill-scaled 2×2 system with and without partial pivoting (5 significant digits).' },
  { id: 'f23-7a', paperId: 'endterm-feb2023', qno: 'Q7(a)', stageId: 'eigen', marks: '6', kind: 'Numerical', prompt: 'Find the dominant eigenvalue and eigenvector of the 3×3 tridiagonal matrix via Power Method.' },
  { id: 'f23-7b', paperId: 'endterm-feb2023', qno: 'Q7(b)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Find the Cholesky factorization ($A = LL^T$) of the supplied symmetric 3×3 matrix.' },
  { id: 'f23-8a', paperId: 'endterm-feb2023', qno: 'Q8(a)', stageId: 'odes', marks: '7.5', kind: 'Numerical', prompt: 'Use Taylor’s series to compute $y(0.2)$ for $y\' = 1 - 2xy,\\ y(0)=0$ and compare with exact.' },
  { id: 'f23-8b', paperId: 'endterm-feb2023', qno: 'Q8(b)', stageId: 'odes', marks: '7.5', kind: 'Numerical', prompt: 'Apply RK4 to $x\' = 2 + (x - t - 1)^2,\\ x(1) = 2,\\ h = 0.5$ to find $x(1.5)$.' },
  { id: 'f23-9a', paperId: 'endterm-feb2023', qno: 'Q9(a)', stageId: 'odes', marks: '6', kind: 'Numerical', prompt: 'Apply Milne’s method to $y\' = 1 + xy^2$ using supplied starting values; find $y(0.4)$.' },
  { id: 'f23-9b', paperId: 'endterm-feb2023', qno: 'Q9(b)', stageId: 'pdes', marks: '9', kind: 'Numerical', prompt: 'Solve Poisson equation $u_{xx} + u_{yy} = -81xy$ on the unit square with $h = 1/3$.' },

  // January 2024
  { id: 'j24-1a', paperId: 'endterm-jan2024', qno: 'Q1(a)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Compute percentage relative error for estimated height $47\\text{ m}$ vs. actual $45\\text{ m}$.' },
  { id: 'j24-1b', paperId: 'endterm-jan2024', qno: 'Q1(b)', stageId: 'roots', marks: '1.5', kind: 'Proof', prompt: 'Derive the Newton–Raphson iteration formula for computing $\\sqrt{12}$.' },
  { id: 'j24-1c', paperId: 'endterm-jan2024', qno: 'Q1(c)', stageId: 'systems', marks: '1.5', kind: 'Theory', prompt: 'Differentiate between partial pivoting and complete pivoting.' },
  { id: 'j24-1d', paperId: 'endterm-jan2024', qno: 'Q1(d)', stageId: 'reconstruction', marks: '1.5', kind: 'Numerical', prompt: 'Find the missing tabular value for equally spaced data at $x = 0, 1, 2, 3, 4$.' },
  { id: 'j24-1e', paperId: 'endterm-jan2024', qno: 'Q1(e)', stageId: 'reconstruction', marks: '1.5', kind: 'Theory', prompt: 'Define a cubic spline and state its interpolation conditions.' },
  { id: 'j24-1f', paperId: 'endterm-jan2024', qno: 'Q1(f)', stageId: 'integration', marks: '2.5', kind: 'Numerical', prompt: 'Evaluate $\\int_0^{\\pi/2} \\sqrt{\\cos\\theta}\\,d\\theta$ by Simpson’s 1/3 rule with $n=6$.' },
  { id: 'j24-1g', paperId: 'endterm-jan2024', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Use Picard’s method for $y\' = xe^y,\\ y(0) = 0$ and estimate $y(0.2)$.' },
  { id: 'j24-1h', paperId: 'endterm-jan2024', qno: 'Q1(h)', stageId: 'pdes', marks: '2', kind: 'Theory', prompt: 'Classify the two given PDEs as elliptic, parabolic, or hyperbolic.' },
  { id: 'j24-2a', paperId: 'endterm-jan2024', qno: 'Q2(a)', stageId: 'roots', marks: '8', kind: 'Numerical', prompt: 'Find the root of $x = e^{-x}$ to 3 decimal places using 6 Secant iterations.' },
  { id: 'j24-2b', paperId: 'endterm-jan2024', qno: 'Q2(b)', stageId: 'roots', marks: '7', kind: 'Numerical', prompt: 'Use Newton–Raphson to solve $\\sin x = 1 - x$ to 3 decimal places.' },
  { id: 'j24-3a', paperId: 'endterm-jan2024', qno: 'Q3(a)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Run 4 Golden Section iterations to minimize $x^4 - 14x^3 + 60x^2 - 70x$ on $(0, 2)$.' },
  { id: 'j24-3b', paperId: 'endterm-jan2024', qno: 'Q3(b)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Run 3 Steepest Descent iterations for the supplied 3-variable objective.' },
  { id: 'j24-4a', paperId: 'endterm-jan2024', qno: 'Q4(a)', stageId: 'reconstruction', marks: '7', kind: 'Proof', prompt: 'Prove the operator identity connecting $\\Delta$ and the central-difference operator $\\delta$.' },
  { id: 'j24-4b', paperId: 'endterm-jan2024', qno: 'Q4(b)', stageId: 'reconstruction', marks: '8', kind: 'Numerical', prompt: 'Use Newton Backward interpolation on the horizon-distance table to estimate $y(410)$.' },
  { id: 'j24-5a', paperId: 'endterm-jan2024', qno: 'Q5(a)', stageId: 'integration', marks: '7', kind: 'Numerical', prompt: 'Evaluate $\\int_0^6 \\frac{e^x}{1+x}dx$ via Simpson 1/3 and 3/8 rules; compare with exact.' },
  { id: 'j24-5b', paperId: 'endterm-jan2024', qno: 'Q5(b)', stageId: 'integration', marks: '8', kind: 'Numerical', prompt: 'Evaluate $\\int_0^{0.5} \\frac{x}{\\sin x}dx$ using Romberg’s method to 3 decimal places.' },
  { id: 'j24-6a', paperId: 'endterm-jan2024', qno: 'Q6(a)', stageId: 'systems', marks: '7', kind: 'Proof', prompt: 'Find $\\lambda, \\mu$ conditions for no solution, unique solution, and infinitely many solutions.' },
  { id: 'j24-6b', paperId: 'endterm-jan2024', qno: 'Q6(b)', stageId: 'systems', marks: '8', kind: 'Numerical', prompt: 'Solve the 3×3 linear system using Gauss elimination with partial pivoting.' },
  { id: 'j24-7a', paperId: 'endterm-jan2024', qno: 'Q7(a)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Solve the 3×3 linear system using Doolittle LU factorization.' },
  { id: 'j24-7b', paperId: 'endterm-jan2024', qno: 'Q7(b)', stageId: 'eigen', marks: '6', kind: 'Numerical', prompt: 'Find the dominant eigenvalue and eigenvector using the Power Method.' },
  { id: 'j24-8a', paperId: 'endterm-jan2024', qno: 'Q8(a)', stageId: 'odes', marks: '7', kind: 'Numerical', prompt: 'Apply Taylor’s method to $y\' = 2y + 3e^x,\\ y(0)=0$ and compare $y(0.2)$ with exact.' },
  { id: 'j24-8b', paperId: 'endterm-jan2024', qno: 'Q8(b)', stageId: 'odes', marks: '8', kind: 'Numerical', prompt: 'Use RK4 for $y\' = (y^2 - x^2)/(y^2 + x^2),\\ y(0) = 1$ at $x = 0.2$ and $0.4$.' },
  { id: 'j24-9a', paperId: 'endterm-jan2024', qno: 'Q9(a)', stageId: 'odes', marks: '8', kind: 'Numerical', prompt: 'Solve $y\' = x^2 + y^2,\\ y(0) = 1$ on $[0, 0.8]$ using Euler’s method with $h = 0.2$.' },
  { id: 'j24-9b', paperId: 'endterm-jan2024', qno: 'Q9(b)', stageId: 'pdes', marks: '7', kind: 'Numerical', prompt: 'Solve $u_{xx} + u_{yy} = x + y + 1$ on the unit square with zero boundaries (3 mesh iterations).' },

  // December 2024
  { id: 'd24-1a', paperId: 'endterm-dec2024', qno: 'Q1(a)', stageId: 'reliability', marks: '2', kind: 'Numerical', prompt: 'Decode the IEEE-754 single-precision word $[\\text{45DE4000}]_{16}$ into decimal.' },
  { id: 'd24-1b', paperId: 'endterm-dec2024', qno: 'Q1(b)', stageId: 'roots', marks: '3', kind: 'Numerical', prompt: 'Use Secant to solve $x\\sin x - 3\\cos x = 0$ in $(0, 1.8)$ to 2 decimal places.' },
  { id: 'd24-1c', paperId: 'endterm-dec2024', qno: 'Q1(c)', stageId: 'reconstruction', marks: '3', kind: 'Numerical', prompt: 'Construct the Newton divided-difference table for the 5 supplied data points.' },
  { id: 'd24-1d', paperId: 'endterm-dec2024', qno: 'Q1(d)', stageId: 'integration', marks: '3', kind: 'Numerical', prompt: 'Apply composite Trapezoidal rule (6 points) to $\\int_0^1 \\frac{\\sin x}{x}dx$ with $f(0) = 1$.' },
  { id: 'd24-1e', paperId: 'endterm-dec2024', qno: 'Q1(e)', stageId: 'systems', marks: '2', kind: 'Theory', prompt: 'Define matrix decomposition and state the conditions for Doolittle and Crout factorization.' },
  { id: 'd24-1f', paperId: 'endterm-dec2024', qno: 'Q1(f)', stageId: 'systems', marks: '3', kind: 'Numerical', prompt: 'Find $\\lambda$ for which the given 3×3 linear system has a unique solution.' },
  { id: 'd24-1g', paperId: 'endterm-dec2024', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Use Euler’s method for $y\' = x + y + xy$ from $x_0 = 0, y_0 = 1$ with $h = 0.1$.' },
  { id: 'd24-1h', paperId: 'endterm-dec2024', qno: 'Q1(h)', stageId: 'pdes', marks: '1', kind: 'Theory', prompt: 'Give an example and classification condition for parabolic, hyperbolic, and elliptic PDEs.' },
  { id: 'd24-2a', paperId: 'endterm-dec2024', qno: 'Q2(a)', stageId: 'reliability', marks: '5', kind: 'Numerical', prompt: 'Reformulate $1 - \\cos(0.1)$ to avoid loss of significant digits and compare with true value.' },
  { id: 'd24-2b', paperId: 'endterm-dec2024', qno: 'Q2(b)', stageId: 'roots', marks: '5', kind: 'Proof', prompt: 'Define rate of convergence & stability; prove Newton–Raphson has quadratic convergence ($p = 2$).' },
  { id: 'd24-3a', paperId: 'endterm-dec2024', qno: 'Q3(a)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Define multivariate unconstrained minimization and apply Newton’s method to the given quadratic.' },
  { id: 'd24-3b', paperId: 'endterm-dec2024', qno: 'Q3(b)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Minimize $x^2 - 7x + 12$ on $[2, 4]$ using Fibonacci Search.' },
  { id: 'd24-4a', paperId: 'endterm-dec2024', qno: 'Q4(a)', stageId: 'reconstruction', marks: '5', kind: 'Proof', prompt: 'Explain Newton–Gregory Forward error and prove the max-error bound for $|x - x_0| < h$.' },
  { id: 'd24-4b', paperId: 'endterm-dec2024', qno: 'Q4(b)', stageId: 'reconstruction', marks: '5', kind: 'Numerical', prompt: 'Build the forward-difference table, estimate $Y(4.60)$ via Newton Forward, and estimate error.' },
  { id: 'd24-5a', paperId: 'endterm-dec2024', qno: 'Q5(a)', stageId: 'integration', marks: '4', kind: 'Numerical', prompt: 'Evaluate $\\int_0^1 x\\,dx$ by 4-point Gaussian quadrature using the supplied nodes and weights.' },
  { id: 'd24-5b', paperId: 'endterm-dec2024', qno: 'Q5(b)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Build Trapezoidal estimates at $h = 0.5, 0.25, 0.125$ for $\\int_0^1 \\frac{dx}{1+x}$, then refine via Romberg.' },
  { id: 'd24-6a', paperId: 'endterm-dec2024', qno: 'Q6(a)', stageId: 'systems', marks: '4', kind: 'Proof', prompt: 'Test consistency of the 3×3 system and determine whether solutions are unique or infinite.' },
  { id: 'd24-6b', paperId: 'endterm-dec2024', qno: 'Q6(b)', stageId: 'systems', marks: '6', kind: 'Numerical', prompt: 'Explain partial pivoting and solve the supplied system by Gauss–Jordan elimination.' },
  { id: 'd24-7a', paperId: 'endterm-dec2024', qno: 'Q7(a)', stageId: 'reconstruction', marks: '4', kind: 'Numerical', prompt: 'Construct a linear spline from the supplied data and evaluate it at $x = 3$.' },
  { id: 'd24-7b', paperId: 'endterm-dec2024', qno: 'Q7(b)', stageId: 'systems', marks: '6', kind: 'Numerical', prompt: 'Solve the supplied linear system using Cholesky factorization.' },
  { id: 'd24-8a', paperId: 'endterm-dec2024', qno: 'Q8(a)', stageId: 'odes', marks: '4', kind: 'Numerical', prompt: 'Use Picard’s method for $y\' = x + y,\\ y(0) = 1$ to find $y(0.2)$ and compare with exact.' },
  { id: 'd24-8b', paperId: 'endterm-dec2024', qno: 'Q8(b)', stageId: 'odes', marks: '6', kind: 'Numerical', prompt: 'Use RK4 for $x\' = t + x^2,\\ x(0) = 1,\\ h = 0.1$ to find $x(0.2)$.' },
  { id: 'd24-9a', paperId: 'endterm-dec2024', qno: 'Q9(a)', stageId: 'odes', marks: '4', kind: 'Numerical', prompt: 'Solve $y\' = x - y^2$ on $[0, 1]$ with $y(0) = 0$ using the prescribed IVP method.' },
  { id: 'd24-9b', paperId: 'endterm-dec2024', qno: 'Q9(b)', stageId: 'pdes', marks: '6', kind: 'Numerical', prompt: 'Solve Laplace’s equation on the square mesh using the given boundary temperatures.' },

  // December 2025 – January 2026
  { id: 'd25-1a', paperId: 'endterm-dec2025', qno: 'Q1(a)', stageId: 'roots', marks: '5', kind: 'Proof', prompt: 'Explain the rapid convergence of Newton–Raphson by proving quadratic convergence.' },
  { id: 'd25-1b', paperId: 'endterm-dec2025', qno: 'Q1(b)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Maximize the given 2-variable concave quadratic via Newton’s method (tolerance $0.05$).' },
  { id: 'd25-1c', paperId: 'endterm-dec2025', qno: 'Q1(c)', stageId: 'integration', marks: '5', kind: 'Numerical', prompt: 'Evaluate $\\int_{-2}^{2} e^{-x^2}dx$ using 3-point Gaussian quadrature.' },
  { id: 'd25-1d', paperId: 'endterm-dec2025', qno: 'Q1(d)', stageId: 'reconstruction', marks: '5', kind: 'Numerical', prompt: 'Estimate $\\sin(0.15)$ by Lagrange interpolation from $\\sin(0.1), \\sin(0.2)$ and bound truncation error.' },
  { id: 'd25-1e', paperId: 'endterm-dec2025', qno: 'Q1(e)', stageId: 'systems', marks: '5', kind: 'Theory', prompt: 'Estimate the arithmetic operation count for Gauss elimination and solve the given 2×2 system.' },
  { id: 'd25-1f', paperId: 'endterm-dec2025', qno: 'Q1(f)', stageId: 'reconstruction', marks: '5', kind: 'Theory', prompt: 'Check whether the supplied piecewise polynomial satisfies spline continuity conditions.' },
  { id: 'd25-1g', paperId: 'endterm-dec2025', qno: 'Q1(g)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Picard’s method to estimate $y(0.20)$ for $y\' = x + y + xy,\\ y(0) = 1,\\ h = 0.05$.' },
  { id: 'd25-1h', paperId: 'endterm-dec2025', qno: 'Q1(h)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Modified Euler’s method to find $y(0.2)$ for $y\' = y + e^x,\\ y(0) = 0$ (4 decimals).' },
  { id: 'd25-2a', paperId: 'endterm-dec2025', qno: 'Q2(a)', stageId: 'reliability', marks: '6', kind: 'Numerical', prompt: 'Reformulate $1 - \\cos(0.1)$ to avoid loss of significant digits and compare with true value.' },
  { id: 'd25-2b', paperId: 'endterm-dec2025', qno: 'Q2(b)', stageId: 'reliability', marks: '4', kind: 'Proof', prompt: 'State Lagrange’s Mean Value Theorem and verify it for the given cubic on $[0, 3]$.' },
  { id: 'd25-3', paperId: 'endterm-dec2025', qno: 'Q3 (OR)', stageId: 'optimization', marks: '10', kind: 'Numerical', prompt: 'Run 5 Nelder–Mead iterations for the 2-variable function and initial simplex.' },
  { id: 'd25-4a', paperId: 'endterm-dec2025', qno: 'Q4(a)', stageId: 'reconstruction', marks: '6.5', kind: 'Proof', prompt: 'Prove the forward-difference identity for $\\sin(ax + b)$ with interval $h$.' },
  { id: 'd25-4b', paperId: 'endterm-dec2025', qno: 'Q4(b)', stageId: 'reconstruction', marks: '3.5', kind: 'Proof', prompt: 'Find 1st and 2nd divided differences $[a, b]$ and $[a, b, c]$ for $f(x) = 1/x^2$.' },
  { id: 'd25-5a', paperId: 'endterm-dec2025', qno: 'Q5(a)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Find subinterval count $n$ for composite Trapezoidal rule on $\\int_0^\\pi e^{\\cos x}dx$ (error $< 0.5\\times 10^{-3}$).' },
  { id: 'd25-5b', paperId: 'endterm-dec2025', qno: 'Q5(b)', stageId: 'integration', marks: '4', kind: 'Numerical', prompt: 'Use supplied Trapezoidal estimates in Romberg’s method for $\\int_0^1 \\frac{dx}{1+x}$ and compare with exact.' },
  { id: 'd25-6a', paperId: 'endterm-dec2025', qno: 'Q6(a)', stageId: 'systems', marks: '5', kind: 'Proof', prompt: 'Find parameter $\\alpha$ values for unique, no, or infinitely many solutions.' },
  { id: 'd25-6b', paperId: 'endterm-dec2025', qno: 'Q6(b)', stageId: 'eigen', marks: '5', kind: 'Numerical', prompt: 'Find the dominant eigenvalue and eigenvector of the symmetric tridiagonal matrix via Power Method.' },
  { id: 'd25-7a', paperId: 'endterm-dec2025', qno: 'Q7(a)', stageId: 'reconstruction', marks: '5', kind: 'Numerical', prompt: 'Construct a linear spline from the 4 supplied data points and evaluate at $x = 3$.' },
  { id: 'd25-7b', paperId: 'endterm-dec2025', qno: 'Q7(b)', stageId: 'systems', marks: '5', kind: 'Numerical', prompt: 'Find the Cholesky factorization of the supplied symmetric 3×3 matrix.' },
  { id: 'd25-8a', paperId: 'endterm-dec2025', qno: 'Q8(a)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Taylor’s series for $y\' = x - y^2,\\ y(0) = 1$ to find $y(0.1)$ (4 decimals) and compare with exact.' },
  { id: 'd25-8b', paperId: 'endterm-dec2025', qno: 'Q8(b)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use RK4 for $x\' = t + x^2,\\ x(0) = 1$ to find $x(0.2)$.' },
  { id: 'd25-9', paperId: 'endterm-dec2025', qno: 'Q9 (OR)', stageId: 'odes', marks: '10', kind: 'Numerical', prompt: 'Apply Milne’s method to $y\' = x - y^2,\\ y(0) = 0,\\ h = 0.2$; generate starting values via Picard.' },
];
