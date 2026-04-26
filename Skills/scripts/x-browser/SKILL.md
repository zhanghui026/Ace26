---
name: x-browser
description: Full X.com (Twitter) browser automation via camofox-browser. Use when user wants to clip tweets, search, browse timelines, post, like/retweet/reply, view profiles, or any X.com interaction.
allowed-tools: Bash(node *x-browser/x.js*), Bash(node *x-browser/clip.js*), Bash(node *x-browser/search.js*), Bash(node *x-browser/timeline.js*), Bash(node *x-browser/profile.js*), Bash(node *x-browser/tweet.js*)
---

# X.com Browser Automation — x-browser

Full-featured X.com operations via [camofox-browser](https://github.com/jo-inc/camofox-browser) (Firefox fork with C++ anti-detection).

## Quick Start

```bash
# Via unified CLI
node ~/2026/Skills/scripts/x-browser/x.js clip <url> --save
node ~/2026/Skills/scripts/x-browser/x.js search tweets "AI news"
node ~/2026/Skills/scripts/x-browser/x.js timeline home

# Direct scripts
node ~/2026/Skills/scripts/x-browser/clip.js <tweet-url> --save
node ~/2026/Skills/scripts/x-browser/search.js trends
node ~/2026/Skills/scripts/x-browser/timeline.js thread <url>
```

## Scripts

| Script | Purpose |
|--------|---------|
| `x.js` | Unified CLI entry point |
| `clip.js` | **Full tweet clipping** - extracts text, images, video, thread, comments |
| `search.js` | Search tweets, users, trends |
| `timeline.js` | Browse home, notifications, threads |
| `profile.js` | View profiles, follow/unfollow, list followers |
| `tweet.js` | Post, like, retweet, reply, delete |
| `lib/helpers.js` | Shared utilities |

## Prerequisites

- `~/.camofox/cookies/cookie.txt` with valid x.com cookies
- `~/Projects/camofox-browser` installed
- Camofox running on port 9377

## Clip (推文剪辑)

Full extraction with text, images, video, thread, comments, engagement.

```bash
# Single tweet
node clip.js <url> --save

# Multiple tweets
node clip.js <url1> <url2> <url3> --save

# Custom userId
node clip.js <url> --save --userId=mybot
```

### Clip Output

- **推文正文** — Full text with t.co links resolved
- **图片** — High-res image URLs
- **视频封面** — Video poster image
- **Thread 续文** — All thread replies with images
- **精选评论** — Top 5 non-author comments
- **互动数据** — Replies, retweets, likes, bookmarks, views
- **原文链接** — Tweet URL

### Saved Location

- Individual clips: `/Users/zhanghui/2026/Clippings/<slug>-<handle>.md`
- Daily summaries: `/Users/zhanghui/2026/Inbox/Unread/X/Bookmarks/YYYY-MM-DD.md`

## Search

```bash
node search.js tweets "keyword"     # All tweets
node search.js latest "keyword"     # Latest tweets
node search.js top "keyword"       # Top tweets
node search.js users "query"       # Search users
node search.js trends               # Current trends
```

## Timeline

```bash
node timeline.js home              # Home timeline
node timeline.js following         # Following timeline
node timeline.js notifications     # Notifications
node timeline.js thread <url>      # Read a thread
```

## Profile

```bash
node profile.js view <handle>     # View profile
node profile.js follow <handle>    # Follow user
node profile.js unfollow <handle>  # Unfollow user
node profile.js followers <handle> # List followers
node profile.js following <handle> # List following
```

## Tweet Actions

```bash
node tweet.js post --text "Hello"
node tweet.js like <url>
node tweet.js retweet <url>
node tweet.js reply <url> --text "Great!"
node tweet.js quote <url> --text "My thoughts"
node tweet.js delete <url>
```

## Architecture

```
camofox-browser :9377
        │
        ▼
x-browser/*.js    ← Operation scripts
        │
        ├─ clip.js      (full extraction + Clippings format)
        ├─ search.js    (search + trends)
        ├─ timeline.js  (browse feeds)
        ├─ profile.js   (profile operations)
        └─ tweet.js     (post/interact)
        │
        └─ lib/helpers.js  (shared: xRequest, cookies)
```

## Troubleshooting

- **"Camofox not running"** — `cd ~/Projects/camofox-browser && node server.js`
- **"No x.com cookies"** — Re-export cookies to `~/.camofox/cookies/cookie.txt`
- **Login wall** — Cookie expired, refresh cookies
