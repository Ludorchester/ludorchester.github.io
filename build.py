"""Build the offline-capable article index. Run with Python 3.10+."""
import hashlib
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import unquote
from html import unescape
from stella_updates import build_updates
from catalog import SECTIONS, ROUTES, build_catalog

root = Path(__file__).resolve().parent
site = root / "docs"
pages = json.loads((root / "articles.json").read_text(encoding="utf8"))
entries = {}
anchors = {}
targets = []
images = set()
demo_ids = {"git-flow", "commit", "branch", "revert", "coroutine", "vector", "diagonal",
            "physics", "door", "camera", "anchor", "state", "score",
            "git-pr-branch", "git-pr-switch", "git-pr-add", "git-pr-commit", "git-pr-push", "git-pr-merge",
            "git-pull", "git-fetch", "git-clone", "git-branch", "git-switch", "git-add", "git-commit",
            "git-push", "git-merge", "git-cherry-pick", "git-stash", "git-pop", "git-unstage", "git-revert"}

# Each searchable name should lead to one destination.
title_owners = {}
for slug, label, section in pages:
    if slug in entries or not re.fullmatch(r"[A-Za-z0-9-]+", slug):
        raise ValueError(slug)
    source = (root / "articles" / (slug + ".html")).read_text(encoding="utf8")
    title = re.match(r"<h1>([^<]+)</h1>", source)
    if not title or "Ludorchester/dev-wiki/wiki" in source:
        raise ValueError("Invalid title or legacy link in " + slug)
    for name in (label, unescape(title[1])):
        canonical = ''.join(unicodedata.normalize('NFKC', name).casefold().split())
        owner = title_owners.setdefault(canonical, slug)
        if not canonical or owner != slug:
            raise ValueError(f'Empty or duplicate title: {name} ({owner}, {slug})')
    body = source[title.end():].strip()
    anchors[slug] = set(re.findall(r'<a name="([^"]+)"', body))
    entries[slug] = dict(title=unescape(title[1]), label=label, cat=SECTIONS.index(section), body=body)
    for href in re.findall(r'href="([^"]+)"', body):
        if href.startswith("#"):
            targets.append((slug, href[1:]))
        elif re.fullmatch(r"downloads/(plan|spec)[.](pdf|pptx)", href):
            if not (site / href).is_file():
                raise ValueError((slug, href))
        elif not href.startswith("https://"):
            raise ValueError((slug, href))
    demos = re.findall(r'<figure data-motion="([^"]+)">', body)
    demos.extend(re.findall(r'<figure>\s*<figcaption><a name="(git-[^"]+)"', body))
    if len(demos) != len(set(demos)) or not set(demos) <= demo_ids:
        raise ValueError(f"Duplicate or unknown demonstration in {slug}: {demos}")
    for image in re.findall(r'<img src="([^"]+)"', body):
        if not re.fullmatch(r"(?:diagrams|images)/[\w.-]+\.png", image) or not (site / image).is_file():
            raise ValueError(f"articles/{slug}.html の画像を確認してください: {image}")
        images.add(image)

unlisted = sorted(path.name for path in (root / "articles").glob("*.html") if path.stem not in entries)
if unlisted:
    raise ValueError("articles.json に未登録の記事があります: " + ", ".join(unlisted))

for slug, target in targets:
    key, _, part = target.partition("/")
    if key not in entries and key != "Home" and key not in ROUTES:
        raise ValueError(f"articles/{slug}.html のリンク先が見つかりません: #{target}")
    if part and unquote(part) not in anchors.get(key, set()):
        raise ValueError(f"articles/{slug}.html のリンク先が見つかりません: #{target}")

(site / "sections.js").write_bytes(build_catalog(entries, anchors))
build_updates()
data = json.dumps(entries, ensure_ascii=False, indent=1)
(site / "library.js").write_bytes(("const library=" + data + ";\n").encode())
# Refresh changed assets even when the browser cached the previous release.
def version_asset(match, folder=site):
    name = match[2]
    content = (folder / name).read_bytes().replace(b"\r\n", b"\n")
    version = hashlib.sha256(content).hexdigest()[:12]
    return f'{match[1]}{name}?v={version}"'


index = site / "index.html"
html = index.read_text(encoding="utf8")
html = re.sub(r'((?:href|src)=")([\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"', version_asset, html)
index.write_bytes(html.encode())
# Keep the editor shell and controls in sync after a cached visit.
editor = site / "editor" / "index.html"
html = re.sub(r'((?:href|src)=")((?:editor|nebula|\.\./(?:sky|transitions|stella|sections|article|motion|scenes|git-flow|git-motion))\.(?:css|js)|star-(?:core|orbit)\.svg)(?:\?v=[0-9a-f]+)?"',
              lambda match: version_asset(match, editor.parent), editor.read_text(encoding="utf8"))
editor.write_bytes(html.encode())
print(len(entries), "articles,", len(targets), "internal links,", len(images), "images")
