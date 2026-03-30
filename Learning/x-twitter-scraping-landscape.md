---
aliases: [Twitter Scraping, X Scraping Tools]
tags: [skill, learning, research, twitter, scraping, api]
skill: x-twitter-scraping
category: development
status: learning
source: self
learned: 2026-03-15
updated: 2026-03-15
---

# X/Twitter Scraping & Content Extraction Landscape (2025-2026)

## Overview

After Elon Musk's API changes (mid-2023), the Twitter scraping landscape fragmented significantly. The free API tier was gutted, guest tokens were killed, and most legacy tools broke. The ecosystem has settled into three main approaches: **authenticated internal API scraping**, **browser automation**, and the **expensive official API**.

---

## 1. Popular Open-Source Tools

### Tier 1: Actively Maintained & Working

| Tool | Stars | Language | Approach | Auth Method | Status |
|------|-------|----------|----------|-------------|--------|
| **[Agent-Reach](https://github.com/Agent-Reach/agent-reach)** | 9.1k | Python | Multi-platform CLI | Various | Active (Mar 2026) |
| **[twikit](https://github.com/d60/twikit)** | 4.1k | Python | Internal API (GraphQL) | Username/password + cookies | Active (Feb 2025) |
| **[twscrape](https://github.com/vladkens/twscrape)** | 2.3k | Python | Internal API (GraphQL + Search) | Account pool + cookies/IMAP | Active (Apr 2025) |
| **[twitter-api-client](https://github.com/trevorhobenshield/twitter-api-client)** | 1.9k | Python | v1 + v2 + GraphQL | Cookies (recommended) or login | Semi-active |
| **[Scweet](https://github.com/Scweet/Scweet)** | 1.3k | Python | Selenium browser | Login via browser | Active (Feb 2026) |
| **[gallery-dl](https://github.com/mikf/gallery-dl)** | 14k+ | Python | Internal API | Username/password (optional) | Active |
| **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** | 100k+ | Python | Internal API / GraphQL | Cookies or guest token | Active |

### Tier 2: Legacy / Broken / Archived

| Tool | Stars | Status | Notes |
|------|-------|--------|-------|
| **[snscrape](https://github.com/JustAnotherArchivist/snscrape)** | 5.3k | Unclear maintenance | Was the gold standard pre-2023. Twitter scrapers may be broken after API changes. Multi-platform (FB, IG, Reddit, Telegram, Twitter, VK, Weibo). |
| **[twitter-scraper](https://github.com/bisguzar/twitter-scraper)** (bisguzar) | 4k | **Archived Aug 2024** | Reverse-engineered frontend API. Dead since 2020. |
| **[twitter-scraper-selenium](https://github.com/shaikhsajid1111/twitter-scraper-selenium)** | 341 | Last update Sep 2024 | Selenium-based, fragile |

### Tier 3: Newer / Niche

| Tool                                                           | Stars | Language   | Notes                                              |
| -------------------------------------------------------------- | ----- | ---------- | -------------------------------------------------- |
| **[XActions](https://github.com/nicepkg/XActions)**            | 117   | Node.js    | X automation toolkit + MCP server + CLI (Mar 2026) |
| **[TweeterPy](https://github.com/iSarabjitDhiman/TweeterPy)**  | 313   | Python     | Profile, followers, media extraction (Mar 2026)    |
| **[twitter-monitor](https://github.com/some/twitter-monitor)** | 229   | JavaScript | Crawler core (Oct 2025)                            |

### Zig/Rust-Based Tools

**Very sparse ecosystem:**
- **[Xplore](https://github.com/zTgx/xplore)** (Rust, 21 stars) - Scraper without API, last updated Jul 2025
- No significant Zig-based Twitter scrapers exist as of March 2026
- The scraping ecosystem remains dominated by Python due to library maturity

### Media Download Tools

- **gallery-dl**: Supports Twitter images. Auth via username/password, optional. Downloads from tweet URLs, timelines.
- **yt-dlp**: Supports Twitter/X videos and Spaces audio. Uses internal GraphQL API. Can use cookies for auth. Supports guest tokens (limited).

---

## 2. API-Based Approaches

### 2.1 Official X API v2

**Pricing Tiers (as of 2025):**

| Tier | Price | Tweet Reads | Tweet Posts | Search | Key Limits |
|------|-------|-------------|-------------|--------|------------|
| **Free** | $0/mo | None (post-only) | 1,500/mo | None | Basically useless for scraping |
| **Basic** | $100/mo | 10,000/mo | 3,000/mo | None | No search API |
| **Pro** | $5,000/mo | 1,000,000/mo | 300,000/mo | Full-archive search | First usable tier for data |
| **Enterprise** | Custom ($42k+/mo) | Unlimited | Unlimited | Full | For companies |

**Key changes under Elon:**
- Free tier stripped to post-only (no reads) in 2023
- Basic tier has no search endpoint
- Pro tier costs 100x more than old "Elevated" access
- Academic Research API was eliminated entirely
- Rate limits tightened across all tiers

### 2.2 Internal/Undocumented GraphQL API

This is what most working scrapers actually use. Twitter's web frontend communicates with backend via GraphQL endpoints.

**Key resource:** [fa0311/TwitterInternalAPIDocument](https://github.com/fa0311/TwitterInternalAPIDocument) (662 stars) - comprehensive reverse-engineering of Twitter's internal API, including:
- GraphQL API endpoints
- v1.1 REST API (legacy, still partially functional)
- Static constants and configuration objects

**Related projects by fa0311:**
- [twitter-openapi](https://github.com/fa0311/twitter-openapi) - OpenAPI/Swagger spec of internal API (179 stars)
- [twitter_openapi_python](https://github.com/fa0311/twitter_openapi_python) - Python client with Pydantic validation (95 stars)
- [twitter-openapi-typescript](https://github.com/fa0311/twitter-openapi-typescript) - TypeScript implementation (215 stars)

**Key GraphQL endpoints used by scrapers** (based on twscrape, twitter-api-client source code):
```
POST https://x.com/i/api/graphql/{query_id}/TweetDetail
POST https://x.com/i/api/graphql/{query_id}/UserByScreenName
POST https://x.com/i/api/graphql/{query_id}/UserTweets
POST https://x.com/i/api/graphql/{query_id}/SearchTimeline
POST https://x.com/i/api/graphql/{query_id}/HomeTimeline
POST https://x.com/i/api/graphql/{query_id}/Followers
POST https://x.com/i/api/graphql/{query_id}/Following
POST https://x.com/i/api/graphql/{query_id}/Bookmarks
POST https://x.com/i/api/graphql/{query_id}/ListLatestTweetsTimeline
```

The `query_id` values change with each Twitter frontend deployment. Tools must update these periodically (twscrape and twikit handle this automatically by fetching the latest JS bundles).

### 2.3 Guest Token Approach

**Status: DEAD as of ~July 2023**

- Twitter previously allowed unauthenticated "guest" access via `https://api.twitter.com/1.1/guest/activate.json`
- Guest tokens granted limited read access without login
- Elon killed this to force API purchases
- yt-dlp still attempts guest token flow but it has very limited/unreliable success
- Some endpoints may intermittently work with guest tokens but cannot be relied upon

### 2.4 How twscrape Authenticates

twscrape uses the most sophisticated auth approach among open-source tools:
1. **Account pool**: Manages multiple Twitter accounts, rotating between them
2. **Login methods**:
   - Username/password with email verification code (supports IMAP for auto-retrieval)
   - Cookie-based auth (more stable, recommended)
   - Manual email code entry
3. **Session persistence**: Stores sessions in local SQLite database
4. **Rate limit handling**: Each account has independent 15-minute rate limit windows per endpoint
5. **Automatic rotation**: When one account hits rate limits, switches to next

---

## 3. Browser-Based Approaches

### 3.1 Tools

- **Scweet**: Selenium-based, scrolls through Twitter web UI, extracts rendered content
- **twitter-scraper-selenium**: Similar Selenium approach
- **Playwright/Puppeteer scripts**: Custom solutions, common in scraping services

### 3.2 Key Challenges

1. **Login walls**: Twitter requires login to view almost all content since 2023
2. **JavaScript rendering**: Twitter is a heavy SPA - no content in raw HTML
3. **Anti-bot detection**: Twitter detects headless browsers via:
   - WebDriver detection (`navigator.webdriver`)
   - Fingerprinting (canvas, WebGL, fonts)
   - Behavioral analysis (mouse movements, scroll patterns)
   - Challenge pages / CAPTCHAs
4. **Infinite scroll**: Must simulate scrolling to load more tweets; Twitter uses cursor-based pagination internally
5. **Rate limiting**: Even authenticated browser sessions get throttled
6. **Breakage**: CSS selectors and DOM structure change frequently

### 3.3 Handling Infinite Scroll

Browser-based scrapers typically:
1. Scroll to bottom of viewport
2. Wait for new content to load (monitor DOM mutations or network requests)
3. Extract newly loaded tweets
4. Repeat until no new content appears or target count reached
5. Some intercept the GraphQL network requests directly (Playwright can do this) rather than parsing DOM

### 3.4 Cookie/Session Management

- Export cookies from a real browser session (EditThisCookie, browser DevTools)
- Key cookies: `auth_token`, `ct0` (CSRF token), `kdt`, `twid`
- Store and replay cookies to avoid repeated login
- Cookies expire; need periodic refresh
- `ct0` token rotates and must be sent as `x-csrf-token` header

---

## 4. What Currently Works (2025-2026)

### Working Methods (Ranked by Reliability)

1. **Authenticated Internal GraphQL API** (twscrape, twikit, twitter-api-client)
   - Most reliable approach
   - Requires real Twitter accounts (risk of suspension)
   - Account pools mitigate rate limits and bans
   - twscrape is the most robust implementation

2. **Official API Pro/Enterprise** ($5,000+/mo)
   - Guaranteed, legal, stable
   - Prohibitively expensive for individuals
   - Rate limits still apply

3. **Browser automation** (Selenium/Playwright)
   - Slowest but can handle any content type
   - Fragile, breaks with UI updates
   - Good for small-scale, specific extractions
   - Useful when you need visual content (screenshots of articles)

4. **Cookie-based API access** (twitter-api-client)
   - Use cookies from your own logged-in browser
   - Simpler than account pool management
   - Single account = single rate limit window

### Dead or Unreliable Methods

- **Guest tokens**: Dead since mid-2023
- **snscrape**: Twitter modules likely broken; project maintenance unclear
- **Nitter**: Most public instances shut down (lost guest token access)
- **Twitter JSON/RSS endpoints**: Blocked for unauthenticated access
- **v1.1 API without OAuth**: Requires authentication

### Rate Limits (Internal API, Per Account)

- Rate limits reset every **15 minutes** per endpoint per account
- `UserTweets`: ~50 requests/15 min
- `SearchTimeline`: ~50 requests/15 min
- `TweetDetail`: ~150 requests/15 min
- `UserByScreenName`: ~95 requests/15 min
- Maximum ~3,200 tweets retrievable per user timeline
- Hitting limits triggers 429 responses; excess triggers account lockout

### Cost Summary

| Method | Cost | Tweets/Month | Reliability |
|--------|------|-------------|-------------|
| Free API | $0 | 0 reads | Useless for scraping |
| Basic API | $100/mo | 10k reads | No search |
| Pro API | $5,000/mo | 1M reads | Reliable |
| twscrape (10 accounts) | ~$0 (account creation) | ~500k+ | Good (risk: account bans) |
| twikit (1 account) | $0 | ~50k | Moderate |
| Browser automation | $0 | ~5k-20k | Fragile |

---

## 5. Twitter Articles & Thread Extraction

### Twitter Articles (Long-Form)

Twitter Articles (the built-in long-form editor, successor to Notes) are relatively new and poorly supported by scrapers:

- **No dedicated API endpoint** publicly documented for article content
- Articles render as rich HTML within tweet cards
- **Best approach**: Browser-based extraction (Playwright/Puppeteer) or `agent-browser` (see [[MEMORY.md]])
- The article content is embedded in the tweet's `card` object in GraphQL responses, but parsing is complex
- yt-dlp does NOT support article extraction
- twikit and twscrape do NOT explicitly support articles

### Thread Unrolling

| Tool/Service | Type | Status | Notes |
|-------------|------|--------|-------|
| **[Thread Reader App](https://threadreaderapp.com)** | Web service | Active | Reply `@threadreaderapp unroll` to any thread; generates readable page. No public API. |
| **[n8n-twitter-thread-fetcher](https://github.com/some/n8n-twitter-thread-fetcher)** | n8n workflow | Active (May 2025) | Automated thread extraction + merging |
| **twscrape** | Library | Working | Can fetch `TweetDetail` which includes conversation thread; manual stitching required |
| **twikit** | Library | Working | Similar - fetch tweet + replies, stitch manually |
| **Custom GraphQL** | DIY | Working | Use `TweetDetail` endpoint with `cursor` for conversation threads |

### Thread Extraction via GraphQL

The `TweetDetail` GraphQL endpoint returns the full conversation context:
```
TweetDetail(focalTweetId: "...", cursor: "...")
```
Response includes:
- `threaded_conversation_with_injections_v2` - all tweets in thread
- `conversation_id_str` - links thread tweets together
- Requires pagination via cursor for long threads

### Recommended Approach for Articles

Given current limitations:
1. **For thread content**: Use twscrape or twikit to fetch `TweetDetail`, then stitch tweets by `conversation_id`
2. **For Article (long-form) content**: Use browser automation (Playwright or `agent-browser` skill) with scroll + screenshot approach
3. **For media**: Use yt-dlp for videos, gallery-dl for images

---

## 6. Key Takeaways

1. **twscrape is the best general-purpose tool** for programmatic Twitter data extraction in 2025-2026. Account pool management makes it scalable.
2. **twikit is simpler** for single-account use cases but less robust.
3. **Official API is only viable at $5k+/mo** (Pro tier) for meaningful data access.
4. **Guest tokens are dead**. All methods require authentication.
5. **snscrape's Twitter support is likely broken** and the project's maintenance is uncertain.
6. **Twitter Articles have no good scraping solution** - browser automation is the only reliable method.
7. **The fa0311 twitter-openapi project** is the best reference for understanding Twitter's internal API structure.
8. **Rust/Zig alternatives are immature** - Python dominates this space entirely.
9. **Nitter is effectively dead** - cannot operate without guest token access.
10. **Account bans are the main risk** - Twitter increasingly detects and suspends scraper accounts.

---

## Sources

- https://github.com/topics/twitter-scraper (GitHub topic page, accessed 2026-03-15)
- https://github.com/vladkens/twscrape
- https://github.com/d60/twikit
- https://github.com/JustAnotherArchivist/snscrape
- https://github.com/trevorhobenshield/twitter-api-client
- https://github.com/fa0311/TwitterInternalAPIDocument
- https://github.com/fa0311/twitter-openapi
- https://github.com/mikf/gallery-dl
- https://github.com/yt-dlp/yt-dlp
- https://github.com/bisguzar/twitter-scraper
