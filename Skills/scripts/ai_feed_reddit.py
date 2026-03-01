#!/usr/bin/env python3
"""
AI Feed - Reddit Fetcher
Fetches hot posts from AI-related subreddits using Reddit's RSS/Atom feeds.
(Reddit's JSON API returns 403 for non-OAuth clients, but RSS feeds still work.)
"""

import requests
import json
import time
import sys
import re
from datetime import datetime
from pathlib import Path
from bs4 import BeautifulSoup

# Configuration
DATA_DIR = Path(__file__).parent / "ai_feed_data"
SUBREDDITS = [
    "LocalLLaMA",
    "MachineLearning",
    "artificial",
    "ClaudeAI",
    "ChatGPT",
    "singularity",
]
REQUEST_DELAY = 1.5  # seconds between requests
MAX_RETRIES = 3
USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"


def fetch_rss(subreddit):
    """Fetch RSS feed from a subreddit."""
    url = f"https://www.reddit.com/r/{subreddit}/.rss"
    headers = {"User-Agent": USER_AGENT}

    for attempt in range(MAX_RETRIES):
        try:
            response = requests.get(url, headers=headers, timeout=15)

            if response.status_code == 429:
                wait = (attempt + 1) * 5
                print(f"  Rate limited on r/{subreddit}, waiting {wait}s...")
                time.sleep(wait)
                continue

            response.raise_for_status()
            return response.text

        except requests.RequestException as e:
            if attempt < MAX_RETRIES - 1:
                print(f"  Retry {attempt + 1}/{MAX_RETRIES} for r/{subreddit}: {e}")
                time.sleep(2)
            else:
                print(f"  Failed to fetch r/{subreddit}: {e}")
                return None

    return None


def parse_rss(xml_text, subreddit):
    """Parse Atom/RSS feed entries from a subreddit."""
    posts = []

    soup = BeautifulSoup(xml_text, "xml")
    entries = soup.find_all("entry")

    for entry in entries:
        try:
            # Title
            title_elem = entry.find("title")
            title = title_elem.get_text(strip=True) if title_elem else ""

            # Link (permalink)
            link_elem = entry.find("link")
            permalink = link_elem.get("href", "") if link_elem else ""

            # Author
            author_elem = entry.find("author")
            author = ""
            if author_elem:
                name_elem = author_elem.find("name")
                author = name_elem.get_text(strip=True) if name_elem else ""
                # Remove /u/ prefix
                author = author.replace("/u/", "")

            # Updated timestamp
            updated_elem = entry.find("updated")
            updated = updated_elem.get_text(strip=True) if updated_elem else ""

            # Content (HTML) - extract text and external links
            content_elem = entry.find("content")
            selftext = ""
            external_url = ""

            if content_elem:
                content_html = content_elem.get_text()
                content_soup = BeautifulSoup(content_html, "html.parser")

                # Extract text content
                selftext = content_soup.get_text(strip=True)[:500]

                # Find external links (not reddit.com links)
                for a_tag in content_soup.find_all("a", href=True):
                    href = a_tag["href"]
                    if href and "reddit.com" not in href and href.startswith("http"):
                        external_url = href
                        break

            # Also check if the title links to an external URL
            # In Reddit RSS, external link posts have the link in the content
            if not external_url and permalink:
                # Try to detect if it's a link post by checking content for [link]
                if "[link]" in (selftext or ""):
                    # The link is usually the first href in content
                    pass

            posts.append({
                "source": "reddit",
                "subreddit": subreddit,
                "title": title,
                "url": permalink,
                "external_url": external_url,
                "selftext": selftext,
                "score": 0,  # RSS doesn't include scores
                "num_comments": 0,  # RSS doesn't include comment counts
                "author": author,
                "updated": updated,
            })

        except Exception as e:
            print(f"  Warning: Failed to parse entry in r/{subreddit}: {e}")
            continue

    return posts


def main():
    """Main entry point."""
    today = datetime.now().strftime("%Y-%m-%d")
    print(f"[Reddit] Fetching AI subreddits for {today}...")

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    all_posts = []

    for sub in SUBREDDITS:
        print(f"  Fetching r/{sub}...")
        xml_text = fetch_rss(sub)

        if xml_text:
            posts = parse_rss(xml_text, sub)
            all_posts.extend(posts)
            print(f"  ✅ r/{sub}: {len(posts)} posts")
        else:
            print(f"  ❌ r/{sub}: Failed")

        time.sleep(REQUEST_DELAY)

    # Save output
    output_path = DATA_DIR / f"reddit_{today}.json"
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({
            "source": "reddit",
            "date": today,
            "subreddits": SUBREDDITS,
            "total_posts": len(all_posts),
            "note": "Scores/comments unavailable via RSS feed. Posts are ordered by Reddit's default hot ranking.",
            "posts": all_posts,
        }, f, ensure_ascii=False, indent=2)

    print(f"[Reddit] Done! {len(all_posts)} posts saved to {output_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
