#!/usr/bin/env python3
"""Check every preview HTML file, including Japanese paths and source fragments.

This validates HTML directives, not actual search-engine index state or access
control. Images requested directly and github.com repository views are separate.
"""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys

REQUIRED = {"noindex", "nofollow", "noimageindex"}
ROOT = Path(__file__).resolve().parent.parent


class RobotsParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.head_closed = False
        self.template_depth = 0
        self.robots = []
        self.conflicts = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "template":
            self.template_depth += 1
        if tag == "head" and not self.head_closed:
            self.in_head = True
        # Body content implicitly closes head even when </head> is omitted.
        if self.in_head and not self.template_depth and tag not in {
            "html", "head", "base", "basefont", "bgsound", "link", "meta",
            "title", "style", "script", "noscript", "template",
        }:
            self.in_head = False
            self.head_closed = True
        if tag == "body":
            self.in_head = False
            self.head_closed = True
        if tag != "meta" or self.template_depth:
            return
        name = (attributes.get("name") or "").lower()
        content = (attributes.get("content") or "").lower()
        tokens = set(re.split(r"[,\s]+", content))
        if name == "robots":
            self.robots.append((self.in_head, tokens))
        if (name == "robots" or "bot" in name) and tokens & {"index", "follow", "all"}:
            self.conflicts.append(name)

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
            self.head_closed = True
        if tag == "template":
            self.template_depth = max(0, self.template_depth - 1)


def problems(source):
    parsed = RobotsParser()
    parsed.feed(source)
    errors = []
    if len(parsed.robots) != 1:
        errors.append("exactly one robots meta is required")
    elif not parsed.robots[0][0]:
        errors.append("robots meta must be in head")
    elif not REQUIRED <= parsed.robots[0][1]:
        errors.append("missing directives: " + ",".join(sorted(REQUIRED - parsed.robots[0][1])))
    if parsed.conflicts:
        errors.append("conflicting indexing directives: " + ",".join(parsed.conflicts))
    return errors


def main():
    # NUL delimiters preserve spaces, Unicode and paths quoted by plain ls-files.
    names = subprocess.check_output(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"], cwd=ROOT
    ).decode("utf-8").split("\0")
    paths = sorted({name for name in names if Path(name).suffix.lower() in {".html", ".htm", ".xhtml"}})
    failures = []
    allowlist_file = ROOT / "scripts/published-pages.json"
    if allowlist_file.exists():
        allowed = set(json.loads(allowlist_file.read_text(encoding="utf-8"))["html_pages"])
        for name in sorted(set(paths) - allowed):
            failures.append((name, ["not in the approved published-page list"]))
        for name in sorted(allowed - set(paths)):
            failures.append((name, ["approved published page is missing"]))
    for name in paths:
        target = ROOT / name
        if target.exists():
            source = target.read_text(encoding="utf-8-sig")
        else:
            # Sparse checkouts must still inspect tracked files outside the cone.
            source = subprocess.check_output(["git", "show", ":" + name], cwd=ROOT).decode("utf-8-sig")
        errors = problems(source)
        if errors:
            failures.append((name, errors))
    for name, errors in failures:
        print(name + " — " + "; ".join(errors), file=sys.stderr)
    print(f"Checked {len(paths)} HTML files; failures {len(failures)}.")
    return 1 if failures or not paths else 0


if __name__ == "__main__":
    sys.exit(main())
