#!/usr/bin/env python3
"""
AI Feed - Lenny's Newsletter Fetcher
Scrapes recent articles from Lenny's Newsletter (Substack).

Substack archive pages use 'pencraft' CSS classes and div.post-ufi containers.
Each article has: a[href*="/p/"] for URL/title, <time datetime="..."> for date,
and a second link for the subtitle/snippet.
"""

import requests
from bs4 import BeautifulSoup
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Configuration
DATA_DIR = Path(__file__).parent / "ai_feed_data"
ARCHIVE_URL = "https://www.lennysnewsletter.com/archive?sort=new"
LOOKBACK_DAYS = 7
USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"


def fetch_archive():
    """Fetch the newsletter archive page."""
    headers = {"User-Agent": USER_AGENT}
    print(f"  Fetching {ARCHIVE_URL}...")
    response = requests.get(ARCHIVE_URL, headers=headers, timeout=30)
    response.raise_for_status()
    return response.text


def parse_articles(html):
    """Parse article entries from Substack archive HTML.

    Strategy: Find all <time> elements (one per post), then walk up to the
    post container to extract the article link and snippet.
    """
    soup = BeautifulSoup(html, "html.parser")
    articles = []
    cutoff = datetime.now() - timedelta(days=LOOKBACK_DAYS)

    # Each post has a <time datetime="..."> element
    time_elements = soup.find_all("time", attrs={"datetime": True})

    for time_elem in time_elements:
        try:
            # Parse date
            dt_str = time_elem["datetime"]
            try:
                pub_date = datetime.strptime(dt_str[:19], "%Y-%m-%dT%H:%M:%S")
            except ValueError:
                pub_date = None

            # Filter by cutoff
            if pub_date and pub_date < cutoff:
                continue

            # Walk up to find the post container (typically 4-6 levels up)
            container = time_elem
            for _ in range(8):
                if container.parent is None:
                    break
                container = container.parent
                # Check if this container has article links
                article_links = container.select('a[href*="/p/"]')
                if len(article_links) >= 1:
                    break

            if not container:
                continue

            # Find article links within the container
            article_links = container.select('a[href*="/p/"]')
            if not article_links:
                continue

            # First link with full URL is typically the title
            title = ""
            url = ""
            snippet = ""

            for link in article_links:
                href = link.get("href", "")
                text = link.get_text(strip=True)
                if not text or len(text) < 5:
                    continue
                if href.startswith("http"):
                    if not url:
                        # First full URL link = title
                        url = href
                        title = text
                    elif href == url:
                        # Second link with same URL = subtitle/snippet
                        snippet = text
                    else:
                        # Different article link - skip (belongs to another article)
                        break

            if not url or not title:
                continue

            articles.append({
                "source": "lenny",
                "title": title,
                "url": url,
                "published": dt_str,
                "snippet": snippet[:300],
            })

        except Exception as e:
            print(f"  Warning: Failed to parse an article: {e}")
            continue

    return articles


def main():
    """Main entry point."""
    today = datetime.now().strftime("%Y-%m-%d")
    print(f"[Lenny] Fetching newsletter archive for {today}...")

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    try:
        html = fetch_archive()
        articles = parse_articles(html)

        # Deduplicate by URL
        seen_urls = set()
        unique_articles = []
        for a in articles:
            if a["url"] not in seen_urls:
                seen_urls.add(a["url"])
                unique_articles.append(a)

        articles = unique_articles
        print(f"  ✅ Found {len(articles)} articles from last {LOOKBACK_DAYS} days")

    except requests.RequestException as e:
        print(f"  ❌ Failed to fetch Lenny's Newsletter: {e}")
        articles = []
    except Exception as e:
        print(f"  ❌ Unexpected error: {e}")
        articles = []

    # Save output
    output_path = DATA_DIR / f"lenny_{today}.json"
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({
            "source": "lenny",
            "date": today,
            "lookback_days": LOOKBACK_DAYS,
            "total_articles": len(articles),
            "articles": articles,
        }, f, ensure_ascii=False, indent=2)

    print(f"[Lenny] Done! {len(articles)} articles saved to {output_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
