"""Rewords a project's manifest comment section, DEVELOPMENT.md's Publishing section and its
LICENSE for a private repository. Stops at the first text it cannot find.

Usage: python carry_text.py <project folder> [extra paragraph for Publishing, as a file]
"""
import re
import sys
from pathlib import Path

HOUSE = Path(__file__).resolve().parent.parent


def load(path):
    raw = path.read_bytes().decode("utf-8")
    return raw.replace("\r\n", "\n"), "\r\n" in raw


def save(path, text, crlf):
    if crlf:
        text = text.replace("\n", "\r\n")
    path.write_bytes(text.encode("utf-8"))


def replace_once(path, old, new):
    text, crlf = load(path)
    if text.count(old) != 1:
        sys.exit(f"{path}: expected the text once, found it {text.count(old)} times:\n{old[:120]}")
    save(path, text.replace(old, new), crlf)


MANIFEST_OLD = (
    "The code is published and read by people who have none of these documents, so a\n"
    "comment explains **the code** and nothing about the people around it.",
    'attribution); *when* (no dates, no "recently", no stage/round numbers); quotations of\n'
    "anything anyone said; anything private (paths off this machine, device names, ids,\n"
    "emails, real content). The reason stays; only its provenance moves. This rule applies\n"
    "to `README.md` and this file too — and, now that they are published beside it, to\n"
    "`STATUS.md`, `docs/` and `CLAUDE.md`. The one licence the working documents keep is",
)
MANIFEST_NEW = (
    "The code is read by people and sessions that have none of these documents, so a\n"
    "comment explains **the code** and nothing about the people around it.",
    'attribution); *when* (no dates, no "recently", no round numbers); quotations of\n'
    "anything anyone said; anything bound to one device, network or account (paths off\n"
    "the project, device names and ids, mail addresses), a secret, or real content. The\n"
    "reason stays; only its provenance moves. This rule applies to `README.md` and this\n"
    "file too — and, as they sit beside it, to `STATUS.md`, `DEVELOPMENT.md` and\n"
    "`CLAUDE.md`. The one licence the working documents keep is",
)

LICENSE_OLD = (
    "This software and its source code are made publicly viewable for reference\n"
    "purposes only. No licence is granted, express or implied, to use, copy, modify,\n"
    "merge, publish, distribute, sublicense, or sell copies of this software or any\n"
    "substantial portion of it, nor to create derivative works from it.\n"
    "\n"
    "You may view and read the source code, and you may fork the repository on\n"
    "GitHub for the purpose of proposing changes back to it. Any other use requires\n"
    "prior written permission from the copyright holder.\n"
)
LICENSE_NEW = (
    "This software and its source code are private. No licence is granted, express\n"
    "or implied, to use, copy, modify, merge, publish, distribute, sublicense, or\n"
    "sell copies of this software or any substantial portion of it, nor to create\n"
    "derivative works from it. Any use requires prior written permission from the\n"
    "copyright holder.\n"
)


def publishing_template():
    text, _ = load(HOUSE / "templates/DEVELOPMENT.md")
    body = text.split("## Publishing to GitHub\n", 1)[1]
    body = re.sub(r"<!--.*?-->\n*", "", body, count=1, flags=re.S)
    return "## Publishing to GitHub\n\n" + body.strip("\n") + "\n"


def main():
    project = Path(sys.argv[1])
    extra = Path(sys.argv[2]).read_text(encoding="utf-8").strip("\n") if len(sys.argv) > 2 else ""

    for old, new in zip(MANIFEST_OLD, MANIFEST_NEW):
        replace_once(project / "PROJECT_MANIFEST.md", old, new)

    dev = project / "DEVELOPMENT.md"
    text, crlf = load(dev)
    m = re.search(r"^## Publishing to GitHub\n.*?(?=^## |\Z)", text, flags=re.M | re.S)
    if not m:
        sys.exit(f"{dev}: no Publishing section")
    section = publishing_template() + ("\n" + extra + "\n" if extra else "")
    if m.end() < len(text):
        section += "\n"
    save(dev, text[: m.start()] + section + text[m.end():], crlf)

    lic = project / "LICENSE"
    if lic.exists():
        replace_once(lic, LICENSE_OLD, LICENSE_NEW)
    readme = project / "README.md"
    text, crlf = load(readme)
    new, n = re.subn(r"^The source is (public|viewable) so you can read it.*?\n\n", "", text,
                     flags=re.M | re.S)
    if n:
        save(readme, new, crlf)
    print(f"{project}: text carried; README paragraphs on a public source removed: {n}")


main()
