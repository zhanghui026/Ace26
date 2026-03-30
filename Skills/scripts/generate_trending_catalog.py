#!/usr/bin/env python3
"""
Generate categorized Obsidian catalog files from GitHub Trending data.

Reads:
  1. Category Index markdown at ~/2026/Daily/GitHub-Trending/GitHub-Trending-Category-Index.md
  2. SQLite DB at ~/.github-trending/trending.db

Writes:
  - Per-subcategory files at ~/2026/Catalog/GitHub-Trending/<slug>.md
  - MOC at ~/2026/Catalog/README.md
"""

import re
import sys
import sqlite3
from pathlib import Path
from datetime import date

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
HOME = Path.home()
WORKSPACE = HOME / "2026"
INDEX_PATH = WORKSPACE / "Daily" / "GitHub-Trending" / "GitHub-Trending-Category-Index.md"
DB_PATH = HOME / ".github-trending" / "trending.db"
CATALOG_DIR = WORKSPACE / "Catalog" / "GitHub-Trending"
MOC_PATH = WORKSPACE / "Catalog" / "README.md"

TODAY = date.today().isoformat()


# ---------------------------------------------------------------------------
# DB helpers
# ---------------------------------------------------------------------------
def load_db_repos() -> dict:
    """Load all repos from DB into a dict keyed by repo_path.

    Returns {repo_path: {description, language, first_seen, last_seen, stars_total, stars_today, days_on_trending}}.
    """
    if not DB_PATH.exists():
        print(f"[WARN] DB not found at {DB_PATH}, proceeding without DB enrichment.")
        return {}

    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row

    repos = {}
    try:
        # Base repo info
        for row in conn.execute("SELECT * FROM repos"):
            rp = row["repo_path"]
            repos[rp] = {
                "description": row["description"] or "",
                "language": row["language"] or "",
                "first_seen": row["first_seen"] or "",
                "last_seen": row["last_seen"] or "",
                "stars_total": None,
                "stars_today": None,
                "days_on_trending": 0,
            }

        # Enrich with snapshot aggregates
        query = """
            SELECT r.repo_path,
                   MAX(s.stars_total) AS max_stars,
                   MAX(s.stars_today) AS peak_stars_today,
                   COUNT(DISTINCT s.snapshot_date) AS days_count
            FROM repos r
            JOIN daily_snapshots s ON s.repo_id = r.id
            GROUP BY r.repo_path
        """
        for row in conn.execute(query):
            rp = row["repo_path"]
            if rp in repos:
                repos[rp]["stars_total"] = row["max_stars"]
                repos[rp]["stars_today"] = row["peak_stars_today"]
                repos[rp]["days_on_trending"] = row["days_count"] or 0
    except sqlite3.OperationalError as e:
        print(f"[WARN] DB query error: {e}")
    finally:
        conn.close()

    return repos


# ---------------------------------------------------------------------------
# Index parser
# ---------------------------------------------------------------------------
# Regex patterns
RE_TOP_CATEGORY = re.compile(r"^## (.+?)（(\d+)）\s*$")
RE_SUBCATEGORY = re.compile(r"^### (.+?)（(\d+)）\s*$")
RE_TABLE_ROW = re.compile(
    r"^\|\s*(\d+|\.\.\.)\s*\|"
)
RE_REPO_LINK = re.compile(
    r"\[([^\]]+)\]\(https://github\.com/([^)]+)\)"
)
RE_SKIP_ROW = re.compile(r"还有\s*\d+\s*个项目")
# Emoji regex: covers common emoji ranges but NOT CJK characters (U+4E00-U+9FFF, U+3400-U+4DBF)
_EMOJI_RANGES = (
    "\u2600-\u27BF"      # Misc symbols, dingbats
    "\uFE00-\uFE0F"      # Variation selectors
    "\u200D"             # Zero-width joiner
    "\u20E3"             # Combining enclosing keycap
    "\u2B50\u2B55"       # Star, circle
    "\u231A-\u231B"      # Watch, hourglass
    "\u23E9-\u23F3"      # Various symbols
    "\u23F8-\u23FA"      # Various symbols
    "\u25AA-\u25FE"      # Geometric shapes
    "\u2614-\u2615"      # Umbrella, hot beverage
    "\u2648-\u2653"      # Zodiac
    "\u2660-\u2668"      # Card suits
    "\u267B-\u267F"      # Recycling, wheelchair
    "\u2692-\u269C"      # Tools
    "\u26A0-\u26FA"      # Warning, etc
    "\u2702-\u27B0"      # Scissors, etc
    "\U0001F004\U0001F0CF"  # Mahjong, joker
    "\U0001F170-\U0001F251"  # Enclosed chars
    "\U0001F300-\U0001F9FF"  # Misc symbols & pictographs, emoticons, transport, etc
    "\U0001FA00-\U0001FAFF"  # Chess, etc
)
RE_EMOJI_PREFIX = re.compile(f"^[{_EMOJI_RANGES}\\s]+")


def strip_emoji(text: str) -> str:
    """Remove leading emoji characters (but not CJK) from a string."""
    result = text.strip()
    # Iteratively strip leading emoji + spaces (but stop at CJK/Latin chars)
    while result:
        ch = result[0]
        cp = ord(ch)
        # Keep CJK characters
        if 0x4E00 <= cp <= 0x9FFF or 0x3400 <= cp <= 0x4DBF:
            break
        # Keep ASCII letters/digits
        if ch.isascii() and ch.isalnum():
            break
        # Strip emoji-range characters, variation selectors, ZWJ, spaces
        if (
            0x2600 <= cp <= 0x27BF
            or 0xFE00 <= cp <= 0xFE0F
            or cp == 0x200D
            or 0x1F000 <= cp <= 0x1FAFF
            or 0x2300 <= cp <= 0x23FF
            or 0x25A0 <= cp <= 0x25FF
            or 0x2700 <= cp <= 0x27BF
            or 0x2B50 <= cp <= 0x2B55
            or ch in " \t️"
        ):
            result = result[1:]
            continue
        # Any other character (punctuation, etc) - keep it
        break
    return result.strip()


def make_slug(name: str) -> str:
    """Convert subcategory name to file slug.

    "AI 通用" -> "AI-通用"
    "数据库 & 存储" -> "数据库-存储"
    """
    name = strip_emoji(name)
    # Remove & and extra spaces
    name = name.replace("&", "").replace("/", "-")
    # Collapse multiple spaces and replace with hyphens
    name = re.sub(r"\s+", "-", name.strip())
    # Remove consecutive hyphens
    name = re.sub(r"-+", "-", name)
    return name


def parse_table_row(line: str) -> dict | None:
    """Parse a table row into a repo dict, or None if unparseable/skip row."""
    if RE_SKIP_ROW.search(line):
        return None

    # Must have a repo link
    link_match = RE_REPO_LINK.search(line)
    if not link_match:
        return None

    repo_path = link_match.group(2).strip()

    # Split the line by |
    cells = [c.strip() for c in line.split("|")]
    # cells[0] is empty (before first |), cells[1] = #, cells[2] = repo link, ...

    if len(cells) < 8:
        # Malformed row, extract what we can
        return {
            "repo_path": repo_path,
            "stars": "",
            "peak": "",
            "days": 0,
            "lang": "",
            "description": "",
        }

    stars_raw = cells[3] if len(cells) > 3 else ""
    peak_raw = cells[4] if len(cells) > 4 else ""
    days_raw = cells[5] if len(cells) > 5 else ""
    lang_raw = cells[6] if len(cells) > 6 else ""
    desc_raw = cells[7] if len(cells) > 7 else ""

    # Parse days as integer
    days = 0
    try:
        days = int(days_raw.replace(",", "").strip())
    except (ValueError, AttributeError):
        pass

    # Detect malformed lang column (e.g., "+674" is not a language)
    lang = lang_raw.strip()
    if lang.startswith("+") or lang.startswith("-") and lang != "-":
        lang = ""
    if lang == "-":
        lang = ""

    return {
        "repo_path": repo_path,
        "stars": stars_raw.strip(),
        "peak": peak_raw.strip(),
        "days": days,
        "lang": lang,
        "description": desc_raw.strip(),
    }


def parse_index(path: Path) -> list:
    """Parse the Category Index file.

    Returns list of:
      {
        "top_category": "🤖 AI 智能",
        "top_count": 577,
        "subcategories": [
          {
            "name": "🤖 AI 通用",
            "count": 158,
            "repos": [{repo_path, stars, peak, days, lang, description}, ...]
          }
        ]
      }
    """
    if not path.exists():
        print(f"[ERROR] Index file not found: {path}")
        return []

    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()

    categories = []
    current_top = None
    current_sub = None
    in_table = False

    # We only care about the detailed tables section (after the navigation section)
    # The tables start after the "---" separator line following the navigation
    past_separator = False

    for line in lines:
        # Detect separator between nav and tables
        if line.strip() == "---":
            past_separator = True
            continue

        if not past_separator:
            continue

        # Top-level category: ## 🤖 AI 智能（577）
        m = RE_TOP_CATEGORY.match(line)
        if m:
            if current_top:
                if current_sub:
                    current_top["subcategories"].append(current_sub)
                    current_sub = None
                categories.append(current_top)
            current_top = {
                "top_category": m.group(1).strip(),
                "top_count": int(m.group(2)),
                "subcategories": [],
            }
            in_table = False
            continue

        # Subcategory: ### 🤖 AI 通用（158）
        m = RE_SUBCATEGORY.match(line)
        if m:
            if current_sub and current_top:
                current_top["subcategories"].append(current_sub)
            current_sub = {
                "name": m.group(1).strip(),
                "count": int(m.group(2)),
                "repos": [],
            }
            in_table = False
            continue

        # Table header
        if line.startswith("| #"):
            in_table = True
            continue
        if line.startswith("|---"):
            continue

        # Table row
        if in_table and line.startswith("|"):
            row = parse_table_row(line)
            if row and current_sub:
                current_sub["repos"].append(row)
            continue

        # Empty line ends table
        if in_table and not line.strip():
            in_table = False

    # Flush remaining
    if current_sub and current_top:
        current_top["subcategories"].append(current_sub)
    if current_top:
        categories.append(current_top)

    return categories


# ---------------------------------------------------------------------------
# Assign uncategorized repos
# ---------------------------------------------------------------------------
def get_all_categorized_repos(categories: list) -> set:
    """Get set of all repo_paths that appear in any subcategory table."""
    seen = set()
    for cat in categories:
        for sub in cat["subcategories"]:
            for repo in sub["repos"]:
                seen.add(repo["repo_path"])
    return seen


def assign_uncategorized(categories: list, db_repos: dict) -> list:
    """For DB repos not in any table, add them to 未分类 subcategory."""
    categorized = get_all_categorized_repos(categories)
    uncategorized_paths = set(db_repos.keys()) - categorized

    if not uncategorized_paths:
        return categories

    # Find or create 其他 > 未分类
    other_cat = None
    for cat in categories:
        cat_name_clean = strip_emoji(cat["top_category"])
        if "其他" in cat_name_clean or "未分类" in cat_name_clean:
            other_cat = cat
            break

    if not other_cat:
        other_cat = {
            "top_category": "📦 其他",
            "top_count": 0,
            "subcategories": [],
        }
        categories.append(other_cat)

    uncategorized_sub = None
    for sub in other_cat["subcategories"]:
        sub_name_clean = strip_emoji(sub["name"])
        if "未分类" in sub_name_clean:
            uncategorized_sub = sub
            break

    if not uncategorized_sub:
        uncategorized_sub = {
            "name": "📦 未分类",
            "count": 0,
            "repos": [],
        }
        other_cat["subcategories"].append(uncategorized_sub)

    # Add uncategorized repos
    existing_paths = {r["repo_path"] for r in uncategorized_sub["repos"]}
    for rp in sorted(uncategorized_paths):
        if rp in existing_paths:
            continue
        db = db_repos[rp]
        uncategorized_sub["repos"].append({
            "repo_path": rp,
            "stars": f"{db['stars_total']:,}" if db["stars_total"] else "-",
            "peak": f"+{db['stars_today']:,}" if db["stars_today"] else "-",
            "days": db["days_on_trending"],
            "lang": db["language"],
            "description": db["description"],
        })

    uncategorized_sub["count"] = len(uncategorized_sub["repos"])
    # Update top count
    other_cat["top_count"] = sum(s["count"] for s in other_cat["subcategories"])

    return categories


# ---------------------------------------------------------------------------
# Enrich repos with DB data
# ---------------------------------------------------------------------------
def enrich_repos(categories: list, db_repos: dict) -> None:
    """Enrich table repos with DB data as fallback."""
    for cat in categories:
        for sub in cat["subcategories"]:
            for repo in sub["repos"]:
                rp = repo["repo_path"]
                if rp not in db_repos:
                    continue
                db = db_repos[rp]

                # Use DB description as fallback
                if not repo["description"] or repo["description"] in ("-", "#"):
                    repo["description"] = db["description"]

                # Use DB language as fallback
                if not repo["lang"] or repo["lang"] == "-":
                    repo["lang"] = db["language"]

                # Use DB days as fallback if table days is 0
                if repo["days"] == 0 and db["days_on_trending"] > 0:
                    repo["days"] = db["days_on_trending"]

                # Add DB-only fields
                repo["first_seen"] = db.get("first_seen", "")
                repo["last_seen"] = db.get("last_seen", "")

                # Use DB stars as fallback
                if repo["stars"] in ("-", "", "0") and db["stars_total"]:
                    repo["stars"] = f"{db['stars_total']:,}"
                if repo["peak"] in ("-", "", "0") and db["stars_today"]:
                    repo["peak"] = f"+{db['stars_today']:,}"


# ---------------------------------------------------------------------------
# Tag generation
# ---------------------------------------------------------------------------
def make_tags(top_category: str) -> list:
    """Generate tags from top category name."""
    tags = ["catalog", "github-trending"]
    name = strip_emoji(top_category).lower()
    # Map known categories to English tags
    tag_map = {
        "ai 智能": "ai",
        "基础设施": "infrastructure",
        "web 开发": "web",
        "开发工具": "devtools",
        "系统": "system",
        "语言": "language",
        "移动开发": "mobile",
        "安全": "security",
        "学习": "learning",
        "媒体": "media",
        "数据": "data",
        "金融": "finance",
        "游戏": "gaming",
        "效率": "productivity",
        "区块链": "blockchain",
        "其他": "misc",
    }
    for cn, en in tag_map.items():
        if cn in name:
            tags.append(en)
            break
    return tags


# ---------------------------------------------------------------------------
# Writers
# ---------------------------------------------------------------------------
def write_subcategory_file(
    path: Path,
    top_category: str,
    sub_name: str,
    sub_count: int,
    repos: list,
    tags: list,
) -> None:
    """Write a single subcategory catalog file."""
    clean_sub = strip_emoji(sub_name)
    clean_top = strip_emoji(top_category)

    # Sort by days trending descending
    sorted_repos = sorted(repos, key=lambda r: r.get("days", 0), reverse=True)

    lines = []
    lines.append("---")
    lines.append("type: trending-catalog")
    lines.append(f"category: {clean_top}")
    lines.append(f"subcategory: {clean_sub}")
    lines.append(f"repo_count: {len(sorted_repos)}")
    lines.append(f"updated: {TODAY}")
    lines.append(f"tags: [{', '.join(tags)}]")
    lines.append("---")
    lines.append("")
    lines.append(f"# {clean_sub}")
    lines.append("")
    lines.append(f"> {top_category} > {clean_sub} — {len(sorted_repos)} repos")
    lines.append("")
    lines.append("| # | Repository | ⭐ Stars | 📈 Peak | 🔄 Days | Language | Description |")
    lines.append("|---|-----------|---------|--------|---------|----------|-------------|")

    for i, repo in enumerate(sorted_repos, 1):
        rp = repo["repo_path"]
        link = f"[{rp}](https://github.com/{rp})"
        stars = repo.get("stars", "-") or "-"
        peak = repo.get("peak", "-") or "-"
        days = repo.get("days", 0)
        lang = repo.get("lang", "") or "-"
        desc = repo.get("description", "") or ""
        # Truncate description to 80 chars
        if len(desc) > 80:
            desc = desc[:77] + "..."
        # Escape pipes in description
        desc = desc.replace("|", "\\|")
        lines.append(f"| {i} | {link} | {stars} | {peak} | {days} | {lang} | {desc} |")

    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


def write_moc(categories: list) -> None:
    """Write the MOC (Map of Content) at ~/2026/Catalog/README.md."""
    total_repos = sum(
        len(repo)
        for cat in categories
        for sub in cat["subcategories"]
        for repo in [sub["repos"]]
    )
    total_top = len(categories)
    total_sub = sum(len(cat["subcategories"]) for cat in categories)

    lines = []
    lines.append("---")
    lines.append("aliases: [Catalog, GitHub Trending Catalog]")
    lines.append("tags: [moc, catalog, github-trending]")
    lines.append(f"created: {TODAY}")
    lines.append(f"updated: {TODAY}")
    lines.append("---")
    lines.append("")
    lines.append("# Catalog")
    lines.append("")
    lines.append("> GitHub Trending 项目分类目录")
    lines.append("")
    lines.append("## Overview")
    lines.append("")
    lines.append(f"- **Total Repos**: {total_repos}")
    lines.append(f"- **Categories**: {total_top} top-level, {total_sub} subcategories")
    lines.append("- **Source**: [[Daily/GitHub-Trending/GitHub-Trending-Category-Index|Category Index]]")
    lines.append("")
    lines.append("## Categories")
    lines.append("")

    for cat in categories:
        lines.append(f"### {cat['top_category']} ({cat['top_count']})")
        for sub in cat["subcategories"]:
            slug = make_slug(sub["name"])
            clean_sub = strip_emoji(sub["name"])
            repo_count = len(sub["repos"])
            lines.append(f"- [[Catalog/GitHub-Trending/{slug}|{clean_sub}]] ({repo_count})")
        lines.append("")

    lines.append("")
    MOC_PATH.parent.mkdir(parents=True, exist_ok=True)
    MOC_PATH.write_text("\n".join(lines), encoding="utf-8")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    import argparse

    parser = argparse.ArgumentParser(
        description="Generate categorized Obsidian catalog files from GitHub Trending data."
    )
    parser.add_argument(
        "--mode",
        choices=["full", "incremental"],
        default="full",
        help="full: regenerate all files (default). incremental: stub for future use.",
    )
    # Shorthand flags
    parser.add_argument("--full", action="store_true", help="Alias for --mode full")
    parser.add_argument("--incremental", action="store_true", help="Alias for --mode incremental")

    args = parser.parse_args()

    if args.incremental:
        mode = "incremental"
    elif args.full:
        mode = "full"
    else:
        mode = args.mode

    if mode == "incremental":
        print("[INFO] Incremental mode is not yet implemented. Use --full.")
        sys.exit(0)

    # -----------------------------------------------------------------------
    # Full regeneration
    # -----------------------------------------------------------------------
    print(f"[INFO] Generating catalog (mode={mode}, date={TODAY})")

    # 1. Load DB
    print("[INFO] Loading database...")
    db_repos = load_db_repos()
    print(f"  -> {len(db_repos)} repos in DB")

    # 2. Parse index
    print("[INFO] Parsing Category Index...")
    categories = parse_index(INDEX_PATH)
    if not categories:
        print("[ERROR] No categories parsed from index. Aborting.")
        sys.exit(1)

    total_indexed = sum(
        len(r)
        for cat in categories
        for sub in cat["subcategories"]
        for r in [sub["repos"]]
    )
    print(f"  -> {len(categories)} top-level categories, {total_indexed} repos in tables")

    # 3. Enrich with DB data
    print("[INFO] Enriching repos with DB data...")
    enrich_repos(categories, db_repos)

    # 4. Assign uncategorized DB repos
    print("[INFO] Assigning uncategorized repos...")
    categories = assign_uncategorized(categories, db_repos)
    total_after = sum(
        len(r)
        for cat in categories
        for sub in cat["subcategories"]
        for r in [sub["repos"]]
    )
    print(f"  -> {total_after - total_indexed} repos added to 未分类")

    # 5. Clean old catalog files and write new ones
    print("[INFO] Cleaning old catalog files...")
    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    for old_file in CATALOG_DIR.glob("*.md"):
        old_file.unlink()

    print("[INFO] Writing subcategory files...")
    files_written = 0
    total_sub = 0

    for cat in categories:
        for sub in cat["subcategories"]:
            total_sub += 1
            slug = make_slug(sub["name"])
            path = CATALOG_DIR / f"{slug}.md"
            tags = make_tags(cat["top_category"])
            write_subcategory_file(
                path=path,
                top_category=cat["top_category"],
                sub_name=sub["name"],
                sub_count=sub["count"],
                repos=sub["repos"],
                tags=tags,
            )
            files_written += 1

    # 6. Write MOC
    print("[INFO] Writing MOC...")
    write_moc(categories)
    files_written += 1

    # 7. Summary
    print("")
    print("=" * 50)
    print(f"  Categories:    {len(categories)} top-level, {total_sub} subcategories")
    print(f"  Repos:         {total_after} cataloged")
    print(f"  Files written: {files_written}")
    print(f"  Output dir:    {CATALOG_DIR}")
    print(f"  MOC:           {MOC_PATH}")
    print("=" * 50)


if __name__ == "__main__":
    main()
