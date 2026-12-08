# CalcMethods — Interactive Computational Methods Studio

A 100% client-side, Desmos-inspired interactive learning studio for **Computational Methods & Numerical Analysis** covering all 4 units:

1. **Unit 1 — Errors, Roots & Optimization**: Taylor Series, Rolle's/MVT, IEEE-754 Arithmetic & Catastrophic Cancellation, Bisection, Newton-Raphson, Secant, Golden Section, Steepest Descent, Nelder-Mead.
2. **Unit 2 — Interpolation & Integration**: Polynomial Interpolation Error & Runge's Phenomenon, Finite Differences, Gregory-Newton Forward/Backward, Lagrange & Divided Differences, Trapezoidal, Simpson's 1/3 & 3/8, Romberg Extrapolation, Gaussian Quadrature.
3. **Unit 3 — Linear Systems, Eigenvalues & Splines**: Gauss Elimination with Partial Pivoting, Gauss-Jordan, Doolittle/Crout/Cholesky LU Factorization, Power Method Eigenvector Visualizer, Linear/Quadratic/Natural Cubic & B-Splines.
4. **Unit 4 — ODEs & PDEs**: Picard, Taylor, Euler, Modified Euler (Heun), Classical RK4, Predictor-Corrector (Adams-Bashforth-Moulton & Milne), and Finite Difference PDEs (Heat, Wave, Laplace).

## Key Highlights
- **Arbitrary Equation Solver (`mathjs`)**: Enter any $f(x)$ or $dy/dx = f(x, y)$ with live KaTeX preview, automatic symbolic differentiation, and instant method recommendations.
- **Desmos-Style 60 FPS Canvas**: Click-drag pan, cursor-centered scroll zoom, draggable $x_0$, $[a, b]$, and spline knots, plus one-click **"Break It"** failure-mode labs.
- **Zero-Flicker Local KaTeX**: Bundled directly via npm (`katex`) so formulas and symbols never render as raw LaTeX.
- **Dual Studio Themes**: Euler Ivory Studio (Light default) and Precision Chalkboard (Dark).
- **Zero Backend Required**: All numerical algorithms, symbolic derivatives, and simulations execute locally in the browser at 60 FPS — ideal for **Vercel Free Tier** with zero cold starts and unlimited concurrent students.

## Local Development & Vercel Deployment

```bash
npm install
npm run dev
```

To deploy live on **Vercel**, push this repository to GitHub and import it in Vercel — no environment variables, databases, or backend servers are required.
