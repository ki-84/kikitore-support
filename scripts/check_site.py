#!/usr/bin/env python3
"""Validates all HTML pages, internal links, images, audio files, and metadata under docs/."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import sys
import urllib.parse

DOCS = Path(__file__).resolve().parent.parent / "docs"
EXPECTED_PAGES = [
    DOCS / "index.html",
    DOCS / "support" / "index.html",
    DOCS / "privacy" / "index.html",
    DOCS / "terms" / "index.html",
    DOCS / "sources" / "index.html",
    DOCS / "404.html",
]


class AssetLinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.title = ""
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag == "title":
            self._in_title = True
        for key in ("href", "src"):
            if key in attr_map and attr_map[key]:
                self.refs.append((tag, key, attr_map[key]))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def resolve_local(page: Path, ref: str) -> Path | None:
    parsed = urllib.parse.urlsplit(ref)
    if parsed.scheme in ("http", "https", "mailto", "tel") or not parsed.path:
        return None
    path_str = parsed.path
    if path_str.startswith("/kikitore-support/"):
        path_str = path_str[len("/kikitore-support/"):]
        target = DOCS / path_str
    elif path_str.startswith("/"):
        target = DOCS / path_str.lstrip("/")
    else:
        target = (page.parent / path_str).resolve()
    if target.is_dir():
        target = target / "index.html"
    return target


def main() -> int:
    errors = []

    for page in EXPECTED_PAGES:
        if not page.exists():
            errors.append(f"Missing page: {page}")
            continue
        html = page.read_text(encoding="utf-8")
        parser = AssetLinkParser()
        parser.feed(html)
        if not parser.title.strip():
            errors.append(f"Missing <title> in {page}")
        for tag, key, ref in parser.refs:
            target = resolve_local(page, ref)
            if target is not None and not target.exists():
                errors.append(f"Broken local ref in {page.relative_to(DOCS)}: <{tag} {key}=\"{ref}\"> -> {target}")

    # Verify demo.js audio files exist
    demo_js = (DOCS / "assets" / "demo.js").read_text(encoding="utf-8")
    for audio_name in ("demo-cook-dinner.m4a", "demo-supermarket.m4a", "demo-pretty-freaky.m4a"):
        p = DOCS / "assets" / "audio" / audio_name
        if audio_name not in demo_js or not p.exists() or p.stat().st_size < 1000:
            errors.append(f"Missing or invalid demo audio: {p}")

    for extra in (DOCS / ".nojekyll", DOCS / "robots.txt", DOCS / "sitemap.xml", DOCS / "assets" / "images" / "og-image.jpg"):
        if not extra.exists():
            errors.append(f"Missing required file: {extra}")

    if errors:
        for err in errors:
            print("ERROR:", err)
        return 1

    print(f"OK: Verified {len(EXPECTED_PAGES)} HTML pages, all internal links, images, and 3 demo audio files!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
