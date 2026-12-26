#!/usr/bin/env python3
"""Validates all HTML pages, internal links, images, audio files, metadata, and 34-language i18n JSONs under docs/."""

from __future__ import annotations

from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import urllib.parse

DOCS = Path(__file__).resolve().parent.parent / "docs"
I18N_DIR = DOCS / "assets" / "i18n"

EXPECTED_PAGES = [
    DOCS / "index.html",
    DOCS / "support" / "index.html",
    DOCS / "privacy" / "index.html",
    DOCS / "terms" / "index.html",
    DOCS / "sources" / "index.html",
    DOCS / "404.html",
]

EXPECTED_LANGS = [
    "ja", "en", "ko", "zh-Hans", "zh-Hant", "es", "fr", "de",
    "pt-BR", "pt-PT", "it", "vi", "th", "id", "ar", "hi",
    "ru", "tr", "pl", "nl", "sv", "da", "fi", "nb",
    "cs", "sk", "hu", "ro", "hr", "uk", "el", "he", "ms", "ca",
]

RTL_LANGS = {"ar", "he"}
HREF_SOURCES_KEYS = {"support.c4P", "terms.s4P"}
SPAN_PRICE_KEYS = {"pricing.freeAmount", "pricing.yearlyAmount", "pricing.monthlyAmount"}
CODE_KEYS = {"science.waveDesc", "support.c4P", "privacy.s2Li1", "sources.w7Mods"}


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


class TagBalanceParser(HTMLParser):
    VOID_TAGS = {"br", "img", "hr", "input", "meta", "link"}

    def __init__(self):
        super().__init__()
        self.stack: list[str] = []
        self.mismatch: str | None = None

    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID_TAGS:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in self.VOID_TAGS:
            return
        if not self.stack or self.stack[-1] != tag:
            self.mismatch = f"unexpected </{tag}> (stack={self.stack})"
        else:
            self.stack.pop()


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


def check_html_balance(fragment: str) -> str | None:
    p = TagBalanceParser()
    p.feed(fragment)
    if p.mismatch:
        return p.mismatch
    if p.stack:
        return f"unclosed tags {p.stack}"
    return None


def main() -> int:
    errors: list[str] = []
    referenced_keys: set[str] = set()
    html_keys: set[str] = set()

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

        for m in re.finditer(r'data-i18n(?:-(html|alt|aria))?="([^"]+)"', html):
            kind, key = m.group(1), m.group(2)
            referenced_keys.add(key)
            if kind == "html":
                html_keys.add(key)

        m_page = re.search(r'data-page="([^"]+)"', html)
        if m_page:
            pg = m_page.group(1)
            referenced_keys.add(f"meta.{pg}.title")
            if pg != "404":
                referenced_keys.add(f"meta.{pg}.desc")

        if 'id="lang-switcher"' not in html:
            errors.append(f"Missing #lang-switcher in {page.relative_to(DOCS)}")

    # Verify demo.js audio files and i18n keys
    demo_js = (DOCS / "assets" / "demo.js").read_text(encoding="utf-8")
    for audio_name in ("demo-cook-dinner.m4a", "demo-supermarket.m4a", "demo-pretty-freaky.m4a"):
        p = DOCS / "assets" / "audio" / audio_name
        if audio_name not in demo_js or not p.exists() or p.stat().st_size < 1000:
            errors.append(f"Missing or invalid demo audio: {p}")
    for m in re.finditer(r'"(demo\.[a-zA-Z0-9_]+)"', demo_js):
        referenced_keys.add(m.group(1))

    # Verify required static files
    for extra in (
        DOCS / ".nojekyll",
        DOCS / "robots.txt",
        DOCS / "sitemap.xml",
        DOCS / "assets" / "i18n.js",
        DOCS / "assets" / "images" / "og-image.jpg",
        DOCS / "assets" / "images" / "work-voa-office.jpg",
    ):
        if not extra.exists():
            errors.append(f"Missing required file: {extra}")

    # Verify all 34 i18n JSON dictionaries
    ja_path = I18N_DIR / "ja.json"
    if not ja_path.exists():
        errors.append(f"Missing master dictionary: {ja_path}")
        ja_keys: set[str] = set()
    else:
        ja_data = json.loads(ja_path.read_text(encoding="utf-8"))
        ja_keys = set(ja_data.get("strings", {}).keys())
        missing_in_ja = sorted(referenced_keys - ja_keys)
        unused_in_ja = sorted(ja_keys - referenced_keys)
        if missing_in_ja:
            errors.append(f"Keys referenced in HTML/JS missing from ja.json: {missing_in_ja}")
        if unused_in_ja:
            errors.append(f"Unused keys in ja.json: {unused_in_ja}")

    for lang in EXPECTED_LANGS:
        p = I18N_DIR / f"{lang}.json"
        if not p.exists():
            errors.append(f"Missing i18n dictionary: {p.relative_to(DOCS)}")
            continue
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {p.relative_to(DOCS)}: {exc}")
            continue

        expected_dir = "rtl" if lang in RTL_LANGS else "ltr"
        if data.get("lang") != lang:
            errors.append(f"{lang}.json: expected lang='{lang}', got {data.get('lang')!r}")
        if data.get("dir") != expected_dir:
            errors.append(f"{lang}.json: expected dir='{expected_dir}', got {data.get('dir')!r}")

        strings = data.get("strings")
        if not isinstance(strings, dict):
            errors.append(f"{lang}.json: missing 'strings' dict")
            continue

        if ja_keys:
            got_keys = set(strings.keys())
            miss = sorted(ja_keys - got_keys)
            extra = sorted(got_keys - ja_keys)
            if miss:
                errors.append(f"{lang}.json: missing {len(miss)} keys (e.g. {miss[:5]})")
            if extra:
                errors.append(f"{lang}.json: extra {len(extra)} keys (e.g. {extra[:5]})")

        for k, v in strings.items():
            if not isinstance(v, str) or not v.strip():
                errors.append(f"{lang}.json: empty value for key '{k}'")
                continue
            if "<script" in v.lower():
                errors.append(f"{lang}.json: disallowed <script> tag in '{k}'")
            if k in html_keys:
                bal = check_html_balance(v)
                if bal:
                    errors.append(f"{lang}.json: HTML imbalance in '{k}': {bal}")

        for k in HREF_SOURCES_KEYS:
            v = strings.get(k, "")
            if 'href="../sources/"' not in v or "</a>" not in v:
                errors.append(f"{lang}.json: key '{k}' missing <a href=\"../sources/\">...</a>")
        for k in SPAN_PRICE_KEYS:
            v = strings.get(k, "")
            if "<span>" not in v or "</span>" not in v:
                errors.append(f"{lang}.json: key '{k}' missing <span>...</span>")
        for k in CODE_KEYS:
            v = strings.get(k, "")
            if "<code>" not in v or "</code>" not in v:
                errors.append(f"{lang}.json: key '{k}' missing <code>...</code>")

    if errors:
        for err in errors:
            print("ERROR:", err)
        return 1

    print(
        f"OK: Verified {len(EXPECTED_PAGES)} HTML pages, all internal links/images/audio, "
        f"and {len(EXPECTED_LANGS)} language dictionaries ({len(ja_keys)} keys each, incl. AR/HE RTL)!"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
