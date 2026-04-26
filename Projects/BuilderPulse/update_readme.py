#!/usr/bin/env python3
"""Update README.md with the latest BuilderPulse report dates."""

import re
from pathlib import Path


def get_recent_dates(n: int = 7) -> list[str]:
    """Scan output/en/2026/ for .md files, return up to n dates descending."""
    output_dir = Path("output/en/2026")
    if not output_dir.exists():
        return []
    dates = sorted(
        (f.stem for f in output_dir.glob("*.md")),
        reverse=True,
    )
    return dates[:n]


def build_latest_section(latest: str) -> str:
    return (
        f"- **English**: [{latest}](output/en/2026/{latest}.md)\n"
        f"- **中文**: [{latest}](output/zh/2026/{latest}.md)"
    )


def build_archive_table(dates: list[str]) -> str:
    header = "| Date | English | 中文 | Highlight |\n|------|---------|------|-----------|"
    rows = []
    for d in dates:
        rows.append(
            f"| {d} | [EN](output/en/2026/{d}.md) | [中文](output/zh/2026/{d}.md) |  |"
        )
    return header + "\n" + "\n".join(rows)


def update_readme(dates: list[str]) -> None:
    readme = Path("README.md")
    content = readme.read_text()

    if not dates:
        return

    latest = dates[0]

    # Update LATEST section
    latest_block = build_latest_section(latest)
    content = re.sub(
        r"(<!-- LATEST_START -->\n).*?(\n<!-- LATEST_END -->)",
        rf"\g<1>{latest_block}\g<2>",
        content,
        flags=re.DOTALL,
    )

    # Update ARCHIVE section
    archive_block = build_archive_table(dates)
    content = re.sub(
        r"(<!-- ARCHIVE_START -->\n).*?(\n<!-- ARCHIVE_END -->)",
        rf"\g<1>{archive_block}\g<2>",
        content,
        flags=re.DOTALL,
    )

    readme.write_text(content)
    print(f"README updated: latest={latest}, archive={len(dates)} days")


if __name__ == "__main__":
    dates = get_recent_dates()
    update_readme(dates)
