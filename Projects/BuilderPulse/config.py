import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

# Paths
PROJECT_ROOT = Path(__file__).parent
OUTPUT_DIR = Path(os.getenv("OUTPUT_REPO_PATH", PROJECT_ROOT / "output"))
TEMPLATES_DIR = PROJECT_ROOT / "templates"

# API Keys
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
PH_API_TOKEN = os.getenv("PH_API_TOKEN", "")

# Collector settings
REQUEST_TIMEOUT = 30
HN_TOP_STORIES_COUNT = 30
HN_COMMENTS_PER_STORY = 5
GITHUB_TRENDING_LIMIT = 25
HF_TRENDING_LIMIT = 20
REDDIT_POSTS_LIMIT = 25
REDDIT_SUBREDDITS = ["SaaS", "SideProject", "startups"]

# LLM settings
LLM_MODEL = "claude-sonnet-4-20250514"
LLM_MAX_TOKENS = 8000
