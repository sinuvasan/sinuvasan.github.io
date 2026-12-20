"""Build the MAT1002 model-question-paper and mini-project pages.

    python3 tools/mat1002/build_assess.py /path/to/MAT1002

reads  <MAT1002>/MAT1002_Assessments/{Model_Question_Papers,Mini_Projects}/*.tex
writes teaching/mat1002/exams/index.html and teaching/mat1002/projects/index.html

Faculty_Resources (paper keys, project faculty guide) are never read.
Only the questions are published; solutions are discussed in class.
"""
import html
import os
import re
import shutil
import sys

sys.path.insert(0, os.path.dirname(__file__))
from tex2html import Converter, document_body, pull_command, read_arg, find_env_end  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))


def inline(s):
    out = Converter().convert(s).strip()
    return re.sub(r"^<p>|</p>$", "", out)


def plain(s):
    return re.sub(r"<[^>]+>", "", s)


def section(sid, num, toc, h2, body):
    return f"""
<section class="lesson" id="{sid}" data-toc="{html.escape(toc)}" data-num="{num}">
  <div class="lesson-head"><span class="lesson-num">{num}</span><h2>{h2}</h2></div>
{body}
</section>
"""


def page(slug, title, kicker, h1, sub, facts, description, body):
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · MAT1002</title>
  <meta name="description" content="{html.escape(description)}">
  <meta name="theme-color" content="#070a14">
  <link rel="canonical" href="https://sinuvasan.com/teaching/mat1002/{slug}/">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%23070a14'/%3E%3Ctext x='16' y='21' font-family='Georgia' font-style='italic' font-size='15' fill='%23e3c27a' text-anchor='middle'%3E{kicker[0]}%3C/text%3E%3C/svg%3E">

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

  <main id="main" data-module="mat1002-{slug}">
    <section class="lesson-hero">
      <canvas id="heroFlow" aria-hidden="true"></canvas>
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="../../../">Home</a><span aria-hidden="true">/</span>
          <a href="../../../teaching/">Teaching</a><span aria-hidden="true">/</span>
          <a href="../">MAT1002</a><span aria-hidden="true">/</span>
          <span aria-current="page">{kicker}</span>
        </nav>
        <div class="lesson-kicker"><span class="eyebrow">{kicker}</span></div>
        <h1 class="lesson-title">{h1}</h1>
        <p class="lesson-sub">{sub}</p>
        <div class="lesson-facts">{"".join(f'<span class="chip{" chip--gold" if i == 0 else ""}">{f}</span>' for i, f in enumerate(facts))}</div>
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
{body}
  <nav class="pager" aria-label="Course navigation">
    <a href="../"><small>← Back</small>Course hub</a>
    <span></span>
  </nav>
        </article>
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div>MAT1002 · {title}</div>
      <div><a href="../">Course hub</a> · <a href="#main">Back to top ↑</a></div>
    </div>
  </footer>
</body>
</html>
"""


# --------------------------------------------------------------------------
# Model question papers
# --------------------------------------------------------------------------

def parse_paper(path):
    body = document_body(open(path).read())
    m = re.search(r"\\paperhead\s*\{", body)
    args, j = [], m.end() - 1
    for _ in range(5):
        a, j = read_arg(body, j)
        args.append(a)
    exam, duration, marks, syllabus, instr = args
    qs = re.search(r"\\begin\{questions\}", body)
    end, _ = find_env_end(body, "questions", qs.end())
    qtext = body[qs.end():end]
    rows, i = [], 0
    while True:
        k = qtext.find("\\q", i)
        if k < 0:
            break
        if qtext.startswith("\\qsep", k):
            rows.append(None)
            i = k + 5
            continue
        if not qtext.startswith("\\qq", k):
            i = k + 2
            continue
        j = k + 3
        a = []
        for _ in range(5):
            x, j = read_arg(qtext, j)
            a.append(x)
        rows.append(a)
        i = j
    return dict(exam=exam, duration=duration, marks=marks, syllabus=syllabus, instr=instr, rows=rows)


def paper_html(p, sid):
    trs, first = [], True
    for r in p["rows"]:
        if r is None:
            first = True
            continue
        num = re.sub(r"\\phantom\{[^}]*\}", "", r[0]).strip()
        part = re.match(r"^(\d+)?\s*(\([a-z]\))?$", num)
        qn, sub = (part.group(1) or "", part.group(2) or "") if part else (num, "")
        cls = ' class="q-first"' if first else ""
        first = False
        trs.append(f'<tr{cls}><td class="qn">{qn}</td><td class="qp">{sub}</td><td class="qt">{inline(r[1])}</td>'
                   f'<td class="c">{r[2]}</td><td class="c">{r[3]}</td><td class="c">{r[4]}</td></tr>')
    total = sum(int(r[2]) for r in p["rows"] if r)
    mins = 90 if "90" in p["duration"] else 180
    return f"""
  <div class="paper-head">
    <div><span>Course</span><b>MAT1002 · Applications of Differential and Difference Equations</b></div>
    <div><span>Syllabus</span><b>{inline(p['syllabus'])}</b></div>
    <div><span>Duration</span><b>{p['duration']}</b></div>
    <div><span>Maximum marks</span><b>{p['marks']}</b></div>
  </div>
  <p class="prose"><strong>Instructions.</strong> {inline(p['instr'])}</p>
  <div class="timer" data-timer="{mins}" data-id="{sid}">
    <button class="step-btn" data-act="start">Start a timed attempt ({p['duration']})</button>
    <button class="step-btn" data-act="reset" hidden>Reset</button>
    <span class="clock" aria-live="polite"></span>
  </div>
  <div class="table-scroll"><table class="paper">
    <thead><tr><th colspan="2">Q.No.</th><th>Question</th><th>Marks</th><th>CO</th><th>BL</th></tr></thead>
    <tbody>{"".join(trs)}</tbody>
    <tfoot><tr><td colspan="3">Total</td><td class="c">{total}</td><td colspan="2"></td></tr></tfoot>
  </table></div>
  <p class="side-note">CO: course outcome (syllabus). BL: Bloom's level, 2 Understand, 3 Apply, 4 Analyse.</p>
"""


def nq(p):
    """number of main questions (rows whose number is not a \\phantom continuation)"""
    return len([r for r in p["rows"] if r and "\\phantom" not in r[0]])


def build_exams(root):
    d = os.path.join(root, "MAT1002_Assessments", "Model_Question_Papers")
    papers = [("cat1", "CAT-1", "MAT1002_CAT1_Model_Paper.tex"), ("cat2", "CAT-2", "MAT1002_CAT2_Model_Paper.tex"), ("fat", "FAT", "MAT1002_FAT_Model_Paper.tex")]
    parsed = [(sid, short, parse_paper(os.path.join(d, f))) for sid, short, f in papers]
    pattern = "".join(
        f'<tr><td><a href="#{sid}">{short}</a></td><td>{inline(p["syllabus"])}</td><td>{p["duration"]}</td><td class="c">{p["marks"]}</td>'
        f'<td class="c">{nq(p)} × 10</td></tr>'
        for sid, short, p in parsed)
    intro = f"""
  <div class="prose">
    <p>These model papers show the pattern and the level of the three written examinations of MAT1002. Every question is answered in full;
    each one carries its marks, the course outcome (CO) it tests and its Bloom's level (BL). Solutions are discussed in class.</p>
    <p>Use them as rehearsals: set a timer for the full duration, answer on paper without notes, then compare your method with the worked
    examples and the problem-solving session of each module.</p>
  </div>
  <div class="table-scroll"><table class="tex-table">
    <thead><tr><th>Paper</th><th>Syllabus</th><th>Duration</th><th>Marks</th><th>Questions</th></tr></thead>
    <tbody>{pattern}</tbody>
  </table></div>
  <p class="side-note">Weights in the final grade: CAT-1 20%, CAT-2 20%, FAT 20%, Assignment / Mini project 40%. The model papers follow the syllabus; the actual papers may differ in detail.</p>
"""
    parts = [section("pattern", "i", "Exam pattern", "Exam pattern", intro)]
    for i, (sid, short, p) in enumerate(parsed, 1):
        parts.append(section(sid, {"cat1": "C1", "cat2": "C2", "fat": "F"}[sid], f"{short} model paper", f"{plain(inline(p['exam']))} · model paper", paper_html(p, sid)))
    out = page("exams", "Model question papers", "Model papers", "Model <em>question papers</em>",
               "Model papers for CAT-1, CAT-2 and the Final Assessment Test, in the exam's own layout: marks, course outcome and Bloom's level for every question, and a timer for a full-length attempt.",
               ["CAT-1 · CAT-2 · FAT", "Questions with marks, CO and BL", "Solutions discussed in class"],
               "MAT1002 model question papers for CAT-1 (Modules 1–2), CAT-2 (Modules 3–4) and the FAT (Modules 1–5), with marks, course outcomes and Bloom's levels.",
               "\n".join(parts))
    dest = os.path.join(SITE, "teaching", "mat1002", "exams", "index.html")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w").write(out)
    print("exams:", ", ".join(f"{s} {len([r for r in p['rows'] if r])} rows" for _, s, p in parsed))


# --------------------------------------------------------------------------
# Mini-projects
# --------------------------------------------------------------------------

def build_projects(root):
    d = os.path.join(root, "MAT1002_Assessments", "Mini_Projects")
    # guidelines and rubric
    g = document_body(open(os.path.join(d, "MAT1002_Mini_Project_Guidelines_and_Rubric.tex")).read())
    hdr, g = pull_command(g, "docheader", 3)
    guide = Converter().convert(g)
    # the rubric and CO tables: keep them scrollable
    guide = guide.replace("<h3>", '<h3 class="g-h">')
    # project bank
    b = document_body(open(os.path.join(d, "MAT1002_Mini_Project_Bank.tex")).read())
    bh, b = pull_command(b, "docheader", 3)
    first = b.find("\\begin{proj}")
    overview = Converter().convert(b[:first])
    cards = []
    for m in re.finditer(r"\\begin\{proj\}\s*\{", b):
        title, j = read_arg(b, m.end() - 1)
        end, _ = find_env_end(b, "proj", j)
        inner = b[j:end]
        meta = re.search(r"\\projmeta\s*\{", inner)
        mods, k = read_arg(inner, meta.end() - 1)
        cos, k = read_arg(inner, k)
        inner = inner[:meta.start()] + inner[k:]
        inner = re.sub(r"\\tasks\s*\{([^}]*)\}", lambda t: f"\n\n@@H4 {t.group(1)}@@\n\n", inner)
        body = Converter().convert(inner)
        body = re.sub(r"<p>\s*@@H4 (.*?)@@\s*</p>", r"<h4>\1</h4>", body)
        body = body.replace("@@H4 ", "<h4>").replace("@@", "</h4>")
        num = re.match(r"Project\s+(\d+)", title).group(1)
        name = inline(re.sub(r"^Project\s+\d+\s*\\textendash\\?\s*", "", title))
        cards.append(f"""<details class="proj" id="p{num}">
  <summary><span class="p-num">{num}</span><span class="p-title">{name}</span><span class="p-meta">{"Modules" if re.match(r"\s*\d+\s*,", mods) else "Module"} {inline(mods)} · {inline(cos)}</span></summary>
  <div class="p-body">{body}</div>
</details>""")
    # report template download (the students' own LaTeX template)
    shutil.copy(os.path.join(d, "MAT1002_Mini_Project_Report_Template.tex"), os.path.join(SITE, "teaching", "mat1002", "projects", "MAT1002-mini-project-report-template.tex"))
    tmpl = """
  <div class="prose">
    <p>Write the report (8–12 pages) with the LaTeX template below. It compiles on its own, for example on Overleaf: upload the file, fill in the
    title page and replace the guidance text in each section. The template has the sections the rubric expects: abstract, introduction,
    mathematical model, analytical solution, computational solution, results and discussion, conclusions, references, MATLAB code in an
    appendix, and a declaration.</p>
  </div>
  <p><a class="btn btn-small" href="MAT1002-mini-project-report-template.tex" download>Download the report template (.tex)</a></p>
  <p class="side-note">A word processor may be used instead, with the same sections in the same order.</p>
"""
    parts = [
        section("guide", "G", "Guidelines and rubric", "Guidelines and assessment rubric", f'<p class="prose" style="color:var(--muted)">{inline(hdr[2])}.</p>\n<div class="notes">{guide}</div>'),
        section("bank", "B", "Project bank", "The project bank: fourteen projects", f'<div class="notes">{overview}</div>\n<div class="proj-tools"><button class="step-btn" data-proj="open">Open all</button><button class="step-btn" data-proj="close">Close all</button></div>\n<div class="proj-list">{"".join(cards)}</div>'),
        section("report", "R", "Report template", "Report template", tmpl),
    ]
    out = page("projects", "Mini-projects", "Mini-projects", "Mini-<em>projects</em>",
               "Model a real engineering situation, solve it by the methods of the course, check it in MATLAB and explain what the mathematics says. Teams of 3–4 choose one of fourteen projects drawn from the syllabus applications.",
               [f"{len(cards)} projects", "Teams of 3–4", "Rubric: 100 marks", "Part of the 40% component"],
               "MAT1002 mini-projects: guidelines, a 100-mark rubric, fourteen modelling projects across the five modules, and a LaTeX report template.",
               "\n".join(parts))
    dest = os.path.join(SITE, "teaching", "mat1002", "projects", "index.html")
    open(dest, "w").write(out)
    print("projects:", len(cards), "projects")


if __name__ == "__main__":
    root = sys.argv[1]
    os.makedirs(os.path.join(SITE, "teaching", "mat1002", "projects"), exist_ok=True)
    build_exams(root)
    build_projects(root)
