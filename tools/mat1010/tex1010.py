"""LaTeX (mat1010notes.sty) to lesson-page HTML, on top of tools/mat1002/tex2html.py.

prep(tex) turns the MAT1010 house style into something the MAT1002 converter reads:
faculty branches are removed, $..$ becomes \\(..\\), numbered boxes and equations get
their printed numbers, \\ref / \\eqref are resolved and citations are dropped.
"""
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mat1002"))
import tex2html as T  # noqa: E402
from tex2html import find_env_end, read_arg, read_group, read_opt, split_top  # noqa: E402

T.MATH_MACROS += [(re.compile(r"\\" + a + r"(?![a-zA-Z])"), b) for a, b in [
    ("xbar", r"\\bar{x}"), ("given", r"\\,|\\,"), ("comp", r"^{c}"), ("E", r"\\operatorname{E}"),
    ("Var", r"\\operatorname{Var}"), ("Cov", r"\\operatorname{Cov}"), ("Corr", r"\\operatorname{Corr}"),
    ("Prob", "P"), ("widebar", r"\\overline")]]

NUMBERED = {"definition": ("Definition", "def"), "result": ("Result", "res"),
            "example": ("Example", "ex"), "application": ("Application", "app")}
LEVELS = {"B": "basic", "I": "intermediate", "A": "advanced", "E": "easy", "M": "moderate", "D": "difficult"}


def student_only(tex):
    """Keep the student branch of every \\iffaculty .. (\\else ..) \\fi."""
    rx = re.compile(r"\\iffaculty(?![a-zA-Z])(.*?)\\fi(?![a-zA-Z])", re.S)
    return rx.sub(lambda m: (m.group(1).split("\\else", 1) + [""])[1] if "\\else" in m.group(1) else "", tex)


def drop_env(tex, name):
    while True:
        m = re.search(r"\\begin\{" + name + r"\}", tex)
        if not m:
            return tex
        _, after = find_env_end(tex, name, m.end())
        tex = tex[:m.start()] + tex[after:]


def dollars(tex):
    r"""$..$ -> \(..\), leaving \$ and \\ alone."""
    out, i, inside = [], 0, False
    while i < len(tex):
        c = tex[i]
        if c == "\\":
            out.append(tex[i:i + 2]); i += 2; continue
        if c == "$":
            out.append("\\)" if inside else "\\("); inside = not inside; i += 1; continue
        out.append(c); i += 1
    assert not inside, "unbalanced $"
    return "".join(out)


def drop_cmd(tex, name, keep=None):
    """Remove \\name[..]{..}..; keep = index of the braced argument to keep (n args = keep list length)."""
    nargs, idx = keep if keep else (1, None)
    rx = re.compile(r"\\" + name + r"(?![a-zA-Z])")
    pos = 0
    while True:
        m = rx.search(tex, pos)
        if not m:
            return tex
        _, i = read_opt(tex, m.end())
        args = []
        for _ in range(nargs):
            a, i = read_arg(tex, i)
            args.append(a)
        rep = args[idx] if idx is not None else ""
        tex = tex[:m.start()] + rep + tex[i:]
        pos = m.start()


def number(tex):
    """Printed numbers for boxes and equations (reset at every \\section), then resolve references."""
    labels, count, sec, fig = {}, {}, 0, 0
    rx = re.compile(r"\\section(\*?)\{|\\begin\{(definition|result|example|application|equation|align|figure)\}")
    out, pos = [], 0
    for m in iter(lambda: rx.search(tex, pos), None):
        out.append(tex[pos:m.start()])
        pos = m.end()
        if m.group(2) is None:
            if not m.group(1):
                sec += 1
                count = {}
            out.append(m.group(0))
            continue
        env = m.group(2)
        if env in NUMBERED:
            title, k = read_arg(tex, pos)
            lab, k = read_arg(tex, k)
            count[env] = count.get(env, 0) + 1
            num = f"{sec}.{count[env]}"
            labels[f"{NUMBERED[env][1]}:{lab}"] = num
            out.append(f"\\begin{{{env}}}[{num}]{{{title}}}")
            pos = k
        elif env == "figure":
            fig += 1
            end, after = find_env_end(tex, env, pos)
            body = tex[pos:end]
            for l in re.findall(r"\\label\{(.*?)\}", body):
                labels[l] = str(fig)
            out.append("\\begin{figure}" + body + "\\end{figure}")
            pos = after
        else:
            end, after = find_env_end(tex, env, pos)
            def tag(mm):
                count["eq"] = count.get("eq", 0) + 1
                labels[mm.group(1)] = f"{sec}.{count['eq']}"
                return f"\\tag{{{sec}.{count['eq']}}}"
            body = re.sub(r"\\label\{(.*?)\}", tag, tex[pos:end]).strip()
            if env == "align":
                body = "\\begin{align}" + body + "\\end{align}"
            out.append("\\[" + body + "\\]")
            pos = after
    out.append(tex[pos:])
    tex = "".join(out)
    tex = re.sub(r"\\eqref\{(.*?)\}", lambda m: f"({labels[m.group(1)]})", tex)
    return re.sub(r"\\ref\{(.*?)\}", lambda m: labels[m.group(1)], tex)


def prep(tex, body=True):
    tex = T.strip_comments(student_only(tex))
    if body:
        a = tex.find("\\begin{document}")
        tex = tex[a + len("\\begin{document}"):tex.find("\\end{document}")]
    tex = drop_env(tex, "thebibliography")
    tex = drop_cmd(tex, "texorpdfstring", (2, 0))
    tex = drop_cmd(tex, "cite")
    tex = re.sub(r"\\(tableofcontents|raggedcolumns|columnbreak)(?![a-zA-Z])", "", tex)
    tex = drop_cmd(tex, "colorlet", (2, None))
    tex = tex.replace("\\begin{align*}", "\\[\\begin{aligned}").replace("\\end{align*}", "\\end{aligned}\\]")
    tex = number(tex)
    tex = tex.replace("\\'e", "é").replace("\\c{C}", "Ç")
    tex = re.sub(r"(?<!\\)\\ (?=[(\[])", "~", tex)      # "\\ (b)" must not turn into an opening "\\("
    return dollars(tex)


class Converter(T.Converter):
    """figure_hook(kind, src, idx) replaces a drawing; tag_hook(kind, number) -> label text."""

    def __init__(self, figure_hook=None, tag_hook=None, cut=None):
        super().__init__(figure_hook=figure_hook)
        self.tag_hook = tag_hook or (lambda kind, num: f"{kind} {num}")

    def inline(self, s):
        s = re.sub(r"\\lev\{(\w)\}|\\level\{(\w)\}",
                   lambda m: f"@@LEV{m.group(1) or m.group(2)}@@", s)
        s = re.sub(r"\{\\sffamily\\bfseries\\color\{\w+\}(.*?)\}", r"\\textbf{\1}", s)
        s = self._wrap(s, "textsf", "", "")
        s = self._wrap(s, "alert", "<strong>", "</strong>") if "\\alert" in s else s
        s = re.sub(r"\\url\{(.*?)\}", lambda m: f"@@URL{m.group(1)}@@", s)
        out = super().inline(s)
        # escaped "<strong>" from alert goes back
        out = out.replace("&lt;strong&gt;", "<strong>").replace("&lt;/strong&gt;", "</strong>")
        out = re.sub(r"\\(hline|par|sffamily|arraybackslash|vspace|noindent|centering)(?![a-zA-Z])", " ", out)
        out = re.sub(r"@@URL(.*?)@@", r'<a href="\1" rel="noopener" target="_blank">\1</a>', out)
        return re.sub(r"\s*@@LEV(\w)@@", lambda m: f' <span class="lev lev--{m.group(1)}">{LEVELS[m.group(1)]}</span>', out)

    def env(self, name, body):
        if name in NUMBERED:
            num, k = read_opt(body, 0)
            title, k = read_arg(body, k)
            kind = NUMBERED[name][0]
            tag, t = self.tag_hook(kind, num), self.inline(title).strip()
            if name in ("example", "application"):
                self.example_hook = lambda _t, tag=tag: (tag, _t)
                h = self.example(t, body[k:])
                return h.replace('class="worked"', f'class="worked worked--{name}"', 1)
            cls = "defn" if name == "definition" else "result"
            return f'<div class="box box--{cls}"><span class="box-label">{tag} · {t}</span>{self.block(body[k:])}</div>'
        if name in ("observation", "mistake", "summarybox", "derivation", "infobox", "rcode"):
            opt, k = read_opt(body, 0)
            t = self.inline(opt).strip() if opt else ""
            inner = self.block(body[k:])
            if name == "derivation":
                extra = f" · {t}" if t and t != "Derivation" else ""
                return f'<details class="derive"><summary><span>Derivation</span>{extra}</summary><div class="derive-body">{inner}</div></details>'
            cls, dflt = {"observation": ("note", "Observation"), "mistake": ("warn", "Common mistakes"),
                         "summarybox": ("summary", "Key ideas"), "infobox": ("note", ""), "rcode": ("note", "")}[name]
            lab = t or dflt
            return f'<div class="box box--{cls}">' + (f'<span class="box-label">{lab}</span>' if lab else "") + inner + "</div>"
        if name == "objectives":
            return f'<div class="goals"><span class="box-label">After this session you should be able to</span>{self.block(body)}</div>'
        if name == "figure":
            m = re.search(r"\\begin\{(tikzpicture)\}", body)
            cap = re.search(r"\\caption", body)
            text, _ = read_arg(body, cap.end()) if cap else ("", 0)
            self.fig_count += 1
            return self.figure_hook("figure", self.inline(text), self.fig_count)
        if name == "tikzpicture":
            self.fig_count += 1
            return self.figure_hook("tikz", "", self.fig_count)
        return super().env(name, body)

    def table(self, s):
        s = re.sub(r"\\cmidrule(\([^)]*\))?\{[^}]*\}", "", s)
        s = re.sub(r"\\multicolumn\s*\{(\d+)\}\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\s*\{((?:[^{}]|\{[^{}]*\})*)\}", r"@@SPAN\1@@\2", s)
        h = super().table(s)
        return re.sub(r"<(t[hd])>@@SPAN(\d+)@@", r'<\1 colspan="\2">', h)

    # worked solutions: a new step at every \\ line, after a table, at (b), (c), .. and after display formulas
    def split_steps(self, s):
        s = s.strip()
        parts = [p for p in split_top(s, r"\\\\(\[[^\]]*\])?") if p.strip()]
        out = []
        for p in parts:
            i = 0
            for m in re.finditer(r"\\begin\{center\}", p):
                if m.start() < i:
                    continue
                _, after = find_env_end(p, "center", m.end())
                if p[i:m.start()].strip():
                    out.append(p[i:m.start()])
                out.append(p[m.start():after])
                i = after
            if p[i:].strip():
                out.append(p[i:])
        fine = []
        for p in out:
            if "\\begin{" in p:
                fine.append(p)
                continue
            q = [x for x in re.split(r"\s*(?=(?:^|(?<=[\s.;:]))\((?:b|c|d|e)\)\s)", p) if x.strip()]
            fine += q
        merged = []
        for p in fine:
            plain = re.sub(r"\x00\d+\x00", lambda m: "X" * min(12, len(self.math[int(m.group(0).strip(chr(0)))][1])), p).strip()
            if merged and len(plain) < 14 and "\\begin{" not in merged[-1]:
                merged[-1] += " " + p
            else:
                merged.append(p)
        if len(merged) == 1:
            return super().split_steps(merged[0])
        return merged

    def convert(self, tex):
        """tex must already have been through prep()."""
        return super().convert(tex)
