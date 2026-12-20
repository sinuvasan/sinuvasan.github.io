"""Build the MAT1002 module pages from the study-material LaTeX.

    python3 tools/mat1002/build.py /path/to/MAT1002 1 2

reads  <MAT1002>/Module_0N/{Student_Notes,Study_Aids,Formula_Sheet,Objective_Quizzes,
                            Problem_Solving_Session,Assignments}/*.tex
writes teaching/mat1002/module-N/index.html

Faculty resources (slides with solutions, answer keys, assignment answer tables)
are never read. The objective quiz is published as questions only.
"""
import glob
import html
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from tex2html import Converter, document_body, pull_command, read_arg, read_opt, find_env_end, split_top  # noqa: E402
from modules import MODULES  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
WIDGETS = os.path.join(HERE, "widgets")


def widget(name):
    path = os.path.join(WIDGETS, name + ".html")
    if not os.path.exists(path) and os.environ.get("MAT1002_DRAFT"):
        return f'<div class="widget" id="{name}"><p>[{name}]</p></div>'
    return open(path).read()


def tex_inline(s):
    """Convert a short LaTeX string (a title) to HTML."""
    c = Converter()
    out = c.convert(s)
    return re.sub(r"^<p>|</p>$", "", out.strip())


def plain(s):
    return re.sub(r"<[^>]+>", "", s)


# --------------------------------------------------------------------------
# Figures that replace TikZ drawings
# --------------------------------------------------------------------------

SPRING_SVG = """<figure class="svg-figure" style="max-width:190px"><svg viewBox="0 0 160 220" role="img" aria-label="Mass on a spring with a dashpot">
<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#8f7340" stroke-width="2"/></pattern></defs>
<rect x="10" y="6" width="140" height="12" fill="url(#hatch)"/><line x1="10" y1="18" x2="150" y2="18" stroke="#e3c27a" stroke-width="2"/>
<polyline points="55,18 55,30 43,38 67,48 43,58 67,68 43,78 67,88 43,98 67,108 55,116 55,128" fill="none" stroke="#f4ecdb" stroke-width="2"/>
<text x="30" y="78" fill="#e3c27a" font-family="Georgia" font-style="italic" font-size="16">k</text>
<line x1="105" y1="18" x2="105" y2="62" stroke="#f4ecdb" stroke-width="2"/><rect x="93" y="62" width="24" height="34" fill="none" stroke="#f4ecdb" stroke-width="2"/>
<line x1="98" y1="80" x2="112" y2="80" stroke="#f4ecdb" stroke-width="2"/><line x1="105" y1="80" x2="105" y2="128" stroke="#f4ecdb" stroke-width="2"/>
<text x="124" y="86" fill="#e3c27a" font-family="Georgia" font-style="italic" font-size="16">c</text>
<rect x="35" y="128" width="90" height="44" rx="4" fill="rgba(227,194,122,0.85)"/><text x="80" y="156" text-anchor="middle" fill="#070a14" font-family="Georgia" font-style="italic" font-size="18">m</text>
<line x1="140" y1="140" x2="140" y2="200" stroke="#f0a08c" stroke-width="2"/><polygon points="134,196 146,196 140,208" fill="#f0a08c"/>
<text x="148" y="200" fill="#f0a08c" font-family="Georgia" font-style="italic" font-size="16">y</text></svg>
<figcaption>Spring (stiffness \\(k\\)), dashpot (damping \\(c\\)), mass \\(m\\); \\(y\\) downward from equilibrium.</figcaption></figure>"""

LCR_SVG = """<figure class="svg-figure" style="max-width:240px"><svg viewBox="0 0 240 180" role="img" aria-label="Series LCR circuit">
<g fill="none" stroke="#f4ecdb" stroke-width="2">
<path d="M30 150 V105"/><circle cx="30" cy="90" r="15"/><path d="M22 90 q4 -8 8 0 t8 0"/><path d="M30 75 V30 H70"/>
<path d="M70 30 l5 -8 l10 16 l10 -16 l10 16 l10 -16 l5 8"/><path d="M120 30 H210 V55"/>
<path d="M210 55 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16"/><path d="M210 119 V150 H128"/>
<path d="M128 138 V162 M118 138 V162" /><path d="M118 150 H30"/></g>
<g font-family="Georgia" font-style="italic" font-size="15" fill="#e3c27a">
<text x="2" y="95">E</text><text x="92" y="18">R</text><text x="222" y="92">L</text><text x="117" y="178">C</text></g></svg>
<figcaption>Series circuit: EMF \\(E(t)\\), resistor \\(R\\), inductor \\(L\\), capacitor \\(C\\).</figcaption></figure>"""


ZBLOCK_SVG = """<figure class="svg-figure" style="max-width:620px"><svg viewBox="0 0 620 110" role="img" aria-label="Block diagram of a discrete system H(z) and a unit delay">
<defs><marker id="zarr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#f4ecdb"/></marker></defs>
<g stroke="#f4ecdb" stroke-width="2" fill="none"><line x1="70" y1="50" x2="150" y2="50" marker-end="url(#zarr)"/><line x1="250" y1="50" x2="330" y2="50" marker-end="url(#zarr)"/>
<rect x="150" y="28" width="100" height="44" rx="4" fill="rgba(150,190,255,0.10)" stroke="#9cbcf0"/>
<line x1="470" y1="50" x2="520" y2="50" marker-end="url(#zarr)"/><line x1="568" y1="50" x2="612" y2="50" marker-end="url(#zarr)"/>
<rect x="520" y="34" width="48" height="32" rx="3" stroke="#f0a08c"/></g>
<g font-family="Georgia" font-style="italic" fill="#f4ecdb" font-size="15">
<text x="200" y="56" text-anchor="middle">H(z)</text><text x="66" y="44" text-anchor="end">xₙ, X(z)</text><text x="336" y="44">yₙ, Y(z) = H(z)X(z)</text>
<text x="544" y="55" text-anchor="middle" font-size="14">z⁻¹</text><text x="466" y="44" text-anchor="end" font-size="14">xₙ</text><text x="612" y="30" text-anchor="end" font-size="14">xₙ₋₁</text></g>
<text x="544" y="90" text-anchor="middle" fill="#a9a394" font-family="Inter, sans-serif" font-size="11">unit delay</text></svg>
<figcaption>A discrete system multiplies the transform of the input by \\(H(z)\\); the unit delay \\(z^{-1}\\) shifts a sequence one step.</figcaption></figure>"""


def flow_from_tikz(body, inl):
    """Turn the exam-preparation decision trees (TikZ nodes q/a and arrows) into HTML."""
    nodes = {}
    order = []
    for m in re.finditer(r"\\node\[(q|a)\]\s*\((\w+)\)\s*at\s*\([^)]*\)\s*\{", body):
        txt, _ = read_arg(body, m.end() - 1)
        nodes[m.group(2)] = (m.group(1), txt)
        order.append(m.group(2))
    edges = re.findall(r"\\draw\[arr\]\s*\((\w+)\)\s*--\s*node\[[^\]]*\]\{(\w+)\}\s*\((\w+)\)", body)
    # \foreach \x/\y in {a/a1,b/b1}{\draw[arr] (\x)--node[..]{yes}(\y);}
    for m in re.finditer(r"\\foreach\s*\\x/\\y\s*in\s*\{([^}]*)\}\s*\{\\draw\[arr\]\s*\(\\x\)\s*--\s*node\[[^\]]*\]\{(\w+)\}\s*\(\\y\)", body):
        for pair in m.group(1).split(","):
            a, b = [t.strip() for t in pair.split("/")]
            edges.append((a, m.group(2), b))
    rows = []
    for nid in order:
        kind, txt = nodes[nid]
        if kind != "q":
            continue
        yes = [b for a, lab, b in edges if a == nid and lab == "yes"]
        no_a = [b for a, lab, b in edges if a == nid and lab == "no" and nodes[b][0] == "a"]
        q = inl(txt).strip()
        if yes:
            rows.append(f'<li><span class="q">{q}</span><span class="yes">yes →</span><span class="a">{inl(nodes[yes[0]][1]).strip()}</span></li>')
        else:
            rows.append(f'<li><span class="q">{q}</span><span class="yes"></span><span></span></li>')
        for b in no_a:
            rows.append(f'<li><span class="else">otherwise →</span><span></span><span class="a" style="grid-column:1/-1">{inl(nodes[b][1]).strip()}</span></li>')
    return '<ol>' + "".join(rows) + "</ol>"


# --------------------------------------------------------------------------
# Page parts
# --------------------------------------------------------------------------

def head(cfg):
    n = cfg["n"]
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Module {n} · {cfg['title_plain']} · MAT1002</title>
  <meta name="description" content="{html.escape(cfg['description'])}">
  <meta name="theme-color" content="#070a14">
  <link rel="canonical" href="https://sinuvasan.com/teaching/mat1002/module-{n}/">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%23070a14'/%3E%3Ctext x='16' y='21' font-family='Georgia' font-style='italic' font-size='15' fill='%23e3c27a' text-anchor='middle'%3E{cfg['favicon']}%3C/text%3E%3C/svg%3E">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <link rel="stylesheet" href="../../../assets/css/site.css">
  <link rel="stylesheet" href="../../../assets/css/lesson.css">
  <link rel="stylesheet" href="../mat1002.css">

  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
  <script defer src="../../../assets/js/flowfield.js"></script>
  <script defer src="../../../assets/js/lesson-kit.js"></script>
  <script defer src="widgets.js"></script>
  <script defer src="../study.js"></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-nav" id="siteNav">
    <div class="container">
      <a class="brand" href="../../../"><span class="brand-mark" aria-hidden="true">∂</span><span>Sinuvasan</span></a>
      <button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navLinks" aria-label="Open menu"><span></span></button>
      <ul class="nav-links" id="navLinks">
        <li><a href="../../../">Home</a></li>
        <li><a href="../../../#research">Research</a></li>
        <li><a href="../../../teaching/" aria-current="page">Teaching</a></li>
        <li><a href="../../../#projects">Projects</a></li>
        <li><a href="../../../#contact">Contact</a></li>
      </ul>
    </div>
  </header>

  <main id="main" data-module="mat1002-m{n}">
    <section class="lesson-hero">
      <canvas id="heroFlow" aria-hidden="true"></canvas>
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="../../../">Home</a><span aria-hidden="true">/</span>
          <a href="../../../teaching/">Teaching</a><span aria-hidden="true">/</span>
          <a href="../">MAT1002</a><span aria-hidden="true">/</span>
          <span aria-current="page">Module {n}</span>
        </nav>
        <div class="lesson-kicker"><span class="big">{n:02d}</span><span class="eyebrow">Module</span></div>
        <h1 class="lesson-title">{cfg['title_html']}</h1>
        <p class="lesson-sub">{cfg['sub']}</p>
        <div class="lesson-facts">
          <span class="chip chip--gold">{cfg['hours']} hours · {cfg['sessions_n']} sessions + problem solving</span>
          <span class="chip">Outcome {cfg['co']}</span>
          <span class="chip">{cfg['graphs']} live graphs</span>
          <span class="chip">{cfg['examples']} worked examples</span>
        </div>
        <p class="follows">{cfg.get('follows') or f"Follows the MAT1002 study material (student notes, problem-solving session, formula sheet and study aids) and <b>Kreyszig, Advanced Engineering Mathematics</b> (10th ed., {cfg['kreyszig']})."} Session, example and practice numbers match the printed notes.</p>
      </div>
    </section>

    <div class="container">
      <div class="toc-mobile"><label class="sr-only" for="tocSelect">Jump to section</label><select id="tocSelect"></select></div>

      <div class="lesson-layout">
        <aside class="toc" aria-label="On this page">
          <p class="toc-label">On this page</p>
          <ol id="tocList"></ol>
          <div class="toc-progress" aria-hidden="true"><i id="tocBar"></i></div>
        </aside>

        <article>
"""


def foot(cfg, prev, nxt):
    n = cfg["n"]
    p = f'<a href="{prev[0]}"><small>← Previous</small>{prev[1]}</a>' if prev else "<span></span>"
    q = f'<a class="next" href="{nxt[0]}"><small>Next →</small>{nxt[1]}</a>' if nxt else "<span></span>"
    return f"""
  <nav class="pager" aria-label="Module navigation">
    {p}
    {q}
  </nav>

        </article>
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div>MAT1002 · Module {n} · {cfg['title_plain']}</div>
      <div><a href="../">Course hub</a> · <a href="#main">Back to top ↑</a></div>
    </div>
  </footer>
</body>
</html>
"""


def toc_text(t):
    t = re.sub(r"\\\((.*?)\\\)", lambda m: re.sub(r"\\[a-zA-Z]+|[{}^_]", "", m.group(1)), t)
    return plain(t)


def section(sid, num, toc, h2, body, extra_cls=""):
    return f"""
<!-- =====================================================================
     {num} {plain(toc)}
     ===================================================================== -->
<section class="lesson{extra_cls}" id="{sid}" data-toc="{html.escape(toc_text(toc))}" data-num="{num}">
  <div class="lesson-head"><span class="lesson-num">{num}</span><h2>{h2}</h2></div>
{body}
</section>
"""


def read_source(path):
    tex = open(path).read()
    body = document_body(tex)
    hdr, body = pull_command(body, "docheader", 3)
    src, body = pull_command(body, "sourcebox", 1)
    return hdr, (src[0] if src else None), body


def source_strip(src, book="Kreyszig"):
    if not src:
        return ""
    b = f"<b>{book}</b> " if book else ""
    return f'  <div class="read-strip"><span class="read-label">Read</span><span class="ref">{b}{tex_inline(src)}</span></div>\n'


def insert_before_h3(html_, heading, block):
    marker = f"<h3>{heading}</h3>"
    if marker in html_:
        return html_.replace(marker, block + "\n" + marker, 1)
    return html_ + "\n" + block


# ---------- sessions ----------

def build_session(cfg, k, path):
    hdr, src, body = read_source(path)
    title = tex_inline(hdr[1])
    scfg = cfg["sessions"].get(k, {})
    figs = scfg.get("figs", {})
    count = {"ex": 0}

    def fig(kind, src_, idx):
        f = figs.get(idx)
        if f is None:
            return ""
        if f == "spring":
            return SPRING_SVG
        if f == "lcr":
            return LCR_SVG
        if f == "zblock":
            return ZBLOCK_SVG
        return widget(f)

    def ex(t):
        count["ex"] += 1
        return f"Example {k}.{count['ex']}", t

    c = Converter(figure_hook=fig, example_hook=ex)
    notes = c.convert(body)
    # practice numbering (Practice k.n) is implicit in the list order
    for heading, wname in scfg.get("before", []):
        notes = insert_before_h3(notes, heading, widget(wname))
    # the spring and circuit drawings sit next to their text
    notes = re.sub(r'<div class="tex-mini">(.*?)</div>\s*<div class="tex-mini">(<figure class="svg-figure".*?</figure>)</div>',
                   r'<div class="fig-row"><div>\1</div>\2</div>', notes, flags=re.S)
    cfg["examples_found"] = cfg.get("examples_found", 0) + count["ex"]
    heads = [plain(h) for h in re.findall(r"<h3>(.*?)</h3>", notes) if plain(h) not in ("Worked examples", "Practice problems")]
    cfg.setdefault("auto_what", {})[k] = "; ".join(heads) + "."
    meta = f'  <div class="session-meta"><span class="chip">Session {k}</span><span class="chip">{count["ex"]} worked examples</span></div>\n'
    return section(f"s{k}", f"S{k}", scfg.get("toc") or plain(title), title, meta + source_strip(src, cfg.get("book", "Kreyszig")) + f'  <div class="notes">\n{notes}\n  </div>'), plain(title), src


# ---------- prerequisites ----------

def build_prereq(path):
    hdr, _, body = read_source(path)
    c = Converter()
    notes = c.convert(body)
    lede = f'<p class="prose" style="color:var(--muted)">{tex_inline(hdr[2])}.</p>'
    return section("prereq", "Pre", "Before you start", "Before you start: prerequisite knowledge",
                   lede + f'\n  <div class="notes">\n{notes}\n  </div>')


# ---------- problem-solving session ----------

def build_pss(path, number):
    hdr, _, body = read_source(path)
    problems = []
    for m in re.finditer(r"\\begin\{problem\}", body):
        opt, k = read_opt(body, m.end())
        end, _ = find_env_end(body, "problem", m.end())
        problems.append((opt or "", body[k:end]))
    answers = []
    m = re.search(r"\\begin\{solbox\}", body)
    if m:
        end, _ = find_env_end(body, "solbox", m.end())
        sol = body[m.end():end]
        e = re.search(r"\\begin\{enumerate\}", sol)
        e_end, _ = find_env_end(sol, "enumerate", e.end())
        _, kk = read_opt(sol, e.end())
        answers = split_top(sol[kk:e_end], r"\\item(?![a-zA-Z])\s*")[1:]
    cards = []
    for i, (opt, text) in enumerate(problems):
        parts = re.split(r"\s*\\textendash\\?\s*", opt, maxsplit=1)
        tag = tex_inline(parts[0])
        ttl = tex_inline(parts[1]) if len(parts) > 1 else ""
        c = Converter()
        prob = c.convert(text)
        ans = ""
        if i < len(answers):
            ans = f'<details class="ans"><summary>Final answer</summary><div>{Converter().convert(answers[i])}</div></details>'
        cards.append(f'<div class="exercise"><div class="worked-top"><span class="tag">{tag}</span><span class="worked-title">{ttl}</span></div><div class="problem">{prob}</div>{ans}</div>')
    lede = (f'<p class="prose">Session {number} is a problem-solving class: mixed, exam-level problems from the whole module. '
            'Attempt each problem before it is discussed in class, then check your final answer. Full solutions are worked in class.</p>')
    return section("pss", f"S{number}", "Problem-solving session", f"Session {number}: problem-solving session", lede + "\n" + "\n".join(cards))


# ---------- formula sheet ----------

def build_formulas(path, cfg):
    tex = open(path).read()
    body = document_body(tex)
    m = re.search(r"\\begin\{multicols\}", body)
    body = body[m.start():] if m else body
    c = Converter()
    out = c.convert(body)
    out = out.replace('<div class="tex-cols">', '<div class="fs-grid">', 1)
    lede = f'<p class="prose">The one-page formula sheet for Module {cfg["n"]}, section by section. Try to reproduce each card from memory before an exam.</p>'
    return section("formulas", "F", "Formula sheet", "Formula sheet", lede + "\n" + out)


# ---------- objective quiz (questions only) ----------

def build_quiz(path, cfg):
    tex = open(path).read()
    body = document_body(tex)
    hdr, body = pull_command(body, "docheader", 3)
    m = re.search(r"\\begin\{enumerate\}", body)
    end, _ = find_env_end(body, "enumerate", m.end())
    _, k = read_opt(body, m.end())
    items = split_top(body[k:end], r"\\item(?![a-zA-Z])\s*")[1:]
    lis = []
    for it in items:
        mo = re.search(r"\\opts(?![a-zA-Z])", it)
        q = it[:mo.start()]
        opts, j = [], mo.end()
        for _ in range(4):
            a, j = read_arg(it, j)
            opts.append(a)
        oh = "".join(f"<li><b>({L})</b>{tex_inline(o)}</li>" for L, o in zip("ABCD", opts))
        lis.append(f'<li><div class="qtext">{Converter().convert(q)}</div><ul class="opts">{oh}</ul></li>')
    meta = tex_inline(hdr[2]).replace("MAT1002 • ", "")
    lede = (f'<p class="prose">{len(lis)} objective questions ({meta}). Work through them on paper, '
            'choose one option for each, and bring your answers to class. The answers are discussed in class.</p>')
    return section("quiz", "Q", "Objective quiz", "Objective quiz", lede + f'\n<ol class="quiz">{"".join(lis)}</ol>')


# ---------- assignment ----------

def build_assignment(path, cfg):
    tex = open(path).read()
    body = document_body(tex)
    hdr, body = pull_command(body, "docheader", 3)
    mi = re.search(r"\\textbf\{Instructions\.\}(.*?)\n\s*\n", body, re.S)
    instr = tex_inline(mi.group(1).strip()) if mi else ""
    A = cfg["assignment"]
    params = "".join(f'<span>{p["label"]} = <b data-param="{p["id"]}">?</b></span>' for p in A["params"])
    qs = []
    for i, q in enumerate(A["questions"], 1):
        qs.append(f'<div class="assign-q"><h4><span>Question {i}: {q["title"]}</span><span class="marks">{q["marks"]}</span></h4>'
                  f'<p data-template="{html.escape(q["template"])}">{q["generic"]}</p></div>')
    js_params = ",".join(f'{{id:"{p["id"]}",f:(P,Q,R,S)=>{p["expr"]}}}' for p in A["params"])
    body_html = f"""
  <div class="assignment">
    <div class="assign-meta">
      <span class="chip chip--gold">Due: announced in class</span>
      <span class="chip">10 marks: written work 8 + viva 2</span>
      <span class="chip">Counts toward Assignment / Mini project (40%)</span>
    </div>
    <p class="prose" style="margin:14px 0 0">This assignment is <strong>personal</strong>: its numbers come from the last four digits of your register number, written \\(P\\,Q\\,R\\,S\\). For example, 25BCE7468 gives \\(P = 7,\\ Q = 4,\\ R = 6,\\ S = 8\\). Type your four digits to see your own questions. Answers that use another student's values receive no credit.</p>
    <div class="calc" data-calc="{cfg['n']}">
      <div class="calc-row">
        <label>Last four digits of your register number<input inputmode="numeric" maxlength="4" pattern="[0-9]{{4}}" placeholder="7468" aria-describedby="calcMsg{cfg['n']}"></label>
        <div class="params">{params}</div>
      </div>
      <p class="calc-msg" id="calcMsg{cfg['n']}">Your digits stay in this browser; nothing is sent anywhere.</p>
    </div>
    {"".join(qs)}
    <p class="prose" style="margin-top:14px"><strong>Instructions.</strong> {instr}</p>
  </div>
  <script>window.MAT1002_PARAMS = window.MAT1002_PARAMS || {{}}; window.MAT1002_PARAMS[{cfg['n']}] = {{ params: [{js_params}], derived: function (v) {{ {A.get('derived', '')} }} }};</script>
"""
    return section("assignment", f"A{cfg['n']}", f"Assignment {cfg['n']}", f"Assignment {cfg['n']} · personalised", body_html)


# ---------- exam preparation ----------

def build_exam(path, cfg):
    hdr, _, body = read_source(path)
    c = Converter()
    c.figure_hook = lambda kind, src, idx: f'<div class="flow">{flow_from_tikz(src, c.inline)}</div>'
    out = c.convert(body)
    # the two decision trees sit side by side
    out = re.sub(r'(<div class="tex-mini">.*?</div>)\s*(<div class="tex-mini">.*?</div>)(?=\s*<h3>)',
                 lambda m: '<div class="flow-pair">' + m.group(1) + m.group(2) + "</div>", out, count=1, flags=re.S)
    return section("exam", "X", "Exam preparation", "Exam preparation", f'<p class="prose" style="color:var(--muted)">{tex_inline(hdr[2])}.</p>\n<div class="notes">{out}</div>')


# ---------- checklist ----------

def build_checklist(path, cfg):
    tex = open(path).read()
    body = document_body(tex)
    tables = []
    for m in re.finditer(r"\\begin\{tabularx\}", body):
        end, _ = find_env_end(body, "tabularx", m.end())
        _, k = read_arg(body, m.end())
        _, k = read_arg(body, k)
        tables.append(body[k:end])
    def rows(t):
        t = re.sub(r"\\(toprule|midrule|bottomrule)", "", t)
        return [r.strip() for r in split_top(t, r"\\\\(\[[^\]]*\])?") if r.strip()]
    mod = cfg["n"]
    # table 1: sessions
    r1 = rows(tables[0])[1:]
    trs = []
    for r in r1:
        cells = split_top(r, "&")
        s = cells[0].strip()
        cbs = "".join(f'<td class="c"><input type="checkbox" data-key="m{mod}-s{s}-{j}" aria-label="Session {s}: {lab}"></td>'
                      for j, lab in enumerate(["read the text", "notes done", "practice done"]))
        trs.append(f"<tr><td>{s}</td><td>I can {tex_inline(cells[1])}</td>{cbs}</tr>")
    t1 = ('<div class="table-scroll"><table class="checklist"><thead><tr><th>Session</th><th>I can …</th><th>Read text</th><th>Notes done</th><th>Practice done</th></tr></thead><tbody>'
          + "".join(trs) + "</tbody></table></div>")
    # table 2: module tasks
    r2 = rows(tables[1])
    tasks = "".join(f'<li><label><input type="checkbox" data-key="m{mod}-task-{i}"><span>{tex_inline(split_top(r, "&")[1])}</span></label></li>' for i, r in enumerate(r2))
    # table 3: self-assessment
    r3 = rows(tables[2])[1:]
    sa = []
    for i, r in enumerate(r3):
        topic = tex_inline(split_top(r, "&")[0])
        radios = "".join(f'<td class="c"><input type="radio" name="m{mod}-conf-{i}" value="{v}" data-key="m{mod}-conf-{i}" aria-label="{plain(topic)}: {v}"></td>' for v in (1, 2, 3))
        sa.append(f"<tr><td>{i + 1}</td><td>{topic}</td>{radios}</tr>")
    t3 = ('<div class="table-scroll"><table class="checklist"><thead><tr><th></th><th>Topic</th><th>1 · not yet</th><th>2</th><th>3 · confident</th></tr></thead><tbody>'
          + "".join(sa) + "</tbody></table></div>")
    body_html = f"""
  <p class="prose">Tick each item when you can do it <em>without looking at the notes</em>. Your ticks are saved in this browser only.</p>
  <div class="check-progress" data-progress="m{mod}"><span class="bar"><i></i></span><span class="pct">0%</span></div>
  {t1}
  <h3>Module tasks</h3>
  <ul class="task-list">{tasks}</ul>
  <h3>Self-assessment</h3>
  <p class="prose">Rate your confidence in each topic; for every topic rated 1 or 2, revisit its session and practice problems.</p>
  {t3}
  <p><button class="step-btn" data-clear="m{mod}">Clear my ticks</button></p>
"""
    return section("checklist", "✓", "Completion checklist", "Completion checklist", body_html)


# ---------- plan / module at a glance ----------

def build_plan(cfg, titles, sources):
    rows = []
    for k in range(1, cfg["sessions_n"] + 1):
        src = tex_inline(sources[k]) if sources.get(k) else "–"
        src = re.sub(r"<em>.*?</em>", "", src)
        rows.append(f'<tr><td>{k}</td><td><a href="#s{k}">{titles[k]}</a><small>{cfg["sessions"].get(k, {}).get("what") or cfg["auto_what"].get(k, "")}</small></td><td class="books">{src}</td></tr>')
    rows.append(f'<tr class="review"><td>{cfg["sessions_n"] + 1}</td><td><a href="#pss">Problem-solving session</a><small>Mixed exam-level problems from the whole module, with final answers.</small></td><td class="books">–</td></tr>')
    mats = [
        ("#prereq", "Before you start", "Prerequisite knowledge", "What you need from MAT1001 and school mathematics, with a self-check."),
        ("#s1", "Sessions", f"{cfg['sessions_n']} sessions of notes", "Definitions, results, derivations, worked examples (step by step) and practice problems with answers."),
        ("#pss", "Session " + str(cfg["sessions_n"] + 1), "Problem-solving session", "Exam-level problems; check your final answers."),
        ("#formulas", "Revise", "Formula sheet", "Every formula of the module on cards."),
        ("#quiz", "Test yourself", "Objective quiz", "20 multiple-choice questions (answers discussed in class)."),
        (f"#assignment", "Assess", "Personal assignment", "Type the last four digits of your register number to get your own questions."),
        ("#exam", "Exam", "Exam preparation", "Choosing the method, common mistakes and a practice set with answers."),
        ("#checklist", "Track", "Completion checklist", "Tick off what you can do; saved in your browser."),
    ]
    mh = "".join(f'<a href="{h}"><span class="m-num">{a}</span><b>{b}</b><small>{c}</small></a>' for h, a, b, c in mats)
    body = f"""
  <div class="prose"><p>{cfg['plan_intro']}</p></div>
  <div class="plan-scroll">
    <table class="plan">
      <thead><tr><th>Session</th><th>Topic</th><th>{cfg.get("plan_col", "Kreyszig (10th ed.)")}</th></tr></thead>
      <tbody>{"".join(rows)}</tbody>
    </table>
  </div>
  <h3>Materials on this page</h3>
  <div class="materials">{mh}</div>
"""
    return section("plan", "Plan", "Module at a glance", "Module at a glance: session plan and materials", body)


# --------------------------------------------------------------------------

def build_module(root, n):
    cfg = MODULES[n]
    cfg["n"] = n
    mdir = os.path.join(root, f"Module_{n:02d}")
    notes = sorted(glob.glob(os.path.join(mdir, "Student_Notes", f"M{n:02d}_Session_*_Notes.tex")))
    cfg["sessions_n"] = len(notes)
    titles, sources, parts = {}, {}, []
    for path in notes:
        k = int(re.search(r"Session_(\d+)", path).group(1))
        html_, title, src = build_session(cfg, k, path)
        titles[k], sources[k] = title, src
        parts.append(html_)
    cfg["examples"] = cfg["examples_found"]
    sa = os.path.join(mdir, "Study_Aids")
    page = [build_plan(cfg, titles, sources), build_prereq(os.path.join(sa, f"M{n:02d}_Prerequisite_Knowledge.tex"))]
    page += parts
    page.append(build_pss(os.path.join(mdir, "Problem_Solving_Session", f"M{n:02d}_Problem_Solving_Session_Sheet.tex"), cfg["sessions_n"] + 1))
    page.append(build_formulas(os.path.join(mdir, "Formula_Sheet", f"M{n:02d}_Formula_Sheet.tex"), cfg))
    page.append(build_quiz(os.path.join(mdir, "Objective_Quizzes", f"M{n:02d}_Objective_Quiz.tex"), cfg))
    page.append(build_assignment(os.path.join(mdir, "Assignments", f"M{n:02d}_Assignment.tex"), cfg))
    page.append(build_exam(os.path.join(sa, f"M{n:02d}_Exam_Preparation.tex"), cfg))
    page.append(build_checklist(os.path.join(sa, f"M{n:02d}_Completion_Checklist.tex"), cfg))
    prev = (f"../module-{n - 1}/", f"Module {n - 1} · {MODULES[n - 1]['title_plain']}") if n - 1 in MODULES else ("../", "Course hub")
    nxt = (f"../module-{n + 1}/", f"Module {n + 1} · {MODULES[n + 1]['title_plain']}") if n + 1 in MODULES else ("../", "Course hub")
    out = head(cfg) + "\n".join(page) + foot(cfg, prev, nxt)
    dest = os.path.join(SITE, "teaching", "mat1002", f"module-{n}", "index.html")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w").write(out)
    print(f"Module {n}: {cfg['sessions_n']} sessions, {cfg['examples']} examples -> {os.path.relpath(dest, SITE)}")


if __name__ == "__main__":
    root = sys.argv[1]
    for a in sys.argv[2:]:
        build_module(root, int(a))
