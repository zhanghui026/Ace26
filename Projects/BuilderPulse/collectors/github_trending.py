import json
import re
import httpx
from bs4 import BeautifulSoup
from config import REQUEST_TIMEOUT, GITHUB_TRENDING_LIMIT

TRENDING_URL = "https://github.com/trending"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/125.0.0.0 Safari/537.36"
    ),
}


def _parse_stars(text: str) -> int:
    text = text.strip().replace(",", "")
    match = re.search(r"[\d,]+", text)
    if match:
        return int(match.group().replace(",", ""))
    return 0


def _parse_repos(html: str, limit: int) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    repos = []
    for article in soup.select("article.Box-row")[:limit]:
        h2 = article.select_one("h2 a")
        if not h2:
            continue
        href = h2.get("href", "").strip()
        name = "/".join(p for p in href.split("/") if p)

        desc_tag = article.select_one("p")
        description = desc_tag.get_text(strip=True) if desc_tag else ""

        lang_tag = article.select_one("span[itemprop='programmingLanguage']")
        language = lang_tag.get_text(strip=True) if lang_tag else ""

        spans = article.select("span.d-inline-block.float-sm-right")
        stars_period = ""
        if spans:
            stars_period = spans[-1].get_text(strip=True)

        total_stars_tag = article.select_one("a[href$='/stargazers']")
        total_stars = 0
        if total_stars_tag:
            total_stars = _parse_stars(total_stars_tag.get_text())

        repos.append({
            "name": name,
            "url": f"https://github.com/{name}",
            "description": description,
            "language": language,
            "stars_period": stars_period,
            "total_stars": total_stars,
        })
    return repos


def _fetch_trending(client: httpx.Client, since: str) -> list[dict]:
    try:
        resp = client.get(TRENDING_URL, params={"since": since})
        resp.raise_for_status()
        return _parse_repos(resp.text, GITHUB_TRENDING_LIMIT)
    except Exception:
        return []


def collect_github_trending() -> dict:
    with httpx.Client(timeout=REQUEST_TIMEOUT, headers=HEADERS, follow_redirects=True) as client:
        daily = _fetch_trending(client, "daily")
        weekly = _fetch_trending(client, "weekly")
    return {"daily": daily, "weekly": weekly}


if __name__ == "__main__":
    result = collect_github_trending()
    print(json.dumps(result, indent=2, ensure_ascii=False))
