import time
import json

from pytrends.request import TrendReq
from pytrends.exceptions import TooManyRequestsError

from config import REQUEST_TIMEOUT

SEEDS = ["AI", "developer tools", "SaaS", "open source", "startup"]


def collect_google_trends() -> dict:
    result = {
        "trending_searches": [],
        "rising_7d": {},
        "rising_3m": {},
    }

    try:
        pytrends = TrendReq(timeout=(REQUEST_TIMEOUT, REQUEST_TIMEOUT))
    except Exception as e:
        print(f"[google_trends] Failed to init TrendReq: {e}")
        return result

    # Trending searches (US)
    try:
        df = pytrends.trending_searches(pn="united_states")
        result["trending_searches"] = df[0].tolist()
    except Exception as e:
        print(f"[google_trends] trending_searches failed: {e}")

    time.sleep(2)

    # Rising queries – 7-day window
    for seed in SEEDS:
        try:
            pytrends.build_payload([seed], timeframe="now 7-d")
            time.sleep(2)
            related = pytrends.related_queries()
            rising_df = related.get(seed, {}).get("rising")
            if rising_df is not None and not rising_df.empty:
                result["rising_7d"][seed] = [
                    {"query": row["query"], "value": row["value"]}
                    for _, row in rising_df.iterrows()
                ]
            else:
                result["rising_7d"][seed] = []
        except TooManyRequestsError:
            print(f"[google_trends] Rate limited on 7d seed '{seed}', skipping rest")
            time.sleep(10)
        except Exception as e:
            print(f"[google_trends] 7d related_queries failed for '{seed}': {e}")
            result["rising_7d"][seed] = []

    time.sleep(2)

    # Rising queries – 3-month window
    for seed in SEEDS:
        try:
            pytrends.build_payload([seed], timeframe="today 3-m")
            time.sleep(2)
            related = pytrends.related_queries()
            rising_df = related.get(seed, {}).get("rising")
            if rising_df is not None and not rising_df.empty:
                result["rising_3m"][seed] = [
                    {"query": row["query"], "value": row["value"]}
                    for _, row in rising_df.iterrows()
                ]
            else:
                result["rising_3m"][seed] = []
        except TooManyRequestsError:
            print(f"[google_trends] Rate limited on 3m seed '{seed}', skipping rest")
            time.sleep(10)
        except Exception as e:
            print(f"[google_trends] 3m related_queries failed for '{seed}': {e}")
            result["rising_3m"][seed] = []

    return result


if __name__ == "__main__":
    data = collect_google_trends()
    print(json.dumps(data, indent=2, ensure_ascii=False))
