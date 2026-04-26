from .hackernews import collect_hackernews
from .github_trending import collect_github_trending
from .google_trends import collect_google_trends
from .huggingface import collect_huggingface
from .producthunt import collect_producthunt
from .reddit import collect_reddit

__all__ = [
    "collect_hackernews",
    "collect_github_trending",
    "collect_google_trends",
    "collect_huggingface",
    "collect_producthunt",
    "collect_reddit",
]
