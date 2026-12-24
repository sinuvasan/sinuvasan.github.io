"""HTML shells of the MAT1010 graphs. Behaviour lives in teaching/mat1010/module-N/widgets.js.

data-k  state key of a slider or button group      data-v  shows a slider's value
data-o  read-out filled by the script              data-act button action
"""


def seg(k, *opts):
    return f'<div class="seg" data-k="{k}">' + "".join(
        f'<button aria-pressed="{"true" if i == 0 else "false"}" data-value="{v}">{t}</button>' for i, (v, t) in enumerate(opts)) + "</div>"


def sl(k, label, lo, hi, step, val):
    return (f'<label class="slider"><span><span>{label}</span> <b data-v="{k}"></b></span>'
            f'<input type="range" data-k="{k}" min="{lo}" max="{hi}" step="{step}" value="{val}"></label>')


def ro(*items):
    return '<div class="readouts">' + "".join(
        f'<div class="ro{" hl" if i == 0 else ""}"><span>{t}</span><b data-o="{k}">—</b></div>' for i, (k, t) in enumerate(items)) + "</div>"


def btn(act, label):
    return f'<button class="step-btn" data-act="{act}">{label}</button>'


def W(wid, title, hint, aria, *side):
    return f"""<div class="widget" id="{wid}">
    <div class="widget-head"><span class="widget-title">{title}</span><span class="widget-hint">{hint}</span></div>
    <div class="widget-body">
      <div class="widget-stage"><canvas aria-label="{aria}"></canvas></div>
      <div class="widget-side">
        {"".join(side)}
        <p class="side-note"></p>
      </div>
    </div>
  </div>"""


WIDGETS = {w.split('id="', 1)[1].split('"', 1)[0]: w for w in [
    # ------------------------------------------------------------ Module 1
    W("w-venn", "Events on a Venn diagram", "Choose an event, then change the probabilities", "Venn diagram of two events",
      seg("ev", ("or", r"\(E\cup F\)"), ("and", r"\(EF\)"), ("not", r"\(E^c\)"), ("only", r"\(EF^c\)"), ("none", r"\(E^cF^c\)")),
      sl("a", r"\(P(E)\)", 0.05, 0.9, 0.01, 0.5), sl("b", r"\(P(F)\)", 0.05, 0.9, 0.01, 0.4), sl("ab", r"\(P(EF)\)", 0, 0.9, 0.01, 0.2),
      ro(("p", "shaded event"), ("cond", r"\(P(E\,|\,F)\)"), ("ind", "independent?"))),
    W("w-rel", "Reliability of a system", "Each component works independently", "Block diagram of a system with components A, B and C",
      seg("cfg", ("mixed", r"Mixed"), ("series", "Series"), ("parallel", "Parallel")),
      sl("a", r"\(p_A\)", 0, 1, 0.01, 0.95), sl("b", r"\(p_B\)", 0, 1, 0.01, 0.9), sl("c", r"\(p_C\)", 0, 1, 0.01, 0.85),
      ro(("r", "system reliability"), ("f", "P(system fails)"), ("ga", "P(A works | system failed)"))),
    W("w-bayes", "Total probability and Bayes on a tree", "Multiply along a branch; add the branches that end in E", "Probability tree with prior and conditional probabilities",
      seg("case", ("ins", "Policyholders"), ("med", "Rare disease"), ("spam", "Spam word")),
      sl("p", r"prior \(P(F)\)", 0.005, 0.95, 0.005, 0.3), sl("s", r"\(P(E\,|\,F)\)", 0.01, 1, 0.01, 0.4), sl("q", r"\(P(E\,|\,F^c)\)", 0, 1, 0.01, 0.2),
      ro(("post", r"\(P(F\,|\,E)\)"), ("pe", r"\(P(E)\)"), ("two", r"after a second \(E\)"))),
    W("w-cdf", "From pmf to distribution function", "Move x: F(x) collects every bar at or below x", "Probability mass function above its step distribution function",
      seg("d", ("coins", "Heads in 3 tosses"), ("die", "One die"), ("dice", "Sum of two dice")),
      sl("t", r"position of \(x\)", 0, 1, 0.005, 0.55), ro(("F", r"\(F(x)=P(X\le x)\)"), ("x", r"\(x\)"), ("jump", r"\(P(X=x)\)"))),
    W("w-pdf", "Probability is area under the pdf", "Move a and b; compare the area with the rise of F", "Density with a shaded interval, above its distribution function",
      seg("d", ("lin", r"\(x/2\)"), ("exp", r"\(e^{-x}\)"), ("par", r"\(\tfrac34(1-x^2)\)")),
      sl("a", r"move \(a\)", 0, 1, 0.01, 0.25), sl("b", r"move \(b\)", 0, 1, 0.01, 0.75),
      ro(("p", r"\(P(a&lt;X&lt;b)\)"), ("ab", "interval"), ("m", "median"))),
    W("w-moments", "Mean, spread, skewness and kurtosis", "Drag the tops of the bars", "Bar chart of a pmf balanced at its mean",
      seg("shape", ("sym", "Symmetric"), ("right", "Skewed right"), ("left", "Skewed left"), ("flat", "Flat")),
      ro(("mu", r"mean \(\mu\)"), ("var", r"variance \(\mu_2\)"), ("g1", r"\(\gamma_1=\mu_3/\mu_2^{3/2}\)"), ("b2", r"\(\beta_2=\mu_4/\mu_2^2\)"))),
    W("w-joint", "Joint density and its slices", "Move x: the slice, rescaled to area 1, is the conditional pdf", "Heat map of a joint density with a vertical slice and the conditional density",
      seg("d", ("sq", r"\(x+y\), square"), ("tri", r"\(8xy\), \(0&lt;y&lt;x&lt;1\)"), ("ind", r"\(4xy\), square")),
      sl("x", r"slice at \(x\)", 0.05, 0.95, 0.01, 0.6),
      ro(("fx", r"marginal \(f_X(x)\)"), ("ey", r"\(\operatorname{E}[Y\,|\,X=x]\)"), ("tri", r"\(P(X+Y&lt;1)\)"))),
    W("w-cov", "Covariance, correlation and Var(X + Y)", "600 simulated points", "Scatter diagram of two correlated random variables",
      seg("kind", ("lin", "Linear relation"), ("sq", r"\(Y=X^2\)")),
      sl("r", r"\(\rho\)", -0.99, 0.99, 0.01, 0.7), sl("sx", r"\(\sigma_X\)", 0.5, 2, 0.1, 1.0), sl("sy", r"\(\sigma_Y\)", 0.5, 2, 0.1, 1.5),
      ro(("cov", r"\(\operatorname{Cov}(X,Y)\)"), ("vs", r"\(\operatorname{Var}(X+Y)\)"), ("vd", r"\(\operatorname{Var}(X-Y)\)"))),
    # ------------------------------------------------------------ Module 2
    W("w-binom", "The binomial distribution", "n independent trials, success probability p", "Bar chart of the binomial pmf",
      seg("m", ("eq", "exactly k"), ("le", "at most k"), ("ge", "at least k")),
      sl("n", r"\(n\)", 1, 40, 1, 10), sl("p", r"\(p\)", 0.01, 0.99, 0.01, 0.5), sl("k", r"\(k\)", 0, 40, 1, 5),
      ro(("P", "probability"), ("mean", r"mean \(np\)"), ("sd", r"SD \(\sqrt{npq}\)"), ("mode", "mode"))),
    W("w-fit", "Fitting a binomial distribution", "Observed frequencies (gold) against expected (blue)", "Observed and expected frequencies side by side",
      seg("d", ("defect", "Defectives, 100 samples of 5"), ("boys", "Boys in 800 families of 4")),
      sl("p", r"trial value of \(p\)", 0.02, 0.98, 0.001, 0.3), btn("hat", r"Use \(\hat p=\bar x/n\)"),
      ro(("gap", r"\(\sum(o-e)^2/e\)"), ("hat", r"\(\hat p\)"), ("mx", r"\(\bar x\) against \(np\)"))),
    W("w-pois", "Poisson, and the binomial it comes from", "Keep np = λ and let n grow", "Poisson pmf with binomial pmf overlaid",
      sl("l", r"\(\lambda\)", 0.2, 12, 0.1, 3), sl("n", r"\(n\) (with \(p=\lambda/n\))", 15, 300, 1, 20),
      ro(("p0", r"\(P(X=0)=e^{-\lambda}\)"), ("mode", "mode"), ("d", "largest gap, binomial − Poisson"))),
    W("w-geom", "Geometric distribution and lack of memory", "After s failures, look at the remaining trials", "Geometric pmf and the conditional pmf after s failures",
      sl("p", r"\(p\)", 0.05, 0.9, 0.01, 0.3), sl("s", r"failures so far \(s\)", 0, 10, 1, 3),
      ro(("tail", r"\(P(X&gt;s)=q^s\)"), ("mean", r"mean \(1/p\)"), ("cond", r"\(P(X&gt;s+2\,|\,X&gt;s)\)"))),
    W("w-expo", "Uniform and exponential", "Shaded area is P(a < X < b)", "Density with a shaded interval",
      seg("d", ("exp", "Exponential"), ("uni", r"Uniform on \((0,\,2/\lambda)\)")),
      sl("l", r"rate \(\lambda\)", 0.2, 2, 0.05, 1), sl("a", r"\(a\)", 0, 6, 0.05, 0.5), sl("b", r"\(b\)", 0, 6, 0.05, 1.5),
      ro(("P", r"\(P(a&lt;X&lt;b)\)"), ("mean", r"mean"), ("med", "median"), ("mem", r"\(P(X&gt;a+1\,|\,X&gt;a)\)"))),
    W("w-norm", "The normal curve", "The z-scale below shows the standardised limits", "Normal density with a shaded interval and a z scale",
      seg("r", ("free", "Any limits"), ("1", r"\(\pm1\sigma\)"), ("2", r"\(\pm2\sigma\)"), ("3", r"\(\pm3\sigma\)")),
      sl("m", r"\(\mu\)", 30, 70, 0.5, 50), sl("s", r"\(\sigma\)", 2, 15, 0.5, 8), sl("a", r"from \(a\)", 0, 100, 0.5, 45), sl("b", r"to \(b\)", 0, 100, 0.5, 62),
      ro(("P", r"\(P(a&lt;X&lt;b)\)"), ("z", r"\(z\)-limits"), ("top", r"\(P(X&gt;b)\)"))),
    W("w-approx", "Normal approximation with continuity correction", "The bar at k covers k − ½ to k + ½", "Binomial histogram with a normal curve",
      seg("m", ("eq", r"\(P(X=k)\)"), ("le", r"\(P(X\le k)\)")),
      sl("n", r"\(n\)", 5, 100, 1, 40), sl("p", r"\(p\)", 0.05, 0.95, 0.01, 0.5), sl("k", r"\(k\)", 0, 100, 1, 20),
      ro(("ex", "exact binomial"), ("cc", "normal, corrected"), ("no", "normal, uncorrected"), ("npq", r"\(npq\)"))),
    W("w-clt", "The central limit theorem", "3000 simulated sample means", "Histogram of sample means with the normal limit",
      seg("pop", ("exp", "Exponential"), ("uni", "Uniform"), ("two", "0 or 1, p = 0.1")),
      sl("n", r"sample size \(n\)", 1, 60, 1, 2), btn("again", "Draw new samples"),
      ro(("sd", "SD of the means"), ("th", r"\(\sigma/\sqrt n\)"), ("m", "average of the means"))),
    W("w-samp", "The t, chi-square and F distributions", "Shaded area is α; its left edge is the table value", "Density of a sampling distribution with its upper tail shaded",
      seg("d", ("t", r"\(t\)"), ("chi", r"\(\chi^2\)"), ("F", r"\(F\)")),
      sl("v", r"degrees of freedom \(\nu\)", 1, 40, 1, 5), sl("w", r"denominator \(\nu_2\)", 2, 60, 1, 10), sl("al", r"\(\alpha\)", 0.005, 0.1, 0.005, 0.05),
      ro(("c", "upper point"), ("mean", "mean"), ("cmp", "compare"))),
    # ------------------------------------------------------------ Module 3
    W("w-region", "Critical region and decision", "Move the observed z in and out of the critical region", "Standard normal curve with critical region and observed statistic",
      seg("tail", ("two", r"\(H_1:\mu\ne\mu_0\)"), ("right", r"\(H_1:\mu&gt;\mu_0\)"), ("left", r"\(H_1:\mu&lt;\mu_0\)")),
      sl("al", r"level \(\alpha\)", 0.005, 0.2, 0.005, 0.05), sl("z", r"observed \(z\)", -4, 4, 0.01, 1.8),
      ro(("dec", "decision"), ("crit", "critical value"), ("p", r"\(p\)-value"))),
    W("w-power", "Type I error, Type II error and power", r"\(H_0:\mu=500\) against \(H_1:\mu&lt;500\), \(\sigma=10\)", "Two sampling distributions with alpha and beta shaded",
      sl("mu", r"true mean \(\mu\)", 490, 500, 0.5, 495), sl("n", r"\(n\)", 4, 100, 1, 25), sl("al", r"\(\alpha\)", 0.005, 0.2, 0.005, 0.05),
      ro(("pow", r"power \(1-\beta\)"), ("beta", r"\(\beta\)"), ("c", r"reject if \(\bar x\) is below"), ("need", r"\(n\) for power 0.90"))),
    W("w-pval", "The p-value and the confidence interval", r"Life spans: \(H_0:\mu=70\), \(\sigma=8.9\)", "Sampling distribution of the mean under the null hypothesis",
      seg("tail", ("right", r"\(H_1:\mu&gt;70\)"), ("two", r"\(H_1:\mu\ne70\)"), ("left", r"\(H_1:\mu&lt;70\)")),
      sl("x", r"sample mean \(\bar x\)", 66, 74, 0.1, 71.8), sl("n", r"\(n\)", 10, 400, 5, 100),
      ro(("p", r"\(p\)-value"), ("z", r"\(z\)"), ("ci", "95% interval"))),
    W("w-prop", "Comparing two proportions", "Dots are the sample proportions, bars are ±1.96 standard errors", "Two sample proportions with error bars",
      sl("p1", r"\(\hat p_1\)", 0.05, 0.95, 0.01, 0.6), sl("n1", r"\(n_1\)", 30, 1000, 10, 200), sl("p2", r"\(\hat p_2\)", 0.05, 0.95, 0.01, 0.48), sl("n2", r"\(n_2\)", 30, 1000, 10, 500),
      ro(("p", r"\(p\)-value (two-sided)"), ("z", r"\(z\)"), ("pool", r"pooled \(\hat p\)"))),
    W("w-paired", "Why pairing matters", "Tutorial scores of six students, before and after", "Lines joining each student's score before and after",
      sl("sp", "differences between students", 0, 3, 0.05, 1), sl("g", "common extra gain", -6, 6, 0.5, 0),
      ro(("tp", r"paired \(t\) (5 df)"), ("pp", r"its \(p\) (one-sided)"), ("ti", r"two-sample \(t\) (10 df)"), ("pi", r"its \(p\)"))),
    W("w-twot", "Pooled and Welch t tests", r"Abrasive wear: \(H_0:\mu_1-\mu_2=2\), \(H_1:\mu_1-\mu_2&gt;2\)", "t density with the critical region and the observed t",
      seg("m", ("pool", "Pooled"), ("welch", "Welch")),
      sl("x1", r"\(\bar x_1\)", 80, 95, 0.5, 85), sl("s1", r"\(s_1\)", 1, 12, 0.5, 4), sl("s2", r"\(s_2\)", 1, 12, 0.5, 5), sl("n1", r"\(n_1\)", 3, 40, 1, 12), sl("n2", r"\(n_2\)", 3, 40, 1, 10),
      ro(("t", r"\(t\)"), ("df", "df"), ("c", r"\(t_{0.05}\)"), ("p", r"\(p\)-value"))),
    W("w-var", "Tests on variances", "Upper-tailed tests at 5%", "Density of the test statistic with the critical region",
      seg("m", ("chi", r"One variance, \(\chi^2\)"), ("F", r"Two variances, \(F\)")),
      sl("n1", r"\(n\) (or \(n_1\))", 3, 40, 1, 10), sl("n2", r"\(n_2\)", 3, 40, 1, 10), sl("q", r"\(s^2/\sigma_0^2\) (or \(s_1^2/s_2^2\))", 0.2, 5, 0.01, 1.78),
      ro(("s", "statistic"), ("c", "critical value"), ("p", r"\(p\)-value"))),
    W("w-gof", "Is the die balanced?", "Drag the bars; each toss you add changes the expected value too", "Observed face counts with the expected line",
      btn("reset", "Walpole's data"), btn("fair", "Toss a fair die 120 times"), btn("load", "Toss a loaded die"),
      ro(("chi", r"\(\chi^2\) (5 df)"), ("p", r"\(p\)-value"), ("n", "tosses"), ("dec", "at 5%"))),
    W("w-wilcox", "Sign test and signed-rank test", "Hedge-trimmer data: move the hypothesised median", "Signed ranks of the differences from the hypothesised median",
      sl("m", r"\(\tilde\mu_0\)", 0.8, 2.3, 0.05, 1.8),
      ro(("w", r"\(w=\min(w_+,w_-)\)"), ("c", "critical value (5%)"), ("sg", "plus / minus signs"), ("ps", r"sign test \(p\)"))),
    W("w-mw", "The Mann–Whitney test on two samples", "Shift brand B and watch U", "Dot strips of the two samples on one scale",
      sl("d", "shift added to brand B", -3, 3, 0.1, 0), ro(("u", r"\(u=\min(u_1,u_2)\)"), ("w1", r"rank sum \(w_1\)"), ("uu", r"\(u_1,\ u_2\)"), ("dec", "critical value 17"))),
    W("w-ks", "The Kolmogorov–Smirnov distance", "Ten gaps between requests against an exponential model", "Empirical and model distribution functions with the largest gap",
      sl("m", "model mean (minutes)", 0.4, 8, 0.1, 2), ro(("d", r"\(D\)"), ("at", r"at \(x\)"), ("dec", r"\(D_{0.05,10}=0.409\)"))),
    # ------------------------------------------------------------ Module 4
    W("w-scatter", "Correlation of a scatter diagram", "Drag any point", "Scatter diagram with draggable points and the least-squares line",
      seg("d", ("hours", "Hours and marks"), ("none", "No relation"), ("curve", "Curved"), ("out", "One outlier")),
      ro(("r", r"\(r\)"), ("r2", r"\(r^2\)"), ("t", r"\(t\) for \(\rho=0\)"), ("p", r"\(p\)-value"))),
    W("w-spear", "Pearson against Spearman", "Ranks ignore the shape of a monotonic curve", "Scatter diagram beside the scatter of ranks",
      sl("k", r"curvature \(k\) in \(y=x^k\)", 0.2, 8, 0.1, 3), sl("o", "lower the last point", 0, 1, 0.05, 0),
      ro(("rs", r"Spearman \(r_s\)"), ("r", r"Pearson \(r\)"), ("d2", r"\(\sum d^2\)"))),
    W("w-partial", "Partial and multiple correlation", r"How much of \(x_1\) do \(x_2\) and \(x_3\) explain?", "Stacked bar of explained variation",
      sl("a", r"\(r_{12}\)", -0.99, 0.99, 0.01, 0.75), sl("b", r"\(r_{13}\)", -0.99, 0.99, 0.01, 0.55), sl("c", r"\(r_{23}\)", -0.99, 0.99, 0.01, 0.45),
      ro(("R", r"\(R_{1.23}\)"), ("p", r"\(r_{12.3}\)"), ("q", r"\(r_{13.2}\)"), ("ok", "consistent?"))),
    W("w-ols", "Least squares: make the squares small", "Sensor calibration data", "Data, a trial line and the squares of its residuals",
      sl("b0", r"intercept \(b_0\)", -4, 8, 0.05, 4), sl("b1", r"slope \(b_1\)", 0, 4, 0.01, 1.4), btn("fit", "Least-squares line"),
      sl("y", "read a voltage (mV)", 1, 21, 0.1, 15),
      ro(("sse", "SSE of your line"), ("min", "smallest possible"), ("x", r"concentration read off"))),
    W("w-band", "Confidence band and prediction band", "Hours and marks; the inner band is for the mean, the outer for one student", "Regression line with confidence and prediction bands",
      seg("cl", ("0.95", "95%"), ("0.90", "90%"), ("0.99", "99%")), sl("x", r"\(x_0\) (hours)", 0, 16, 0.1, 7),
      ro(("y", r"\(\hat y_0\)"), ("ci", "mean response"), ("pi", "one new student"))),
    W("w-plane", "The regression plane", "Drag to rotate; move the two predictors", "Three-dimensional scatter with the fitted plane",
      sl("a", r"advertising \(x_1\)", 1, 10, 0.1, 6), sl("b", r"price \(x_2\)", 38, 52, 0.5, 45), ro(("y", "predicted sales"), ("eq", r"\(R^2\)"), ("f", r"\(F\) (2, 5 df)"))),
    W("w-resid", "Reading residual plots", "Data and line above, residuals below", "Regression data with the matching residual plot",
      seg("d", ("curve", "Curved"), ("good", "Good model"), ("fun", "Funnel"), ("out", "Outlier"), ("lev", "High leverage")),
      ro(("r2", r"\(R^2\)"), ("e", r"largest \(|e_i|/s\)"), ("h", r"largest leverage \(h_i\)"))),
    # ------------------------------------------------------------ Module 5
    W("w-split", "Variation between and within groups", "Fertiliser data: spread the means or the observations", "Three groups with their means and the split of the total variation",
      sl("bt", "distance between means", 0, 2, 0.05, 1), sl("wi", "spread inside groups", 0.2, 4, 0.05, 1),
      ro(("f", r"\(f=\) MSTr / MSE"), ("c", r"\(f_{0.05}(2,6)\)"), ("s", "SSTr, SSE"))),
    W("w-fdist", "The F test of one-way ANOVA", "Only large f speaks against equal means", "F density with the critical region and the observed f",
      sl("k", r"treatments \(k\)", 2, 10, 1, 5), sl("N", r"observations \(N\)", 12, 100, 1, 30), sl("f", r"observed \(f\)", 0.1, 8, 0.05, 4.3),
      ro(("p", r"\(p\)-value"), ("c", r"\(f_{0.05}(k-1,N-k)\)"), ("df", "df"))),
    W("w-cd", "Which means differ?", "Drag the four means. A bar joins means that do not differ", "Four treatment means with comparison bars",
      seg("m", ("cd", "Critical difference"), ("hsd", "Tukey HSD")),
      sl("mse", "MSE", 0.5, 12, 0.1, 3.4), sl("n", r"replicates \(n\)", 2, 12, 1, 5),
      ro(("d", "least significant gap"), ("f", r"overall \(f\)"), ("fc", r"\(f_{0.05}\)"), ("cnt", "pairs that differ"))),
    W("w-profile", "Profile plot and interaction", "Machines and operators, one observation per cell", "Profiles of three machines across four operators",
      sl("g", "add interaction", 0, 4, 0.1, 0), ro(("fr", r"\(f\), machines"), ("fc", r"\(f\), operators"), ("sse", "SSE (6 df)"))),
    W("w-rbd", "What blocking buys", "Wheat trial: 4 varieties in 5 blocks", "Partition of the total sum of squares with and without blocks",
      sl("b", "strength of block differences", 0, 2, 0.05, 1),
      ro(("re", "relative efficiency"), ("fr", r"\(f\) with blocks (RBD)"), ("fc", r"\(f\) ignoring blocks (CRD)"))),
    W("w-latin", "Building a Latin square", "Each letter once in every row and every column", "A Latin square of coloured cells",
      seg("m", ("4", "4 × 4"), ("3", "3 × 3"), ("5", "5 × 5"), ("6", "6 × 6")), btn("rand", "Randomise"), btn("cyc", "Cyclic square"),
      ro(("n", "runs needed"), ("full", "runs for all combinations"), ("e", "error df"))),
    W("w-designs", "One experiment, three analyses", "Machine settings A–E, with operators and days as nuisance factors", "Partition of the total sum of squares under three designs",
      seg("d", ("lsd", "Latin square"), ("rbd", "RBD (operators)"), ("crd", "CRD")),
      sl("r", "operator differences", 0, 3, 0.05, 1), sl("c", "day differences", 0, 3, 0.05, 1),
      ro(("f", r"\(f\) for settings"), ("c", r"\(f_{0.05}\)"), ("mse", "MSE"), ("df", "error df"))),
]}
