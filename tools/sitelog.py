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
HEALTH = "https://calmmage.com/api/log"
MARKS = ("site-event ", "site-log store failed", "site-event refused")


def _query(since: str, until: str | None) -> list[dict]:
    cmd = ["vercel", "logs", "--project", "calmmage", "--scope", "calmmages-projects", "--environment", "production",
           "--since", since, "--json", "--expand", "--no-branch", "-n", "1000", "-q", "site-event"]
    if until:
        cmd += ["--until", until]
    out = subprocess.run(cmd, cwd=ROOT / "web", capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        sys.exit(f"vercel logs failed ({out.returncode}): {out.stderr.strip()[-400:]}")
    rows = []
    for raw in out.stdout.splitlines():
        with contextlib.suppress(json.JSONDecodeError):
            rows.append(json.loads(raw))
    return rows


def vercel_lines(since: str) -> list[dict]:
    """Every row since then. The CLI answers with the newest 50 whatever -n says, so it pages back with --until."""
    rows: dict[str, dict] = {}
    until = None
    for n in range(1, 201):
        page = _query(since, until)
        fresh = [r for r in page if r.get("id") not in rows]
        rows.update({r.get("id"): r for r in page})
        print(f"page {n}: {len(page)} rows, {len(fresh)} new, {len(rows)} so far", file=sys.stderr)
        if len(page) < 50 or not fresh:
            break
        until = _iso(min(r.get("timestamp") or 0 for r in page) + 1)
    return sorted(rows.values(), key=lambda r: r.get("timestamp") or 0)


def messages(row: dict) -> list[str]:
    found = [m.get("message", "") for m in row.get("logs") or []] + [row.get("message", "")]
    return [m for m in found if m and any(k in m for k in MARKS)]


def split_event(msg: str) -> tuple[str, dict | None]:
    """«line {json}» → both parts. The line itself can hold « {», e.g. a script error's text."""
    at = msg.find(" {") if msg.startswith("site-event ") else -1
    while at != -1:
        with contextlib.suppress(json.JSONDecodeError):
            return msg[:at], json.loads(msg[at + 1:])
        at = msg.find(" {", at + 1)
    return msg, None


def pull(since: str) -> int:
    LOG.parent.mkdir(exist_ok=True)
    seen = set(SEEN.read_text().split()) if SEEN.exists() else set()
    new: list[tuple[str, str, dict | None]] = []
    for row in vercel_lines(since):
        for msg in messages(row):
            text, event = split_event(msg)
            # Vercel can list one invocation twice: an event is known by its own id, anything else by row + text
            key = event["id"] if event and event.get("id") else hashlib.sha1(f"{row.get('id')}|{msg}".encode()).hexdigest()[:16]
            if key in seen:
                continue
            seen.add(key)
            new.append((event["at"] if event else _iso(row.get("timestamp")), text, event))
    new.sort(key=lambda x: x[0])
    # seen first (atomic): a crash mid-append loses at most these lines, it never doubles them on the next pull
    tmp = SEEN.with_suffix(".tmp")
    tmp.write_text("\n".join(sorted(seen)))
    tmp.replace(SEEN)
    with LOG.open("a") as log, JSONL.open("a") as jl:
        for _, msg, event in new:
            log.write(msg + "\n")
            if event:
                jl.write(json.dumps(event, ensure_ascii=False) + "\n")
    print(f"{len(new)} new line(s) → {LOG}")
    return 0


def _iso(ms: int | None) -> str:
    from datetime import UTC, datetime
    return datetime.fromtimestamp((ms or 0) / 1000, UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def tail(n: int) -> int:
    print("\n".join(LOG.read_text().splitlines()[-n:] if n > 0 else []) if LOG.exists() else f"no local copy yet: run `pull` ({LOG})")
    return 0


def health() -> int:
    try:
        with urllib.request.urlopen(HEALTH, timeout=20) as r:
            data = json.load(r)
    except (OSError, ValueError) as e:
        print(f"{HEALTH} did not answer: {getattr(e, 'reason', e)}", file=sys.stderr)
        return 2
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
