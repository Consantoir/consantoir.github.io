"""Writes one forwarding page per old address in paths.txt, plus a 404 page that forwards anything else.

Usage: python3 build.py <output folder>
"""
import pathlib
import sys

NEW_SITE = "https://conorcooks.com"

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>This site has moved</title>
<link rel="canonical" href="{url}">
<script>location.replace("{site}" + location.pathname + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url={url}"></noscript>
</head>
<body>
<p>This site has moved to <a href="{url}">{url}</a>.</p>
</body>
</html>
"""

out = pathlib.Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for path in pathlib.Path("paths.txt").read_text().split():
    folder = out / path.strip("/")
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(PAGE.format(url=NEW_SITE + path, site=NEW_SITE))
(out / "404.html").write_text(PAGE.format(url=NEW_SITE + "/", site=NEW_SITE))
(out / ".nojekyll").touch()
