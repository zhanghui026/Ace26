import json
import time

import httpx

from config import REDDIT_SUBREDDITS, REDDIT_POSTS_LIMIT, REQUEST_TIMEOUT

HEADERS = {
    "User-Agent": "BuilderPulse/1.0 (research collector; contact@example.com)",
    "Accept": "application/json",
}


def _fetch_json(client: httpx.Client, url: str) -> dict | None:
    try:
        resp = client.get(url, headers=HEADERS, timeout=REQUEST_TIMEOUT)
        if resp.status_code == 429:
            retry_after = int(resp.headers.get("Retry-After", "30"))
            print(f"[reddit] 429 rate limited, sleeping {retry_after}s")
            time.sleep(retry_after)
            resp = client.get(url, headers=HEADERS, timeout=REQUEST_TIMEOUT)
        resp.raise_for_status()
        return resp.json()
    except Exception as e:
        print(f"[reddit] Request failed for {url}: {e}")
        return None


def _fetch_top_comments(client: httpx.Client, subreddit: str, post_id: str) -> list[str]:
    url = f"https://www.reddit.com/r/{subreddit}/comments/{post_id}.json?limit=5"
    time.sleep(1)
    data = _fetch_json(client, url)
    if not data or not isinstance(data, list) or len(data) < 2:
        return []

    comments = []
    for child in data[1].get("data", {}).get("children", []):
        body = child.get("data", {}).get("body", "")
        if body and child.get("kind") == "t1":
            comments.append(body[:300])
    return comments


def collect_reddit() -> dict:
    result: dict = {}

    with httpx.Client(follow_redirects=True) as client:
        for subreddit in REDDIT_SUBREDDITS:
            url = f"https://www.reddit.com/r/{subreddit}/hot.json?limit={REDDIT_POSTS_LIMIT}"
            time.sleep(1)
            data = _fetch_json(client, url)

            if not data:
                result[subreddit] = []
                continue

            posts = []
            for child in data.get("data", {}).get("children", []):
                d = child.get("data", {})
                if child.get("kind") != "t3":
                    continue
                posts.append({
                    "title": d.get("title", ""),
                    "selftext": (d.get("selftext") or "")[:500],
                    "score": d.get("score", 0),
                    "num_comments": d.get("num_comments", 0),
                    "url": d.get("url", ""),
                    "author": d.get("author", ""),
                    "created_utc": d.get("created_utc", 0),
                    "id": d.get("id", ""),
                })

            # Fetch comments for top 5 posts by score
            posts.sort(key=lambda p: p["score"], reverse=True)
            for post in posts[:5]:
                post["top_comments"] = _fetch_top_comments(
                    client, subreddit, post["id"]
                )

            result[subreddit] = posts

    return result


if __name__ == "__main__":
    data = collect_reddit()
    print(json.dumps(data, indent=2, ensure_ascii=False))
