# Site log

Every page opened, click, contact pick, copy, mail / Telegram hand-off, demoscene decision and script error on calmmage.com is one line: `POST /api/log` (`web/app/api/log/route.ts`).

The blog (blog.calmmage.com, blog.platform.calmmage.com) writes its pages, clicks, video plays and errors to the same endpoint since 1 Dec 2026; its lines read `blog.calmmage.com/<slug>` and land in the same store and dashboard row.

| Where | What | Read it |
|---|---|---|
| Vercel runtime logs, project `calmmage` | one `site-event <time> <action> ok\|FAIL <path> «what» → to (why) [device country session]` line + its JSON; refused lines (`site-event refused 400: …`) and store failures (`site-log store failed: …`) | [Read a local copy](#read-a-local-copy) |
| Blob store `calmmage-site-log` (private, fra1, connected 1 Dec 2026) | one JSON file per line, kept for good: `events/<day>/<time>~<action>~ok\|FAIL~<id>.json` | Vercel dashboard → Storage → calmmage-site-log; the CLI needs the store token: `BLOB_READ_WRITE_TOKEN=… vercel blob list --prefix events/` |
| `GET https://calmmage.com/api/log` | the store, the build, lines and failures in the last 24 h | `python3 tools/sitelog.py health` |

Never logged: IP addresses, anything the visitor typed (only its length), the query of a link that leaves the site.

Code: `web/lib/log/` (event shape, page side, store) · `web/components/site-log.tsx` (pages, clicks, errors).

Before a push: `cd web && npm run typecheck`. Type errors also fail the Vercel build, so a broken commit never replaces the live site; `GET /api/log` → `build` says which commit is serving.

## Read a local copy

From the repository root, run `python3 tools/sitelog.py pull` to copy events from the last two hours. Use `--since` to change the window. Overlapping pulls skip lines already downloaded.

Run `python3 tools/sitelog.py tail` to read the last 30 lines offline. Use `-n 10` to show the last 10 lines.

- `logs/site-events.log` contains readable event summaries, refusals and store failures.
- `logs/site-events.jsonl` contains one JSON object per event whose payload was parsed.

Both files are gitignored.
