import json

import httpx

from config import PH_API_TOKEN, REQUEST_TIMEOUT

GRAPHQL_URL = "https://api.producthunt.com/v2/api/graphql"
PH_HOME_URL = "https://www.producthunt.com/"

GRAPHQL_QUERY = """
{
  posts(order: VOTES, first: 20) {
    edges {
      node {
        name
        tagline
        url
        votesCount
        topics(first: 5) {
          edges {
            node {
              name
            }
          }
        }
      }
    }
  }
}
"""


def _collect_via_graphql() -> list[dict]:
    headers = {
        "Authorization": f"Bearer {PH_API_TOKEN}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    resp = httpx.post(
        GRAPHQL_URL,
        json={"query": GRAPHQL_QUERY},
        headers=headers,
        timeout=REQUEST_TIMEOUT,
    )
    resp.raise_for_status()
    data = resp.json()

    products = []
    for edge in data.get("data", {}).get("posts", {}).get("edges", []):
        node = edge["node"]
        topics = [
            t["node"]["name"]
            for t in node.get("topics", {}).get("edges", [])
        ]
        products.append({
            "name": node["name"],
            "tagline": node["tagline"],
            "url": node["url"],
            "votes_count": node["votesCount"],
            "topics": topics,
        })
    return products


def _collect_via_scrape() -> list[dict]:
    """Attempt to scrape Product Hunt homepage for any useful data."""
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                       "AppleWebKit/537.36 (KHTML, like Gecko) "
                       "Chrome/125.0.0.0 Safari/537.36",
        "Accept": "text/html",
    }
    resp = httpx.get(PH_HOME_URL, headers=headers, timeout=REQUEST_TIMEOUT, follow_redirects=True)
    resp.raise_for_status()

    # PH is heavily JS-rendered; extract whatever is in the HTML
    products = []
    html = resp.text

    # Look for JSON-LD or embedded data
    import re
    json_ld_matches = re.findall(
        r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',
        html,
        re.DOTALL,
    )
    for blob in json_ld_matches:
        try:
            parsed = json.loads(blob)
            if isinstance(parsed, dict) and parsed.get("name"):
                products.append({
                    "name": parsed.get("name", ""),
                    "tagline": parsed.get("description", ""),
                    "url": parsed.get("url", ""),
                    "votes_count": 0,
                    "topics": [],
                })
        except json.JSONDecodeError:
            continue

    return products


def collect_producthunt() -> dict:
    result: dict = {"products": []}

    # Try GraphQL API first if token available
    if PH_API_TOKEN:
        try:
            result["products"] = _collect_via_graphql()
            if result["products"]:
                return result
        except Exception as e:
            print(f"[producthunt] GraphQL API failed: {e}")

    # Fallback: scrape homepage
    try:
        scraped = _collect_via_scrape()
        if scraped:
            result["products"] = scraped
            return result
    except Exception as e:
        print(f"[producthunt] Scrape failed: {e}")

    # If everything fails, return placeholder with instructions
    print(
        "[producthunt] Could not fetch data. "
        "Set PH_API_TOKEN in .env to use the GraphQL API. "
        "Get a token at https://www.producthunt.com/v2/oauth/applications"
    )
    return result


if __name__ == "__main__":
    data = collect_producthunt()
    print(json.dumps(data, indent=2, ensure_ascii=False))
