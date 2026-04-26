import json
import logging
import tempfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

from collectors import (
    collect_github_trending,
    collect_google_trends,
    collect_hackernews,
    collect_huggingface,
    collect_producthunt,
    collect_reddit,
)

logger = logging.getLogger(__name__)

COLLECTORS = {
    "hackernews": collect_hackernews,
    "github_trending": collect_github_trending,
    "google_trends": collect_google_trends,
    "huggingface": collect_huggingface,
    "producthunt": collect_producthunt,
    "reddit": collect_reddit,
}

MAX_SIGNALS_JSON_CHARS = 50000


def aggregate_signals() -> dict:
    results = {}
    failed_sources = []

    def _run_collector(name, func):
        try:
            return name, func()
        except Exception as e:
            logger.error("Collector %s failed: %s", name, e)
            return name, None

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {
            pool.submit(_run_collector, name, func): name
            for name, func in COLLECTORS.items()
        }
        for future in as_completed(futures):
            name = futures[future]
            try:
                source, data = future.result()
                if data is None:
                    failed_sources.append(source)
                else:
                    results[source] = data
            except Exception as e:
                logger.error("Unexpected error from %s: %s", name, e)
                failed_sources.append(name)

    results["collected_at"] = datetime.now(timezone.utc).isoformat()
    results["failed_sources"] = failed_sources
    return results


def signals_to_json(signals: dict) -> str:
    text = json.dumps(signals, indent=2, ensure_ascii=False, default=str)
    if len(text) > MAX_SIGNALS_JSON_CHARS:
        text = text[:MAX_SIGNALS_JSON_CHARS] + "\n... (truncated)"
    return text


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    signals = aggregate_signals()
    out = tempfile.NamedTemporaryFile(
        mode="w", suffix=".json", prefix="builderpulse_", delete=False
    )
    json.dump(signals, out, indent=2, ensure_ascii=False, default=str)
    out.close()
    print(f"Signals saved to {out.name}")
