export type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4';

export type ExamCategory = 'End-Sem' | 'Mid-Sem' | 'Class Test';

export type QuestionKind = 'Numerical' | 'Theory' | 'Proof';

export interface UnitMeta {
  id: UnitId;
  number: string;
  title: string;
  subtitle: string;
  examFocus: string;
}

export interface UnitSection {
  id: string;
  unitId: UnitId;
  code: string;
  title: string;
  subtitle: string;
}

export interface QuestionBankItem {
  id: string;
  unitId: UnitId;
  sectionId: string;
  paperId: string;
  paperLabel: string;
  examType: ExamCategory;
  qno: string;
  marks: string;
  kind: QuestionKind;
  question: string;
  whatToWrite: string[];
  solutionSteps: string[];
  finalAnswer: string;
}

export const UNIT_METADATA: UnitMeta[] = [
  {
    id: 'unit1',
    number: 'Unit 1',
    title: 'Errors, Root Finding & Optimization',
    subtitle: 'IEEE-754, Cancellation, Taylor/Rolle/LMVT, Bisection, Newton–Raphson, Secant, Golden/Fibonacci, Steepest Descent & Nelder–Mead',
    examFocus: '15–20 marks in End-Sem (Q1 compulsory + Q2/Q3 choice) and 50% of Mid-Term 1',
  },
  {
    id: 'unit2',
    number: 'Unit 2',
    title: 'Interpolation, Splines & Numerical Integration',
    subtitle: 'Finite-Difference Operators, Newton Forward/Backward, Lagrange & Divided Differences, Splines, Trapezoidal/Simpson, Romberg & Gauss Quadrature',
    examFocus: '15–20 marks in End-Sem (Q1 compulsory + Q4/Q5 choice) and 50% of Mid-Term 1',
  },
  {
    id: 'unit3',
    number: 'Unit 3',
    title: 'Linear Systems & Eigenvalues',
    subtitle: 'Rank & Consistency, Gauss Elimination & Partial Pivoting, Gauss–Jordan, Doolittle/Crout LU, Cholesky Factorization & Power Method',
    examFocus: '15–20 marks in End-Sem (Q1 compulsory + Q6/Q7 choice) and 50% of Mid-Term 2',
  },
  {
    id: 'unit4',
    number: 'Unit 4',
    title: 'ODEs & Partial Differential Equations',
    subtitle: 'Picard, Taylor Series, Euler & Modified Euler, RK4, Milne Predictor–Corrector, PDE Classification, Laplace, Poisson & Heat Equations',
    examFocus: '15–20 marks in End-Sem (Q1 compulsory + Q8/Q9 choice) and 50% of Mid-Term 2',
  },
];

export const UNIT_SECTIONS: UnitSection[] = [
  // Unit 1
  {
    id: 'u1-errors',
    unitId: 'unit1',
    code: '1.1',
    title: 'Floating-Point, Errors & Loss of Significance',
    subtitle: 'Absolute/relative/round-off error, IEEE-754 hex decoding, and catastrophic cancellation fixes',
  },
  {
    id: 'u1-theorems',
    unitId: 'unit1',
    code: '1.2',
    title: 'Rolle’s Theorem & Lagrange’s Mean Value Theorem',
    subtitle: 'Theorem statements, verification on intervals, and Rolle-as-special-case proofs',
  },
  {
    id: 'u1-roots',
    unitId: 'unit1',
    code: '1.3',
    title: 'Root Finding (Bisection, Newton–Raphson, Secant)',
    subtitle: 'Step-count bounds, root iterations, convergence rate proofs, and stability',
  },
  {
    id: 'u1-opt',
    unitId: 'unit1',
    code: '1.4',
    title: 'Unconstrained Optimization (1D & Multivariable)',
    subtitle: 'Golden Section, Fibonacci Search, Steepest Descent, Multivariate Newton, and Nelder–Mead',
  },

  // Unit 2
  {
    id: 'u2-operators',
    unitId: 'unit2',
    code: '2.1',
    title: 'Finite-Difference Operators & Missing Terms',
    subtitle: 'Operator proofs ($\\Delta, \\nabla, E, \\delta$), $\\Delta^n$ of polynomials/trig, and missing table entries',
  },
  {
    id: 'u2-interp',
    unitId: 'unit2',
    code: '2.2',
    title: 'Interpolation (Newton Forward/Backward, Lagrange, Divided Diff)',
    subtitle: 'Equal-spacing tables, error bounds, unequal-spacing polynomials, and partial-fraction Lagrange',
  },
  {
    id: 'u2-splines',
    unitId: 'unit2',
    code: '2.3',
    title: 'Spline Interpolation (Linear & Cubic Splines)',
    subtitle: 'Piecewise linear splines, cubic spline continuity conditions, and spline verification',
  },
  {
    id: 'u2-integration',
    unitId: 'unit2',
    code: '2.4',
    title: 'Numerical Integration, Romberg & Gaussian Quadrature',
    subtitle: 'Trapezoidal error bounds, Simpson 1/3 & 3/8 rules, Romberg extrapolation, and 1–4 point Gauss rules',
  },

  // Unit 3
  {
    id: 'u3-consistency',
    unitId: 'unit3',
    code: '3.1',
    title: 'Consistency, Rank & Pivoting Theory',
    subtitle: 'Parameter conditions for unique/no/infinite solutions, operation counts, and partial vs. complete pivoting',
  },
  {
    id: 'u3-direct',
    unitId: 'unit3',
    code: '3.2',
    title: 'Gauss Elimination & Gauss–Jordan',
    subtitle: 'Solving $Ax = b$ with/without partial pivoting, 5-digit round-off analysis, and Gauss–Jordan',
  },
  {
    id: 'u3-factorization',
    unitId: 'unit3',
    code: '3.3',
    title: 'LU (Doolittle/Crout) & Cholesky Factorization',
    subtitle: 'Matrix decomposition conditions, $A = LU$, and symmetric $A = LL^T$ Cholesky factorization',
  },
  {
    id: 'u3-eigen',
    unitId: 'unit3',
    code: '3.4',
    title: 'Eigenvalues & Power Method',
    subtitle: 'Eigenvalue properties and finding the dominant eigenvalue/eigenvector iteratively',
  },

  // Unit 4
  {
    id: 'u4-ode-single',
    unitId: 'unit4',
    code: '4.1',
    title: 'Single-Step ODE Solvers (Picard, Taylor, Euler, Modified Euler)',
    subtitle: 'Successive approximations, Taylor series expansions, Euler, and Heun/Modified Euler',
  },
  {
    id: 'u4-ode-rk-milne',
    unitId: 'unit4',
    code: '4.2',
    title: 'RK4 & Multi-Step ODEs (Milne’s Method)',
    subtitle: 'Classical 4th-order Runge–Kutta ($k_1$–$k_4$) and Milne predictor–corrector',
  },
  {
    id: 'u4-pde',
    unitId: 'unit4',
    code: '4.3',
    title: 'PDE Classification & Finite-Difference Grids',
    subtitle: 'Elliptic/Parabolic/Hyperbolic ($B^2-4AC$), Laplace 5-point mesh, Poisson, and Explicit Heat PDE',
  },
];
