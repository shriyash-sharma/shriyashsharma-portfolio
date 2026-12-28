"""PreToolUse hook: keep secrets out of a public repository.

Claude Code sends the planned action as JSON on stdin. Exit code 2 blocks the
action and sends the stderr text to Claude, so it knows why.

The Read deny rules in settings.json only cover the Read tool. A shell command
such as `cat apps/api/.env` would get past them, so commands are checked here.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import PurePosixPath

SECRET_SUFFIXES = {".pem", ".key", ".p12"}
TEMPLATE_SUFFIXES = (".example", ".template")

# Values that look like real credentials.
SECRET_VALUES = {
    "an OpenAI or Anthropic key": r"\bsk-[A-Za-z0-9_-]{20,}",
    "a Groq key": r"\bgsk_[A-Za-z0-9]{20,}",
    "a Resend key": r"\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{10,}",
    "a GitHub token": r"\b(ghp|gho|ghs)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}",
    "a private key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "a Supabase database URL with a password": (
        r"postgres(ql)?(\+asyncpg)?://[^:\s/]+:[^@\s\[\]<>]+@[^\s]*supabase\.com"
    ),
}

# These scripts write to the database whose URL they are given.
DATABASE_SCRIPTS = ("sync_local_data_to_supabase.sh", "restore_backup_to_database.sh")


def is_secret_file(path: str) -> bool:
    file = PurePosixPath(path.replace("\\", "/"))
    if file.name.endswith(TEMPLATE_SUFFIXES):
        return False
    return (
        file.name == ".env"
        or file.name.startswith(".env.")
        or file.suffix in SECRET_SUFFIXES
        or "backups" in file.parts
    )


def secret_file_in_command(command: str) -> str | None:
    for token in re.split(r"[\s'\"`;|&<>()=]+", command):
        if token and is_secret_file(token):
            return token
    return None


def find_secret(text: str) -> str | None:
    for name, pattern in SECRET_VALUES.items():
        if re.search(pattern, text):
            return name
    return None


def reason_to_block(tool_input: dict) -> str | None:
    # Read, Edit and Write send "file_path"; Grep sends "path".
    path = tool_input.get("file_path") or tool_input.get("path") or ""
    if is_secret_file(path):
        return f"{path} holds secrets or private data. Ask the owner to handle it."

    command = tool_input.get("command") or ""
    secret_file = secret_file_in_command(command)
    if secret_file:
        return (
            f"this command touches {secret_file}, which holds secrets or private "
            "data. Ask the owner to run it."
        )

    # Write sends "content", Edit sends "new_string".
    new_text = "\n".join(
        str(tool_input.get(key) or "") for key in ("content", "new_string", "command")
    )
    secret = find_secret(new_text)
    if secret:
        return f"this contains {secret}, and the repository is public. Use an environment variable."

    if any(script in command for script in DATABASE_SCRIPTS):
        return "this script overwrites a database. The owner must run it."
    return None


def main() -> int:
    try:
        tool_input = json.load(sys.stdin).get("tool_input") or {}
    except (ValueError, AttributeError):
        print("Blocked: the guard hook could not read its input.", file=sys.stderr)
        return 2

    reason = reason_to_block(tool_input)
    if reason:
        print(f"Blocked: {reason}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
