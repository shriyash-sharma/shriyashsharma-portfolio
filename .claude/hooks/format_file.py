"""PostToolUse hook: format the file Claude just edited.

Python under apps/api goes through ruff, TypeScript under apps/web through
eslint --fix. A formatter failure never blocks the edit: lint errors that
remain are caught by the checks in CLAUDE.md and by CI.

Ruff only formats and sorts imports here. A full `ruff check --fix` deletes
imports that are unused for a moment between two edits of the same change.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

TIMEOUT_SECONDS = 30


def run(command: list[str], cwd: Path) -> None:
    try:
        subprocess.run(command, cwd=cwd, capture_output=True, timeout=TIMEOUT_SECONDS)
    except (OSError, subprocess.TimeoutExpired):
        pass


def main() -> int:
    try:
        event = json.load(sys.stdin)
        path = Path(event["tool_input"]["file_path"]).resolve()
    except (ValueError, KeyError, TypeError, AttributeError):
        return 0

    root = Path(os.environ.get("CLAUDE_PROJECT_DIR", ".")).resolve()
    api, web = root / "apps" / "api", root / "apps" / "web"

    if path.suffix == ".py" and path.is_relative_to(api):
        run(["uv", "run", "--frozen", "ruff", "format", str(path)], api)
        run(
            [
                "uv",
                "run",
                "--frozen",
                "ruff",
                "check",
                "--select",
                "I",
                "--fix",
                str(path),
            ],
            api,
        )
    elif path.suffix in {".ts", ".tsx"} and path.is_relative_to(web / "src"):
        eslint = web / "node_modules" / ".bin" / "eslint"
        if eslint.exists():
            run([str(eslint), "--fix", str(path)], web)
    return 0


if __name__ == "__main__":
    sys.exit(main())
