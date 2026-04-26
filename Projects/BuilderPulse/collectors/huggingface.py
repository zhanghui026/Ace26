import json
import httpx
from config import REQUEST_TIMEOUT, HF_TRENDING_LIMIT

HF_API = "https://huggingface.co/api"


def _parse_model(item: dict) -> dict:
    return {
        "modelId": item.get("modelId", ""),
        "likes": item.get("likes", 0),
        "downloads": item.get("downloads", 0),
        "tags": (item.get("tags") or [])[:5],
        "pipeline_tag": item.get("pipeline_tag", ""),
        "lastModified": item.get("lastModified", ""),
    }


def _parse_space(item: dict) -> dict:
    return {
        "id": item.get("id", ""),
        "likes": item.get("likes", 0),
        "title": item.get("title", item.get("id", "")),
        "sdk": item.get("sdk", ""),
    }


def collect_huggingface() -> dict:
    models = []
    spaces = []
    with httpx.Client(timeout=REQUEST_TIMEOUT) as client:
        try:
            resp = client.get(
                f"{HF_API}/models",
                params={"sort": "trendingScore", "direction": "-1", "limit": HF_TRENDING_LIMIT},
            )
            resp.raise_for_status()
            models = [_parse_model(m) for m in resp.json()]
        except Exception:
            pass

        try:
            resp = client.get(
                f"{HF_API}/spaces",
                params={"sort": "trendingScore", "direction": "-1", "limit": HF_TRENDING_LIMIT},
            )
            resp.raise_for_status()
            spaces = [_parse_space(s) for s in resp.json()]
        except Exception:
            pass

    return {"models": models, "spaces": spaces}


if __name__ == "__main__":
    result = collect_huggingface()
    print(json.dumps(result, indent=2, ensure_ascii=False))
