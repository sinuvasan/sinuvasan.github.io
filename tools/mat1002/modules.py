"""Per-module settings for the MAT1002 page builder.

sessions[k]:
  figs   {figure index in the notes file: widget name | "spring" | "lcr"}  (replaces a TikZ figure)
  before [(h3 heading text, widget name)]  (inserts a live graph before that heading)
  what   optional plan-table description (default: the session's section headings)

assignment.questions[i].js is a JavaScript arrow function of the parameter object v
that returns the question text (LaTeX in \\( \\)) for one student's digits.
"""

# helpers used inside the JS templates (defined in study.js):
#   co(c, "y")  -> "y", "-y", "3y" (coefficient, 1 and -1 written as sign only)
#   sg(c, "y'") -> "+ 3y'", "- y'", "" for 0 (signed term)

MODULES = {
    1: {
        "title_plain": "Ordinary Differential Equations",
        "title_html": "Ordinary <em>Differential</em> Equations",
        "favicon": "y%E2%80%B2",
        "sub": ("First-order linear equations and their models, then linear equations of second and higher order: "
                "constant coefficients, undetermined coefficients, variation of parameters, Cauchy–Euler and Legendre "
                "equations, and the oscillations of springs and circuits."),
        "description": ("MAT1002 Module 1: first-order linear ODEs, Bernoulli equations, applications, second and higher order "
                        "linear ODEs, undetermined coefficients, variation of parameters, Cauchy–Euler equations, mass–spring "
                        "systems and LCR circuits, with live graphs, worked examples and practice problems."),
        "hours": 13, "co": "CO1", "graphs": 8, "kreyszig": "ch. 1–3",
        "plan_intro": ("The syllabus gives Module 1 thirteen hours: twelve one-hour sessions and one problem-solving session. "
                       "Sessions 1–3 treat first-order linear equations and their models; Sessions 4–10 build the theory and the "
                       "solution methods for linear equations of second and higher order; Sessions 11–12 apply them to vibrating "
                       "springs and electric circuits. Each session below has the notes, worked examples you can reveal step by step, "
                       "and practice problems with answers."),
        "sessions": {
            10: {"toc": "Cauchy–Euler with input; Legendre"},
            8: {"toc": "Variation of parameters"},
            6: {"toc": "Undetermined coefficients"},
            2: {"toc": "Linear in x; Bernoulli"},
            1: {"toc": "First-order linear ODEs", "figs": {1: "w-family"}},
            3: {"toc": "Applications of first order", "before": [("Worked examples", "w-models")]},
            4: {"toc": "Homogeneous; Wronskian", "before": [("Worked examples", "w-ivp")]},
            5: {"toc": "Constant coefficients", "before": [("Worked examples", "w-roots")]},
            7: {"toc": "Modification rule", "before": [("Worked examples", "w-undet")]},
            9: {"toc": "Cauchy–Euler equations", "before": [("Worked examples", "w-euler")]},
            11: {"toc": "Free oscillations", "figs": {1: "spring", 2: "w-damp"}},
            12: {"toc": "Forced oscillations; LCR", "figs": {1: "lcr"}, "before": [("Worked examples", "w-forced")]},
        },
        "assignment": {
            "params": [
                {"id": "T0", "label": "T₀ = 100 + 10S", "expr": "100+10*S"},
                {"id": "n", "label": "n = R + 1", "expr": "R+1"},
                {"id": "m", "label": "m = Q + 1", "expr": "Q+1"},
                {"id": "p", "label": "p = P + 2", "expr": "P+2"},
            ],
            "questions": [
                {"title": "Newton's law of cooling", "marks": "2 marks",
                 "generic": r"A metal casting at \(T_0=(100+10S)^\circ\)C is placed in a room at \(30^\circ\)C, and after 10 minutes its temperature is \(70^\circ\)C. Find the cooling constant \(k\), the temperature after 20 minutes, and the time at which the casting reaches \(40^\circ\)C.",
                 "template": r"A metal casting at \(T_0={T0}^\circ\)C is placed in a room at \(30^\circ\)C, and after 10 minutes its temperature is \(70^\circ\)C. Find the cooling constant \(k\), the temperature after 20 minutes, and the time at which the casting reaches \(40^\circ\)C."},
                {"title": "forced damped oscillation", "marks": "2 marks",
                 "generic": r"A 1 kg mass hangs on a spring of stiffness \(k=1+n^2\) N/m (\(n=R+1\)) with damping constant 2 N s/m and is driven by \(F(t)=10\cos t\) N. Find the general solution of the equation of motion, the steady-state solution and its amplitude.",
                 "template": r"A 1 kg mass hangs on a spring of stiffness \(k={k2}\) N/m with damping constant 2 N s/m and is driven by \(F(t)=10\cos t\) N. Find the general solution of the equation of motion, the steady-state solution and its amplitude."},
                {"title": "variation of parameters", "marks": "2 marks",
                 "generic": r"With \(m=Q+1\), solve \(y''+m^2y=\sec(mx)\) by the method of variation of parameters.",
                 "template": r"Solve \(y''+{m2y}=\sec {mx}\) by the method of variation of parameters."},
                {"title": "Cauchy–Euler equation", "marks": "2 marks",
                 "generic": r"With \(p=P+2\), solve \(x^2y''-p\,x\,y'+p\,y=x^{p+1}\) for \(x>0\).",
                 "template": r"Solve \(x^2y''-{p}xy'+{p}y=x^{{p1}}\) for \(x>0\)."},
            ],
            # derived values used by the templates
            "derived": "v.k2 = 1 + v.n*v.n; v.m2y = (v.m*v.m === 1 ? '' : v.m*v.m) + 'y'; v.mx = '(' + (v.m === 1 ? '' : v.m) + 'x)'; if (v.m === 1) v.mx = 'x'; v.p1 = v.p + 1;",
        },
    },
    2: {
        "title_plain": "Laplace Transforms",
        "title_html": "Laplace <em>Transforms</em>",
        "favicon": "%E2%84%92",
        "sub": ("Turn a differential equation into algebra. Transforms of standard and periodic functions, unit steps and impulses, "
                "inversion by partial fractions and convolution, the initial and final value theorems, and then the payoff: "
                "solving ODEs with switched and impulsive inputs, transfer functions and stability."),
        "description": ("MAT1002 Module 2: Laplace transforms, shifting theorems, unit step and Dirac delta, periodic functions, "
                        "inverse transforms, partial fractions, convolution, initial and final value theorems, solving ODEs, "
                        "transfer function and stability, with live graphs, worked examples and practice problems."),
        "hours": 10, "co": "CO2", "graphs": 8, "kreyszig": "ch. 6",
        "plan_intro": ("The syllabus gives Module 2 ten hours: nine one-hour sessions and one problem-solving session. Sessions 1–4 "
                       "build the table of transforms and the rules for using it; Sessions 5–6 go backwards from F(s) to f(t); "
                       "Sessions 7–9 use the transform to solve ODEs, including switched and impulsive inputs, and end with the "
                       "transfer function and stability. Sections 6.6 (variable coefficients) and 6.7 (systems) are not part of this "
                       "module; systems are solved by matrix methods in Module 3."),
        "sessions": {
            7: {"toc": "Solving linear ODEs"},
            2: {"toc": "Properties"},
            1: {"toc": "Definition, basic transforms", "before": [("Worked examples", "w-lt")]},
            3: {"toc": "Derivatives, integrals; unit step", "figs": {1: "w-step"}},
            4: {"toc": "Dirac delta; periodic functions", "figs": {1: "w-periodic"}},
            5: {"toc": "Inverse transforms; partial fractions", "before": [("Worked examples", "w-poles")]},
            6: {"toc": "Convolution; initial/final value", "before": [("Initial and final value theorems", "w-conv"), ("Worked examples", "w-ivt")]},
            8: {"toc": "Step and impulse inputs", "before": [("Worked examples", "w-switch")]},
            9: {"toc": "Transfer function; stability", "figs": {1: "w-tf"}},
        },
        "assignment": {
            "params": [
                {"id": "n", "label": "n = S + 1", "expr": "S+1"},
                {"id": "a", "label": "a = R + 1", "expr": "R+1"},
                {"id": "k", "label": "k = Q + 1", "expr": "Q+1"},
                {"id": "b", "label": "b = P − 4", "expr": "P-4"},
            ],
            "questions": [
                {"title": "multiplication by \\(t\\)", "marks": "2 marks",
                 "generic": r"With \(n=S+1\), find \(\mathcal{L}\{t\sin nt\}\) and hence evaluate \(\displaystyle\int_0^\infty te^{-nt}\sin(nt)\,\mathrm{d}t\).",
                 "template": r"Find \(\mathcal{L}\{t\sin {nt}\}\) and hence evaluate \(\displaystyle\int_0^\infty t\,e^{-{nt}}\sin({nt})\,\mathrm{d}t\)."},
                {"title": "convolution", "marks": "2 marks",
                 "generic": r"With \(a=R+1\), use the convolution theorem to find \(\mathcal{L}^{-1}\Big\{\dfrac{1}{s(s^2+a^2)}\Big\}\), and verify your answer by partial fractions.",
                 "template": r"Use the convolution theorem to find \(\mathcal{L}^{-1}\Big\{\dfrac{1}{s(s^2+{a2})}\Big\}\), and verify your answer by partial fractions."},
                {"title": "step input", "marks": "2 marks",
                 "generic": r"With \(k=Q+1\), solve \(y''+3y'+2y=k\,u(t-1)\), \(y(0)=0\), \(y'(0)=0\), by the Laplace transform, and write \(y\) separately for \(t<1\) and \(t>1\).",
                 "template": r"Solve \(y''+3y'+2y={ku}u(t-1)\), \(y(0)=0\), \(y'(0)=0\), by the Laplace transform, and write \(y\) separately for \(t<1\) and \(t>1\)."},
                {"title": "transfer function and stability", "marks": "2 marks",
                 "generic": r"With \(b=P-4\), consider \(y''+b\,y'+4y=r(t)\) with zero initial data. Find the transfer function, its poles and the impulse response, and decide whether the system is stable, marginally stable or unstable.",
                 "template": r"Consider \(y''{by}+4y=r(t)\) with zero initial data. Find the transfer function, its poles and the impulse response, and decide whether the system is stable, marginally stable or unstable."},
            ],
            "derived": ("v.nt = (v.n === 1 ? '' : v.n) + 't'; v.a2 = v.a*v.a; v.ku = (v.k === 1 ? '' : v.k + '\\\\,');"
                        " v.by = v.b === 0 ? '' : (v.b > 0 ? '+' : '-') + (Math.abs(v.b) === 1 ? '' : Math.abs(v.b)) + \"y'\";"),
        },
    },
    3: {
        "title_plain": "Matrix Methods for Systems of ODEs",
        "title_html": "Matrix Methods for <em>Systems</em> of ODEs",
        "favicon": "A",
        "sub": ("Rank and linear systems, eigenvalues and eigenvectors, the Cayley–Hamilton theorem, diagonalization and quadratic "
                "forms, then the payoff: systems of differential equations solved by eigenvalues, by diagonalization and by the "
                "Laplace transform, with state-space models and the normal modes of vibrating masses and the CO₂ molecule."),
        "description": ("MAT1002 Module 3: rank, Gauss elimination, eigenvalues and eigenvectors, Cayley–Hamilton theorem, "
                        "diagonalization, quadratic forms, systems of ODEs, state-space form, eigenvalue and diagonalization methods, "
                        "normal modes and the Laplace transform for systems, with live graphs, worked examples and practice problems."),
        "hours": 12, "co": "CO3", "graphs": 5, "kreyszig": "§§4.1–4.3, 4.6, 6.7, 7.3–7.5, 8.1–8.4; Cayley–Hamilton and index/signature from Grewal, state space from Glyn James",
        "plan_intro": ("The syllabus gives Module 3 twelve hours: eleven one-hour sessions and one problem-solving session. "
                       "Sessions 1–7 build the matrix tools: rank and linear systems, eigenvalues, the Cayley–Hamilton theorem, "
                       "diagonalization and quadratic forms. Sessions 8–11 use them on systems of differential equations: state-space form, "
                       "the eigenvalue method, diagonalization with normal modes, and the Laplace transform. Phase portraits and complex "
                       "matrices are not part of this course."),
        "sessions": {
            1: {"toc": "Linear independence; rank"},
            2: {"toc": "Gauss elimination; consistency"},
            3: {"toc": "Eigenvalues and eigenvectors", "before": [("Worked examples", "w-eig")]},
            4: {"toc": "Cayley–Hamilton theorem"},
            5: {"toc": "Symmetric, orthogonal, similar"},
            6: {"toc": "Diagonalization; powers", "before": [("Worked examples", "w-power")]},
            7: {"toc": "Quadratic forms", "before": [("Worked examples", "w-qform")]},
            8: {"toc": "Systems of ODEs; state space"},
            9: {"toc": "Eigenvalue method", "before": [("Worked examples", "w-phase")]},
            10: {"toc": "Diagonalization; normal modes", "before": [("Worked examples", "w-modes")]},
            11: {"toc": "Laplace method for systems"},
        },
        "assignment": {
            "params": [
                {"id": "a", "label": "a = S + 4", "expr": "S+4"},
                {"id": "b", "label": "b = R + 1", "expr": "R+1"},
                {"id": "c", "label": "c = Q − 4", "expr": "Q-4"},
                {"id": "k", "label": "k = P + 1", "expr": "P+1"},
            ],
            "questions": [
                {"title": "eigenvalues and Cayley–Hamilton", "marks": "2 marks",
                 "generic": r"With \(a=S+4\), let \(A=\begin{bmatrix}a+1&2\\2&a-2\end{bmatrix}\). Find the eigenvalues and eigenvectors of \(A\). Verify the Cayley–Hamilton theorem for \(A\) and use it to find \(A^{-1}\).",
                 "template": r"Let \(A=\begin{bmatrix}{a1}&2\\2&{am2}\end{bmatrix}\). Find the eigenvalues and eigenvectors of \(A\). Verify the Cayley–Hamilton theorem for \(A\) and use it to find \(A^{-1}\)."},
                {"title": "quadratic form", "marks": "2 marks",
                 "generic": r"With \(b=R+1\), reduce \(Q=b\,(x_1^2+x_2^2+x_3^2)+2x_1x_2+2x_2x_3+2x_3x_1\) to canonical form by an orthogonal transformation (give the transformation). State the nature, rank, index and signature of \(Q\).",
                 "template": r"Reduce \(Q={bco}(x_1^2+x_2^2+x_3^2)+2x_1x_2+2x_2x_3+2x_3x_1\) to canonical form by an orthogonal transformation (give the transformation). State the nature, rank, index and signature of \(Q\)."},
                {"title": "eigenvalue method", "marks": "2 marks",
                 "generic": r"With \(c=Q-4\), solve \(\mathbf y'=\begin{bmatrix}c&2\\2&c\end{bmatrix}\mathbf y\), \(\mathbf y(0)=\begin{bmatrix}3\\1\end{bmatrix}\). Describe what happens to \(y_1(t)\) and \(y_2(t)\) as \(t\to\infty\) for your value of \(c\).",
                 "template": r"Solve \(\mathbf y'=\begin{bmatrix}{c}&2\\2&{c}\end{bmatrix}\mathbf y\), \(\mathbf y(0)=\begin{bmatrix}3\\1\end{bmatrix}\). Describe what happens to \(y_1(t)\) and \(y_2(t)\) as \(t\to\infty\) for \(c={c}\)."},
                {"title": "coupled oscillators by Laplace transforms", "marks": "2 marks",
                 "generic": r"Two unit masses are each attached to a wall by a spring of stiffness 1 and to each other by a spring of stiffness \(k=P+1\), so that \(y_1''=-(1+k)\,y_1+k\,y_2\), \(y_2''=k\,y_1-(1+k)\,y_2\). Solve by the Laplace transform with \(y_1(0)=1\), \(y_2(0)=0\), \(y_1'(0)=y_2'(0)=0\). Identify the two normal modes and their frequencies.",
                 "template": r"Two unit masses are each attached to a wall by a spring of stiffness 1 and to each other by a spring of stiffness \(k={k}\), so that \(y_1''=-{k1}y_1+{kc}y_2\), \(y_2''={kc}y_1-{k1}y_2\). Solve by the Laplace transform with \(y_1(0)=1\), \(y_2(0)=0\), \(y_1'(0)=y_2'(0)=0\). Identify the two normal modes and their frequencies."},
            ],
            "derived": "v.a1 = v.a + 1; v.am2 = v.a - 2; v.bco = v.b === 1 ? '' : v.b; v.k1 = v.k + 1; v.kc = v.k === 1 ? '' : v.k;",
        },
    },
    4: {
        "title_plain": "Differential Equations with Variable Coefficients",
        "title_html": "Equations with <em>Variable</em> Coefficients",
        "favicon": "J%E2%82%80",
        "sub": ("Boundary value problems and their eigenfunctions, expansions in orthogonal functions and their use for buckling "
                "columns, rotating strings and heat flow; then series solutions: power series, Legendre polynomials, the Frobenius "
                "method and Bessel functions, ending with the vibrations of a circular drum."),
        "description": ("MAT1002 Module 4: Sturm–Liouville problems, orthogonality, eigenfunction expansions, column buckling and the "
                        "heat equation, power series solutions, Legendre polynomials, Frobenius method, Bessel functions, "
                        "Fourier–Bessel series and the circular membrane, with live graphs, worked examples and practice problems."),
        "hours": 13, "co": "CO1, CO5", "graphs": 6, "kreyszig": "§§5.1–5.5, 11.5–11.6, 12.6, 12.10",
        "plan_intro": ("The syllabus gives Module 4 thirteen hours: twelve one-hour sessions and one problem-solving session. "
                       "Sessions 1–4 treat Sturm–Liouville problems, their orthogonal eigenfunctions and the expansions built from them, "
                       "with buckling, the rotating string and heat flow as applications. Sessions 5–12 solve equations whose coefficients "
                       "vary by series: power series, Legendre's equation, the Frobenius method and Bessel's equation, ending with the "
                       "vibrating circular membrane."),
        "sessions": {
            1: {"toc": "Sturm–Liouville problems", "before": [("Worked examples", "w-sl")]},
            2: {"toc": "S–L form; orthogonality"},
            3: {"toc": "Eigenfunction expansions", "before": [("Worked examples", "w-expand")]},
            4: {"toc": "Buckling, rotating string, heat", "before": [("Worked examples", "w-heat")]},
            5: {"toc": "Power series solutions"},
            6: {"toc": "Legendre polynomials"},
            7: {"toc": "Generating function; Fourier–Legendre", "before": [("Worked examples", "w-legendre")]},
            8: {"toc": "Frobenius method"},
            9: {"toc": "Frobenius: Cases 2 and 3"},
            10: {"toc": "Gamma function; Bessel J", "before": [("Worked examples", "w-bessel")]},
            11: {"toc": "Bessel identities; Y and reducible equations"},
            12: {"toc": "Fourier–Bessel series; membrane", "before": [("Worked examples", "w-drum")]},
        },
        "assignment": {
            "params": [
                {"id": "a", "label": "a = S + 1", "expr": "S+1"},
                {"id": "b", "label": "b = R + 1", "expr": "R+1"},
                {"id": "c", "label": "c = Q + 1", "expr": "Q+1"},
                {"id": "p", "label": "p = P + 1", "expr": "P+1"},
            ],
            "questions": [
                {"title": "Sturm–Liouville problem and expansion", "marks": "2 marks",
                 "generic": r"With \(a=S+1\), find all eigenvalues and eigenfunctions of \(y''+\lambda y=0\), \(y(0)=0\), \(y'(a)=0\) (treat \(\lambda<0\), \(\lambda=0\), \(\lambda>0\)). Verify that the first two eigenfunctions are orthogonal on \([0,a]\), and expand \(f(x)=1\), \(0<x<a\), in the eigenfunctions.",
                 "template": r"Find all eigenvalues and eigenfunctions of \(y''+\lambda y=0\), \(y(0)=0\), \(y'({a})=0\) (treat \(\lambda<0\), \(\lambda=0\), \(\lambda>0\)). Verify that the first two eigenfunctions are orthogonal on \([0,{a}]\), and expand \(f(x)=1\), \(0<x<{a}\), in the eigenfunctions."},
                {"title": "power series", "marks": "2 marks",
                 "generic": r"With \(b=R+1\), find the recurrence relation and two independent power series solutions of \(y''+b\,x\,y=0\) about \(x=0\) (the first four nonzero terms of each). What is the radius of convergence, and why?",
                 "template": r"Find the recurrence relation and two independent power series solutions of \(y''+{bx}y=0\) about \(x=0\) (the first four nonzero terms of each). What is the radius of convergence, and why?"},
                {"title": "Legendre polynomials", "marks": "2 marks",
                 "generic": r"With \(c=Q+1\), express \(f(x)=2x^3+c\,x^2\) as a combination of Legendre polynomials. Hence evaluate \(\int_{-1}^1f(x)P_2(x)\,\mathrm{d}x\) and \(\int_{-1}^1f(x)P_4(x)\,\mathrm{d}x\) without integrating polynomials.",
                 "template": r"Express \(f(x)=2x^3+{cx2}\) as a combination of Legendre polynomials. Hence evaluate \(\int_{-1}^1f(x)P_2(x)\,\mathrm{d}x\) and \(\int_{-1}^1f(x)P_4(x)\,\mathrm{d}x\) without integrating polynomials."},
                {"title": "Frobenius method", "marks": "2 marks",
                 "generic": r"With \(p=P+1\), solve \(2x\,y''+y'+p\,y=0\) by the Frobenius method: find the indicial roots, the recurrence, and the first four terms of each series solution. Identify both solutions in closed form.",
                 "template": r"Solve \(2x\,y''+y'+{py}=0\) by the Frobenius method: find the indicial roots, the recurrence, and the first four terms of each series solution. Identify both solutions in closed form."},
            ],
            "derived": "v.bx = v.b === 1 ? 'x' : v.b + 'x'; v.cx2 = v.c === 1 ? 'x^2' : v.c + 'x^2'; v.py = v.p === 1 ? 'y' : v.p + 'y';",
        },
    },
    5: {
        "title_plain": "Difference Equations and Z-Transforms",
        "title_html": "Difference Equations &amp; <em>Z-Transforms</em>",
        "favicon": "%F0%9D%92%B5",
        "sub": ("Mathematics in discrete time. Difference equations and their models (loans, cooling, harvesting, Fibonacci), "
                "solved by characteristic roots and particular integrals; then the Z-transform, its inverse and convolution, "
                "and their use for discrete systems: transfer functions, impulse and step responses, and stability."),
        "description": ("MAT1002 Module 5: difference equations, first and second order linear equations, particular integrals, "
                        "the Z-transform and its properties, inverse Z-transform, convolution, solving difference equations, "
                        "transfer functions and stability of discrete systems, with live graphs, worked examples and practice problems."),
        "hours": 12, "co": "CO4", "graphs": 5, "kreyszig": "",
        "book": "", "plan_col": "Sources",
        "follows": ("Follows the MAT1002 study material (student notes, problem-solving session, formula sheet and study aids). Kreyszig does not "
                    "treat difference equations or the Z-transform, so this module follows <b>Glyn James, Advanced Modern Engineering Mathematics</b> "
                    "and <b>B. S. Grewal, Higher Engineering Mathematics</b>."),
        "plan_intro": ("The syllabus gives Module 5 twelve hours: eleven one-hour sessions and one problem-solving session. "
                       "Sessions 1–4 solve difference equations directly: operators and models, first-order equations, characteristic "
                       "roots and particular integrals. Sessions 5–9 build the Z-transform, its inverse and convolution, and use them to "
                       "solve difference equations. Sessions 10–11 treat discrete-time systems: transfer functions, responses and stability. "
                       "The one-sided transform is used throughout; inverses are found by partial fractions and long division."),
        "sessions": {
            1: {"toc": "Operators, order, models"},
            2: {"toc": "First-order equations", "before": [("Worked examples", "w-recur")]},
            3: {"toc": "Constant coefficients", "before": [("Worked examples", "w-roots2")]},
            4: {"toc": "Particular integrals"},
            5: {"toc": "Z-transform: definition", "figs": {1: "w-zseq"}},
            6: {"toc": "Z-transform properties"},
            7: {"toc": "Inverse Z-transform"},
            8: {"toc": "Convolution", "before": [("Worked examples", "w-dconv")]},
            9: {"toc": "Solving by Z-transform"},
            10: {"toc": "Transfer function; responses", "figs": {1: "zblock"}},
            11: {"toc": "Stability of discrete systems", "figs": {1: "w-zstab"}},
        },
        "assignment": {
            "params": [
                {"id": "k", "label": "k = (S + 1)/20", "expr": "(S+1)/20"},
                {"id": "m", "label": "m = R + 1", "expr": "R+1"},
                {"id": "q", "label": "q = Q + 2", "expr": "Q+2"},
                {"id": "b", "label": "b = (P − 4)/4", "expr": "(P-4)/4"},
            ],
            "questions": [
                {"title": "a discrete cooling model", "marks": "2 marks",
                 "generic": r"With \(k=\frac{S+1}{20}\), a hot object at \(T_0=100^\circ\)C in a room at \(20^\circ\)C follows \(T_{n+1}=(1-k)T_n+20k\) (one step per minute). (a) Solve for \(T_n\) and find \(T_3\). (b) Find the first minute \(n\) at which \(T_n<25^\circ\)C. (c) For which values of \(k\) would the computed temperatures oscillate about \(20^\circ\)C, and for which would they diverge?",
                 "template": r"With \(k={k}\), a hot object at \(T_0=100^\circ\)C in a room at \(20^\circ\)C follows \(T_{n+1}={omk}\,T_n+{tk}\) (one step per minute). (a) Solve for \(T_n\) and find \(T_3\). (b) Find the first minute \(n\) at which \(T_n<25^\circ\)C. (c) For which values of \(k\) would the computed temperatures oscillate about \(20^\circ\)C, and for which would they diverge?"},
                {"title": "a second-order equation", "marks": "2 marks",
                 "generic": r"With \(m=R+1\), solve \(y_{n+2}-5y_{n+1}+6y_n=m^n\), \(y_0=y_1=0\), by the CF + PI method (take care if \(m\) is a root of the characteristic equation). Check your answer by the Z-transform, and confirm \(y_2\) and \(y_3\) directly from the equation.",
                 "template": r"Solve \(y_{n+2}-5y_{n+1}+6y_n={mn}\), \(y_0=y_1=0\), by the CF + PI method (take care if the base of the forcing term is a root of the characteristic equation). Check your answer by the Z-transform, and confirm \(y_2\) and \(y_3\) directly from the equation."},
                {"title": "inverse Z-transform", "marks": "2 marks",
                 "generic": r"With \(q=Q+2\), let \(X(z)=\dfrac{z}{(z-1)(z-q)}\). (a) Find \(x_n\) by partial fractions. (b) Find \(x_n\) again by the convolution theorem. (c) Find \(x_0,\dots,x_3\) by long division and check \(x_0\), \(x_1\) with the initial value theorem. Does the final value theorem apply?",
                 "template": r"Let \(X(z)=\dfrac{z}{(z-1)(z-{q})}\). (a) Find \(x_n\) by partial fractions. (b) Find \(x_n\) again by the convolution theorem. (c) Find \(x_0,\dots,x_3\) by long division and check \(x_0\), \(x_1\) with the initial value theorem. Does the final value theorem apply?"},
                {"title": "a discrete system", "marks": "2 marks",
                 "generic": r"With \(b=\frac{P-4}{4}\), consider the system \(y_{n+1}-b\,y_n=x_n\) (zero initial state). Find the transfer function \(H(z)\), the impulse response \(h_n\) and the unit-step response \(y_n\). Is the system stable, marginally stable or unstable? If it is stable, find the steady-state value of the step response.",
                 "template": r"Consider the system \(y_{n+1}{by}=x_n\) (zero initial state). Find the transfer function \(H(z)\), the impulse response \(h_n\) and the unit-step response \(y_n\). Is the system stable, marginally stable or unstable? If it is stable, find the steady-state value of the step response."},
            ],
            "derived": ("var r2 = function (x) { return String(Math.round(x * 100) / 100); };"
                        " v.omk = r2(1 - v.k); v.tk = r2(20 * v.k);"
                        " v.mn = v.m === 1 ? '1' : v.m + '^n';"
                        " var ab = Math.abs(v.b); v.by = v.b === 0 ? '' : (v.b > 0 ? '-' : '+') + (ab === 1 ? '' : r2(ab)) + 'y_n';"),
        },
    },
}
