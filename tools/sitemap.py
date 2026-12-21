"""Regenerate sitemap.xml for sinuvasan.com.

    python3 tools/sitemap.py

Lists every index.html in the site (except tools/), using each page's last
git commit date as <lastmod>. Run it after adding pages, then commit.
"""
import os
import subprocess
from datetime import date

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BASE = "https://sinuvasan.com/"
SKIP = {"tools", "assets", ".git"}


def lastmod(path):
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", path], cwd=SITE, capture_output=True, text=True).stdout.strip()
    return out or date.today().isoformat()


def priority(url):
    depth = url.rstrip("/").count("/") - 2  # https://host/ → depth 0
    return {0: "1.0", 1: "0.9", 2: "0.8"}.get(depth, "0.7")


pages = []
for root, dirs, files in os.walk(SITE):
    dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith("."))
    if "index.html" in files and 'name="robots" content="noindex"' not in open(os.path.join(root, "index.html")).read():
        rel = os.path.relpath(root, SITE)
        url = BASE if rel == "." else BASE + rel.replace(os.sep, "/") + "/"
        pages.append((url, lastmod(os.path.join(root, "index.html"))))

pages.sort(key=lambda p: (p[0].count("/"), p[0]))
lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for url, mod in pages:
    lines.append(f"  <url><loc>{url}</loc><lastmod>{mod}</lastmod><priority>{priority(url)}</priority></url>")
lines.append("</urlset>")
open(os.path.join(SITE, "sitemap.xml"), "w").write("\n".join(lines) + "\n")
print(f"sitemap.xml: {len(pages)} pages")
