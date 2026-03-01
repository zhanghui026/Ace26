#!/usr/bin/env python3
"""
AI Feed - Deep Content Extractor
Reads source JSON files and extracts full article content from URLs using trafilatura.
"""

import json
import sys
import time
import glob as globmod
from datetime import datetime
from pathlib import Path

import trafilatura

# Configuration
DATA_DIR = Path(__file__).parent / "ai_feed_data"
MAX_URLS = 50
FETCH_TIMEOUT = 5  # seconds per URL
REQUEST_DELAY = 0.5  # seconds between requests
MAX_CONTENT_LENGTH = 3000  # characters per article


def collect_urls_from_sources(today):
    """Gather all URLs from today's source JSON files."""
    items = []

    # Reddit posts
    reddit_file = DATA_DIR / f"reddit_{today}.json"
    if reddit_file.exists():
        with open(reddit_file, encoding="utf-8") as f:
            data = json.load(f)
        for post in data.get("posts", []):
            # Prefer external URL for deep content; fall back to reddit permalink
            url = post.get("external_url") or post.get("url", "")
            if url:
                items.append({
                    "source": "reddit",
                    "subreddit": post.get("subreddit", ""),
                    "title": post.get("title", ""),
                    "url": post.get("url", ""),
                    "external_url": post.get("external_url", ""),
                    "content_url": url,  # URL to fetch deep content from
                    "selftext": post.get("selftext", ""),
                    "score": post.get("score", 0),
                    "num_comments": post.get("num_comments", 0),
                    "author": post.get("author", ""),
                    "created_utc": post.get("created_utc", 0),
                })

    # Lenny's Newsletter articles
    lenny_file = DATA_DIR / f"lenny_{today}.json"
    if lenny_file.exists():
        with open(lenny_file, encoding="utf-8") as f:
            data = json.load(f)
        for article in data.get("articles", []):
            url = article.get("url", "")
            if url:
                items.append({
                    "source": "lenny",
                    "title": article.get("title", ""),
                    "url": url,
                    "content_url": url,
                    "published": article.get("published", ""),
                    "snippet": article.get("snippet", ""),
                })

    # Twitter posts (if available)
    twitter_file = DATA_DIR / f"twitter_{today}.json"
    if twitter_file.exists():
        with open(twitter_file, encoding="utf-8") as f:
            data = json.load(f)
        for tweet in data.get("tweets", []):
            # Only fetch deep content for tweets with external URLs
            ext_url = tweet.get("external_url", "")
            if ext_url:
                items.append({
                    "source": "twitter",
                    "title": tweet.get("text", "")[:100],
                    "url": tweet.get("url", ""),
                    "external_url": ext_url,
                    "content_url": ext_url,
                    "author": tweet.get("author", ""),
                    "likes": tweet.get("likes", 0),
                })

    return items


def extract_content(url):
    """Extract main article content from a URL using trafilatura."""
    try:
        downloaded = trafilatura.fetch_url(url)
        if not downloaded:
            return None

        text = trafilatura.extract(
            downloaded,
            include_comments=False,
            include_tables=True,
            no_fallback=False,
        )
        return text
    except Exception as e:
        return None


def should_skip_url(url):
    """Check if URL should be skipped (e.g., images, videos, reddit self-links)."""
    skip_patterns = [
        "i.redd.it",
        "v.redd.it",
        "imgur.com/a/",
        "youtube.com/watch",
        "youtu.be/",
        "twitter.com/",
        "x.com/",
        ".jpg", ".jpeg", ".png", ".gif", ".mp4", ".webm",
    ]
    url_lower = url.lower()
    return any(pattern in url_lower for pattern in skip_patterns)


def main():
    """Main entry point."""
    today = datetime.now().strftime("%Y-%m-%d")
    print(f"[Deep Content] Extracting full articles for {today}...")

    items = collect_urls_from_sources(today)
    print(f"  Collected {len(items)} items from source files")

    if not items:
        print("  No items to process.")
        # Write empty enriched file
        output_path = DATA_DIR / f"enriched_{today}.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump({"date": today, "total_items": 0, "items": []}, f, indent=2)
        return 0

    # Deduplicate by content_url, then interleave sources for diversity
    seen = set()
    by_source = {}
    for item in items:
        curl = item.get("content_url", "")
        if curl and curl not in seen:
            seen.add(curl)
            src = item.get("source", "unknown")
            by_source.setdefault(src, []).append(item)

    # Interleave: round-robin across sources to ensure all are represented
    interleaved = []
    source_lists = list(by_source.values())
    max_len = max(len(lst) for lst in source_lists) if source_lists else 0
    for i in range(max_len):
        for lst in source_lists:
            if i < len(lst):
                interleaved.append(lst[i])
                if len(interleaved) >= MAX_URLS:
                    break
        if len(interleaved) >= MAX_URLS:
            break
    items = interleaved

    # Extract deep content for each URL
    extracted = 0
    skipped = 0
    failed = 0

    for i, item in enumerate(items):
        content_url = item.get("content_url", "")

        if should_skip_url(content_url):
            item["full_content"] = ""
            item["extraction_status"] = "skipped"
            skipped += 1
            continue

        print(f"  [{i + 1}/{len(items)}] {content_url[:80]}...")
        text = extract_content(content_url)

        if text:
            item["full_content"] = text[:MAX_CONTENT_LENGTH]
            item["extraction_status"] = "success"
            extracted += 1
        else:
            item["full_content"] = ""
            item["extraction_status"] = "failed"
            failed += 1

        # Remove content_url from output (it was only used for fetching)
        item.pop("content_url", None)

        time.sleep(REQUEST_DELAY)

    # Save enriched output
    output_path = DATA_DIR / f"enriched_{today}.json"
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({
            "date": today,
            "total_items": len(items),
            "extracted": extracted,
            "skipped": skipped,
            "failed": failed,
            "items": items,
        }, f, ensure_ascii=False, indent=2)

    print(f"[Deep Content] Done! {extracted} extracted, {skipped} skipped, {failed} failed")
    print(f"  Saved to {output_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
