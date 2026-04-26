---
name: x-bookmarks-camofox
description: Sync X bookmarks via camofox-browser using cookie injection. No Chrome required; survives when the CDP-based flow can't open a real browser.
---

# X Bookmarks Sync — Camofox Variant

Headless, cookie-based alternative to `~/.agents/skills/x-bookmarks-inbox/scripts/sync_x_bookmarks_cdp.js`.
Uses Camoufox (Firefox + C++ anti-detection) behind a local REST API on port 9378.

## When to use this vs. CDP variant

| Scenario | Tool |
|---|---|
| Chrome is open and logged into X | `sync_x_bookmarks_cdp.js` (faster, richer extraction) |
| Headless / scripted / Chrome not running | **this (camofox)** |

Existing `raw/*.json` are shared — both flows dedup against each other.

## Setup (one-time)

1. Export all cookies from your browser (Netscape `.txt`) to `~/.camofox/cookies/cookie.txt`.
   Must include `auth_token` and `ct0` for `.x.com` (the script checks this implicitly).
2. `~/Projects/camofox-browser` checked out with `npm install` already done.

No API key needed — loopback requests to the cookie endpoint are allowed in non-prod mode.

## Run

```bash
~/2026/Skills/scripts/x-bookmarks-camofox/sync-x.sh --max-items=40 --max-steps=20
```

- `sync-x.sh` lazy-starts camofox on port 9378 (separate from the OpenClaw-managed 9377 on the same host).
- Idempotent: re-running is fine; incremental dedup via `Inbox/Unread/X/Bookmarks/raw/*.json`.

## Flags

| Flag | Default | Description |
|---|---|---|
| `--root=` | `/Users/zhanghui/2026` | Obsidian vault root |
| `--port=` | `9378` | camofox port |
| `--userId=` | `xbm` | camofox session id |
| `--cookies=` | `~/.camofox/cookies/cookie.txt` | Netscape cookie file |
| `--max-items=` | `40` | Stop after collecting this many |
| `--max-steps=` | `20` | Max scroll iterations |
| `--scroll-px=` | `1200` | Pixels per scroll |
| `--settle-ms=` | `1800` | Wait after each scroll |

## Output

- `Inbox/Unread/X/Bookmarks/raw/YYYY-MM-DD-bookmarks-camofox.json` — listing dedup snapshot
- `Inbox/Unread/X/Bookmarks/YYYY-MM-DD.md` — daily summary with wikilinks to clippings (shared path with CDP variant)
- `Clippings/{slug}-{handle}.md` — per-tweet deep clipping (same format + dedup source as CDP variant)

Deep clip captures: tweet text, images (upgraded to `name=large`), video posters, quoted tweet (text + URL + date + poster), thread (same-author replies up to 8), top-3 non-author comments, engagement metrics, and resolved `t.co` links. Format matches `renderClipping()` in `~/2026/Skills/scripts/clip_tweet.js` exactly.

Flag `--deep=false` skips per-tweet navigation for a listing-only pass (faster, no Clippings written).

## Dedup

- Listing: `raw/*-bookmarks*.json` (both CDP and camofox versions contribute)
- Deep clip: `Clippings/*.md` `source:` frontmatter — an item won't be re-clipped if a clipping already exists

This means you can freely switch between CDP and camofox runs; neither re-does work the other already did.

## Troubleshooting

- **`camofox failed to start`**: check `/tmp/camofox-9378.log`. Usually a port collision or missing `better-sqlite3` native binding (run `npm rebuild better-sqlite3` in `~/Projects/camofox-browser`).
- **Collected 0 items with "关注 退出" header**: cookies expired — re-export from the browser.
- **Got captcha / login wall**: X occasionally demands re-auth. Open the bookmarks URL in your regular browser, pass the check, re-export cookies.
