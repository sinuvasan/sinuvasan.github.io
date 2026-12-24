"""Per-module settings for the MAT1010 page builder.

sessions[k]:  toc     short name in the page's table of contents
              fig     graph that replaces the first figure of the printed notes
              before  [(heading text, graph)]  graph placed before that section
assignment:   {question: [(generic text, personal text)]}; {name} is filled from params (functions of d)
"""

MODULES = {
    1: {
        "title_plain": "Fundamentals of Probability and Random Variables",
        "title_html": "Fundamentals of <em>Probability</em> and Random Variables",
        "favicon": "P",
        "sub": ("How to reason with uncertainty. Events, axioms and counting; conditional probability, independence and Bayes' theorem; "
                "then random variables, their expectation and moments, and how two of them vary together."),
        "description": ("MAT1010 Module 1: sample space, axioms of probability, conditional probability, Bayes' theorem, discrete and continuous "
                        "random variables, expectation, moments, MGF, joint distributions, covariance and correlation, with live graphs and solved problems."),
        "hours": 9, "co": "CO1, CO3",
        "follows": "Follows the MAT1010 study material and <b>Ross, A First Course in Probability</b> (8th ed., ch. 1–7), with Walpole et al. (9th ed.) and Mendenhall et al. (13th ed.).",
        "plan_intro": ("Module 1 has nine hours: eight sessions and one problem-solving session. Sessions 1–3 build the rules of probability, up to Bayes' theorem. "
                       "Sessions 4–6 turn outcomes into numbers: random variables, their distributions, expectation and moments. Sessions 7–8 treat two random variables together. "
                       "Each session has notes, a live graph, worked examples and applications you can reveal step by step, more solved problems, and practice with answers."),
        "sessions": {
            1: {"toc": "Sample space, axioms, counting", "fig": "w-venn"},
            2: {"toc": "Conditional probability; reliability", "fig": "w-rel"},
            3: {"toc": "Total probability; Bayes", "fig": "w-bayes"},
            4: {"toc": "Discrete random variables", "fig": "w-cdf"},
            5: {"toc": "Continuous random variables", "fig": "w-pdf"},
            6: {"toc": "Expectation, variance, moments", "before": [("Moments", "w-moments")]},
            7: {"toc": "Joint distributions", "fig": "w-joint"},
            8: {"toc": "Covariance and correlation", "before": [("Zero covariance", "w-cov")]},
        },
        "params": {"vA": "d+1", "vB": "(0.2+0.02*d).toFixed(2)", "vC": "(0.4-0.02*d).toFixed(2)"},
        "assignment": {"6": [(r"\((d+1)\%\)", r"\({vA}\%\)")],
                       "9": [(r"\(0.2+0.02d\)", r"\({vB}\)"), (r"\(0.4-0.02d\)", r"\({vC}\)")]},
    },
    2: {
        "title_plain": "Probability Distributions and Sampling Distributions",
        "title_html": "Probability and <em>Sampling</em> Distributions",
        "favicon": "%CE%BC",
        "sub": ("The models behind counts, waiting times and measurements: binomial, Poisson, geometric, uniform, exponential and normal. "
                "Then the central limit theorem, and the chi-square, t and F distributions used in every later test."),
        "description": ("MAT1010 Module 2: Bernoulli, binomial, Poisson, geometric, uniform, exponential and normal distributions, normal approximation, "
                        "central limit theorem, chi-square, t and F distributions, with live graphs and solved problems."),
        "hours": 9, "co": "CO2, CO3",
        "follows": "Follows the MAT1010 study material and <b>Ross, A First Course in Probability</b> (8th ed., §4.6–4.8, 5.3–5.5, 8.3), with <b>Walpole et al.</b> (9th ed., ch. 5, 6, 8).",
        "plan_intro": ("Module 2 has nine hours: eight sessions and one problem-solving session. Sessions 1–4 treat discrete models (binomial, Poisson, geometric), "
                       "Sessions 5–6 continuous ones (uniform, exponential, normal). Session 7 uses the normal curve as an approximation, and Session 8 reaches the central limit theorem "
                       "and the sampling distributions needed in Modules 3–5."),
        "sessions": {
            1: {"toc": "Bernoulli and binomial", "fig": "w-binom"},
            2: {"toc": "Binomial: mode and fitting", "before": [("Applications", "w-fit")]},
            3: {"toc": "Poisson distribution", "fig": "w-pois"},
            4: {"toc": "Geometric; memoryless property", "fig": "w-geom"},
            5: {"toc": "Uniform and exponential", "fig": "w-expo"},
            6: {"toc": "Normal distribution", "fig": "w-norm"},
            7: {"toc": "Normal approximations", "fig": "w-approx"},
            8: {"toc": "CLT; chi-square, t, F", "fig": "w-samp", "before": [("The chi-square distribution", "w-clt")]},
        },
        "params": {"vA": "String(1+0.5*d)", "vB": "60+d"},
        "assignment": {"4": [(r"\(\lambda=1+0.5d\)", r"\(\lambda={vA}\)")], "8": [(r"\(N(60+d,\ 8^2)\)", r"\(N({vB},\ 8^2)\)")]},
    },
    3: {
        "title_plain": "Testing of Hypothesis",
        "title_html": "Testing of <em>Hypothesis</em>",
        "favicon": "H%E2%82%80",
        "sub": ("How data decide between two claims. The seven-step procedure, the two kinds of error and power, p-values, the Z, t, chi-square and F tests, "
                "goodness of fit and independence, and tests that do not assume a normal population."),
        "description": ("MAT1010 Module 3: null and alternative hypotheses, Type I and II errors, power, p-values, Z tests, t tests, chi-square and F tests, goodness of fit, "
                        "sign test, Wilcoxon signed-rank, Mann–Whitney and Kolmogorov–Smirnov tests, with live graphs and solved problems."),
        "hours": 11, "co": "CO4",
        "follows": "Follows the MAT1010 study material and <b>Walpole et al., Probability and Statistics for Engineers and Scientists</b> (9th ed., ch. 10 and 16), with Mendenhall et al. (13th ed., ch. 9, 10, 14, 15).",
        "plan_intro": ("Module 3 has eleven hours: ten sessions and one problem-solving session. Sessions 1–3 set up the logic of a test: hypotheses, errors, power and p-values. "
                       "Sessions 4–8 give the standard tests for means, proportions, variances and frequencies. Sessions 9–10 give the nonparametric tests for data that are not normal."),
        "sessions": {
            1: {"toc": "Hypotheses; seven steps", "fig": "w-region"},
            2: {"toc": "Type I, II errors; power", "fig": "w-power"},
            3: {"toc": "p-values; Z test", "before": [("Tests and confidence intervals", "w-pval")]},
            4: {"toc": "Two means; proportions", "before": [("Applications", "w-prop")]},
            5: {"toc": "One-sample and paired t", "before": [("Applications", "w-paired")]},
            6: {"toc": "Two-sample t", "before": [("Applications", "w-twot")]},
            7: {"toc": "χ² and F tests on variances", "before": [("Applications", "w-var")]},
            8: {"toc": "Goodness of fit; independence", "before": [("Contingency tables", "w-gof")]},
            9: {"toc": "Sign and signed-rank tests", "before": [("Applications", "w-wilcox")]},
            10: {"toc": "Mann–Whitney; K–S", "before": [("The one-sample Kolmogorov", "w-mw"), ("Applications", "w-ks")]},
        },
        "params": {"vA": "1470+5*d", "vB": "(25+0.2*d).toFixed(1)"},
        "assignment": {"3": [(r"\(\bar x=1470+5d\)", r"\(\bar x={vA}\)")], "7": [(r"\bar x_1=25.0+0.2d", r"\bar x_1={vB}")]},
    },
    4: {
        "title_plain": "Correlation and Regression",
        "title_html": "Correlation and <em>Regression</em>",
        "favicon": "r",
        "sub": ("How strongly two variables move together, and how to predict one from others. Pearson, Spearman, partial and multiple correlation; the least-squares line, "
                "its inference, multiple regression, and the checks that tell you whether to trust the model."),
        "description": ("MAT1010 Module 4: Pearson and Spearman correlation, partial and multiple correlation, simple and multiple linear regression, inference, "
                        "residual diagnostics, multicollinearity and validation, with live graphs and solved problems."),
        "hours": 8, "co": "CO5",
        "follows": "Follows the MAT1010 study material and <b>Walpole et al.</b> (9th ed., ch. 11, 12, §16.7), with Mendenhall et al. (13th ed., ch. 12, 13, 15) and Gupta &amp; Kapoor.",
        "plan_intro": ("Module 4 has eight hours: seven sessions and one problem-solving session. Sessions 1–3 measure association; Sessions 4–5 fit and test the regression line; "
                       "Session 6 adds more predictors; Session 7 checks the model."),
        "sessions": {
            1: {"toc": "Pearson's correlation", "fig": "w-scatter"},
            2: {"toc": "Spearman's rank correlation", "before": [("Applications", "w-spear")]},
            3: {"toc": "Partial and multiple correlation", "before": [("Applications", "w-partial")]},
            4: {"toc": "Least-squares line", "fig": "w-ols"},
            5: {"toc": "Inference in regression", "before": [("Applications", "w-band")]},
            6: {"toc": "Multiple regression", "before": [("Testing in multiple regression", "w-plane")]},
            7: {"toc": "Diagnostics and validation", "fig": "w-resid"},
        },
        "params": {"vA": "14+d", "vB": "80+2*d"},
        "assignment": {"3": [(r"\(14+d\)", r"\({vA}\)")], "7": [(r"\(S_{yy}=80+2d\)", r"\(S_{yy}={vB}\)")]},
    },
    5: {
        "title_plain": "Analysis of Variance",
        "title_html": "Analysis of <em>Variance</em>",
        "favicon": "F",
        "sub": ("Compare several means with one test, and plan the experiment so that the test can see the difference. One-way and two-way ANOVA; "
                "the completely randomised, randomised block and Latin square designs."),
        "description": ("MAT1010 Module 5: principles of experimental design, one-way and two-way ANOVA, completely randomised design, critical difference, Tukey's test, "
                        "randomised block design, Latin square design, efficiency, with live graphs and solved problems."),
        "hours": 8, "co": "CO6",
        "follows": "Follows the MAT1010 study material and <b>Walpole et al.</b> (9th ed., ch. 13), with Mendenhall et al. (13th ed., ch. 11) and Gupta &amp; Kapoor (Latin square design).",
        "plan_intro": ("Module 5 has eight hours: seven sessions and one problem-solving session. Sessions 1–3 explain and carry out one-way ANOVA; "
                       "Sessions 4–5 add a second factor or blocks; Sessions 6–7 control two nuisance factors with a Latin square and compare the three designs."),
        "sessions": {
            1: {"toc": "Design principles; idea of ANOVA", "before": [("Applications", "w-split")]},
            2: {"toc": "One-way ANOVA", "fig": "w-fdist"},
            3: {"toc": "CRD; comparing means", "before": [("Applications", "w-cd")]},
            4: {"toc": "Two-way ANOVA", "fig": "w-profile"},
            5: {"toc": "Randomised block design", "before": [("One missing observation", "w-rbd")]},
            6: {"toc": "Latin square: layout", "fig": "w-latin"},
            7: {"toc": "Latin square: analysis; designs", "before": [("Applications", "w-designs")]},
        },
        "params": {"vA": "18+d", "vB": "30+d"},
        "assignment": {"3": [(r"\(18+d\)", r"\({vA}\)")], "7": [(r"\(30+d\)", r"\({vB}\)")]},
    },
}
