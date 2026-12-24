"""Statistical tables 1-10 of MAT1010 as one page with a calculator."""
import os
import re

import widgets as Wd


def cell(t):
    t = re.sub(r"\\\[2pt\]|\\(midrule|toprule|bottomrule)|\\cmidrule(\([a-z]+\))?\{[^}]*\}", "", t).strip()
    t = t.replace("$-$", "−").replace("--", "–")
    t = re.sub(r"\$([^$]*)\$", r"\\(\1\\)", t)
    t = re.sub(r"\\(quad|small|bfseries|sffamily)(?![a-zA-Z])", " ", t).replace("\\ ", " ")
    return re.sub(r"\s+", " ", t).strip()


def tabular(body):
    rows = [r for r in re.split(r"\\\\(?:\[[^\]]*\])?", body)]
    head, out, mid = [], [], False
    for r in rows:
        if "\\midrule" in r:
            mid = True
        r = r.replace("$n_1\\backslash n_2$", "$n_1\\,\\backslash\\,n_2$")
        cells = []
        for c in r.split("&"):
            m = re.search(r"\\multicolumn\{(\d+)\}\{[^}]*\}\{(.*)\}\s*$", c.strip(), re.S)
            cells.append((cell(m.group(2)), int(m.group(1))) if m else (cell(c), 1))
        if not any(t for t, _ in cells):
            continue
        tag = "td" if mid else "th"
        tr = "".join(f'<{"th" if i == 0 else tag}{f" colspan={n}" if n > 1 else ""}>{t}</{"th" if i == 0 else tag}>' for i, (t, n) in enumerate(cells))
        (out if mid else head).append(f"<tr>{tr}</tr>")
    return f'<div class="stat-table" tabindex="0"><table><thead>{"".join(head)}</thead><tbody>{"".join(out)}</tbody></table></div>'


def read(path, B):
    tex = open(path).read()
    tex = re.sub(r"(?<!\\)%.*", "", tex)
    parts = re.split(r"\\section\*\{", tex)[1:]
    res = []
    for p in parts:
        title, k = B.read_arg("{" + p, 0)
        text = ("{" + p)[k:]
        note = re.search(r"\{\\small ((?:[^{}]|\{[^{}]*\})*)\}", text)
        html = []
        subs = list(re.finditer(r"\\begin\{tabular\}", text))
        prev = 0
        for m in subs:
            i = m.end()
            _, i = B.read_arg(text, i)
            j = text.index("\\end{tabular}", i)
            s = re.search(r"\\color\{navy\}([^{}]*?)\}\\par", text[prev:m.start()])
            if s:
                html.append(f"<h4>{cell(s.group(1))}</h4>")
            html.append(tabular(text[i:j]))
            prev = j
        res.append((cell(title), cell(note.group(1).replace("``", "“").replace("''", "”")) if note else "", "".join(html)))
    return res


def num(k, label, val, step):
    return f'<label class="num"><span>{label}</span><input type="number" data-k="{k}" value="{val}" step="{step}"></label>'


CALC = Wd.W("w-calc", "Table calculator", "More decimals than the printed tables", "Density curve with the chosen area shaded",
            Wd.seg("d", ("z", "Normal"), ("t", r"\(t\)"), ("chi", r"\(\chi^2\)"), ("F", r"\(F\)")),
            Wd.seg("m", ("val", "Area from a value"), ("crit", "Value from an area")),
            '<div class="nums">' + num("x", "value", 1.96, 0.01) + num("p", r"upper-tail area \(\alpha\)", 0.05, 0.005) + num("a", r"df \(\nu\) (or \(\nu_1\))", 10, 1) + num("b", r"df \(\nu_2\)", 10, 1) + "</div>",
            Wd.ro(("up", "upper-tail area"), ("lo", "area to the left"), ("two", "both tails"), ("c", "value")))


def build(root, B):
    a = os.path.join(root, "Module_02", "Formula_Sheet", "M02_Statistical_Tables.tex")
    b = os.path.join(root, "Module_03", "Formula_Sheet", "M03_Nonparametric_Tables.tex")
    page = [B.section("calc", "↦", "Calculator", "Calculator",
                      '<p class="prose">Use it to check a table reading or to find a value between two entries. In a test you use the printed tables, so practise with those too.</p>' + CALC)]
    n = 0
    for title, note, html in read(a, B) + read(b, B):
        n += 1
        m = re.match(r"Table (\d+)\.\s*(.*)", title)
        assert m and int(m.group(1)) == n, title
        short = ["Normal", "t", "Chi-square", "F, 5%", "F", "F", "Signed-rank", "Mann–Whitney, 5%", "Mann–Whitney, 10%", "Kolmogorov–Smirnov"][n - 1]
        if n in (5, 6):
            short = "F, " + ("2.5%" if "0.025" in title or ".025" in title else "1%")
        page.append(B.section(f"t{n}", str(n), short, m.group(2), (f'<p class="prose">{note}</p>' if note else "") + html))
    B.side_page("tables", "Statistical tables", "Statistical <em>Tables</em>", "Statistical tables",
                "The tables used in Modules 2 to 5, with a calculator that shades the area it computes.",
                ["Tables 1–10", "Normal · t · χ² · F", "Nonparametric tests"],
                "Statistical tables for MAT1010: standard normal, t, chi-square, F, Wilcoxon signed-rank, Mann-Whitney U and Kolmogorov-Smirnov critical values, with a calculator.",
                "\n".join(page), '  <script defer src="../stats.js"></script>\n  <script defer src="widgets.js"></script>')
