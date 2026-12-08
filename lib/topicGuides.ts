import type { WorkedProblem } from './methodsData';

export interface VideoResource {
  title: string;
  channel: string;
  tag: string;
  youtubeId?: string;
  searchUrl: string;
}

export interface TopicGuide {
  plainEnglish: string;
  examSteps: string[];
  videos: VideoResource[];
  extraPyqs: WorkedProblem[];
}

export const TOPIC_GUIDES: Record<string, TopicGuide> = {
  'taylor-rolle-mvt': {
    plainEnglish:
      "Imagine trying to sketch a curvy roller-coaster track when you can only draw flat polynomials ($1, x, x^2, x^3$). **Taylor's Theorem** builds the best possible polynomial around a chosen point $a$ by matching the height, slope, curve bend, and higher derivatives at $a$. **Rolle's Theorem** and the **Mean Value Theorem** are the two rules proving that if a smooth curve starts and ends at the same height, it must flatten out ($f'(c)=0$) somewhere in between — which is how examiners ask you to bound the leftover error $R_n(x)$.",
    examSteps: [
      'State the two continuity/differentiability conditions first: $f$ must be continuous on closed $[a, b]$ and differentiable on open $(a, b)$.',
      'For **Rolle’s Theorem**, verify $f(a) = f(b)$, then solve $f\'(c) = 0$ and confirm $c$ lies strictly inside $(a, b)$.',
      'For **Taylor Series**, make a neat table of $f(a), f\'(a), f\'\'(a), f\'\'\'(a)$, plug into $\\sum \\frac{f^{(k)}(a)}{k!}(x-a)^k$, and bound $|R_n(x)|$ using the maximum of $|f^{(n+1)}(\\xi)|$ on the interval.',
    ],
    videos: [
      {
        title: 'Taylor series | Essence of calculus',
        channel: '3Blue1Brown',
        tag: 'Visual Intuition',
        youtubeId: '3d6DsjIBzJ4',
        searchUrl: 'https://www.youtube.com/results?search_query=Taylor+series+Rolle+theorem+numerical+methods',
      },
      {
        title: "Rolle's & Mean Value Theorem Solved Exam Questions",
        channel: 'YouTube Search',
        tag: 'Exam Practice',
        searchUrl: 'https://www.youtube.com/results?search_query=Rolle+theorem+Lagrange+mean+value+theorem+engineering+mathematics',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '2.5 Marks (Oct 2024 Mid-Sem)',
        question:
          "State Rolle's Theorem and Lagrange's Mean Value Theorem (LMVT). Show that Rolle's theorem is a special case of LMVT.",
        solutionSteps: [
          "**LMVT**: If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$, there exists $c \\in (a,b)$ such that $f'(c) = \\frac{f(b)-f(a)}{b-a}$.",
          "**Special Case**: Set $f(a) = f(b)$ in LMVT. Then the numerator $f(b) - f(a) = 0$.",
          "Hence $f'(c) = \\frac{0}{b-a} = 0$, which is exactly the conclusion of **Rolle's Theorem**.",
        ],
        finalAnswer: "Setting $f(a)=f(b)$ in LMVT yields $f'(c)=0$ (Rolle's Theorem)",
      },
      {
        difficulty: 'Standard',
        marks: '2.5 Marks (Sep 2025 Mid-Sem)',
        question: "Verify Rolle's Theorem for $f(x) = \\frac{\\sin x}{e^x}$ on $[0, \\pi]$.",
        solutionSteps: [
          '$f(x) = e^{-x}\\sin x$ is continuous on $[0, \\pi]$ and differentiable on $(0, \\pi)$.',
          'Check endpoints: $f(0) = 0$ and $f(\\pi) = e^{-\\pi}\\sin(\\pi) = 0$, so $f(0) = f(\\pi)$.',
          "Differentiate: $f'(x) = e^{-x}(\\cos x - \\sin x) = 0 \\implies \\tan x = 1 \\implies c = \\frac{\\pi}{4} \\in (0, \\pi)$.",
        ],
        finalAnswer: 'Verified at $c = \\frac{\\pi}{4} \\in (0, \\pi)$',
      },
    ],
  },

  'ieee754-errors': {
    plainEnglish:
      "Computers cannot store infinite decimals like $\\pi = 3.14159265\\dots$ — they store numbers in fixed binary boxes (**IEEE-754**: 1 sign bit, 8 exponent bits, 23 fraction bits). Every time a number gets rounded to fit, a tiny error creeps in. Usually it's harmless, **except** when you subtract two numbers that are almost identical (like $1 - \\cos(0.001)$): the accurate leading digits cancel out and leave behind pure rounding garbage. That disaster is called **catastrophic cancellation**, and examiners love asking you to fix it with algebra.",
    examSteps: [
      'Write all three definitions cleanly: $E_a = |x_{\\text{true}} - x_{\\text{approx}}|$, $E_r = E_a / |x_{\\text{true}}|$, and $E_p = E_r \\times 100\\%$.',
      'For **Hex-to-Decimal IEEE-754**, convert hex to 32-bit binary, split **1 bit Sign**, **8 bits Exponent** (subtract bias $127$), and **23 bits Mantissa** (add implicit leading $1.$).',
      'For **Loss of Significance**, multiply by a conjugate (for $\\sqrt{a}-\\sqrt{b}$) or use $1 - \\cos x = 2\\sin^2(x/2)$ so subtraction disappears.',
    ],
    videos: [
      {
        title: 'IEEE-754 Floating Point & Loss of Significance',
        channel: 'YouTube Search',
        tag: 'Exam Walkthrough',
        searchUrl: 'https://www.youtube.com/results?search_query=IEEE+754+single+precision+numerical+methods+errors',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2024 End-Sem)',
        question:
          'Find the value of $f(x) = 1 - \\cos x$ at $x = 0.1$. Modify the expression so loss of significant digits is avoided and verify against $0.4996 \\times 10^{-2}$.',
        solutionSteps: [
          'In 4-digit arithmetic: $\\cos(0.1\\text{ rad}) \\approx 0.9950$, so direct $1 - 0.9950 = 0.0050$ loses leading digits.',
          'Reformulate using half-angle identity: $1 - \\cos x = 2\\sin^2(x/2)$.',
          'At $x = 0.1$: $2\\sin^2(0.05) = 2(0.049979)^2 = 0.0049958 \\approx 0.4996 \\times 10^{-2}$.',
        ],
        finalAnswer: '$2\\sin^2(0.05) = 0.4996 \\times 10^{-2}$',
      },
      {
        difficulty: 'Core',
        marks: '2.5 Marks (Dec 2024 End-Sem)',
        question: 'Determine the decimal number corresponding to the 32-bit IEEE-754 word $[\\text{45DE4000}]_{16}$.',
        solutionSteps: [
          'Convert hex to binary: `0100 0101 1101 1110 0100 0000 0000 0000`.',
          'Sign bit $= 0$ (positive). Exponent $= 10001011_2 = 139 \\implies e = 139 - 127 = 12$.',
          'Mantissa $= 1.101111001_2 = 1 + 0.5 + 0.125 + 0.0625 + 0.03125 + 0.015625 + 0.001953125 = 1.736328125$.',
          'Value $= +1.736328125 \\times 2^{12} = 7112.0$.',
        ],
        finalAnswer: '$7112.0$',
      },
    ],
  },

  bisection: {
    plainEnglish:
      'Think of guessing a number between 1 and 100 by always checking the exact middle. In **Bisection**, you start with two points $a$ and $b$ where the curve is **below zero** at one end and **above zero** at the other ($f(a)\\cdot f(b) < 0$). Because a continuous line cannot jump across the $x$-axis without touching it, a root MUST lie inside $[a, b]$. Check the midpoint $x_m = (a+b)/2$, keep whichever half still has opposite signs, and repeat.',
    examSteps: [
      'Find $a$ and $b$ such that $f(a)$ and $f(b)$ have **opposite signs** ($f(a)\\cdot f(b) < 0$), and write this check explicitly.',
      'If asked "how many steps needed", immediately apply $n \\ge \\frac{\\ln(b-a) - \\ln(\\varepsilon)}{\\ln 2}$ and round **up**.',
      'Draw a clean 6-column table: `Iter (n) | a | b | x_m = (a+b)/2 | f(x_m) | New Bracket`. Keep 4–5 decimal places.',
    ],
    videos: [
      {
        title: 'Bisection Method | Numerical Methods',
        channel: 'Dr. Gajendra Purohit',
        tag: 'Full Concept + Examples',
        youtubeId: '3j0c_FhOt5U',
        searchUrl: 'https://www.youtube.com/results?search_query=Bisection+method+Gajendra+Purohit',
      },
      {
        title: '15+ Solved Examples of Bisection Method',
        channel: 'Dr. Harish Garg',
        tag: 'Practice Problems',
        youtubeId: 'iSkxy13h6NQ',
        searchUrl: 'https://www.youtube.com/results?search_query=Bisection+method+Harish+Garg',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Core',
        marks: '2.5 Marks (Nov 2024 Supp Mid-Sem)',
        question:
          'How many steps of the Bisection method are needed to find a root of $x e^x = 1$ in $[0, 1]$ with error less than $10^{-3}$?',
        solutionSteps: [
          'Given $[a, b] = [0, 1] \\implies b - a = 1$, tolerance $\\varepsilon = 10^{-3}$.',
          'Apply bound: $n \\ge \\frac{\\ln(1) - \\ln(10^{-3})}{\\ln 2} = \\frac{6.907755}{0.693147} = 9.9657$.',
          'Rounding up to the next integer gives $n = 10$ iterations.',
        ],
        finalAnswer: '$n = 10$ steps (for $\\varepsilon = 10^{-4}$, $n = 14$ steps)',
      },
    ],
  },

  'newton-raphson': {
    plainEnglish:
      "Instead of blindly cutting intervals in half, **Newton-Raphson** looks at the **slope** (tangent line) at your current guess $x_n$ and rides that straight tangent line down to where it hits the $x$-axis ($x_{n+1}$). Near a simple root, it is shockingly fast — the number of accurate decimal digits roughly **doubles** every single step! Just watch out: if your guess lands on a flat hill or valley ($f'(x_n) = 0$), the tangent runs parallel to the $x$-axis and divides by zero.",
    examSteps: [
      'Write $f(x)$ and carefully differentiate $f\'(x)$ **before** starting calculations (switch calculator to **RAD** if trig functions appear!).',
      'Write the iteration formula: $x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$. (For $N^{1/k}$ roots, convert to $f(x) = x^k - N = 0$ first!).',
      'Pick $x_0$ where $f(x_0)$ is close to $0$ and $f\'(x_0) \\ne 0$, then show a clean table `[n | x_n | f(x_n) | f\'(x_n) | x_{n+1}]` until consecutive values match to desired decimals.',
    ],
    videos: [
      {
        title: 'Order of Convergence: Newton-Raphson Method',
        channel: 'Dr. Harish Garg',
        tag: 'Exam Proof ($p=2$)',
        youtubeId: 'WDrkNWMpiyQ',
        searchUrl: 'https://www.youtube.com/results?search_query=Newton+Raphson+method+Gajendra+Purohit',
      },
      {
        title: "Newton's Method Visualized",
        channel: '3Blue1Brown',
        tag: 'Visual Intuition',
        youtubeId: '-RdOwhmqP5s',
        searchUrl: 'https://www.youtube.com/results?search_query=Newton+Raphson+method+visual',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '2.5 Marks (Jan 2024 End-Sem)',
        question: 'Derive the Newton-Raphson iterative formula for evaluating the reciprocal $1/N$ without division.',
        solutionSteps: [
          'Set $x = 1/N \\implies f(x) = \\frac{1}{x} - N = 0$.',
          "Compute derivative: $f'(x) = -\\frac{1}{x^2}$.",
          'Substitute into Newton formula: $x_{n+1} = x_n - \\frac{1/x_n - N}{-1/x_n^2} = x_n + x_n - N x_n^2 = x_n(2 - N x_n)$.',
        ],
        finalAnswer: '$x_{n+1} = x_n(2 - N x_n)$',
      },
      {
        difficulty: 'Standard',
        marks: '5 Marks (Nov 2024 Supp Mid-Sem)',
        question: 'Find the real root of $\\cos x - x e^x = 0$ in $[0, 1]$ correct to 4 decimal places using Newton-Raphson.',
        solutionSteps: [
          'Note: use **RADIANS**! $f(x) = \\cos x - x e^x$, $f\'(x) = -\\sin x - (x + 1)e^x$.',
          'Start at $x_0 = 0.5$: $f(0.5) = 0.87758 - 0.82436 = 0.05322$, $f\'(0.5) = -0.47943 - 2.47308 = -2.95251$.',
          '$x_1 = 0.5 - \\frac{0.05322}{-2.95251} = 0.51803$.',
          '$x_2 = 0.51776$, $x_3 = 0.51776$ (converged to 4 decimal places).',
        ],
        finalAnswer: '$x \\approx 0.5178$',
      },
    ],
  },

  secant: {
    plainEnglish:
      "What if $f'(x)$ is horrible to differentiate, or you don't want to do calculus at all? **Secant Method** replaces Newton's tangent line with a straight chord connecting your **last two points** $(x_{n-1}, f(x_{n-1}))$ and $(x_n, f(x_n))$. You extend that chord until it hits the $x$-axis to get $x_{n+1}$. It only needs **one** new function evaluation per step and converges almost as fast as Newton ($p \\approx 1.618$).",
    examSteps: [
      'Write the two starting guesses $x_0, x_1$ and compute $f(x_0), f(x_1)$ (remember: unlike Bisection/Regula Falsi, $f(x_0)$ and $f(x_1)$ do NOT need opposite signs!).',
      'Use the formula $x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}$ (or symmetric form $\\frac{x_{n-1}f(x_n) - x_n f(x_{n-1})}{f(x_n) - f(x_{n-1})}$).',
      'Always drop the **oldest** point ($x_{n-1} \\leftarrow x_n, x_n \\leftarrow x_{n+1}$), regardless of sign.',
    ],
    videos: [
      {
        title: 'Secant Method Concept, Convergence & Solved Examples',
        channel: 'YouTube Search',
        tag: 'Full Walkthrough',
        searchUrl: 'https://www.youtube.com/results?search_query=Secant+method+numerical+methods+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '3 Marks (Dec 2024 End-Sem)',
        question: 'Using Secant method find the root of $x \\sin x - 3\\cos x = 0$ in $(0.0, 1.8)$ accurate to 2 decimal places.',
        solutionSteps: [
          'Use **RADIANS**. $f(0) = -3.0000$; $f(1.8) = 1.8\\sin(1.8) - 3\\cos(1.8) = 1.7529 + 0.6816 = 2.4345$.',
          '$x_2 = 1.8 - 2.4345\\frac{1.8 - 0}{2.4345 - (-3)} = 0.9937$, $f(0.9937) = -0.8058$.',
          '$x_3 = 0.9937 - (-0.8058)\\frac{0.9937 - 1.8}{-0.8058 - 2.4345} = 1.1943$, $f(1.1943) = 0.0080$.',
          '$x_4 = 1.1943 - 0.0080\\frac{1.1943 - 0.9937}{0.0080 - (-0.8058)} = 1.1923$.',
        ],
        finalAnswer: '$x \\approx 1.19$',
      },
    ],
  },

  'optimization-unconstrained': {
    plainEnglish:
      "Root finding finds where $f(x) = 0$; **Optimization** finds the bottom of a valley (minimum) or top of a hill (maximum). For 1D valleys, **Golden Section / Fibonacci Search** shrinks the bracket using the Golden Ratio ($0.618$) so one probe point is always recycled. In 2D or 3D, **Steepest Descent** checks the local slope vector $\\nabla f$ and walks straight downhill until the slope along that ray hits zero — creating sharp $90^\\circ$ zig-zags. **Nelder-Mead** skips derivatives completely by flipping and shrinking a triangle downhill.",
    examSteps: [
      '**1D Fibonacci ($n$ evals)**: List $F_1=1, F_2=1, F_3=2, F_4=3, F_5=5\\dots$; at step 1 use $d_1 = \\frac{F_{n-1}}{F_{n+1}}(b-a)$ (or exact convention in notes), place $x_1 = a+d_1, x_2 = b-d_1$, compare $f(x_1)$ vs $f(x_2)$, and discard the higher-value side (for minimization).',
      '**1D Golden Section**: Use $\\tau = 0.6180$, $x_1 = b - \\tau(b-a)$, $x_2 = a + \\tau(b-a)$.',
      '**2D Steepest Descent**: Compute gradient $\\nabla f(X_k)$, write ray $X(\\alpha) = X_k - \\alpha \\nabla f(X_k)$, plug into $f$, solve $\\frac{df}{d\\alpha} = 0$ for $\\alpha_k$, then compute $X_{k+1}$.',
    ],
    videos: [
      {
        title: 'Fibonacci Search, Golden Section & Steepest Descent',
        channel: 'YouTube Search',
        tag: 'Optimization Playlist',
        searchUrl: 'https://www.youtube.com/results?search_query=Fibonacci+search+Golden+section+Steepest+descent+numerical+methods',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Feb 2023 End-Sem & Nov 2024 Supp)',
        question:
          'Find the minimum value of $f(x_1, x_2) = x_1 - x_2 + 2x_1^2 + 2x_1 x_2 + x_2^2$ using Steepest Descent (2 iterations) starting at $X_0 = (0, 0)^T$.',
        solutionSteps: [
          'Gradient: $\\nabla f = [1 + 4x_1 + 2x_2, -1 + 2x_1 + 2x_2]^T$. At $X_0=(0,0)^T$, $\\nabla f_0 = [1, -1]^T$.',
          'Search ray: $X_1(\\alpha) = (0 - \\alpha, 0 + \\alpha) = (-\\alpha, \\alpha)^T$.',
          'Substitute into $f$: $f(\\alpha) = -\\alpha - \\alpha + 2\\alpha^2 - 2\\alpha^2 + \\alpha^2 = \\alpha^2 - 2\\alpha$.',
          'Set $df/d\\alpha = 2\\alpha - 2 = 0 \\implies \\alpha_0 = 1$, so $X_1 = (-1, 1)^T$ with $f(X_1) = -1$.',
        ],
        finalAnswer: '$X_1 = (-1, 1)^T$, $f = -1$ (converges toward $X^* = (-1, 1.5)^T, f^* = -1.25$)',
      },
    ],
  },

  'interp-error-runge': {
    plainEnglish:
      'Suppose you only know a function at 5 or 6 measured points and want a smooth formula passing through all of them. **Interpolation** builds that polynomial $P_n(x)$. Beginners often assume "more points = better curve" — **Runge’s Phenomenon** proves that false! Forcing a single high-degree polynomial through evenly spaced points causes huge wild wiggles at the left and right edges. The cure is either clustering points near edges (**Chebyshev nodes**) or switching to piecewise **Splines**.',
    examSteps: [
      'Recall the **Uniqueness Theorem**: there is only ONE polynomial of degree $\\le n$ passing through $n+1$ distinct points.',
      'Write the remainder error formula: $f(x) - P_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!} \\prod_{i=0}^n (x - x_i)$.',
      'For **Linear Interpolation error** on $[x_0, x_1]$ of width $h$: remember the shortcut bound $|E_1(x)| \\le \\frac{h^2}{8} \\max|f\'\'(\\xi)|$.',
    ],
    videos: [
      {
        title: "Polynomial Interpolation Error & Runge's Phenomenon",
        channel: 'YouTube Search',
        tag: 'Visual Guide',
        searchUrl: 'https://www.youtube.com/results?search_query=Runge+phenomenon+polynomial+interpolation+error+numerical+analysis',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2024 End-Sem)',
        question:
          "Explain error estimation in Newton-Gregory Forward interpolation. Prove that $|u(u-1)| \\le \\frac{1}{4}$ (or the polynomial factor bound) when $|x - x_0| < h$.",
        solutionSteps: [
          'Write forward error term: $R_n(x) = \\frac{u(u-1)\\cdots(u-n)}{(n+1)!} h^{n+1} f^{(n+1)}(\\xi)$, where $u = \\frac{x - x_0}{h}$.',
          'For linear interpolation ($n=1$) when $|x - x_0| < h$, we have $0 < u < 1$.',
          'Maximize $g(u) = |u(u-1)| = u - u^2$ on $[0, 1]$: $g\'(u) = 1 - 2u = 0 \\implies u = \\frac{1}{2}$, giving $\\max |u(u-1)| = \\frac{1}{4}$.',
        ],
        finalAnswer: 'Max linear bound $|R_1(x)| \\le \\frac{h^2}{8}\\max|f\'\'(\\xi)|$',
      },
    ],
  },

  'newton-forward-backward': {
    plainEnglish:
      'When your $x$-values go up by the **exact same step $h$** (like $x = 10, 20, 30, 40$), building a difference table lets you interpolate fast without solving huge linear equations. Subtract each $y$ from the one below it to get $\\Delta y$, repeat to get $\\Delta^2 y, \\Delta^3 y$. If the $x$ you want is near the **top** of the table, use **Newton Forward** (top diagonal). If it is near the **bottom**, use **Newton Backward** (bottom diagonal).',
    examSteps: [
      'Verify that $h = x_{i+1} - x_i$ is **constant** across the table.',
      'Build the difference table carefully (bottom minus top: $\\Delta y_i = y_{i+1} - y_i$).',
      'Near start of table: set $u = \\frac{x - x_0}{h}$ and use **minus** factors $u(u-1), u(u-1)(u-2)$ with the **top diagonal** ($y_0, \\Delta y_0, \\Delta^2 y_0$).',
      'Near end of table: set $v = \\frac{x - x_n}{h}$ (usually negative) and use **plus** factors $v(v+1), v(v+1)(v+2)$ with the **bottom diagonal** ($y_n, \\nabla y_n, \\nabla^2 y_n$).',
    ],
    videos: [
      {
        title: 'Newton Forward & Backward Interpolation',
        channel: 'YouTube Search',
        tag: 'Exam Method',
        searchUrl: 'https://www.youtube.com/results?search_query=Newton+forward+backward+interpolation+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Oct 2024 Mid-Sem)',
        question: 'Given $x = [0, 1, 2, 3]$ and $f(x) = [5, 6, 3, 14]$, find $f(0.5)$ using Newton Forward interpolation.',
        solutionSteps: [
          'Step $h = 1$, $x_0 = 0 \\implies u = (0.5 - 0)/1 = 0.5$.',
          'Forward differences from top: $y_0 = 5$, $\\Delta y_0 = 6 - 5 = 1$, $\\Delta^2 y_0 = (3 - 6) - 1 = -4$, $\\Delta^3 y_0 = (14 - 3) - (-3) - (-4) = 18$.',
          '$f(0.5) = 5 + 0.5(1) + \\frac{0.5(-0.5)}{2}(-4) + \\frac{0.5(-0.5)(-1.5)}{6}(18) = 5 + 0.5 + 0.5 + 1.125 = 7.125$.',
        ],
        finalAnswer: '$f(0.5) = 7.125$',
      },
      {
        difficulty: 'Core',
        marks: '2.5 Marks (Sep 2025 Mid-Sem)',
        question: 'Evaluate $\\Delta^3[(1 - x)(1 - 2x)(1 - 3x)]$ with interval of differencing $h = 1$ (and compare when $h = 2$).',
        solutionSteps: [
          'Leading term of polynomial: $(-1)(-2)(-3)x^3 = -6x^3$, so $a_3 = -6$, $n = 3$.',
          'Using $\\Delta^n[a_n x^n] = a_n n! h^n$: for $h = 1$, $\\Delta^3 = (-6)(6)(1)^3 = -36$.',
          'For $h = 2$ (Nov 2024 Supp): $\\Delta^3 = (-6)(6)(2)^3 = -288$.',
        ],
        finalAnswer: '$-36$ (for $h=1$), $-288$ (for $h=2$)',
      },
    ],
  },

  'lagrange-divided-difference': {
    plainEnglish:
      'In real experiments, $x$-values are rarely evenly spaced (e.g. $x = 5, 7, 11, 13, 17$). When $h$ is unequal, Gregory-Newton cannot be used. **Lagrange Interpolation** creates one mini-curve $L_i(x)$ per data point that turns ON ($=1$) at its own $x_i$ and OFF ($=0$) at every other $x_j$, then adds them up. **Newton Divided Differences** builds a slope-like table dividing by $(x_{i+k} - x_i)$ so you can easily add new points later without restarting.',
    examSteps: [
      'Check spacing: if $x_{i+1} - x_i$ varies, **must** use Lagrange or Divided Differences.',
      'For **Lagrange**: write each fraction $L_i(x) = \\prod_{j \\ne i}\\frac{x - x_j}{x_i - x_j}$ carefully, keeping track of negative signs in denominators.',
      'For **Divided Differences**: remember the denominator in column $k$ spans $k$ steps ($x_{i+k} - x_i$), NOT adjacent $(x_{i+1} - x_i)$!',
    ],
    videos: [
      {
        title: "Lagrange Interpolation & Newton's Divided Difference",
        channel: 'Dr. Gajendra Purohit',
        tag: 'Full Lecture',
        youtubeId: 'zdyUwzOm1zw',
        searchUrl: 'https://www.youtube.com/results?search_query=Lagrange+interpolation+Newton+divided+difference+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Oct 2024 Mid-Sem)',
        question:
          'Given $f(5)=150, f(7)=392, f(11)=1452, f(13)=2366, f(17)=5202$, find $f(9)$ using Newton’s Divided Difference formula.',
        solutionSteps: [
          '1st div diff: $f[5,7]=121$, $f[7,11]=265$, $f[11,13]=457$, $f[13,17]=709$.',
          '2nd div diff: $f[5,7,11]=\\frac{265-121}{11-5}=24$, $f[7,11,13]=32$, $f[11,13,17]=42$.',
          '3rd div diff: $f[5,7,11,13]=\\frac{32-24}{13-5}=1$, $f[7,11,13,17]=1$. (4th div diff $= 0$).',
          '$f(9) = 150 + (9-5)(121) + (9-5)(9-7)(24) + (9-5)(9-7)(9-11)(1) = 150 + 484 + 192 - 16 = 810$.',
        ],
        finalAnswer: '$f(9) = 810$',
      },
      {
        difficulty: 'Challenge',
        marks: '5 Marks (Sep 2025 Mid-Sem)',
        question: 'Use Lagrange’s formula to express $\\frac{3x^2 + x + 1}{(x-1)(x-2)(x-3)}$ as a sum of partial fractions.',
        solutionSteps: [
          'Let $P(x) = 3x^2 + x + 1$ and nodes $x_0=1, x_1=2, x_2=3$.',
          'Compute $P(1) = 5$, $P(2) = 15$, $P(3) = 31$.',
          'Write $P(x) = 5\\frac{(x-2)(x-3)}{(1-2)(1-3)} + 15\\frac{(x-1)(x-3)}{(2-1)(2-3)} + 31\\frac{(x-1)(x-2)}{(3-1)(3-2)}$.',
          'Divide both sides by $(x-1)(x-2)(x-3)$: $\\frac{5/2}{x-1} - \\frac{15}{x-2} + \\frac{31/2}{x-3}$.',
        ],
        finalAnswer: '$\\frac{5}{2(x-1)} - \\frac{15}{x-2} + \\frac{31}{2(x-3)}$',
      },
    ],
  },

  'newton-cotes': {
    plainEnglish:
      'Integration is just finding the **area under a curve**. When an integral cannot be solved analytically (like $\\int e^{-x^2} dx$), we slice $[a, b]$ into $n$ vertical strips of width $h = (b-a)/n$. **Trapezoidal** connects strip tops with straight lines. **Simpson 1/3** fits smooth parabolas across pairs of strips (so $n$ MUST be even!). **Simpson 3/8** fits cubics across groups of 3 strips (so $n$ MUST be a multiple of 3).',
    examSteps: [
      'Compute $h = \\frac{b - a}{n}$ and make a clear table of $x_0, x_1, \\dots, x_n$ and $y_0, y_1, \\dots, y_n$ (4+ decimals).',
      'Check $n$: **Simpson 1/3 needs even $n$**; **Simpson 3/8 needs $n$ divisible by 3**.',
      'Apply weights carefully: Trapezoidal (`1, 2, 2, ..., 2, 1` × $h/2$), Simpson 1/3 (`1, 4, 2, 4, ..., 1` × $h/3$), Simpson 3/8 (`1, 3, 3, 2, 3, 3, ..., 1` × $3h/8$).',
    ],
    videos: [
      {
        title: "Numerical Integration by Simpson's 1/3 Rule",
        channel: 'Dr. Gajendra Purohit',
        tag: 'Full Walkthrough',
        youtubeId: 'aRG7-BPpIac',
        searchUrl: 'https://www.youtube.com/results?search_query=Trapezoidal+Simpson+1/3+3/8+Gajendra+Purohit',
      },
      {
        title: "Simpson's 3/8 Rule Solved Example",
        channel: 'Study Buddy',
        tag: 'Worked Problem',
        youtubeId: 'k-FKz95-jg8',
        searchUrl: 'https://www.youtube.com/results?search_query=Simpsons+3/8+rule+numerical+integration',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Nov 2024 Supp & Assignment 2)',
        question: 'Evaluate $\\int_0^6 \\frac{dx}{1 + x^2}$ using (i) Trapezoidal, (ii) Simpson 1/3, and (iii) Simpson 3/8 with $n = 6$ ($h = 1$).',
        solutionSteps: [
          'Ordinates at $x=0..6$: $y_0=1, y_1=0.5, y_2=0.2, y_3=0.1, y_4=0.0588, y_5=0.0385, y_6=0.0270$.',
          'Trapezoidal: $\\frac{1}{2}[1 + 0.0270 + 2(0.5 + 0.2 + 0.1 + 0.0588 + 0.0385)] = 1.4108$.',
          'Simpson 1/3: $\\frac{1}{3}[(1 + 0.0270) + 4(0.5 + 0.1 + 0.0385) + 2(0.2 + 0.0588)] = 1.3662$.',
          'Simpson 3/8: $\\frac{3(1)}{8}[(1 + 0.0270) + 3(0.5 + 0.2 + 0.0588 + 0.0385) + 2(0.1)] = 1.3571$.',
        ],
        finalAnswer: 'Trap: $1.4108$, S1/3: $1.3662$, S3/8: $1.3571$ (Exact $\\arctan 6 = 1.4056$)',
      },
    ],
  },

  romberg: {
    plainEnglish:
      'Think of **Romberg Integration** as turning cheap Trapezoidal estimates into ultra-high precision answers. You compute the Trapezoidal rule 3 times by cutting the step size in half ($h$, $h/2$, $h/4$). Because we know the exact math formula for the Trapezoidal error ($c_1 h^2 + c_2 h^4 + \\dots$), combining consecutive rows with $\\frac{4^k R_{\\text{fine}} - R_{\\text{coarse}}}{4^k - 1}$ cancels out the error terms one by one!',
    examSteps: [
      'Column 0 ($k=0$): Compute Composite Trapezoidal rule for $h, h/2, h/4$ to get $R(0,0), R(1,0), R(2,0)$.',
      'Column 1 ($k=1$): Combine pairs using $\\frac{4 R(j,0) - R(j-1,0)}{3}$.',
      'Column 2 ($k=2$): Combine pairs using $\\frac{16 R(j,1) - R(j-1,1)}{15}$ (note $4^2 - 1 = 15$, NOT $3$!).',
    ],
    videos: [
      {
        title: 'Romberg Integration Method & Richardson Extrapolation',
        channel: 'YouTube Search',
        tag: 'Step-by-Step',
        searchUrl: 'https://www.youtube.com/results?search_query=Romberg+integration+method+numerical+analysis+solved+example',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Sep 2025 Mid-Sem)',
        question: 'Evaluate $\\int_0^1 \\frac{dx}{1 + x}$ correct to 3 decimal places using Romberg’s method.',
        solutionSteps: [
          'For $h=0.5$: $R(0,0) = 0.25[1 + 2(0.6667) + 0.5] = 0.7083$.',
          'For $h=0.25$: $R(1,0) = 0.125[1 + 2(0.8 + 0.6667 + 0.5714) + 0.5] = 0.6970$.',
          'For $h=0.125$: $R(2,0) = 0.6941$.',
          '$R(1,1) = \\frac{4(0.6970) - 0.7083}{3} = 0.6932$, $R(2,1) = \\frac{4(0.6941) - 0.6970}{3} = 0.6931$, $R(2,2) = 0.6931$.',
        ],
        finalAnswer: '$0.6931$ (Exact $\\ln 2 = 0.69315$)',
      },
    ],
  },

  'gaussian-quadrature': {
    plainEnglish:
      'Trapezoidal and Simpson rules force you to sample at **evenly spaced** points (including both endpoints). **Gaussian Quadrature** asks: "What if we are free to pick the smartest $x$-positions AND weights?" By choosing special symmetric points inside $[-1, 1]$ (the roots of Legendre polynomials, like $\\pm 1/\\sqrt{3}$), just **2 points** integrate ANY cubic polynomial with zero error! If your integral is on $[a, b]$ instead of $[-1, 1]$, you first stretch/shift $x$ onto $[-1, 1]$.',
    examSteps: [
      'If limits are NOT $[-1, 1]$, substitute $x = \\frac{b-a}{2}t + \\frac{a+b}{2}$ and $dx = \\frac{b-a}{2}\\,dt$.',
      'Memorize 2-point constants: $t_{1,2} = \\pm \\frac{1}{\\sqrt{3}} \\approx \\pm 0.57735$, weights $w_1 = w_2 = 1$.',
      'Memorize 3-point constants: $t = 0, \\pm\\sqrt{0.6} \\approx \\pm 0.77460$, weights $w = \\frac{8}{9}, \\frac{5}{9}, \\frac{5}{9}$.',
      'Compute $\\frac{b-a}{2} \\sum w_i f(x(t_i))$ — never forget that outer $\\frac{b-a}{2}$ Jacobian!',
    ],
    videos: [
      {
        title: 'Gauss-Legendre 2-Point & 3-Point Quadrature',
        channel: 'YouTube Search',
        tag: 'Exam Derivation + Numerical',
        searchUrl: 'https://www.youtube.com/results?search_query=Gauss+Legendre+quadrature+2+point+3+point+numerical+methods',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2025 End-Sem)',
        question: 'Compute $I = \\int_{-2}^2 e^{-x^2}\\,dx$ using 3-point Gaussian quadrature.',
        solutionSteps: [
          'Map $[-2, 2] \\to [-1, 1]$: $x = 2t$, $dx = 2\\,dt$ (since $\\frac{b-a}{2} = 2, \\frac{a+b}{2} = 0$).',
          'Evaluate at $t = 0, \\pm\\sqrt{0.6} \\implies x = 0, \\pm 1.54919$.',
          '$f(0) = 1$, $f(\\pm 1.54919) = e^{-2.4} = 0.090718$.',
          '$I = 2\\left[\\frac{8}{9}(1) + \\frac{5}{9}(0.090718) + \\frac{5}{9}(0.090718)\\right] = 2(0.98969) = 1.9794$.',
        ],
        finalAnswer: '$I \\approx 1.9794$',
      },
    ],
  },

  'gauss-elimination-pivoting': {
    plainEnglish:
      'To solve 3 equations in 3 unknowns ($A\\mathbf{x} = \\mathbf{b}$), **Gauss Elimination** uses row operations to turn all numbers **below** the main diagonal into zeros (making an upper triangle), then solves backwards from $z$ up to $x$. **Partial Pivoting** simply means: before dividing by a diagonal number, check the column below it and swap in the **largest** absolute value row — otherwise dividing by a tiny number like $0.0001$ blows up rounding errors!',
    examSteps: [
      'Write the augmented matrix $[A \\mid \\mathbf{b}]$.',
      'At column $k$, check if a row below has a larger $|a_{ik}|$; if so, swap rows (remembering to swap $\\mathbf{b}$ too!).',
      'Eliminate entries below the pivot using $R_i \\leftarrow R_i - \\frac{a_{ik}}{a_{kk}} R_k$, then solve bottom-up by Back Substitution.',
      'If asked for $(\\lambda, \\mu)$ consistency: row-reduce and test rank($A$) vs. rank($[A\\mid b]$) ($\\text{rank}(A) < n$ with nonzero RHS = no solution; zero row `[0 0 0 | 0]` = infinite solutions).',
    ],
    videos: [
      {
        title: 'Gauss Elimination Method & Partial Pivoting',
        channel: 'Dr. Gajendra Purohit',
        tag: 'Full Walkthrough',
        youtubeId: 'Gkit1hUTsX8',
        searchUrl: 'https://www.youtube.com/results?search_query=Gauss+Elimination+partial+pivoting+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Jan 2024 End-Sem & Assignment 3)',
        question:
          'Investigate the values of $\\alpha$ and $\\beta$ for which $x+y+z=6$, $x+2y+3z=10$, $x+2y+\\alpha z=\\beta$ has (i) no solution, (ii) unique solution, (iii) infinite solutions.',
        solutionSteps: [
          'Subtract $R_1$ from $R_2, R_3$: $[1, 1, 1 | 6]$, $[0, 1, 2 | 4]$, $[0, 1, \\alpha-1 | \\beta-6]$.',
          'Subtract $R_2$ from $R_3$: row 3 becomes $[0, 0, \\alpha - 3 \\mid \\beta - 10]$.',
          '(i) **No solution**: $\\alpha = 3$ and $\\beta \\ne 10$ (contradiction $0 = \\beta - 10$).',
          '(ii) **Unique solution**: $\\alpha \\ne 3$ (for any $\\beta$).',
          '(iii) **Infinite solutions**: $\\alpha = 3$ and $\\beta = 10$ (entire last row is zeros).',
        ],
        finalAnswer: '(i) $\\alpha=3, \\beta\\ne 10$; (ii) $\\alpha\\ne 3$; (iii) $\\alpha=3, \\beta=10$',
      },
    ],
  },

  'gauss-jordan': {
    plainEnglish:
      "**Gauss-Jordan** is Gauss Elimination taken all the way to the finish line: instead of stopping at an upper triangle and back-substituting, you divide every pivot row by its diagonal number (making pivots $= 1$) and zero out entries **both below AND above** each pivot. When the left side becomes the identity matrix $I$, the right side directly displays the answers $(x, y, z)$ — and if you put $I$ on the right instead, you automatically get $A^{-1}$!",
    examSteps: [
      'Write $[A \\mid \\mathbf{b}]$ (or $[A \\mid I]$ if asked to find $A^{-1}$).',
      'For column $k = 1 \\dots n$: normalize pivot row $R_k \\leftarrow R_k / a_{kk}$ so the diagonal becomes $1$.',
      'Zero out **every** other entry in column $k$ (both above $k$ and below $k$) using $R_i \\leftarrow R_i - a_{ik} R_k$.',
    ],
    videos: [
      {
        title: 'Gauss-Jordan Method & Finding Matrix Inverse',
        channel: 'YouTube Search',
        tag: 'Worked Examples',
        searchUrl: 'https://www.youtube.com/results?search_query=Gauss+Jordan+method+numerical+methods+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2024 End-Sem & Assignment 3)',
        question: 'Solve by Gauss-Jordan method: $x_1 + x_2 + x_3 = 1$, $4x_1 + 3x_2 - x_3 = 6$, $3x_1 + 5x_2 + 3x_3 = 4$.',
        solutionSteps: [
          'Zero col 1 below $R_1$: $R_2 \\leftarrow R_2 - 4R_1$, $R_3 \\leftarrow R_3 - 3R_1 \\implies [0,-1,-5|2]$ and $[0,2,0|1]$.',
          'Pivot on col 2 (swap $R_2 \\leftrightarrow R_3$ or normalize $-1$): $x_2 = 0.5$.',
          'Eliminate above & below col 2, then normalize col 3 ($-5x_3 = 2.5 \\implies x_3 = -0.5$), giving $x_1 = 1$.',
        ],
        finalAnswer: '$x_1 = 1, \\; x_2 = 0.5, \\; x_3 = -0.5$',
      },
    ],
  },

  'lu-cholesky': {
    plainEnglish:
      'If your company or simulation solves $A\\mathbf{x} = \\mathbf{b}$ a hundred times with the same matrix $A$ and changing right-hand sides $\\mathbf{b}$, redoing Gauss Elimination every time wastes effort. **LU Factorization** splits $A$ once into a Lower triangle $L$ and an Upper triangle $U$ ($A = LU$). Then solving $L\\mathbf{y}=\\mathbf{b}$ and $U\\mathbf{x}=\\mathbf{y}$ takes seconds. **Cholesky** is the ultra-fast version ($A = LL^T$) when $A$ is symmetric and positive definite.',
    examSteps: [
      'Write the template matrices explicitly: **Doolittle** puts $1$s on the diagonal of $L$; **Crout** puts $1$s on the diagonal of $U$; **Cholesky** writes $U = L^T$ (diagonal $l_{ii} = \\sqrt{a_{ii} - \\sum l_{ij}^2}$).',
      'Multiply $L \\cdot U$, equate entries row-by-row to $A$, and solve for unknown entries.',
      'To finish solving $A\\mathbf{x}=\\mathbf{b}$: first solve $L\\mathbf{y} = \\mathbf{b}$ (top-down), then solve $U\\mathbf{x} = \\mathbf{y}$ (bottom-up).',
    ],
    videos: [
      {
        title: 'LU Decomposition (Doolittle & Crout) + Problems',
        channel: 'Bhagwan Singh Vishwakarma',
        tag: 'Complete Lecture',
        youtubeId: 'eOa61t4QDJw',
        searchUrl: 'https://www.youtube.com/results?search_query=LU+decomposition+Doolittle+Crout+Cholesky+method',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2024 End-Sem)',
        question: 'Solve using Cholesky factorization: $25x + 15y - 5z = 35$, $15x + 18y = 33$, $-5x + 11z = 6$.',
        solutionSteps: [
          'Check $A$ is symmetric. Factor $A = LL^T$: $l_{11} = \\sqrt{25} = 5$, $l_{21} = 15/5 = 3$, $l_{31} = -5/5 = -1$.',
          '$l_{22} = \\sqrt{18 - 3^2} = 3$, $l_{32} = (0 - (-1)(3))/3 = 1$, $l_{33} = \\sqrt{11 - (-1)^2 - 1^2} = 3$.',
          'Forward solve $L\\mathbf{y} = [35, 33, 6]^T \\implies y_1=7, y_2=4, y_3=3$.',
          'Back solve $L^T\\mathbf{x} = [7, 4, 3]^T \\implies z=1, y=1, x=1$.',
        ],
        finalAnswer: '$x = 1, \\; y = 1, \\; z = 1$',
      },
    ],
  },

  'power-method': {
    plainEnglish:
      'Finding eigenvalues of a big matrix using $\\det(A - \\lambda I) = 0$ is nearly impossible by hand past $3 \\times 3$. **Power Method** offers a simple loop: pick any guess vector like $(1, 0, 0)^T$, multiply it by $A$, divide by the largest-magnitude number (that number is your eigenvalue estimate $\\lambda$), and repeat! Every multiplication stretches the dominant eigenvector fastest until the vector stops changing.',
    examSteps: [
      'Start with a simple unit vector like $\\mathbf{x}^{(0)} = [1, 0, 0]^T$ or $[1, 1, 1]^T$.',
      'Multiply $\\mathbf{y}^{(k)} = A\\mathbf{x}^{(k-1)}$.',
      'Factor out the entry with the **largest absolute value** (keeping its negative sign if negative!): that factor is $\\lambda^{(k)}$, and the remaining scaled vector is $\\mathbf{x}^{(k)}$.',
    ],
    videos: [
      {
        title: "Rayleigh's Power Method for Dominant Eigenvalue",
        channel: 'YouTube Search',
        tag: 'Solved Examples',
        searchUrl: 'https://www.youtube.com/results?search_query=Power+method+eigenvalue+eigenvector+numerical+methods',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Assignment 3 & End-Sem Pattern)',
        question:
          'Find the dominant eigenvalue and eigenvector of $A = \\begin{pmatrix} 1 & 6 & 1 \\\\ 1 & 2 & 0 \\\\ 0 & 0 & 3 \\end{pmatrix}$ using Power Method starting with $\\mathbf{x}_0 = (1, 0, 0)^T$.',
        solutionSteps: [
          '$A(1, 0, 0)^T = (1, 1, 0)^T = 1(1, 1, 0)^T$.',
          '$A(1, 1, 0)^T = (7, 3, 0)^T = 7(1, 0.4286, 0)^T$.',
          '$A(1, 0.4286, 0)^T = (3.5714, 1.8571, 0)^T = 3.5714(1, 0.52, 0)^T \\to$ converges to $\\lambda_1 = 4, \\mathbf{v}_1 = (2, 1, 0)^T$.',
        ],
        finalAnswer: '$\\lambda_1 = 4$, eigenvector $\\propto (1, 0.5, 0)^T$',
      },
    ],
  },

  splines: {
    plainEnglish:
      'Instead of forcing one giant wavy polynomial through 10 points (which causes edge explosions), **Splines** connect each pair of adjacent dots with its own small curve — like joining bendy plastic rulers smoothly together. A **Linear Spline** just draws straight segments ($C^0$ sharp corners). A **Natural Cubic Spline** uses cubics that match **height, slope, AND curvature** ($C^2$) at every interior dot, with zero bend at both ends ($S\'\'=0$).',
    examSteps: [
      'List the $n$ intervals $[x_0, x_1], \\dots, [x_{n-1}, x_n]$ and compute $h_i = x_{i+1} - x_i$.',
      'For **Linear Spline**: in interval $[x_i, x_{i+1}]$, simply write $S_i(x) = y_i + \\frac{y_{i+1}-y_i}{h_i}(x - x_i)$.',
      'For **Natural Cubic Spline**: verify continuity $S_i(x_{i+1}) = S_{i+1}(x_{i+1})$, smooth slope $S_i\' = S_{i+1}\'$, smooth curvature $S_i\'\' = S_{i+1}\'\'$, and natural ends $S\'\'(x_0) = S\'\'(x_n) = 0$.',
    ],
    videos: [
      {
        title: 'Cubic Spline Interpolation Explained Clearly',
        channel: 'YouTube Search',
        tag: 'Concept + Numerical',
        searchUrl: 'https://www.youtube.com/results?search_query=Cubic+spline+interpolation+numerical+methods+solved+example',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Core',
        marks: '2.5 Marks (Dec 2025 End-Sem)',
        question:
          'Check whether $f(x) = \\begin{cases} x^2 + 1 & 0 < x < 1 \\\\ 2x^2 & 1 < x < 2 \\end{cases}$ is a quadratic spline at $x = 1$.',
        solutionSteps: [
          'Left value at $x=1$: $1^2 + 1 = 2$; Right value: $2(1)^2 = 2$ (Continuous $C^0$ passes).',
          'Left slope $f\'(1^-) = 2(1) = 2$; Right slope $f\'(1^+) = 4(1) = 4$.',
          'Since $f\'(1^-) \\ne f\'(1^+)$, the slope jumps at $x=1$ (not $C^1$ smooth).',
        ],
        finalAnswer: 'NOT a spline (first derivative is discontinuous at $x = 1$)',
      },
    ],
  },

  'ode-single-step': {
    plainEnglish:
      "An Ordinary Differential Equation $y' = f(x, y)$ gives you a **compass at every point** telling you which slope to walk along. **Picard's Method** integrates the formula repeatedly into polynomials. **Taylor's Method** builds a Taylor polynomial using $y', y'', y'''$. **Euler's Method** simply takes straight steps of size $h$: $y_{n+1} = y_n + h f(x_n, y_n)$. Because curves bend away from straight lines, **Modified Euler (Heun)** checks the slope at the *end* of the step too and averages both slopes!",
    examSteps: [
      '**Picard**: Write $y^{(k+1)}(x) = y_0 + \\int_{x_0}^x f(t, y^{(k)}(t))\\,dt$, starting from constant $y^{(0)} = y_0$.',
      '**Taylor**: Compute $y\' = f(x,y)$, differentiate implicitly using chain rule to get $y\'\', y\'\'\'$ at $(x_0, y_0)$, then plug into $y_0 + hy_0\' + \\frac{h^2}{2!}y_0\'\' + \\dots$.',
      '**Euler**: Step cleanly with $x_{n+1} = x_n + h$ and $y_{n+1} = y_n + h f(x_n, y_n)$.',
    ],
    videos: [
      {
        title: "Euler & Modified Euler's Method",
        channel: 'YouTube Search',
        tag: 'Working Rule + Problems',
        searchUrl: 'https://www.youtube.com/results?search_query=Picard+Taylor+Euler+Modified+Euler+method+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2024 End-Sem & Assignment 4)',
        question: "Use Picard's method up to 3 iterations to compute $y(0.2)$ for $\\frac{dy}{dx} = x + y$, $y(0) = 1$.",
        solutionSteps: [
          '$y^{(0)} = 1$.',
          '$y^{(1)}(x) = 1 + \\int_0^x (t + 1)\\,dt = 1 + x + \\frac{x^2}{2}$.',
          '$y^{(2)}(x) = 1 + \\int_0^x (t + 1 + t + \\frac{t^2}{2})\\,dt = 1 + x + x^2 + \\frac{x^3}{6}$.',
          '$y^{(3)}(x) = 1 + x + x^2 + \\frac{x^3}{3} + \\frac{x^4}{24} \\implies y(0.2) \\approx 1.2427$.',
        ],
        finalAnswer: '$y(0.2) \\approx 1.2427$ (Exact $2e^{0.2} - 1.2 = 1.2428$)',
      },
    ],
  },

  'runge-kutta': {
    plainEnglish:
      '**Classical 4th-Order Runge-Kutta (RK4)** is the most famous ODE solver in engineering because it gives Taylor-4 accuracy **without requiring any derivatives**! At each step $h$, RK4 probes four slopes: $k_1$ at the start, $k_2$ and $k_3$ at the midpoint, and $k_4$ at the end — then takes a weighted average $\\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ (notice the weights `1, 2, 2, 1` work just like Simpson 1/3!).',
    examSteps: [
      'Check convention and stick to it! **Recommended**: $k_1 = h f(x_n, y_n)$, $k_2 = h f(x_n + h/2, y_n + k_1/2)$, $k_3 = h f(x_n + h/2, y_n + k_2/2)$, $k_4 = h f(x_n + h, y_n + k_3)$.',
      'Then $y_{n+1} = y_n + \\frac{1}{6}(k_1 + 2k_2 + 2k_3 + k_4)$.',
      'Keep 4–5 decimal places in every $k_i$ so rounding errors do not erase $O(h^4)$ precision.',
    ],
    videos: [
      {
        title: 'Runge-Kutta Method of 4th Order (RK4)',
        channel: 'Dr. Gajendra Purohit',
        tag: 'Full Exam Guide',
        youtubeId: 'Ym1EUjTWMnE',
        searchUrl: 'https://www.youtube.com/results?search_query=Runge+Kutta+4th+order+Gajendra+Purohit',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Jan 2024 End-Sem & Assignment 4)',
        question: 'Using RK4 with $h = 0.2$, find $y(0.2)$ for $\\frac{dy}{dx} = \\frac{y^2 - x^2}{y^2 + x^2}$, $y(0) = 1$.',
        solutionSteps: [
          '$k_1 = 0.2 \\cdot \\frac{1 - 0}{1 + 0} = 0.2000$.',
          '$k_2 = 0.2 \\cdot f(0.1, 1.1) = 0.2 \\cdot \\frac{1.21 - 0.01}{1.21 + 0.01} = 0.1967$.',
          '$k_3 = 0.2 \\cdot f(0.1, 1.0984) = 0.2 \\cdot 0.9836 = 0.1967$.',
          '$k_4 = 0.2 \\cdot f(0.2, 1.1967) = 0.2 \\cdot \\frac{1.4321 - 0.04}{1.4321 + 0.04} = 0.1891$.',
          '$y(0.2) = 1 + \\frac{1}{6}(0.2000 + 2(0.1967) + 2(0.1967) + 0.1891) = 1.1960$.',
        ],
        finalAnswer: '$y(0.2) \\approx 1.1960$',
      },
    ],
  },

  'predictor-corrector': {
    plainEnglish:
      "Euler and RK4 throw away all previous steps and restart from scratch at every point. **Predictor-Corrector** methods remember the last 4 computed slopes ($f_n, f_{n-1}, f_{n-2}, f_{n-3}$) to **Predict** $y_{n+1}^{(P)}$ with an explicit formula, then evaluate $f_{n+1}^{(P)}$ and **Correct** it using an implicit formula to get $y_{n+1}^{(C)}$. This cuts work in half compared to RK4 — you just need RK4 (or given exam data) for the first 3 points $y_1, y_2, y_3$!",
    examSteps: [
      'Tabulate the 4 starting values $(x_0,y_0), (x_1,y_1), (x_2,y_2), (x_3,y_3)$ and compute $f_0, f_1, f_2, f_3$ from $f(x, y)$.',
      '**Milne’s Predictor**: $y_4^{(P)} = y_0 + \\frac{4h}{3}(2f_1 - f_2 + 2f_3)$, then evaluate $f_4^{(P)} = f(x_4, y_4^{(P)})$.',
      '**Milne’s Corrector**: $y_4^{(C)} = y_2 + \\frac{h}{3}(f_2 + 4f_3 + f_4^{(P)})$. (If needed, recalculate $f_4$ and apply corrector once more!).',
    ],
    videos: [
      {
        title: "Solution of ODE by Milne's Predictor-Corrector Method",
        channel: 'Bhagwan Singh Vishwakarma',
        tag: 'Worked Exam Problem',
        youtubeId: 'sBvSMnIddl4',
        searchUrl: 'https://www.youtube.com/results?search_query=Adams+Bashforth+Milne+predictor+corrector+method',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Feb 2023 End-Sem & Assignment 4)',
        question:
          "Given $y' = x + y$, $y(0)=1, y(0.2)=1.2428, y(0.4)=1.5836, y(0.6)=2.0442$ ($h=0.2$), find $y(0.8)$ using Milne's Predictor-Corrector.",
        solutionSteps: [
          'Slopes $f_i = x_i + y_i$: $f_0=1.0$, $f_1=1.4428$, $f_2=1.9836$, $f_3=2.6442$.',
          'Predict: $y_4^{(P)} = y_0 + \\frac{4(0.2)}{3}(2(1.4428) - 1.9836 + 2(2.6442)) = 1 + 0.26667(6.1904) = 2.6508$.',
          'Evaluate $f_4^{(P)} = 0.8 + 2.6508 = 3.4508$.',
          'Correct: $y_4^{(C)} = y_2 + \\frac{0.2}{3}(1.9836 + 4(2.6442) + 3.4508) = 1.5836 + 0.06667(16.0112) = 2.6510$.',
        ],
        finalAnswer: '$y(0.8) \\approx 2.6510$',
      },
    ],
  },

  'pde-finite-difference': {
    plainEnglish:
      'While ODEs depend on one variable ($x$), Partial Differential Equations (PDEs) depend on **two or more** (like space $x$ and time $t$ for heat flow, or $x$ and $y$ for temperature on a metal plate). To solve them numerically, lay a grid over the domain and replace derivatives with neighbor differences. On a 2D steady plate (Laplace equation), every interior temperature is simply the **average of its 4 neighbors** (Up, Down, Left, Right)!',
    examSteps: [
      '**Classify first** using $B^2 - 4AC$: $<0$ Elliptic (Laplace), $=0$ Parabolic (Heat), $>0$ Hyperbolic (Wave).',
      '**Heat ($u_t = c^2 u_{xx}$)**: Compute $r = \\frac{c^2 \\Delta t}{\\Delta x^2}$ (keep $r \\le 0.5$; if $r = 0.5$ Bender-Schmidt gives $u_i^{j+1} = \\frac{1}{2}(u_{i-1}^j + u_{i+1}^j)$!).',
      '**Laplace ($u_{xx} + u_{yy} = 0$)**: Set initial interior guesses using diagonal/cross averages, then iterate Standard 5-Point formula $u_{i,j} = \\frac{1}{4}(u_{\\text{top}} + u_{\\text{bottom}} + u_{\\text{left}} + u_{\\text{right}})$ using newest Gauss-Seidel values.',
    ],
    videos: [
      {
        title: "Laplace's Equation in 2D (5-Point Stencil)",
        channel: 'AMMATHS TUTORIALS',
        tag: 'Grid Walkthrough',
        youtubeId: 'h7IqoB1wGf0',
        searchUrl: 'https://www.youtube.com/results?search_query=Laplace+equation+Bender+Schmidt+PDE+numerical+methods',
      },
    ],
    extraPyqs: [
      {
        difficulty: 'Standard',
        marks: '5 Marks (Dec 2023 Class Test & Assignment 4)',
        question:
          'Find the first two time-levels of $\\frac{\\partial u}{\\partial t} = \\frac{\\partial^2 u}{\\partial x^2}$ on $0 \\le x \\le 5$ with $\\Delta x = 1$, $u(0,t)=0$, $u(5,t)=100$, $u(x,0)=20x$ using Bender-Schmidt ($r = 0.5$).',
        solutionSteps: [
          'For $r = \\frac{\\Delta t}{\\Delta x^2} = 0.5 \\implies \\Delta t = 0.5$, stencil simplifies to $u_i^{j+1} = \\frac{1}{2}(u_{i-1}^j + u_{i+1}^j)$.',
          'At $t = 0$: $u = [0, 20, 40, 60, 80, 100]$.',
          'At $t = 0.5$: $u_1 = \\frac{0+40}{2}=20$, $u_2 = \\frac{20+60}{2}=40$, $u_3 = \\frac{40+80}{2}=60$, $u_4 = \\frac{60+100}{2}=80$ (steady linear ramp!).',
        ],
        finalAnswer: '$u = [0, 20, 40, 60, 80, 100]$ (already at steady state)',
      },
    ],
  },
};
