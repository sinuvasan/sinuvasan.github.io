"""R commands and laboratory code of MAT1010 as one page."""
import html
import os
import re


def highlight(code):
    out = []
    for line in code.strip("\n").split("\n"):
        # a comment starts at the first # outside a string
        q, cut = None, len(line)
        for i, ch in enumerate(line):
            if q:
                q = None if ch == q else q
            elif ch in "\"'":
                q = ch
            elif ch == "#":
                cut = i
                break
        out.append(html.escape(line[:cut]) + (f'<span class="c">{html.escape(line[cut:])}</span>' if cut < len(line) else ""))
    return "\n".join(out)


def build(root, B):
    tex = open(os.path.join(root, "Additional_Resources", "MAT1010_Learning_Resources.tex")).read()
    blocks = []

    def keep(m):
        blocks.append((m.group(1), m.group(2)))
        return f"\n\nRCODEBLOCK{len(blocks) - 1}X\n\n"
    tex = re.sub(r"\\begin\{rcode\}\[(.*?)\]\s*\\begin\{verbatim\}(.*?)\\end\{verbatim\}\s*\\end\{rcode\}", keep, tex, flags=re.S)
    tex = re.sub(r"\\newtcolorbox\{rcode\}.*", "", tex)
    tex = tex.replace("\\textasciitilde{}", "@TILDE@").replace("\\textasciitilde", "@TILDE@").replace("\\^{}", "@HAT@").replace("\\$", "@DOLLAR@").replace("<-", "@ASSIGN@")
    body = B.prep(tex)
    _, body = B.pull(body, "makebanner", 2)

    def fill(h):
        h = h.replace("@TILDE@", "~").replace("@HAT@", "^").replace("@DOLLAR@", "$").replace("@ASSIGN@", "&lt;-")

        def block(m):
            t, code = blocks[int(m.group(1))]
            return (f'<h3>{B.inline(B.prep(t, body=False))}</h3><div class="r-block"><button class="step-btn">Copy</button>'
                    f'<pre class="r-code"><code>{highlight(code)}</code></pre></div>')
        return re.sub(r"<p>\s*RCODEBLOCK(\d+)X\s*</p>", block, h)

    secs = {t: x for t, x in B.split_sections(body) if t}
    intro = ('<p class="prose">Commands and code for the laboratory part of the course. The code uses the same data as the session notes, so you can compare R\'s output with '
             'the hand calculation; expected values are in the comments. Install R from <a href="https://www.r-project.org" target="_blank" rel="noopener">r-project.org</a>.</p>')
    page = [B.section("start", "R", "How to use this page", "How to use this page", intro + '<div class="notes">' + fill(B.conv(secs["How to use these resources"])) + "</div>")]
    for n in range(1, 6):
        page.append(B.section(f"m{n}", f"M{n}", f"R for Module {n}", f"R for Module {n}",
                              f'<p class="prose"><a href="../module-{n}/">Open Module {n}</a></p><div class="notes">' + fill(B.conv(secs[f"R for Module {n}"])) + "</div>"))
    page.append(B.section("online", "↗", "Free online resources", "Free online resources", '<div class="notes">' + fill(B.conv(secs["Free online resources"])) + "</div>"))
    h = "\n".join(page)
    assert "RCODEBLOCK" not in h and not re.search(r"@[A-Z]+@", h), re.findall(r".{30}(?:RCODEBLOCK|@[A-Z]+@).{20}", h)[:3]
    B.side_page("r-lab", "R lab", "<em>R</em> for the Laboratory", "R for the laboratory",
                "Every method of the course in R: short command tables for each module, and code for Experiments 3 to 12.",
                ["R", "5 command tables", f"{len(blocks)} code listings"],
                "R commands and code for MAT1010 Probability and Statistics: simulation, distributions, hypothesis tests, correlation, regression and ANOVA.",
                h, "")
