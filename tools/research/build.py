"""Write the publication lists into research/index.html and the home page.

    python3 tools/research/build.py

Reads papers.py and replaces the text between the BEGIN/END markers.
"""
import html
import os
import re
from collections import Counter
from papers import PAPERS, S

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TOPIC = {"exact": "Exact solutions", "sing": "Singularity analysis", "hier": "Hierarchies & sequences", "phys": "Mathematical physics"}
KIND = {"article": "Journal", "chapter": "Book chapter", "preprint": "Preprint"}
e = lambda s: html.escape(s, quote=True)
ACC = {"ö": '{\\"o}', "é": "{\\'e}", "–": "--"}


def link(p):
    return "https://doi.org/" + p["doi"] if p.get("doi") else "https://arxiv.org/abs/" + p["arxiv"]


def venue(p):
    s = f"<i>{e(p['venue'])}</i>"
    if p.get("vol"):
        s += f" <b>{p['vol']}</b>" + (f"({p['no']})" if p.get("no") else "")
    if p.get("pub"):
        s += ", " + p["pub"]
    if p.get("pages"):
        s += (", pp. " if p["kind"] == "chapter" else ", ") + p["pages"]
    return s + (f" · arXiv:{p['arxiv']}" if p["kind"] == "preprint" else "")


def bib(p):
    f = [("title", "{" + p["title"] + "}"), ("author", " and ".join(p["authors"]))]
    f.append(({"article": "journal", "chapter": "booktitle"}.get(p["kind"], "note"), p["venue"]))
    f += [(b, p[k]) for b, k in (("volume", "vol"), ("number", "no"), ("pages", "pages"), ("publisher", "pub")) if p.get(k)]
    f.append(("year", str(p["year"])))
    if p.get("doi"):
        f.append(("doi", p["doi"]))
    if p.get("arxiv"):
        f += [("eprint", p["arxiv"]), ("archivePrefix", "arXiv")]
    t = {"article": "article", "chapter": "incollection", "preprint": "misc"}[p["kind"]]
    s = f"@{t}{{{p['key']},\n" + ",\n".join(f"  {k} = {{{v}}}" for k, v in f) + "\n}"
    for a, b in ACC.items():
        s = s.replace(a, b)
    return s


def item(p):
    who = ", ".join(f"<strong>{a}</strong>" if a == S else e(a) for a in p["authors"])
    links = f'<a href="{link(p)}" target="_blank" rel="noopener">{"DOI" if p.get("doi") else "arXiv"} ↗</a>'
    if p.get("doi") and p.get("arxiv"):
        links += f'<a href="https://arxiv.org/abs/{p["arxiv"]}" target="_blank" rel="noopener">arXiv ↗</a>'
    chips = f'<span class="pub-kind">{KIND[p["kind"]]}</span>' + ('<span class="pub-free">Free to read</span>' if p.get("free") or p.get("arxiv") else "")
    note = f' <span class="pub-note">({p["note"]})</span>' if p.get("note") else ""
    summary = f'\n          <p class="pub-sum">{e(p["summary"])}</p>' if p.get("summary") else ""
    return f'''      <li class="pub" data-kind="{p["kind"]}" data-topics="{" ".join(p["topics"])}">
        <span class="pub-year">{p["year"]}</span>
        <div class="pub-main">
          <h3><a href="{link(p)}" target="_blank" rel="noopener">{e(p["title"])}</a></h3>
          <p class="pub-who">{who}</p>
          <p class="pub-where">{venue(p)}{note}</p>{summary}
          <div class="pub-row">{chips}{links}<button type="button" class="pub-bib" aria-expanded="false">BibTeX</button></div>
          <div class="bib" hidden><pre>{e(bib(p))}</pre><button type="button" class="bib-copy">Copy</button></div>
        </div>
      </li>'''


def put(path, name, text):
    f = os.path.join(SITE, path)
    s = open(f).read()
    new, n = re.subn(rf"(<!-- BEGIN {name} -->).*?(\s*<!-- END {name} -->)", lambda m: m[1] + "\n" + text + m[2], s, flags=re.S)
    assert n == 1, (path, name)
    open(f, "w").write(new)


PAPERS.sort(key=lambda p: -p["year"])  # stable: keeps the order of papers.py inside a year
out = [p for p in PAPERS if p["kind"] != "preprint"]
pre = [p for p in PAPERS if p["kind"] == "preprint"]
co = Counter(a for p in PAPERS for a in p["authors"] if a != S)
people = sorted(co, key=lambda a: (-co[a], a.split()[-1]))
count = Counter(t for p in PAPERS for t in p["topics"])

put("research/index.html", "papers", "\n".join(map(item, PAPERS)))
put("research/index.html", "topics", "\n".join(f'          <button type="button" data-topic="{k}" aria-pressed="false">{e(v)} <small>{count[k]}</small></button>' for k, v in TOPIC.items()))
put("research/index.html", "people", "\n".join(f'          <li>{e(a)} <small>{co[a]} paper{"s" * (co[a] > 1)}</small></li>' for a in people))
put("research/index.html", "stats", f'''          <div><dt>Published</dt><dd>{len(out)}</dd></div>
          <div><dt>Preprints</dt><dd>{len(pre)}</dd></div>
          <div><dt>Co-authors</dt><dd>{len(co)}</dd></div>
          <div><dt>Since</dt><dd>{min(p["year"] for p in PAPERS)}</dd></div>''')
put("index.html", "recent papers", "\n".join(f'''            <li><span>{p["year"]}</span><div><a href="{link(p)}" target="_blank" rel="noopener">{e(p["title"])}</a><small>{e(p["venue"])}</small></div></li>''' for p in PAPERS if p.get("star")))
print(len(out), "published,", len(pre), "preprints,", len(co), "co-authors")
