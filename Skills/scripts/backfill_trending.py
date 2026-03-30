#!/usr/bin/env python3
"""
Backfill missing GitHub Trending dates from trending_archive into Obsidian notes.
Converts the archive format (grouped by language) into Obsidian-friendly markdown.
"""

import os
import re
from datetime import datetime, timedelta

ARCHIVE_BASE = "/Users/zhanghui/workspace/github/trending_archive"
OUTPUT_DIR = "/Users/zhanghui/2026/Daily/GitHub-Trending"

# All dates that already have notes
existing = set()
for f in os.listdir(OUTPUT_DIR):
    m = re.match(r"(\d{4}-\d{2}-\d{2})\.md$", f)
    if m:
        existing.add(m.group(1))

# All dates available in archive (2026 only)
archive_dates = set()
for folder in ["2026-01", "2026-02", "2026-03"]:
    folder_path = os.path.join(ARCHIVE_BASE, folder)
    if not os.path.isdir(folder_path):
        continue
    for f in os.listdir(folder_path):
        # Use the full (non-short) version
        m = re.match(r"(\d{4}-\d{2}-\d{2})\.md$", f)
        if m and "_short" not in f:
            archive_dates.add(m.group(1))

# Missing dates
missing = sorted(archive_dates - existing)
print(f"Existing notes: {len(existing)}")
print(f"Archive dates: {len(archive_dates)}")
print(f"Missing dates to backfill: {len(missing)}")
print(f"Dates: {missing}")


def get_weekday(date_str):
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    return dt.strftime("%A")


def parse_archive_file(filepath):
    """Parse the archive markdown file, return list of (lang, repos) tuples.
    Each repo is (owner/name, url, description)."""
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    sections = []
    current_lang = None
    repos = []

    for line in content.split("\n"):
        line = line.strip()
        # Language header: #### python
        lang_match = re.match(r"^####\s+(.+)$", line)
        if lang_match:
            if current_lang and repos:
                sections.append((current_lang, repos))
            current_lang = lang_match.group(1).strip()
            repos = []
            continue

        # Repo line: * [owner/repo](url): description
        repo_match = re.match(
            r"^\*\s+\[([^\]]+)\]\((https://github\.com/[^\)]+)\)(?::\s*(.*))?$", line
        )
        if repo_match and current_lang:
            name = repo_match.group(1)
            url = repo_match.group(2)
            desc = repo_match.group(3) or ""
            repos.append((name, url, desc.strip()))

    if current_lang and repos:
        sections.append((current_lang, repos))

    return sections


def generate_obsidian_note(date_str, sections):
    """Generate an Obsidian-compatible markdown note from archive data."""
    weekday = get_weekday(date_str)

    # Collect all unique repos across all languages for the top highlights
    all_repos = []
    seen = set()
    for lang, repos in sections:
        for name, url, desc in repos:
            if name not in seen:
                seen.add(name)
                all_repos.append((name, url, desc, lang))

    # Build the note
    lines = []
    lines.append("---")
    lines.append(f"created: {date_str}")
    lines.append("tags: [github, trending]")
    lines.append("source: trending_archive")
    lines.append("---")
    lines.append("")
    lines.append("# GitHub Trending Report")
    lines.append("")
    lines.append(f"> **Date:** {date_str} ({weekday})")
    lines.append(f"> **Source:** [trending_archive](https://github.com/trending_archive) backfill")
    lines.append("")

    # Top repos (first 3 from combined list)
    lines.append("## 🏆 Top Highlights")
    lines.append("")
    lines.append("| # | Repository | Language | Description |")
    lines.append("|---|------------|----------|-------------|")
    for i, (name, url, desc, lang) in enumerate(all_repos[:3], 1):
        short_desc = desc[:100] + "..." if len(desc) > 100 else desc
        lines.append(f"| {i} | [{name}]({url}) | {lang} | {short_desc} |")
    lines.append("")
    lines.append("---")
    lines.append("")

    # Per-language sections
    lang_emoji = {
        "python": "🐍",
        "go": "🔵",
        "rust": "🦀",
        "cpp": "⚙️",
        "javascript": "🟨",
        "typescript": "🔷",
        "java": "☕",
        "c": "🔧",
        "swift": "🍎",
        "kotlin": "🟣",
        "ruby": "💎",
        "php": "🐘",
        "shell": "🐚",
        "lua": "🌙",
        "zig": "⚡",
    }

    for lang, repos in sections:
        emoji = lang_emoji.get(lang.lower(), "📦")
        lines.append(f"## {emoji} {lang.capitalize()}")
        lines.append("")
        lines.append("| # | Repository | Description |")
        lines.append("|---|------------|-------------|")
        for i, (name, url, desc) in enumerate(repos, 1):
            short_desc = desc[:120] + "..." if len(desc) > 120 else desc
            # Escape pipe characters in descriptions
            short_desc = short_desc.replace("|", "\\|")
            lines.append(f"| {i} | [{name}]({url}) | {short_desc} |")
        lines.append("")

    lines.append("---")
    lines.append("")
    lines.append(f"#github #trending #daily")

    return "\n".join(lines)


# Process missing dates
created = 0
for date_str in missing:
    month = date_str[:7]  # e.g., "2026-01"
    archive_file = os.path.join(ARCHIVE_BASE, month, f"{date_str}.md")

    if not os.path.exists(archive_file):
        print(f"  ⚠️  Archive file not found: {archive_file}")
        continue

    sections = parse_archive_file(archive_file)
    if not sections:
        print(f"  ⚠️  No data parsed from: {archive_file}")
        continue

    note_content = generate_obsidian_note(date_str, sections)
    output_path = os.path.join(OUTPUT_DIR, f"{date_str}.md")
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(note_content)

    total_repos = sum(len(repos) for _, repos in sections)
    langs = [lang for lang, _ in sections]
    print(f"  ✅ {date_str}: {len(sections)} languages, {total_repos} repos → {output_path}")
    created += 1

print(f"\nDone! Created {created} notes for missing dates.")
