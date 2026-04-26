import json
import httpx
from config import REQUEST_TIMEOUT, HN_TOP_STORIES_COUNT, HN_COMMENTS_PER_STORY

BASE_URL = "https://hn.algolia.com/api/v1"


def _parse_story(hit: dict) -> dict:
    return {
        "title": hit.get("title", ""),
        "url": hit.get("url", ""),
        "points": hit.get("points", 0),
        "num_comments": hit.get("num_comments", 0),
        "objectID": hit.get("objectID", ""),
    }


def _fetch_top_comments(client: httpx.Client, object_id: str) -> list[str]:
    try:
        resp = client.get(f"{BASE_URL}/items/{object_id}")
        resp.raise_for_status()
        data = resp.json()
        comments = []
        for child in (data.get("children") or []):
            text = child.get("text")
            if text:
                comments.append(text)
            if len(comments) >= HN_COMMENTS_PER_STORY:
                break
        return comments
    except Exception:
        return []


def _fetch_stories(client: httpx.Client, tag: str, count: int) -> list[dict]:
    try:
        resp = client.get(
            f"{BASE_URL}/search",
            params={"tags": tag, "hitsPerPage": count},
        )
        resp.raise_for_status()
        return [_parse_story(h) for h in resp.json().get("hits", [])]
    except Exception:
        return []


def collect_hackernews() -> dict:
    with httpx.Client(timeout=REQUEST_TIMEOUT) as client:
        front_page = _fetch_stories(client, "front_page", HN_TOP_STORIES_COUNT)
        show_hn = _fetch_stories(client, "show_hn", 20)
        ask_hn = _fetch_stories(client, "ask_hn", 10)

        top_stories = sorted(front_page, key=lambda s: s["points"], reverse=True)[:10]
        for story in top_stories:
            story["top_comments"] = _fetch_top_comments(client, story["objectID"])

    return {
        "front_page": front_page,
        "show_hn": show_hn,
        "ask_hn": ask_hn,
    }


if __name__ == "__main__":
    result = collect_hackernews()
    print(json.dumps(result, indent=2, ensure_ascii=False))
