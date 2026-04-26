#!/usr/bin/env python3
"""
todo_from_signals.py

从三类信号源提炼候选动作，写入 ToDo/Today.md 的"来自信号的候选"章节，
并 append 新条目到 ToDo/Backlog.md 的"信号来源（自动追加区）"。

信号源：
- Daily/BuilderPulse/YYYY-MM-DD-en.md      （最新一份）
- Daily/GitHub-Trending/YYYY-MM-DD.md      （最新一份）
- Clippings/                               （最近 7 天新增的 X bookmarks）

策略（v1，启发式，后续可替换为 LLM）：
- BuilderPulse / Trending：提取带 "Build" / "Try" / "Worth trying" 的 bullet
- Bookmarks：按时间取最新 N 条的 H1 标题

所有候选写成 `- [ ] <action> ([source](path))` 形式。
"""

from __future__ import annotations

import datetime
import re
from pathlib import Path

VAULT_ROOT = Path("/Users/zhanghui/2026")
BUILDER_DIR = VAULT_ROOT / "Daily" / "BuilderPulse"
TRENDING_DIR = VAULT_ROOT / "Daily" / "GitHub-Trending"
CLIPPINGS_DIR = VAULT_ROOT / "Clippings"
TODAY_FILE = VAULT_ROOT / "ToDo" / "Today.md"
BACKLOG_FILE = VAULT_ROOT / "ToDo" / "Backlog.md"

MAX_PER_SOURCE = 5
LOOKBACK_DAYS = 7

CANDIDATE_HINTS = ("build", "try ", "try:", "worth trying", "值得", "尝试")

SIGNAL_SECTION_HEADER = "## 来自信号的候选（可挑 1–2 条）"
AUTO_SECTION_HEADER = "## 信号来源（自动追加区）"


def latest_file(folder: Path, pattern: str = "*.md") -> Path | None:
    if not folder.exists():
        return None
    candidates = sorted(folder.glob(pattern), key=lambda p: p.stat().st_mtime, reverse=True)
    return candidates[0] if candidates else None


def extract_bullets(text: str) -> list[str]:
    bullets: list[str] = []
    for line in text.splitlines():
        stripped = line.strip()
        if not (stripped.startswith("- ") or stripped.startswith("* ")):
            continue
        content = stripped[2:].strip()
        low = content.lower()
        if any(hint in low for hint in CANDIDATE_HINTS):
            bullets.append(content)
    return bullets[:MAX_PER_SOURCE]


def extract_bookmark_titles() -> list[tuple[str, Path]]:
    if not CLIPPINGS_DIR.exists():
        return []
    cutoff = datetime.datetime.now().timestamp() - LOOKBACK_DAYS * 86400
    items: list[tuple[float, str, Path]] = []
    for path in CLIPPINGS_DIR.glob("*.md"):
        if path.stat().st_mtime < cutoff:
            continue
        title = path.stem
        for line in path.read_text(encoding="utf-8", errors="ignore").splitlines():
            m = re.match(r"#\s+(.+)$", line.strip())
            if m:
                title = m.group(1).strip()
                break
        items.append((path.stat().st_mtime, title, path))
    items.sort(reverse=True)
    return [(t, p) for _, t, p in items[:MAX_PER_SOURCE]]


def build_candidates() -> list[str]:
    lines: list[str] = []

    bp = latest_file(BUILDER_DIR, "*-en*.md") or latest_file(BUILDER_DIR)
    if bp:
        bullets = extract_bullets(bp.read_text(encoding="utf-8", errors="ignore"))
        if bullets:
            lines.append(f"### BuilderPulse · [[{bp.relative_to(VAULT_ROOT).as_posix().rsplit('.md', 1)[0]}|{bp.stem}]]")
            for b in bullets:
                lines.append(f"- [ ] {b}")
            lines.append("")

    tr = latest_file(TRENDING_DIR)
    if tr:
        bullets = extract_bullets(tr.read_text(encoding="utf-8", errors="ignore"))
        if bullets:
            lines.append(f"### Trending · [[{tr.relative_to(VAULT_ROOT).as_posix().rsplit('.md', 1)[0]}|{tr.stem}]]")
            for b in bullets:
                lines.append(f"- [ ] {b}")
            lines.append("")

    bookmarks = extract_bookmark_titles()
    if bookmarks:
        lines.append("### Bookmarks (最近 7 天)")
        for title, path in bookmarks:
            rel = path.relative_to(VAULT_ROOT).as_posix().rsplit(".md", 1)[0]
            lines.append(f"- [ ] 阅读/处理：{title} ([[{rel}|来源]])")
        lines.append("")

    return lines


def replace_section(text: str, header: str, new_body: str) -> str:
    """用 new_body 替换 header 下到下一个 `## `（或文件末）之间的内容。"""
    pattern = re.compile(
        rf"({re.escape(header)}\n)(.*?)(?=\n## |\Z)",
        re.DOTALL,
    )
    replacement = f"\\1\n{new_body}\n"
    if pattern.search(text):
        return pattern.sub(replacement, text, count=1)
    # 不存在则 append
    return text.rstrip() + f"\n\n{header}\n\n{new_body}\n"


def main() -> None:
    candidates = build_candidates()
    body = "\n".join(candidates) if candidates else "*— 暂无匹配信号 —*"

    if TODAY_FILE.exists():
        text = TODAY_FILE.read_text(encoding="utf-8")
    else:
        text = f"# Today\n\n{SIGNAL_SECTION_HEADER}\n\n"
    new_text = replace_section(text, SIGNAL_SECTION_HEADER, body)
    TODAY_FILE.write_text(new_text, encoding="utf-8")

    # Append 到 Backlog 作为信号存档
    if candidates:
        date_stamp = datetime.date.today().isoformat()
        archive = [f"\n### {date_stamp}", *candidates]
        if BACKLOG_FILE.exists():
            bk_text = BACKLOG_FILE.read_text(encoding="utf-8")
            if AUTO_SECTION_HEADER not in bk_text:
                bk_text = bk_text.rstrip() + f"\n\n{AUTO_SECTION_HEADER}\n"
            bk_text = bk_text.rstrip() + "\n" + "\n".join(archive) + "\n"
            BACKLOG_FILE.write_text(bk_text, encoding="utf-8")


if __name__ == "__main__":
    main()
