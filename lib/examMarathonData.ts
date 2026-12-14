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
  title: string;
  story: string;
  why: string;
  topicIds: string[];
  takeaway: string;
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
    title: 'Before calculating: can you trust the number?',
    story: 'A measurement comes in, a computer stores it, and the first answer looks convincing. But a tiny rounding error or a subtraction of nearly equal values can quietly destroy the useful digits. Before solving anything, learn how to judge the number you are holding.',
    why: 'This opening act gives you the language used throughout the paper: absolute and relative error, significant digits, machine precision, truncation, round-off, stability, and the theorems that justify approximation.',
    topicIds: ['taylor-rolle-mvt', 'ieee754-errors'],
    takeaway: 'Always state the approximation, the source of error, and the accuracy you are claiming. A numerical answer without an error/precision check is incomplete.',
  },
  {
    id: 'roots',
    number: '02',
    title: 'The model does not give an answer — find where it becomes zero',
    story: 'Now you have a mathematical model, but its answer is hidden inside an equation f(x)=0. First trap the root in an interval. Then decide whether to keep halving safely, draw a tangent for speed, or use a secant through two estimates.',
    why: 'Bisection, Newton–Raphson, and Secant are not three unrelated recipes. They are three ways to improve an estimate, with different requirements, speed, and failure modes.',
    topicIds: ['bisection', 'newton-raphson', 'secant'],
    takeaway: 'For a root question, write f(x), the starting values, the iteration formula, a clean iteration table, the stopping rule, and the final rounded root.',
  },
  {
    id: 'optimization',
    number: '03',
    title: 'Finding the best possible setting',
    story: 'A root tells you where a condition is zero. Design problems ask a different question: which setting gives the smallest cost or largest output? Start with a one-dimensional interval, then move to gradients, Hessians, and finally a simplex when derivatives are inconvenient.',
    why: 'This connects Golden Section and Fibonacci search with Steepest Descent, multivariable Newton, and Nelder–Mead. The choice depends on dimension and whether derivative information is available.',
    topicIds: ['optimization-unconstrained'],
    takeaway: 'Identify whether the problem is one-dimensional or multivariable, state the objective function and initial interval/point, then show every update—not just the final minimum.',
  },
  {
    id: 'reconstruction',
    number: '04',
    title: 'The real world gives you samples, not a formula',
    story: 'You rarely know a function everywhere. You know a few observations: height and distance, time and temperature, or a short table of measurements. The job is to reconstruct the missing values and estimate how trustworthy that reconstruction is.',
    why: 'Finite-difference operators explain how neighbouring samples relate. Newton–Gregory is efficient for equally spaced data, Lagrange and divided differences handle general nodes, and splines build a smooth piecewise curve.',
    topicIds: ['interp-error-runge', 'newton-forward-backward', 'lagrange-divided-difference', 'splines'],
    takeaway: 'For interpolation, first inspect the spacing. Choose forward near the beginning, backward near the end, and Lagrange/divided differences for arbitrary nodes. Show the difference table and error estimate when asked.',
  },
  {
    id: 'integration',
    number: '05',
    title: 'From scattered values to a total quantity',
    story: 'Once the curve is reconstructed, the next question is often its accumulated effect: total distance, area, energy, or probability. Integration turns sampled function values into an estimate of the whole.',
    why: 'Trapezoidal and Simpson rules approximate areas with simple shapes; Romberg improves trapezoidal estimates by cancelling leading error terms; Gaussian quadrature chooses special nodes and weights for high accuracy.',
    topicIds: ['newton-cotes', 'romberg', 'gaussian-quadrature'],
    takeaway: 'Write the rule, calculate every required ordinate, keep odd/even weights visible, substitute clearly, and state the number of subintervals and expected accuracy.',
  },
  {
    id: 'systems',
    number: '06',
    title: 'Several unknowns must agree at the same time',
    story: 'A model may contain several unknown quantities connected by simultaneous equations. First determine whether a solution exists and whether it is unique. Then solve it carefully, protecting the calculation from a poor pivot or unstable arithmetic.',
    why: 'This act connects consistency and rank ideas to Gaussian elimination, partial pivoting, Gauss–Jordan, and LU/Cholesky factorization. These are different routes through the same linear system.',
    topicIds: ['gauss-elimination-pivoting', 'gauss-jordan', 'lu-cholesky'],
    takeaway: 'For a system, distinguish consistency from uniqueness, show row operations or factor matrices, and verify the final vector in the original equations.',
  },
  {
    id: 'eigen',
    number: '07',
    title: 'What pattern dominates the system?',
    story: 'Sometimes the question is not to solve Ax=b. It is to discover the dominant direction or growth pattern hidden inside a matrix. Eigenvalues and eigenvectors describe those special directions; the Power Method finds the dominant one by repeated multiplication.',
    why: 'This bridges linear algebra with iterative numerical methods and explains why normalisation, starting vectors, and convergence checks matter.',
    topicIds: ['power-method'],
    takeaway: 'Show each matrix–vector product, normalise consistently, record the eigenvalue estimate, and stop only when successive estimates stabilise.',
  },
  {
    id: 'odes',
    number: '08',
    title: 'A system changes step by step through time',
    story: 'Now the unknown is not a single number but a changing quantity. An initial value and a differential equation describe its evolution. Build the solution from the initial point: Picard gives successive approximations, Taylor uses derivatives, Euler takes a first step, RK4 improves it, and Milne reuses previous values.',
    why: 'The methods form a progression from the definition of an IVP to single-step and multi-step numerical solvers. The story also explains why predictor–corrector methods need starting values.',
    topicIds: ['ode-single-step', 'runge-kutta', 'predictor-corrector'],
    takeaway: 'Write the IVP, define f(x,y), note h and the target x, calculate intermediate slopes/iterations in order, and present the final y-value to the requested precision.',
  },
  {
    id: 'pdes',
    number: '09',
    title: 'When the unknown spreads across a surface',
    story: 'A quantity may vary in both space and time: temperature on a plate, pressure in a region, or a steady field. The final act moves from one-variable evolution to partial differential equations and a grid of neighbouring points.',
    why: 'Classifying a second-order PDE tells you its type. Finite-difference formulas then replace derivatives with mesh values, and boundary conditions drive the solution of Laplace or Poisson problems.',
    topicIds: ['pde-finite-difference'],
    takeaway: 'Identify A, B, C and calculate B²−4AC for classification. For a mesh problem, draw and label the grid, write the finite-difference equation at each interior node, then iterate or solve the simultaneous equations.',
  },
];

export const END_TERM_PAPERS: EndTermPaper[] = [
  {
    id: 'endterm-feb2023',
    title: 'End-Term Examination — February 2023',
    session: 'February 2023',
    marks: '75 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Feb2023.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Feb2023_answers.pdf',
  },
  {
    id: 'endterm-jan2024',
    title: 'End-Term Examination — January 2024',
    session: 'January 2024',
    marks: '75 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Jan2024.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Jan2024_answers.pdf',
  },
  {
    id: 'endterm-dec2024',
    title: 'End-Term Examination — December 2024',
    session: 'December 2024',
    marks: '60 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Dec2024.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Dec2024_answers.pdf',
  },
  {
    id: 'endterm-dec2025',
    title: 'End-Term Examination — December 2025 – January 2026',
    session: 'December 2025 – January 2026',
    marks: '60 marks',
    questionUrl: '/pdfs/pyqs/CM_EndTerm_Dec2025.pdf',
    answersUrl: '/pdfs/answers/CM_EndTerm_Dec2025_answers.pdf',
  },
];

// Every numbered sub-question from the four available End-Term papers is indexed here.
// The original question wording is condensed only for display; the linked paper and answer key
// retain the complete official question and worked answer.
export const END_TERM_QUESTIONS: EndTermQuestion[] = [
  // February 2023
  { id: 'f23-1a', paperId: 'endterm-feb2023', qno: 'Q1(a)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Find the significant digits lost when subtracting 37.593621 − 37.584216.' },
  { id: 'f23-1b', paperId: 'endterm-feb2023', qno: 'Q1(b)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Find the bisection steps required for full single-precision accuracy on a 32-bit computer over [16,17].' },
  { id: 'f23-1c', paperId: 'endterm-feb2023', qno: 'Q1(c)', stageId: 'integration', marks: '1.5', kind: 'Numerical', prompt: 'Evaluate the integral of √sin(x) from 0 to π/2 using Simpson’s 1/3 rule with n=4.' },
  { id: 'f23-1d', paperId: 'endterm-feb2023', qno: 'Q1(d)', stageId: 'reconstruction', marks: '1.5', kind: 'Numerical', prompt: 'Construct the degree-2 Lagrange polynomial from f(0)=1, f(1)=3 and f(3)=55.' },
  { id: 'f23-1e', paperId: 'endterm-feb2023', qno: 'Q1(e)', stageId: 'eigen', marks: '1.5', kind: 'Theory', prompt: 'Define eigenvalues of a matrix and state their fundamental properties.' },
  { id: 'f23-1f', paperId: 'endterm-feb2023', qno: 'Q1(f)', stageId: 'reconstruction', marks: '1.5', kind: 'Theory', prompt: 'Define a cubic spline and state the conditions required for cubic-spline interpolation.' },
  { id: 'f23-1g', paperId: 'endterm-feb2023', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Apply Picard’s method through the second iteration to y′=x+y², y(0)=1.' },
  { id: 'f23-1h', paperId: 'endterm-feb2023', qno: 'Q1(h)', stageId: 'pdes', marks: '3', kind: 'Theory', prompt: 'Classify the two given second-order PDEs as hyperbolic, elliptic or parabolic.' },
  { id: 'f23-2a', paperId: 'endterm-feb2023', qno: 'Q2(a)', stageId: 'roots', marks: '8', kind: 'Numerical', prompt: 'Use Secant on f(x)=x⁵+x³+3 with x₀=−1 and x₁=1; calculate x₂.' },
  { id: 'f23-2b', paperId: 'endterm-feb2023', qno: 'Q2(b)', stageId: 'roots', marks: '7', kind: 'Numerical', prompt: 'Use Newton–Raphson on f(x)=3x−cos(x)−1 from x₀=0.6; find x₁ and x₂.' },
  { id: 'f23-3a', paperId: 'endterm-feb2023', qno: 'Q3(a)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Minimise 4x³+x²−7x+14 on [0,1] using Golden Section Search.' },
  { id: 'f23-3b', paperId: 'endterm-feb2023', qno: 'Q3(b)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Minimise x₁−x₂+2x₁²+2x₁x₂+x₂² using Steepest Descent from (0,0).' },
  { id: 'f23-4a', paperId: 'endterm-feb2023', qno: 'Q4(a)', stageId: 'reconstruction', marks: '6.5', kind: 'Proof', prompt: 'Prove the given shift-operator and forward-difference identity for unit interval of differencing.' },
  { id: 'f23-4b', paperId: 'endterm-feb2023', qno: 'Q4(b)', stageId: 'reconstruction', marks: '8.5', kind: 'Numerical', prompt: 'Construct the divided-difference table and Newton polynomial for the four supplied data points; evaluate f(0.5).' },
  { id: 'f23-5a', paperId: 'endterm-feb2023', qno: 'Q5(a)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Find the subinterval count for composite trapezoidal integration of e^{cos x} on [0,π] with absolute error below 0.5×10⁻³.' },
  { id: 'f23-5b', paperId: 'endterm-feb2023', qno: 'Q5(b)', stageId: 'integration', marks: '9', kind: 'Numerical', prompt: 'Evaluate ∫₀¹e^(−x²)dx using basic Simpson 1/3 and 3/8 rules; determine the length of correctness.' },
  { id: 'f23-6a', paperId: 'endterm-feb2023', qno: 'Q6(a)', stageId: 'systems', marks: '6', kind: 'Proof', prompt: 'Show how the parameter a changes the system between a unique solution, no solution and infinitely many solutions.' },
  { id: 'f23-6b', paperId: 'endterm-feb2023', qno: 'Q6(b)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Solve the ill-scaled two-equation system with and without partial pivoting; discuss round-off with five significant digits.' },
  { id: 'f23-7a', paperId: 'endterm-feb2023', qno: 'Q7(a)', stageId: 'eigen', marks: '6', kind: 'Numerical', prompt: 'Find the dominant eigenvalue and eigenvector of the 3×3 tridiagonal matrix using the Power Method.' },
  { id: 'f23-7b', paperId: 'endterm-feb2023', qno: 'Q7(b)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Find the Cholesky factorisation of the supplied symmetric 3×3 matrix.' },
  { id: 'f23-8a', paperId: 'endterm-feb2023', qno: 'Q8(a)', stageId: 'odes', marks: '7.5', kind: 'Numerical', prompt: 'Use Taylor’s series to compute y(0.2) for y′=1−2xy, y(0)=0 and compare with the exact value.' },
  { id: 'f23-8b', paperId: 'endterm-feb2023', qno: 'Q8(b)', stageId: 'odes', marks: '7.5', kind: 'Numerical', prompt: 'Apply classical RK4 to x′=2+(x−t−1)², x(1)=2, with h=0.5 to find x(1.5).' },
  { id: 'f23-9a', paperId: 'endterm-feb2023', qno: 'Q9(a)', stageId: 'odes', marks: '6', kind: 'Numerical', prompt: 'Apply Milne’s method to y′=1+xy² using the supplied starting values; find y(0.4).' },
  { id: 'f23-9b', paperId: 'endterm-feb2023', qno: 'Q9(b)', stageId: 'pdes', marks: '9', kind: 'Numerical', prompt: 'Solve the Poisson equation uₓₓ+uᵧᵧ=−81xy on the unit square using a mesh size of 1/3 and the given boundary values.' },

  // January 2024
  { id: 'j24-1a', paperId: 'endterm-jan2024', qno: 'Q1(a)', stageId: 'reliability', marks: '1.5', kind: 'Numerical', prompt: 'Calculate percentage relative error when the estimated tower height is 47 m and the actual height is 45 m.' },
  { id: 'j24-1b', paperId: 'endterm-jan2024', qno: 'Q1(b)', stageId: 'roots', marks: '1.5', kind: 'Proof', prompt: 'Derive the Newton–Raphson iteration formula for evaluating √12.' },
  { id: 'j24-1c', paperId: 'endterm-jan2024', qno: 'Q1(c)', stageId: 'systems', marks: '1.5', kind: 'Theory', prompt: 'Differentiate partial pivoting and complete pivoting for linear systems.' },
  { id: 'j24-1d', paperId: 'endterm-jan2024', qno: 'Q1(d)', stageId: 'reconstruction', marks: '1.5', kind: 'Numerical', prompt: 'Estimate the missing tabular value for equally spaced data at x=0,1,2,3,4.' },
  { id: 'j24-1e', paperId: 'endterm-jan2024', qno: 'Q1(e)', stageId: 'reconstruction', marks: '1.5', kind: 'Theory', prompt: 'Define a cubic spline and state its interpolation conditions.' },
  { id: 'j24-1f', paperId: 'endterm-jan2024', qno: 'Q1(f)', stageId: 'integration', marks: '2.5', kind: 'Numerical', prompt: 'Evaluate ∫₀^{π/2}√cos(θ)dθ by Simpson’s 1/3 rule with n=6.' },
  { id: 'j24-1g', paperId: 'endterm-jan2024', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Use Picard’s method for y′=xeʸ, y(0)=0 and estimate y(0.2).' },
  { id: 'j24-1h', paperId: 'endterm-jan2024', qno: 'Q1(h)', stageId: 'pdes', marks: '2', kind: 'Theory', prompt: 'Classify the two given PDEs as elliptic, parabolic or hyperbolic.' },
  { id: 'j24-2a', paperId: 'endterm-jan2024', qno: 'Q2(a)', stageId: 'roots', marks: '8', kind: 'Numerical', prompt: 'Find the root of x=e^(−x) to three decimal places by six Secant iterations.' },
  { id: 'j24-2b', paperId: 'endterm-jan2024', qno: 'Q2(b)', stageId: 'roots', marks: '7', kind: 'Numerical', prompt: 'Use Newton–Raphson to solve sin(x)=1−x to three decimal places.' },
  { id: 'j24-3a', paperId: 'endterm-jan2024', qno: 'Q3(a)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Perform four Golden Section iterations to minimise x⁴−14x³+60x²−70x on (0,2).' },
  { id: 'j24-3b', paperId: 'endterm-jan2024', qno: 'Q3(b)', stageId: 'optimization', marks: '7.5', kind: 'Numerical', prompt: 'Perform three Steepest Descent iterations for the supplied three-variable objective and initial point.' },
  { id: 'j24-4a', paperId: 'endterm-jan2024', qno: 'Q4(a)', stageId: 'reconstruction', marks: '7', kind: 'Proof', prompt: 'Prove the operator relation connecting Δ and the central-difference operator δ.' },
  { id: 'j24-4b', paperId: 'endterm-jan2024', qno: 'Q4(b)', stageId: 'reconstruction', marks: '8', kind: 'Numerical', prompt: 'Use Newton backward interpolation on the horizon-distance table to estimate y at x=410.' },
  { id: 'j24-5a', paperId: 'endterm-jan2024', qno: 'Q5(a)', stageId: 'integration', marks: '7', kind: 'Numerical', prompt: 'Evaluate ∫₀⁶ eˣ/(1+x)dx using Simpson 1/3 and 3/8 rules and compare with the exact value.' },
  { id: 'j24-5b', paperId: 'endterm-jan2024', qno: 'Q5(b)', stageId: 'integration', marks: '8', kind: 'Numerical', prompt: 'Evaluate ∫₀^{0.5}(x/sin x)dx using Romberg’s method to three decimal places.' },
  { id: 'j24-6a', paperId: 'endterm-jan2024', qno: 'Q6(a)', stageId: 'systems', marks: '7', kind: 'Proof', prompt: 'Find λ and μ conditions for no solution, a unique solution and infinitely many solutions.' },
  { id: 'j24-6b', paperId: 'endterm-jan2024', qno: 'Q6(b)', stageId: 'systems', marks: '8', kind: 'Numerical', prompt: 'Solve the given three-equation system using Gauss elimination with partial pivoting.' },
  { id: 'j24-7a', paperId: 'endterm-jan2024', qno: 'Q7(a)', stageId: 'systems', marks: '9', kind: 'Numerical', prompt: 'Solve the supplied three-equation system using Doolittle factorisation.' },
  { id: 'j24-7b', paperId: 'endterm-jan2024', qno: 'Q7(b)', stageId: 'eigen', marks: '6', kind: 'Numerical', prompt: 'Find the numerically dominant eigenvalue and eigenvector using the Power Method.' },
  { id: 'j24-8a', paperId: 'endterm-jan2024', qno: 'Q8(a)', stageId: 'odes', marks: '7', kind: 'Numerical', prompt: 'Apply Taylor’s method to y′=2y+3eˣ, y(0)=0 and compare y(0.2) with the exact solution.' },
  { id: 'j24-8b', paperId: 'endterm-jan2024', qno: 'Q8(b)', stageId: 'odes', marks: '8', kind: 'Numerical', prompt: 'Use RK4 for y′=(y²−x²)/(y²+x²), y(0)=1, at x=0.2 and 0.4.' },
  { id: 'j24-9a', paperId: 'endterm-jan2024', qno: 'Q9(a)', stageId: 'odes', marks: '8', kind: 'Numerical', prompt: 'Solve y′=x²+y², y(0)=1 on [0,0.8] using Euler’s method with h=0.2.' },
  { id: 'j24-9b', paperId: 'endterm-jan2024', qno: 'Q9(b)', stageId: 'pdes', marks: '7', kind: 'Numerical', prompt: 'Solve uₓₓ+uᵧᵧ=x+y+1 on the unit square with zero boundary values using three mesh iterations.' },

  // December 2024
  { id: 'd24-1a', paperId: 'endterm-dec2024', qno: 'Q1(a)', stageId: 'reliability', marks: '2', kind: 'Numerical', prompt: 'Decode the IEEE-754 single-precision machine word [45DE4000]₁₆ into decimal.' },
  { id: 'd24-1b', paperId: 'endterm-dec2024', qno: 'Q1(b)', stageId: 'roots', marks: '3', kind: 'Numerical', prompt: 'Use Secant to solve x sin(x)−3 cos(x)=0 in (0,1.8) to two decimal places.' },
  { id: 'd24-1c', paperId: 'endterm-dec2024', qno: 'Q1(c)', stageId: 'reconstruction', marks: '3', kind: 'Numerical', prompt: 'Construct the Newton divided-difference table for the five supplied data points.' },
  { id: 'd24-1d', paperId: 'endterm-dec2024', qno: 'Q1(d)', stageId: 'integration', marks: '3', kind: 'Numerical', prompt: 'Apply the composite Trapezoidal rule with six uniform points to ∫₀¹(sin x)/x dx, defining the value at x=0 as 1.' },
  { id: 'd24-1e', paperId: 'endterm-dec2024', qno: 'Q1(e)', stageId: 'systems', marks: '2', kind: 'Theory', prompt: 'Define matrix decomposition and state the conditions for Doolittle and Crout factorisation.' },
  { id: 'd24-1f', paperId: 'endterm-dec2024', qno: 'Q1(f)', stageId: 'systems', marks: '3', kind: 'Numerical', prompt: 'Find λ for which the given three-equation system has a unique solution.' },
  { id: 'd24-1g', paperId: 'endterm-dec2024', qno: 'Q1(g)', stageId: 'odes', marks: '3', kind: 'Numerical', prompt: 'Use Euler’s method for y′=x+y+xy from x₀=0, y₀=1 with h=0.1.' },
  { id: 'd24-1h', paperId: 'endterm-dec2024', qno: 'Q1(h)', stageId: 'pdes', marks: '1', kind: 'Theory', prompt: 'Give an example and conditions for parabolic, hyperbolic and elliptic PDEs.' },
  { id: 'd24-2a', paperId: 'endterm-dec2024', qno: 'Q2(a)', stageId: 'reliability', marks: '5', kind: 'Numerical', prompt: 'Reformulate 1−cos(0.1) to avoid loss of significant digits and compare with the true value.' },
  { id: 'd24-2b', paperId: 'endterm-dec2024', qno: 'Q2(b)', stageId: 'roots', marks: '5', kind: 'Proof', prompt: 'Define rate of convergence and stability; prove Newton–Raphson has order of convergence two.' },
  { id: 'd24-3a', paperId: 'endterm-dec2024', qno: 'Q3(a)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Define multivariate unconstrained minimisation and apply Newton’s method to the supplied quadratic objective.' },
  { id: 'd24-3b', paperId: 'endterm-dec2024', qno: 'Q3(b)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Find the minimum of x²−7x+12 on [2,4] using Fibonacci Search.' },
  { id: 'd24-4a', paperId: 'endterm-dec2024', qno: 'Q4(a)', stageId: 'reconstruction', marks: '5', kind: 'Proof', prompt: 'Explain Newton–Gregory Forward interpolation error and prove the stated maximum-error result for |x−x₀|<h.' },
  { id: 'd24-4b', paperId: 'endterm-dec2024', qno: 'Q4(b)', stageId: 'reconstruction', marks: '5', kind: 'Numerical', prompt: 'Construct the forward-difference table, estimate Y(4.60) by Newton Forward, and estimate its error.' },
  { id: 'd24-5a', paperId: 'endterm-dec2024', qno: 'Q5(a)', stageId: 'integration', marks: '4', kind: 'Numerical', prompt: 'Evaluate ∫₀¹x dx by four-point Gaussian quadrature using the supplied nodes and weights.' },
  { id: 'd24-5b', paperId: 'endterm-dec2024', qno: 'Q5(b)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Build trapezoidal estimates at h=0.5, 0.25 and 0.125 for ∫₀¹1/(1+x)dx, then improve with Romberg.' },
  { id: 'd24-6a', paperId: 'endterm-dec2024', qno: 'Q6(a)', stageId: 'systems', marks: '4', kind: 'Proof', prompt: 'Test consistency of the supplied three-equation system and determine whether its solution is finite or infinite.' },
  { id: 'd24-6b', paperId: 'endterm-dec2024', qno: 'Q6(b)', stageId: 'systems', marks: '6', kind: 'Numerical', prompt: 'Explain partial pivoting and solve the supplied system by Gauss–Jordan elimination.' },
  { id: 'd24-7a', paperId: 'endterm-dec2024', qno: 'Q7(a)', stageId: 'reconstruction', marks: '4', kind: 'Numerical', prompt: 'Construct a linear spline from the supplied data and evaluate it at x=3.' },
  { id: 'd24-7b', paperId: 'endterm-dec2024', qno: 'Q7(b)', stageId: 'systems', marks: '6', kind: 'Numerical', prompt: 'Solve the supplied system using Cholesky factorisation.' },
  { id: 'd24-8a', paperId: 'endterm-dec2024', qno: 'Q8(a)', stageId: 'odes', marks: '4', kind: 'Numerical', prompt: 'Use Picard’s method for y′=x+y, y(0)=1 to compute y(0.2) and compare with the exact value.' },
  { id: 'd24-8b', paperId: 'endterm-dec2024', qno: 'Q8(b)', stageId: 'odes', marks: '6', kind: 'Numerical', prompt: 'Use fourth-order Runge–Kutta for x′=t+x², x(0)=1, h=0.1 to find x(0.2).' },
  { id: 'd24-9a', paperId: 'endterm-dec2024', qno: 'Q9(a)', stageId: 'odes', marks: '4', kind: 'Numerical', prompt: 'Solve y′=x−y² on [0,1] with y(0)=0 using the prescribed IVP method.' },
  { id: 'd24-9b', paperId: 'endterm-dec2024', qno: 'Q9(b)', stageId: 'pdes', marks: '6', kind: 'Numerical', prompt: 'Solve the Laplace equation on the supplied square mesh using the given boundary temperatures.' },

  // December 2025 – January 2026
  { id: 'd25-1a', paperId: 'endterm-dec2025', qno: 'Q1(a)', stageId: 'roots', marks: '5', kind: 'Proof', prompt: 'Explain the rapid convergence of Newton–Raphson by proving quadratic convergence.' },
  { id: 'd25-1b', paperId: 'endterm-dec2025', qno: 'Q1(b)', stageId: 'optimization', marks: '5', kind: 'Numerical', prompt: 'Maximise the given two-variable concave quadratic using Newton’s method to tolerance 0.05.' },
  { id: 'd25-1c', paperId: 'endterm-dec2025', qno: 'Q1(c)', stageId: 'integration', marks: '5', kind: 'Numerical', prompt: 'Evaluate ∫₋₂²e^(−x²)dx using three-point Gaussian quadrature.' },
  { id: 'd25-1d', paperId: 'endterm-dec2025', qno: 'Q1(d)', stageId: 'reconstruction', marks: '5', kind: 'Numerical', prompt: 'Estimate sin(0.15) by Lagrange interpolation from sin(0.1) and sin(0.2), then bound truncation error.' },
  { id: 'd25-1e', paperId: 'endterm-dec2025', qno: 'Q1(e)', stageId: 'systems', marks: '5', kind: 'Theory', prompt: 'Estimate the arithmetic operation count for Gauss elimination and solve the supplied two-equation system.' },
  { id: 'd25-1f', paperId: 'endterm-dec2025', qno: 'Q1(f)', stageId: 'reconstruction', marks: '5', kind: 'Theory', prompt: 'Check whether the supplied piecewise polynomial satisfies the continuity conditions to be a spline.' },
  { id: 'd25-1g', paperId: 'endterm-dec2025', qno: 'Q1(g)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Picard’s method to estimate y(0.20) for y′=x+y+xy, y(0)=1, h=0.05.' },
  { id: 'd25-1h', paperId: 'endterm-dec2025', qno: 'Q1(h)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Modified Euler’s method to find y(0.2) for y′=y+eˣ, y(0)=0, correct to four decimals.' },
  { id: 'd25-2a', paperId: 'endterm-dec2025', qno: 'Q2(a)', stageId: 'reliability', marks: '6', kind: 'Numerical', prompt: 'Reformulate 1−cos(0.1) to avoid loss of significant digits and compare with the given true value.' },
  { id: 'd25-2b', paperId: 'endterm-dec2025', qno: 'Q2(b)', stageId: 'reliability', marks: '4', kind: 'Proof', prompt: 'State Lagrange’s Mean Value Theorem and verify it for the supplied cubic function on [0,3].' },
  { id: 'd25-3', paperId: 'endterm-dec2025', qno: 'Q3 (OR)', stageId: 'optimization', marks: '10', kind: 'Numerical', prompt: 'Run five Nelder–Mead iterations for the given two-variable function and initial simplex.' },
  { id: 'd25-4a', paperId: 'endterm-dec2025', qno: 'Q4(a)', stageId: 'reconstruction', marks: '6.5', kind: 'Proof', prompt: 'Prove the forward-difference identity for sin(ax+b) and arbitrary interval h.' },
  { id: 'd25-4b', paperId: 'endterm-dec2025', qno: 'Q4(b)', stageId: 'reconstruction', marks: '3.5', kind: 'Proof', prompt: 'Find first and second divided differences [a,b] and [a,b,c] for f(x)=1/x².' },
  { id: 'd25-5a', paperId: 'endterm-dec2025', qno: 'Q5(a)', stageId: 'integration', marks: '6', kind: 'Numerical', prompt: 'Find the number of subintervals needed for composite trapezoidal integration of e^(cos x) on [0,π] with error below 0.5×10⁻³.' },
  { id: 'd25-5b', paperId: 'endterm-dec2025', qno: 'Q5(b)', stageId: 'integration', marks: '4', kind: 'Numerical', prompt: 'Use the supplied trapezoidal estimates in Romberg’s method for ∫₀¹1/(1+x)dx and compare with the exact value.' },
  { id: 'd25-6a', paperId: 'endterm-dec2025', qno: 'Q6(a)', stageId: 'systems', marks: '5', kind: 'Proof', prompt: 'Find parameter α values for which the supplied linear system has a unique solution, no solution or infinitely many solutions.' },
  { id: 'd25-6b', paperId: 'endterm-dec2025', qno: 'Q6(b)', stageId: 'eigen', marks: '5', kind: 'Numerical', prompt: 'Find the dominant eigenvalue and eigenvector of the supplied symmetric tridiagonal matrix by the Power Method.' },
  { id: 'd25-7a', paperId: 'endterm-dec2025', qno: 'Q7(a)', stageId: 'reconstruction', marks: '6', kind: 'Numerical', prompt: 'Construct a linear spline from the four supplied data points and evaluate at x=3.' },
  { id: 'd25-7b', paperId: 'endterm-dec2025', qno: 'Q7(b)', stageId: 'systems', marks: '6', kind: 'Numerical', prompt: 'Find the Cholesky factorisation of the supplied symmetric 3×3 matrix.' },
  { id: 'd25-8a', paperId: 'endterm-dec2025', qno: 'Q8(a)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use Taylor’s series for y′=x−y², y(0)=1 to find y(0.1), correct to four decimals, and compare with exact.' },
  { id: 'd25-8b', paperId: 'endterm-dec2025', qno: 'Q8(b)', stageId: 'odes', marks: '5', kind: 'Numerical', prompt: 'Use RK4 for x′=t+x², x(0)=1 to find x(0.2).' },
  { id: 'd25-9', paperId: 'endterm-dec2025', qno: 'Q9 (OR)', stageId: 'odes', marks: '10', kind: 'Numerical', prompt: 'Apply Milne’s method to y′=x−y², y(0)=0, h=0.2; generate the three starting values and corresponding slopes using Picard.' },
];
