#!/usr/bin/env python3
"""Pull-request check: if the PR changes the website, the footer's
"Updated <Month Year>" must be the current month.

Run by CI on pull requests only. Usage:
    python3 scripts/check_updated_date.py <base-ref>
e.g.  python3 scripts/check_updated_date.py origin/main

The date itself lives in site.js (SITE_UPDATED); validate_site.py already
checks that every page's no-JS fallback agrees with it.
"""

from __future__ import annotations

import datetime as dt
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Changes to these count as "a change to the website".
SITE_SUFFIXES = (".html", ".css", ".js", ".jpg", ".jpeg", ".png", ".svg",
                 ".woff2", ".pdf", ".xml", ".txt")
# Paths that don't affect what visitors see.
IGNORED_PREFIXES = ("scripts/", ".github/", "README", "CLAUDE")


def changed_files(base: str) -> list[str]:
    out = subprocess.run(["git", "diff", "--name-only", f"{base}...HEAD"],
                         cwd=ROOT, check=True, capture_output=True, text=True)
    return [f for f in out.stdout.splitlines() if f]


def main() -> int:
    base = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
    site_changes = [f for f in changed_files(base)
                    if f.endswith(SITE_SUFFIXES) and not f.startswith(IGNORED_PREFIXES)]
    if not site_changes:
        print("No website files changed; footer date not required.")
        return 0

    m = re.search(r"var SITE_UPDATED = '([^']+)'",
                  (ROOT / "site.js").read_text(encoding="utf-8"))
    if not m:
        print("site.js: SITE_UPDATED constant not found")
        return 1

    expected = dt.datetime.now(dt.timezone.utc).strftime("%B %Y")
    if m.group(1) != expected:
        print(f"This pull request changes the website ({', '.join(site_changes[:5])}"
              f"{', …' if len(site_changes) > 5 else ''}) but the footer still says "
              f"'Updated {m.group(1)}'.\n"
              f"Set SITE_UPDATED in site.js to '{expected}' and update the "
              f"'Updated …' fallback in every page's footer to match.")
        return 1

    print(f"Footer date is current: Updated {expected}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
