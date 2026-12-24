"""Build the MAT1010 pages from the course-material LaTeX.

    python3 tools/mat1010/build.py "/path/to/MAT1010 Course Materials" 1 2 3 4 5 tables r-lab

writes teaching/mat1010/module-N/index.html, teaching/mat1010/tables/index.html and
teaching/mat1010/r-lab/index.html.

Only student documents are read. Faculty_Resources, Classroom_Presentations and _build are
never opened; the objective quiz and the assignment are published as questions only.
"""
import glob
import html
import importlib.util
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from tex1010 import LEVELS, Converter, find_env_end, prep, read_arg, read_opt, split_top  # noqa: E402
from config import MODULES  # noqa: E402
from widgets import WIDGETS  # noqa: E402

_spec = importlib.util.spec_from_file_location("mat1002_build", os.path.join(HERE, "..", "mat1002", "build.py"))
_b = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_b)
section, plain = _b.section, _b.plain


def rebrand(s):
    return s.replace("MAT1002", "MAT1010").replace("mat1002", "mat1010")


def conv(t, **kw):
    return Converter(**kw).convert(t)


def inline(t):
    """A short, already prepared LaTeX string (a title) to HTML."""
    return re.sub(r"^<p>|</p>$", "", conv(t).strip())


def raw(path, body=True):
    if re.search(r"Faculty|_build|Classroom", path):
        raise SystemExit("refusing to read " + path)
    return prep(open(path).read(), body)


def pull(tex, name, n):
    args, rest = _b.pull_command(tex, name, n)
    return args, rest


def split_sections(body):
    """[(title or None, text)] at every \\section / \\section*."""
    out, last, title = [], 0, None
    for m in re.finditer(r"\\section\*?\{", body):
        out.append((title, body[last:m.start()]))
        title, last = _b.read_arg(body, m.end() - 1)
    out.append((title, body[last:]))
    return out


# ---------- answers printed at the end ----------

def split_answers(text, prefix):
    """'P1: .. P2: ..' or '1. .. 2. ..' -> {1: tex, 2: tex}; items must come in order."""
    text = re.sub(r"\\small(?![a-zA-Z])", "", text).strip()
    pos, marks, n = 0, [], 1
    while True:
        rx = re.compile((prefix + str(n) + r":\s*") if prefix else (r"(?:^|(?<=\\ )|(?<=\s))" + str(n) + r"\.\s+"))
        m = rx.search(text, pos)
        if not m:
            break
        marks.append((n, m.start(), m.end()))
        pos, n = m.end(), n + 1
    res = {}
    for i, (k, _, e) in enumerate(marks):
        end = marks[i + 1][1] if i + 1 < len(marks) else len(text)
        res[k] = re.sub(r"(\\\\(\[[^\]]*\])?|\\ |\\quad|\s)+$", "", text[e:end])
    return res


def enum_items(body):
    m = re.search(r"\\begin\{enumerate\}", body)
    end, after = find_env_end(body, "enumerate", m.end())
    _, k = read_opt(body, m.end())
    return body[:m.start()], split_top(body[k:end], r"\\item(?![a-zA-Z])\s*")[1:], body[after:]


def practice_list(items, answers, title, tag="Practice", prefix="P", expect=True):
    if expect:
        assert len(answers) == len(items), (title, len(items), sorted(answers))
    lis = []
    for i, it in enumerate(items, 1):
        a = f'<details class="ans"><summary>Answer</summary><div>{conv(answers[i])}</div></details>' if answers.get(i) else ""
        lis.append(f'<li><div class="pq">{conv(it)}</div>{a}</li>')
    return (f'<div class="practice"><div class="practice-head"><span class="tag">{tag}</span><span class="worked-title">{title}</span></div>'
            f'<ol class="practice-list pl-{prefix}">{"".join(lis)}</ol></div>')


# ---------- sessions ----------

def widget(name):
    if name in WIDGETS:
        return WIDGETS[name]
    if os.environ.get("MAT1010_DRAFT"):
        return f'<div class="widget" id="{name}"><p>[{name}]</p></div>'
    raise KeyError(name)


def source_strip(sub):
    """'Textbook: Ross .. \\; • \\; Also: Walpole ..' -> reading strip."""
    parts = re.split(r"\\;\s*\\textbullet\\;\s*|\\textbullet", sub)
    refs = "".join(f'<span class="ref">{inline(p.strip())}</span>' for p in parts if p.strip())
    return f'  <div class="read-strip"><span class="read-label">Read</span>{refs}</div>\n'


def build_session(cfg, k, path, extra):
    body = raw(path)
    title = inline(prep(re.search(r"\\setsession\{[^}]*\}\{(.*)\}\s*\n", open(path).read()).group(1), body=False))
    ban, body = pull(body, "makebanner", 2)
    sub = ban[1]
    scfg = cfg["sessions"][k]
    count = {"Example": 0, "Application": 0}

    def fig(kind, cap, idx):
        w = scfg["fig"]
        return widget(w) if idx == 1 else ""

    def tag(kind, num):
        if kind in count:
            count[kind] += 1
        return f"{kind} {num}"

    out, heads, sec = [], [], 0
    pend = dict(scfg.get("before", []))
    for t, text in split_sections(body):
        if t is None:
            out.append(conv(text, figure_hook=fig, tag_hook=tag))
            continue
        sec += 1
        th = inline(t)
        pt = plain(re.sub(r"\\\((.*?)\\\)", lambda m: re.sub(r"[\\{}]", "", m.group(1)), th))
        for key in list(pend):
            if pt.startswith(key):
                out.append(widget(pend.pop(key)))
        if t.strip().startswith("Practice problems"):
            head_, items, rest = enum_items(text)
            m = re.search(r"\\begin\{infobox\}\s*\[Answers to practice problems\]", rest)
            end, _ = find_env_end(rest, "infobox", m.end())
            out.append(f"<h3>{th}</h3>\n" + conv(head_) + practice_list(items, split_answers(rest[m.end():end], "P"), f"Session {k}: try these first"))
            continue
        if t.strip() == "Summary":
            if extra:
                out.append(extra)
            out.append(conv(text, figure_hook=fig, tag_hook=tag))
            continue
        if t.strip() == "Review questions":
            _, items, _ = enum_items(text)
            out.append(f'<h3>{th}</h3>\n<ol class="review pl-R">' + "".join(f"<li>{conv(i)}</li>" for i in items) + "</ol>")
            continue
        if t.strip() != "Applications":
            heads.append(th)
        out.append(f"<h3>{sec}. {th}</h3>\n" + conv(text, figure_hook=fig, tag_hook=tag))
    if pend:
        raise SystemExit(f"M{cfg['n']} S{k}: no heading for {pend}")
    cfg["n_examples"] += count["Example"]
    cfg["n_apps"] += count["Application"]
    meta = (f'  <div class="session-meta"><span class="chip">Session {k}</span><span class="chip">{count["Example"]} worked examples</span>'
            f'<span class="chip">{count["Application"]} applications</span></div>\n')
    notes = "\n".join(out)
    return section(f"s{k}", f"S{k}", scfg["toc"], title, meta + source_strip(sub) + f'  <div class="notes">\n{notes}\n  </div>'), title, sub, "; ".join(heads) + "."


# ---------- workbook of solved applications: shown under its session ----------

def workbook(path):
    body = raw(path)
    per = {}
    for t, text in split_sections(body):
        if t is None:
            continue
        ks = [int(x) for x in re.findall(r"\d+", re.search(r"\(Sessions? ([^)]*)\)", t).group(1))]
        h = conv(text, tag_hook=lambda kind, num: f"Solved problem {num}")
        n = h.count('class="worked worked--application"')
        per.setdefault(ks[-1], []).append((n, h))
    out, total = {}, 0
    for k, parts in per.items():
        n = sum(a for a, _ in parts)
        total += n
        out[k] = (f'<details class="more-apps"><summary><span>Workbook</span> {n} more solved application problems</summary>'
                  f'<div class="more-body"><p class="prose">Try each problem first: write the data, the quantity required and the result you will use, then reveal the solution.</p>{"".join(b for _, b in parts)}</div></details>')
    return out, total


# ---------- problem-solving session ----------

def module_map(tikz):
    """The revision diagram (nodes at (x,y) joined by arrows) as positioned HTML boxes over SVG lines."""
    nodes, S = {}, 74
    for m in re.finditer(r"\\node\[([^\]]*)\]\s*\((\w+)\)\s*at\s*\((-?[\d.]+),(-?[\d.]+)\)\s*\{", tikz):
        txt, _ = _b.read_arg(tikz, m.end() - 1)
        w = re.search(r"text width=([\d.]+)cm", m.group(1))
        fill = re.search(r"fill=(\w+)", m.group(1)).group(1)
        nodes[m.group(2)] = (float(m.group(3)), float(m.group(4)), txt, float(w.group(1)) if w else None, fill)
    dw = float(re.search(r"b/\.style=\{.*?text width=([\d.]+)cm", tikz, re.S).group(1))
    P = {k: (x * S, -y * 78, t, (w or dw) * S * 0.95 + 14, f) for k, (x, y, t, w, f) in nodes.items()}
    x0 = min(x - w / 2 for x, _, _, w, _ in P.values()) - 26
    x1 = max(x + w / 2 for x, _, _, w, _ in P.values()) + 8
    W, H = x1 - x0, max(y for _, y, *_ in P.values()) + 74
    lines = []
    for m in re.finditer(r"\\draw\[ar(,dashed)?\]\s*\((\w+)(?:\.\w+)?\)(.*?)\((\w+)(?:\.\w+)?\);", tikz):
        a, b = P[m.group(2)], P[m.group(4)]
        ax, ay, bx, by = a[0] - x0, a[1] + 34, b[0] - x0, b[1] + 34
        dash = ' stroke-dasharray="5 5"' if m.group(1) else ""
        if "|-" in m.group(3) and "--" in m.group(3):       # around the left side
            lx = min(ax - a[3] / 2, bx - b[3] / 2) - 14
            d = f"M{ax - a[3] / 2:.0f} {ay:.0f}H{lx:.0f}V{by:.0f}H{bx - b[3] / 2 - 4:.0f}"
        elif "-|" in m.group(3):
            d = f"M{ax + (a[3] / 2 if bx > ax else -a[3] / 2):.0f} {ay:.0f}H{bx:.0f}V{by + (30 if ay > by else -30):.0f}"
        elif "|-" in m.group(3):
            d = f"M{ax:.0f} {ay + 28:.0f}V{by:.0f}H{bx + (b[3] / 2 + 4 if ax > bx else -b[3] / 2 - 4):.0f}"
        elif abs(ay - by) < 20:
            s = 1 if bx > ax else -1
            d = f"M{ax + s * a[3] / 2:.0f} {ay:.0f}H{bx - s * (b[3] / 2 + 4):.0f}"
        else:
            d = f"M{ax:.0f} {ay + 28:.0f}L{bx:.0f} {by - 32:.0f}"
        lines.append(f'<path d="{d}"{dash} marker-end="url(#mapArrow)"/>')
    # boxes that touch a neighbour in the same row get a little narrower
    row = lambda q: [r for r in P.values() if r is not q and abs(r[1] - q[1]) < 5 and abs(r[0] - q[0]) < (r[3] + q[3]) / 2 + 10]
    P = {k: (*q[:3], q[3] - 16 if row(q) else q[3], q[4]) for k, q in P.items()}
    boxes = "".join(f'<div class="mm mm--{f}" style="left:{x - x0 - w / 2:.0f}px;top:{y:.0f}px;width:{w:.0f}px"><span>{inline(t)}</span></div>' for x, y, t, w, f in P.values())
    return (f'<div class="map-scroll"><div class="module-map" style="width:{W:.0f}px;height:{H:.0f}px"><svg viewBox="0 0 {W:.0f} {H:.0f}" width="{W:.0f}" height="{H:.0f}" aria-hidden="true">'
            '<defs><marker id="mapArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>'
            f'{"".join(lines)}</svg>{boxes}</div></div>')


def build_pss(path, number):
    body = raw(path)
    first = body[body.find("\\section{Part A"):body.find("\\section{Part B")]
    m = re.search(r"\\begin\{frame\}\{(.*?)\}", first)
    end, _ = find_env_end(first, "tikzpicture", re.search(r"\\begin\{tikzpicture\}", first).end())
    themap = f'<h3>{inline(m.group(1))}</h3>\n' + module_map(first[m.end():end])
    cards = []
    for m in re.finditer(r"\\begin\{frame\}\{Problem (\d+) \\quad \[(L\d) ([^\]]*)\]\}", body):
        end, _ = find_env_end(body, "frame", m.end())
        fr = body[m.end():end]
        p = re.search(r"\\begin\{probbox\}(\[[^\]]*\])?", fr)
        pe, after = find_env_end(fr, "probbox", p.end())
        prob, hint = conv(fr[p.end():pe]), ""
        g = re.search(r"\\gfs(?![a-zA-Z])", fr)
        if g:
            a, i = read_arg(fr, g.end()); b, i = read_arg(fr, i); c, i = read_arg(fr, i)
            hint = f'<details class="hint"><summary>Hint</summary><div><strong>Given:</strong> {inline(a)}. <strong>Find:</strong> {inline(b)}. <strong>Start from:</strong> {inline(c)}.</div></details>'
        rest = re.sub(r"\\workspace(\[[^\]]*\])?|\\gfs.*|\\(vfill|small|footnotesize)", "", fr[:p.start()] + fr[after:]).strip()
        assert not rest, rest
        cards.append(f'<div class="exercise"><div class="worked-top"><span class="tag">Problem {m.group(1)}</span><span class="worked-title">{m.group(2)} · {m.group(3)}</span></div><div class="problem">{prob}</div>{hint}</div>')
    assert len(cards) == 16, (path, len(cards))
    lede = (f'<p class="prose">Session {number} revises the whole module and works through 16 graded problems, from concept checks (L1) to '
            'examination and application level (L6–L7). Write the data and what is required, choose the starting result, then solve. '
            'Solutions are worked in class.</p>')
    return section("pss", f"S{number}", "Problem-solving session", f"Session {number}: revision and problem solving", lede + themap + "\n<h3>Problems</h3>\n" + "\n".join(cards))


# ---------- formula sheet ----------

def build_formulas(path, cfg):
    body = raw(path)
    m = re.search(r"\\begin\{multicols\}\{2\}", body)
    end, _ = find_env_end(body, "multicols", m.end())
    cards = []
    for t, text in split_sections(body[m.end():end]):
        if t is None:
            continue
        cards.append(f'<div class="fs-card"><h4>{inline(t)}</h4>{conv(text)}</div>')
    lede = (f'<p class="prose">The formula sheet of Module {cfg["n"]}, section by section. Try to reproduce each card from memory before an exam. '
            'Critical values are on the <a href="../tables/">statistical tables</a> page.</p>')
    return section("formulas", "F", "Formula sheet", "Formula sheet", lede + f'\n<div class="fs-grid">{"".join(cards)}</div>')


# ---------- objective quiz (questions only) ----------

def build_quiz(path, cfg):
    body = raw(path)
    out, n, part = [], 0, None
    for m in re.finditer(r"\\section\*\{|\\mcq(?![a-zA-Z])", body):
        if m.group(0).startswith("\\section"):
            t, _ = read_arg(body, m.end() - 1)
            if part is not None:
                out.append("</ol>")
            if re.search(r"[Aa]nswer", t):
                part = None
                break
            out.append(f'<h3>{inline(t)}</h3><ol class="quiz" style="counter-reset:q {n}">')
            part = t
            continue
        a, i = [], m.end()
        for _ in range(5):
            x, i = read_arg(body, i)
            a.append(x)
        n += 1
        opts = "".join(f"<li><b>({L})</b>{inline(o)}</li>" for L, o in zip("ABCD", a[1:]))
        out.append(f'<li><div class="qtext">{conv(a[0])}</div><ul class="opts">{opts}</ul></li>')
    if part is not None:
        out.append("</ol>")
    assert n == 28, (path, n)
    lede = ('<p class="prose">28 multiple-choice questions, one correct answer each; suggested time 40 minutes. Work through them on paper and '
            'bring your answers to class. The answers are discussed in class.</p>')
    return section("quiz", "Q", "Objective quiz", "Objective quiz", lede + "\n" + "".join(out))


# ---------- assignment (personal numbers from the last register digit) ----------

def build_assignment(path, cfg):
    body = raw(path)
    ins = re.search(r"\\begin\{itemize\}", body)
    end, _ = find_env_end(body, "itemize", ins.end())
    _, k = read_opt(body, ins.end())
    items = split_top(body[k:end], r"\\item(?![a-zA-Z])\s*")[1:]
    instr = "".join(f"<li>{inline(i.strip())}</li>" for i in items)
    qs, total = [], 0
    subs = cfg["assignment"]
    for m in re.finditer(r"\\section\*\{|\\Q(?=\{\d+\})", body):
        if m.group(0).startswith("\\section"):
            t, _ = read_arg(body, m.end() - 1)
            qs.append(f"<h3>{inline(t)}</h3>")
            continue
        num, i = read_arg(body, m.end())
        q, i = read_arg(body, i)
        mk = re.match(r"\s*\\qmarks\{(.*?)\}", body[i:]).group(1)
        total += int(mk) if mk.isdigit() else 0
        generic = inline(q)
        attr, cls = "", ""
        if num in subs:
            t = generic
            for a, b in subs[num]:
                assert a in t, (cfg["n"], num, a, t)
                t = t.replace(a, b)
            t = re.sub(r",? where \\\(d\\\) is the last digit of your register number", "", t).replace(" ,", ",")
            assert "\\(d\\)" not in t, t
            attr, cls = f' data-template="{html.escape(t)}"', " personal"
        marks = f"{mk} marks" if mk.isdigit() else mk
        qs.append(f'<div class="assign-q{cls}"><h4><span>Question {num}{" · personal" if cls else ""}</span><span class="marks">{marks}</span></h4><p{attr}>{generic}</p></div>')
    assert total == 50, total
    ps = ",".join(f'{k}:(d)=>{v}' for k, v in cfg["params"].items())
    body_html = f"""
  <div class="assignment">
    <div class="assign-meta">
      <span class="chip chip--gold">Due: announced on VTOP</span>
      <span class="chip">50 marks · about 3 hours</span>
      <span class="chip">Counts toward the 30% continuous component</span>
    </div>
    <p class="prose" style="margin:14px 0 0">Two questions are <strong>personal</strong>: their numbers depend on \\(d\\), the last digit of your register number. For example, 25MIC7468 gives \\(d=8\\). Enter your digit to see your own numbers in questions {" and ".join(subs)}.</p>
    <div class="calc" data-calc="{cfg['n']}">
      <div class="calc-row">
        <label>Last digit of your register number<input inputmode="numeric" maxlength="1" pattern="[0-9]" placeholder="8" aria-describedby="calcMsg{cfg['n']}"></label>
        <div class="params"><span>d = <b data-param="d">?</b></span></div>
      </div>
      <p class="calc-msg" id="calcMsg{cfg['n']}">Your digit stays in this browser; nothing is sent anywhere.</p>
    </div>
    {"".join(qs)}
    <h3>Instructions</h3>
    <ul class="prose instr">{instr}</ul>
  </div>
  <script>window.MAT1010_PARAMS = {{ {cfg['n']}: {{ {ps} }} }};</script>
"""
    return section("assignment", f"A{cfg['n']}", f"Assignment {cfg['n']}", f"Assignment {cfg['n']} · with personal data", body_html)


# ---------- study aids ----------

def build_prereq(path):
    body = raw(path)
    ban, body = pull(body, "makebanner", 2)
    parts, out = split_sections(body), []
    for t, text in parts:
        if t and t.startswith("Self-check"):
            head_, items, rest = enum_items(text)
            m = re.search(r"\\begin\{infobox\}\s*\[Answers\]", rest)
            end, _ = find_env_end(rest, "infobox", m.end())
            out.append("<h3>Self-check</h3>\n" + practice_list(items, split_answers(rest[m.end():end], ""), "Ten quick questions", "Self-check", "N"))
        else:
            out.append((f"<h3>{inline(t)}</h3>\n" if t else "") + conv(text))
    lede = f'<p class="prose" style="color:var(--muted)">{inline(ban[1])}.</p>'
    return section("prereq", "Pre", "Before you start", "Before you start: prerequisite knowledge", lede + f'\n  <div class="notes">\n{"".join(out)}\n  </div>')


def build_exam(path, cfg):
    body = raw(path)
    ban, body = pull(body, "makebanner", 2)
    parts, out, ans = split_sections(body), [], {}
    for t, text in parts:
        if t and t.startswith("Answers"):
            m = re.search(r"\\begin\{infobox\}\s*(\[\])?", text)
            end, _ = find_env_end(text, "infobox", m.end())
            ans = split_answers(text[m.end():end], "L")
    for t, text in parts:
        if t and t.startswith("Answers"):
            continue
        if t and "questions" in t and "\\begin{enumerate}" in text:
            head_, items, rest = enum_items(text)
            pre = {"S": "S", "D": "D", "P": "L"}[t[0]]
            out.append(f"<h3>{inline(t)}</h3>\n" + conv(head_) + practice_list(items, ans if pre == "L" else {}, inline(t), {"S": "Short", "D": "Derive", "L": "Solve"}[pre], pre, expect=pre == "L") + conv(rest))
        else:
            out.append((f"<h3>{inline(t)}</h3>\n" if t else "") + conv(text))
    return section("exam", "X", "Exam preparation", "Exam preparation", f'<p class="prose" style="color:var(--muted)">{inline(ban[1])}</p>\n<div class="notes">{"".join(out)}</div>')


def build_checklist(path, cfg):
    body, mod, out = raw(path), cfg["n"], []
    ti = 0
    for m in re.finditer(r"\\begin\{checktable\}", body):
        ti += 1
        title, k = read_arg(body, m.end())
        end, _ = find_env_end(body, "checktable", m.end())
        trs = []
        for ri, r in enumerate(x for x in split_top(body[k:end], r"\\\\(\[[^\]]*\])?") if x.strip()):
            txt = re.sub(r"\(score:.*?\)", "", split_top(r, "&")[0])
            cb = "".join(f'<td class="c"><input type="checkbox" data-key="m{mod}-t{ti}-{ri}-{j}" aria-label="{lab}"></td>' for j, lab in enumerate(["Read", "Practised", "Confident"]))
            trs.append(f"<tr><td>{inline(txt)}</td>{cb}</tr>")
        out.append(f'<div class="table-scroll"><table class="checklist"><thead><tr><th>{inline(title)}</th><th>Read</th><th>Practised</th><th>Confident</th></tr></thead><tbody>{"".join(trs)}</tbody></table></div>')
    body_html = f"""
  <p class="prose">Tick each box when done. “Confident” means you can do it <em>without the notes</em>. Your ticks are saved in this browser only.</p>
  <div class="check-progress" data-progress="m{mod}"><span class="bar"><i></i></span><span class="pct">0%</span></div>
  {"".join(out)}
  <p><button class="step-btn" data-clear="m{mod}">Clear my ticks</button></p>
"""
    return section("checklist", "✓", "Completion checklist", "Completion checklist", body_html)


# ---------- plan ----------

def build_plan(cfg, info, solved):
    N = cfg["sessions_n"]
    rows = []
    for k in range(1, N + 1):
        title, sub, what = info[k]
        src = re.split(r"\\textbullet", sub)[0]
        src = re.sub(r"(Textbook|Main reference):\s*", "", src)
        src = re.sub(r",?\s*\\emph\{.*?\}|\(\d+th ed\.\),?|\(multiple.*?supplied\)|\(Latin.*?supplied\)|\(LSD.*?supplied\)", "", src)
        rows.append(f'<tr><td>{k}</td><td><a href="#s{k}">{title}</a><small>{what}</small></td><td class="books">{re.sub(r"(&nbsp;|\\s| )+", " ", inline(src)).replace(" ,", ",").strip(" ,")}</td></tr>')
    rows.append(f'<tr class="review"><td>{N + 1}</td><td><a href="#pss">Revision and problem solving</a><small>Module map and 16 graded problems.</small></td><td class="books">–</td></tr>')
    mats = [
        ("#prereq", "Before you start", "Prerequisite knowledge", "Short refreshers and a ten-question self-check with answers."),
        ("#s1", "Sessions", f"{N} sessions of notes", f"Theory, derivations, {cfg['n_examples']} worked examples, {cfg['n_apps']} applications and practice with answers."),
        ("#s1", "Workbook", f"{solved} more solved problems", "Graded basic, intermediate and advanced; found at the end of each session."),
        ("#pss", f"Session {N + 1}", "Problem-solving session", "Module map and 16 graded problems."),
        ("#formulas", "Revise", "Formula sheet", "Every formula of the module on cards."),
        ("../tables/", "Look up", "Statistical tables", "Normal, t, χ², F and nonparametric tables, with a calculator."),
        ("#quiz", "Test yourself", "Objective quiz", "28 multiple-choice questions (answers discussed in class)."),
        ("#assignment", "Assess", f"Assignment {cfg['n']}", "12 questions, 50 marks; two use your own register digit."),
        ("#exam", "Exam", "Exam preparation", "Question patterns, short, derivation and problem questions with answers."),
        ("#checklist", "Track", "Completion checklist", "Tick off what you can do; saved in your browser."),
    ]
    mh = "".join(f'<a href="{h}"><span class="m-num">{a}</span><b>{b}</b><small>{c}</small></a>' for h, a, b, c in mats)
    body = f"""
  <div class="prose"><p>{cfg['plan_intro']}</p></div>
  <div class="plan-scroll">
    <table class="plan">
      <thead><tr><th>Session</th><th>Topic</th><th>Reading</th></tr></thead>
      <tbody>{"".join(rows)}</tbody>
    </table>
  </div>
  <h3>Materials on this page</h3>
  <div class="materials">{mh}</div>
"""
    return section("plan", "Plan", "Module at a glance", "Module at a glance: session plan and materials", body)


# ---------- pages ----------

def finish(page, stats=True):
    page = rebrand(page)
    if stats:
        page = page.replace('  <script defer src="widgets.js"></script>', '  <script defer src="../stats.js"></script>\n  <script defer src="widgets.js"></script>')
    left = sorted(set(re.findall(r"\\[a-zA-Z]+", re.sub(r"\\\(.*?\\\)|\\\[.*?\\\]|<script.*?</script>|<pre.*?</pre>", "", page, flags=re.S))))
    if left:
        print("   unconverted LaTeX:", left)
    if "@@" in page or "\x00" in page:
        print("   leftover markers:", re.findall(r".{30}@@.{30}", page)[:4])
    return page


def write(rel, page):
    dest = os.path.join(SITE, "teaching", "mat1010", rel, "index.html")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, "w").write(page)
    return dest


def build_module(root, n):
    cfg = MODULES[n]
    cfg.update(n=n, n_examples=0, n_apps=0)
    d = os.path.join(root, f"Module_{n:02d}")
    p = lambda sub, name: os.path.join(d, sub, f"M{n:02d}_{name}.tex")
    notes = sorted(glob.glob(os.path.join(d, "Student_Notes", f"M{n:02d}_Session_*_Student_Notes.tex")))
    N = cfg["sessions_n"] = len(notes)
    more, solved = workbook(p("Solved_Applications", "Solved_Application_Problems"))
    info, parts = {}, []
    for path in notes:
        k = int(re.search(r"Session_(\d+)", path).group(1))
        h, title, sub, what = build_session(cfg, k, path, more.pop(k, ""))
        info[k] = (title, sub, what)
        parts.append(h)
    assert not more, more.keys()
    cfg["examples"] = cfg["n_examples"] + cfg["n_apps"] + solved
    cfg["graphs"] = sum(h.count('<div class="widget"') for h in parts)
    page = [build_plan(cfg, info, solved), build_prereq(p("Study_Aids", "Prerequisite_Knowledge"))] + parts
    page.append(build_pss(p("Problem_Solving_Session", f"Session_{N + 1:02d}_Problem_Solving"), N + 1))
    page.append(build_formulas(p("Formula_Sheet", "Formula_Sheet"), cfg))
    page.append(build_quiz(p("Objective_Quizzes", "Objective_Quiz"), cfg))
    page.append(build_assignment(p("Assignments", f"Assignment_{n:02d}"), cfg))
    page.append(build_exam(p("Study_Aids", "Exam_Preparation"), cfg))
    page.append(build_checklist(p("Study_Aids", "Completion_Checklist"), cfg))
    nav = lambda j: (f"../module-{j}/", f"Module {j} · {MODULES[j]['title_plain']}") if j in MODULES else ("../", "Course hub")
    out = finish(_b.head(cfg) + "\n".join(page) + _b.foot(cfg, nav(n - 1), nav(n + 1)))
    write(f"module-{n}", out)
    print(f"Module {n}: {N} sessions, {cfg['n_examples']} examples + {cfg['n_apps']} applications + {solved} workbook, {cfg['graphs']} graphs, {len(out) // 1024} KB")


def side_page(slug, crumb, title_html, title_plain, sub, chips, description, body, scripts):
    cfg = {"n": 0, "title_plain": title_plain, "title_html": title_html, "favicon": "%CF%83", "sub": sub, "description": description,
           "hours": 0, "sessions_n": 0, "co": "", "graphs": 0, "examples": 0, "follows": "@@F"}
    h = rebrand(_b.head(cfg))
    h = h.replace("Module 0 · ", "").replace("module-0/", slug + "/").replace("Module 0</span>", crumb + "</span>")
    h = re.sub(r'<span class="big">00</span><span class="eyebrow">Module</span>', '<span class="eyebrow">Course resource</span>', h)
    h = re.sub(r'<div class="lesson-facts">.*?</div>', lambda m: '<div class="lesson-facts">' + "".join(f'<span class="chip">{c}</span>' for c in chips) + "</div>", h, flags=re.S)
    h = re.sub(r'\s*<p class="follows">.*?</p>', "", h, flags=re.S)
    h = h.replace('  <script defer src="widgets.js"></script>', scripts)
    f = rebrand(_b.foot(cfg, ("../", "Course hub"), None)).replace("Module 0 · ", "")
    write(slug, finish(h + body + f, stats=False))
    print(slug, "page written")


def build_tables(root):
    import tables_page
    tables_page.build(root, sys.modules[__name__])


def build_rlab(root):
    import rlab_page
    rlab_page.build(root, sys.modules[__name__])


if __name__ == "__main__":
    root = sys.argv[1]
    for a in sys.argv[2:]:
        {"tables": build_tables, "r-lab": build_rlab}.get(a, lambda r, a=a: build_module(r, int(a)))(root)
