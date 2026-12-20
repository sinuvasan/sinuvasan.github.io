"""Convert the MAT1002 study-material LaTeX (mat1002notes.sty) into lesson-page HTML.

Only the constructs used in the MAT1002 notes are handled. Mathematics is kept
as \\( ... \\) and \\[ ... \\] for KaTeX auto-render; the custom macros of the
style files (\\dd, \\IF, \\Lap, \\iLap, \\vb, \\rank, \\tr, \\Pn, \\Zt, \\iZt) are expanded so KaTeX understands them.
"""
import html
import re

MATH_MACROS = [
    (re.compile(r"\\dd(?![a-zA-Z])"), r"\\mathrm{d}"),
    (re.compile(r"\\IF(?![a-zA-Z])"), r"\\text{I.F.}"),
    (re.compile(r"\\iLap(?![a-zA-Z])"), r"\\mathcal{L}^{-1}"),
    (re.compile(r"\\Lap(?![a-zA-Z])"), r"\\mathcal{L}"),
    (re.compile(r"\\vb(?![a-zA-Z])"), r"\\mathbf"),
    (re.compile(r"\\rank(?![a-zA-Z])"), r"\\operatorname{rank}"),
    (re.compile(r"\\tr(?![a-zA-Z])"), r"\\operatorname{tr}"),
    (re.compile(r"\\Pn(?![a-zA-Z])"), r"P_"),
    (re.compile(r"\\iZt(?![a-zA-Z])"), r"\\mathcal{Z}^{-1}"),
    (re.compile(r"\\Zt(?![a-zA-Z])"), r"\\mathcal{Z}"),
    (re.compile(r"\\lt(?![a-zA-Z])"), "<"),
    (re.compile(r"\\gt(?![a-zA-Z])"), ">"),
]


# --------------------------------------------------------------------------
# Low-level scanning helpers
# --------------------------------------------------------------------------

def read_group(s, i, open_="{", close="}"):
    """s[i] == open_; return (content, index after the matching close)."""
    assert s[i] == open_, (s[i:i + 30], open_)
    depth, j = 0, i
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if open_ != "{" and c == "{":
            _, j = read_group(s, j)
            continue
        if c == open_:
            depth += 1
        elif c == close:
            depth -= 1
            if depth == 0:
                return s[i + 1:j], j + 1
        j += 1
    raise ValueError("unbalanced group: " + s[i:i + 60])


def skip_ws(s, i):
    while i < len(s) and s[i] in " \t\n":
        i += 1
    return i


def read_opt(s, i):
    """Optional [..] argument at s[i] (after spaces). Returns (content|None, i)."""
    k = skip_ws(s, i)
    if k < len(s) and s[k] == "[":
        c, k = read_group(s, k, "[", "]")
        return c, k
    return None, i


def read_arg(s, i):
    k = skip_ws(s, i)
    if k < len(s) and s[k] == "{":
        return read_group(s, k)
    return "", i


def find_env_end(s, name, start):
    """start: index just after \\begin{name}...; return (inner_end, after_end)."""
    pat = re.compile(r"\\(begin|end)\{" + re.escape(name) + r"\}")
    depth = 1
    for m in pat.finditer(s, start):
        depth += 1 if m.group(1) == "begin" else -1
        if depth == 0:
            return m.start(), m.end()
    raise ValueError("no end for " + name)


def split_top(s, sep_regex):
    """Split s at matches of sep_regex that are at brace depth 0 and outside environments."""
    out, depth, env, last, i = [], 0, 0, 0, 0
    sep = re.compile(sep_regex)
    while i < len(s):
        c = s[i]
        if c == "\\":
            m = re.match(r"\\(begin|end)\{[^}]*\}", s[i:])
            if m:
                env += 1 if m.group(1) == "begin" else -1
                i += len(m.group(0))
                continue
            if depth == 0 and env == 0:
                m = sep.match(s, i)
                if m:
                    out.append(s[last:i])
                    last = i = m.end()
                    continue
            i += 2
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
        elif depth == 0 and env == 0:
            m = sep.match(s, i)
            if m:
                out.append(s[last:i])
                last = i = m.end()
                continue
        i += 1
    out.append(s[last:])
    return out


# --------------------------------------------------------------------------
# Converter
# --------------------------------------------------------------------------

class Converter:
    def __init__(self, figure_hook=None, example_hook=None):
        self.math = []
        self.figure_hook = figure_hook or (lambda kind, src, idx: "")
        self.example_hook = example_hook or (lambda title: ("Example", title))
        self.fig_count = 0

    # ---------- math protection ----------
    def protect(self, s):
        def put(display, body):
            for rx, rep in MATH_MACROS:
                body = rx.sub(rep, body)
            self.math.append((display, body))
            return f"\x00{len(self.math) - 1}\x00"

        out, i = [], 0
        while i < len(s):
            if s[i] == "\\" and i + 1 < len(s):
                nxt = s[i + 1]
                if nxt == "\\":            # \\ line break (maybe followed by [4pt])
                    out.append(s[i:i + 2]); i += 2; continue
                if nxt in "[(":
                    close = "\\]" if nxt == "[" else "\\)"
                    j = s.find(close, i + 2)
                    out.append(put(nxt == "[", s[i + 2:j])); i = j + 2; continue
                out.append(s[i:i + 2]); i += 2; continue
            out.append(s[i]); i += 1
        return "".join(out)

    def restore(self, s):
        def rep(m):
            display, body = self.math[int(m.group(1))]
            body = html.escape(body, quote=False)
            return f"\\[{body}\\]" if display else f"\\({body}\\)"
        return re.sub(r"\x00(\d+)\x00", rep, s)

    # ---------- inline text ----------
    def inline(self, s):
        s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        s = re.sub(r"\\\\(\[[^\]]*\])?", "<br>", s)
        # commands with one argument whose content stays
        for cmd, tag in (("textbf", "strong"), ("emph", "em"), ("textit", "em"), ("underline", "u"), ("texttt", "code")):
            s = self._wrap(s, cmd, f"<{tag}>", f"</{tag}>")
        s = self._wrap(s, "text", "", "")
        s = self._wrap(s, "mk", '<span class="mk">[', "]</span>")
        s = re.sub(r"\\textcolor\{[^}]*\}", "", s)
        s = re.sub(r"\\color\{[^}]*\}", "", s)
        s = re.sub(r"\\rule\{[^}]*\}\{[^}]*\}", "<span class=\"blank\"></span>", s)
        s = re.sub(r"\\(vspace|hspace)\*?\{[^}]*\}", " ", s)
        s = re.sub(r"\\(section|subsection)\*?", "", s)
        s = re.sub(r"\\mbox\{\}", "", s)
        reps = [
            (r"\\S(?![a-zA-Z])\s*", "§"), (r"\\textendash(?![a-zA-Z])\s?", "–"), (r"\\textemdash(?![a-zA-Z])\s?", "—"),
            (r"\\textbullet(?![a-zA-Z])\s?", "•"), (r"\\checkmark(?![a-zA-Z])", "✓"), (r"\\cb(?![a-zA-Z])", "☐"),
            (r"\\IF(?![a-zA-Z])", "I.F."), (r"\\(dots|ldots)(?![a-zA-Z])", "…"),
            (r"\\(hfill|smallskip|medskip|bigskip|par|noindent|centering|raggedright|small|footnotesize|scriptsize|large|Large|normalsize|vfill|newpage|columnbreak|null|bfseries|quad|qquad)(?![a-zA-Z])", " "),
            (r"\\renewcommand\{\\arraystretch\}\{[^}]*\}", ""), (r"\\setlength\{[^}]*\}\{[^}]*\}", ""),
            (r"\\%", "%"), (r"\\&amp;", "&amp;"), (r"\\#", "#"), (r"\\_", "_"),
            (r"---", "—"), (r"--", "–"), (r"``", "“"), (r"''", "”"),
            (r"\\,", "&thinsp;"), (r"\\;", " "), (r"\\ ", " "), (r"~", "&nbsp;"),
        ]
        for a, b in reps:
            s = re.sub(a, b, s)
        s = s.replace("{", "").replace("}", "")
        return re.sub(r"[ \t]+", " ", s)

    def _wrap(self, s, cmd, a, b):
        pat = re.compile(r"\\" + cmd + r"\s*\{")
        while True:
            m = pat.search(s)
            if not m:
                return s
            inner, j = read_group(s, m.end() - 1)
            s = s[:m.start()] + a + inner + b + s[j:]

    # ---------- paragraphs ----------
    def paras(self, s):
        out = []
        for p in re.split(r"\n\s*\n", s):
            t = self.inline(p).strip()
            if not t or t == "<br>":
                continue
            t = re.sub(r"^(<br>\s*)+|(\s*<br>)+$", "", t)
            # a lone display formula is not wrapped in <p>
            if re.fullmatch(r"\x00\d+\x00", t) and self.math[int(t.strip("\x00"))][0]:
                out.append(t)
            else:
                out.append(f"<p>{t}</p>")
        return "\n".join(out)

    # ---------- blocks ----------
    ENV_RX = re.compile(r"\\begin\{([a-zA-Z*]+)\}|\\(section|subsection)\*?\{")

    def block(self, s):
        out, i = [], 0
        while True:
            m = self.ENV_RX.search(s, i)
            if not m:
                out.append(self.paras(s[i:]))
                break
            out.append(self.paras(s[i:m.start()]))
            if m.group(2):
                title, j = read_group(s, m.end() - 1)
                tag = "h3" if m.group(2) == "section" else "h4"
                out.append(f"<{tag}>{self.inline(title).strip()}</{tag}>")
                i = j
                continue
            name = m.group(1)
            inner_start = m.end()
            inner_end, after = find_env_end(s, name, inner_start)
            out.append(self.env(name, s[inner_start:inner_end]))
            i = after
        return "\n".join(x for x in out if x.strip())

    def env(self, name, body):
        if name in ("defn", "result", "warn", "remark", "derive", "practice", "example", "problem", "solbox", "tcolorbox", "fsbox"):
            opt, k = read_opt(body, 0)
            if name == "fsbox":
                title, k = read_arg(body, k)
            else:
                title = opt
            body = body[k:]
            if name == "tcolorbox":
                mt = re.search(r"title=\{(.*?)\}\s*(,|$)", opt or "")
                title = mt.group(1) if mt else None
            return self.box(name, title, body)
        if name in ("enumerate", "itemize"):
            opt, k = read_opt(body, 0)
            items = self.items(body[k:])
            tag = "ol" if name == "enumerate" else "ul"
            typ = ' type="a"' if opt and "alph" in opt else (' type="i"' if opt and "roman" in opt else "")
            return f"<{tag}{typ}>" + "".join(f"<li>{self.block(it)}</li>" for it in items) + f"</{tag}>"
        if name in ("center", "minipage", "multicols", "columns", "column", "flushleft"):
            k = 0
            if name in ("minipage", "column"):
                _, k = read_opt(body, 0)
                _, k = read_arg(body, k)
            if name == "multicols":
                _, k = read_arg(body, 0)
            inner = self.block(body[k:])
            cls = {"center": "tex-center", "minipage": "tex-mini", "multicols": "tex-cols"}.get(name, "")
            return f'<div class="{cls}">{inner}</div>' if inner.strip() else ""
        if name in ("tabular", "tabularx"):
            k = 0
            if name == "tabularx":
                _, k = read_arg(body, k)
            _, k = read_arg(body, k)
            return self.table(body[k:])
        if name in ("tikzpicture", "circuitikz", "axis"):
            self.fig_count += 1
            return self.figure_hook(name, body, self.fig_count)
        return self.block(body)

    def items(self, s):
        parts = split_top(s, r"\\item(?![a-zA-Z])\s*(\[[^\]]*\])?")
        return [p for p in parts[1:]]

    def table(self, s):
        s = re.sub(r"\\(toprule|midrule|bottomrule|hline)(?![a-zA-Z])", "\n@@RULE@@\n", s)
        rows = split_top(s, r"\\\\(\[[^\]]*\])?")
        html_rows, header_done, saw_rule_after_first = [], False, False
        cleaned = []
        for r in rows:
            had_rule = "@@RULE@@" in r
            r = r.replace("@@RULE@@", "").strip()
            cleaned.append((r, had_rule))
        # header = first non-empty row if it is followed by a \midrule
        nonempty = [i for i, (r, _) in enumerate(cleaned) if r]
        header_idx = None
        if len(nonempty) > 1:
            nxt = nonempty[1]
            if cleaned[nxt][1] and cleaned[nonempty[0]][0]:
                header_idx = nonempty[0]
        for i, (r, _) in enumerate(cleaned):
            if not r:
                continue
            cells = split_top(r, r"&")
            tag = "th" if i == header_idx else "td"
            html_rows.append("<tr>" + "".join(f"<{tag}>{self.inline(c).strip()}</{tag}>" for c in cells) + "</tr>")
        return '<div class="table-scroll"><table class="tex-table">' + "".join(html_rows) + "</table></div>"

    def box(self, name, title, body):
        t = self.inline(title).strip() if title else ""
        if name == "example":
            return self.example(t, body)
        if name == "practice":
            return self.practice(t, body)
        if name == "derive":
            return f'<details class="derive"><summary><span>Derivation</span>{(" · " + t) if t and t != "Derivation" else ""}</summary><div class="derive-body">{self.block(body)}</div></details>'
        cls = {"defn": "box box--defn", "result": "box box--result", "warn": "box box--warn",
               "remark": "box box--note", "problem": "box box--problem", "solbox": "box box--result",
               "tcolorbox": "box box--note", "fsbox": "fs-card"}[name]
        default = {"defn": "Definition", "result": "Result", "warn": "Caution", "remark": "Remark",
                   "problem": "Problem", "solbox": "Solution", "tcolorbox": "", "fsbox": ""}[name]
        label = t or default
        lab = f'<span class="box-label">{label}</span>' if label else ""
        if name == "fsbox":
            return f'<div class="fs-card"><h4>{label}</h4>{self.block(body)}</div>'
        return f'<div class="{cls}">{lab}{self.block(body)}</div>'

    # ---------- worked examples ----------
    def example(self, title, body):
        tag, title = self.example_hook(title)
        parts = re.split(r"\\tcblower", body, maxsplit=1)
        problem = self.block(parts[0])
        if len(parts) == 1:
            return f'<div class="worked"><div class="worked-top"><span class="tag">{tag}</span><span class="worked-title">{title}</span></div><div class="problem">{problem}</div></div>'
        steps = self.split_steps(parts[1])
        lis = []
        for n, st in enumerate(steps):
            cls = ' class="answer"' if n == len(steps) - 1 else ""
            lis.append(f"<li{cls}>{self.block(st)}</li>")
        return (f'<div class="worked" data-steps><div class="worked-top"><span class="tag">{tag}</span>'
                f'<span class="worked-title">{title}</span></div><div class="problem">{problem}</div>'
                f'<ol class="steps">{"".join(lis)}</ol></div>')

    def split_steps(self, s):
        s = s.strip()
        # cut after each display formula and before "Answer"
        cuts = []
        for m in re.finditer(r"\x00(\d+)\x00", s):
            if self.math[int(m.group(1))][0]:
                end = m.end()
                # keep trailing punctuation / short connector with the formula
                tail = re.match(r"[\s.,;:]*", s[end:])
                cuts.append(end + tail.end())
        ma = re.search(r"\\textbf\{\s*Answer", s)
        if ma:
            cuts.append(ma.start())
        cuts = sorted(set(c for c in cuts if 0 < c < len(s)))
        pieces, last = [], 0
        for c in cuts:
            pieces.append(s[last:c]); last = c
        pieces.append(s[last:])
        pieces = [p for p in pieces if p.strip()]
        # merge very short pieces (plain text under 25 characters) into the previous one
        merged = []
        for p in pieces:
            plain = re.sub(r"\x00\d+\x00", "XXXXXX", p).strip()
            if merged and len(plain) < 25 and not plain.startswith("\\textbf{Answer"):
                merged[-1] += " " + p
            else:
                merged.append(p)
        # do not split inside an environment
        safe = []
        for p in merged:
            if safe and safe[-1].count("\\begin{") > safe[-1].count("\\end{"):
                safe[-1] += p
            else:
                safe.append(p)
        safe = safe or [s]
        if len(safe) == 1:
            safe = self.split_single(safe[0])
        return safe

    def split_single(self, s):
        """One-paragraph solutions: split before the first display formula, or at a sentence end."""
        if "\\begin{" in s:
            return [s]
        size = lambda t: len(re.sub(r"\x00(\d+)\x00", lambda m: self.math[int(m.group(1))][1], t).strip())
        for m in re.finditer(r"\x00(\d+)\x00", s):
            if self.math[int(m.group(1))][0]:
                a, b = s[:m.start()], s[m.start():]
                cut = max(a.rfind(". "), a.rfind(".\n"))
                if cut > 0 and size(a[:cut + 1]) >= 15:
                    return [a[:cut + 1], a[cut + 1:] + b]
                if size(a) >= 15 and not a.rstrip().endswith((":", ",", "=")):
                    return [a, b]
                break
        parts = [x for x in re.split(r"(?:\\quad|\\qquad|\s)*(?=\((?:b|c|d|ii|iii|iv)\)\s)", s) if x.strip()]
        if len(parts) >= 2 and re.match(r"\s*\((?:a|i)\)", s):
            return parts
        sents = [x for x in re.split(r"(?<=[.])\s+(?=[A-Z\x00\\(])", s) if x.strip()]
        if len(sents) < 2:
            return [s]
        best = None
        for k in range(1, len(sents)):
            first, rest = " ".join(sents[:k]), " ".join(sents[k:])
            if size(first) >= 12 and size(rest) >= 12:
                score = abs(size(first) - size(rest))
                if best is None or score < best[0]:
                    best = (score, first, rest)
        return [best[1], best[2]] if best else [s]

    # ---------- practice problems ----------
    def practice(self, title, body):
        m = re.search(r"\\begin\{enumerate\}", body)
        intro, lis = "", []
        if m:
            intro = self.block(body[:m.start()])
            end, after = find_env_end(body, "enumerate", m.end())
            opt, k = read_opt(body, m.end())
            for it in self.items(body[k:end]):
                q, a = self.split_answer(it)
                ans = f'<details class="ans"><summary>Answer</summary><div>{self.block(a)}</div></details>' if a.strip() else ""
                lis.append(f"<li><div class=\"pq\">{self.block(q)}</div>{ans}</li>")
            outro = self.block(body[after:])
        else:
            intro, outro = self.block(body), ""
        label = title if title and title != "Practice Problems" else "Practice problems"
        return (f'<div class="practice"><div class="practice-head"><span class="tag">Practice</span>'
                f'<span class="worked-title">{label}</span></div>{intro}<ol class="practice-list">{"".join(lis)}</ol>{outro}</div>')

    def split_answer(self, item):
        parts = split_top(item, r"\\hfill(?![a-zA-Z])")
        if len(parts) >= 2:
            return " ".join(parts[:-1]), parts[-1]
        return item, ""

    # ---------- public ----------
    def convert(self, tex):
        # drop layout-only commands with one braced argument
        for cmd in ("tikzset", "tcbset", "pgfplotsset"):
            while True:
                m = re.search(r"\\" + cmd + r"\s*\{", tex)
                if not m:
                    break
                _, j = read_group(tex, m.end() - 1)
                tex = tex[:m.start()] + tex[j:]
        s = self.protect(tex)
        return self.restore(self.block(s))


def strip_comments(tex):
    return re.sub(r"(?<!\\)%.*", "", tex)


def document_body(tex):
    tex = strip_comments(tex)
    a = tex.find("\\begin{document}")
    b = tex.find("\\end{document}")
    return tex[a + len("\\begin{document}"):b]


def pull_command(tex, name, nargs):
    """Remove the first \\name{..}{..}... and return (args, tex)."""
    m = re.search(r"\\" + name + r"(?![a-zA-Z])", tex)
    if not m:
        return None, tex
    i, args = m.end(), []
    for _ in range(nargs):
        a, i = read_arg(tex, i)
        args.append(a)
    return args, tex[:m.start()] + tex[i:]
