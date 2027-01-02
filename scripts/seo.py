"""Only reviewed public pages. Add future public paths here after review."""
from pathlib import Path
from xml.sax.saxutils import escape
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://antonioadinolfiscuola.it/'
PUBLIC = ["index.html","pubblicazioni.html","segnalazioni.html","glossario.html","intelligenza-artificiale/index.html"]
urls = set()
for path in PUBLIC:
    file = ROOT / path
    if not file.is_file():
        continue
    html = file.read_text(encoding="utf-8")
    head = html.partition("</head>")[0]
    if re.search(r'noindex|content=["\x27]none["\x27]', head, re.I) or re.search(r'requireAuth|auth-checking|auth-enterprise', html, re.I):
        continue
    url = BASE + path.removesuffix('index.html')
    if f'<link rel="canonical" href="{url}">' in head:
        urls.add(url)
if BASE not in urls:
    raise SystemExit("Check public homepage and canonical URL")
lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
lines.extend(f"  <url><loc>{escape(url)}</loc></url>" for url in sorted(urls))
(ROOT / 'sitemap.xml').write_text("\n".join(lines + ["</urlset>", ""]), encoding="utf-8")
