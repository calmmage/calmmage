#!/usr/bin/env python3
"""calmmage.com site log: every page opened, click, pick, copy, mail, demo decision and error on the live site.

    sitelog.py pull [--since 2h]   copy new lines from Vercel's logs into logs/site-events.log (+ .jsonl)
    sitelog.py tail [-n 30]        the newest lines of the local copy
    sitelog.py health              what https://calmmage.com/api/log says (store, lines and failures in 24 h)

Where the lines live: Vercel's runtime logs (`site-event …`, kept by Vercel), the Blob store `calmmage-site-log`
once connected, and this local copy (logs/, gitignored). Needs the Vercel CLI logged in to calmmages-projects.
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "logs" / "site-events.log"
JSONL = ROOT / "logs" / "site-events.jsonl"
SEEN = ROOT / "logs" / ".seen"
MARKS = ("site-event ", "site-log store failed", "site-event refused")


def vercel_lines(since: str) -> list[dict]:
    cmd = ["vercel", "logs", "--project", "calmmage", "--scope", "calmmages-projects", "--environment", "production",
           "--since", since, "--json", "--expand", "--no-branch", "-n", "1000", "-q", "site-event"]
    out = subprocess.run(cmd, cwd=ROOT / "web", capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        sys.exit(f"vercel logs failed ({out.returncode}): {out.stderr.strip()[-400:]}")
    rows = []
    for raw in out.stdout.splitlines():
        try:
            rows.append(json.loads(raw))
        except json.JSONDecodeError:
            continue
    return rows


def messages(row: dict) -> list[str]:
    found = [m.get("message", "") for m in row.get("logs") or []] + [row.get("message", "")]
    return [m for m in found if m and any(k in m for k in MARKS)]


def pull(since: str) -> int:
    LOG.parent.mkdir(exist_ok=True)
    seen = set(SEEN.read_text().split()) if SEEN.exists() else set()
    new: list[tuple[str, str, dict | None]] = []
    for row in vercel_lines(since):
        for msg in messages(row):
            key = hashlib.sha1(f"{row.get('id')}|{msg}".encode()).hexdigest()[:16]
            if key in seen:
                continue
            seen.add(key)
            event = None
            if msg.startswith("site-event ") and " {" in msg:
                text, _, js = msg.partition(" {")
                with contextlib.suppress(json.JSONDecodeError):
                    event = json.loads("{" + js)
                msg = text
            new.append((event["at"] if event else _iso(row.get("timestamp")), msg, event))
    new.sort(key=lambda x: x[0])
    with LOG.open("a") as log, JSONL.open("a") as jl:
        for _, msg, event in new:
            log.write(msg + "\n")
            if event:
                jl.write(json.dumps(event, ensure_ascii=False) + "\n")
    SEEN.write_text("\n".join(sorted(seen)))
    print(f"{len(new)} new line(s) → {LOG}")
    return 0


def _iso(ms: int | None) -> str:
    from datetime import UTC, datetime
    return datetime.fromtimestamp((ms or 0) / 1000, UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def tail(n: int) -> int:
    print("\n".join(LOG.read_text().splitlines()[-n:]) if LOG.exists() else f"no local copy yet: run `pull` ({LOG})")
    return 0


def health() -> int:
    with urllib.request.urlopen("https://calmmage.com/api/log", timeout=20) as r:
        data = json.load(r)
    print(json.dumps(data, indent=2, ensure_ascii=False))
    return 0 if data.get("ok") else 1


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("cmd", choices=("pull", "tail", "health"))
    p.add_argument("--since", default="2h")
    p.add_argument("-n", type=int, default=30)
    a = p.parse_args()
    return pull(a.since) if a.cmd == "pull" else tail(a.n) if a.cmd == "tail" else health()


if __name__ == "__main__":
    raise SystemExit(main())
