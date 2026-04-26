#!/usr/bin/env python3
"""
cron_daily_report.py

每日 23:00 运行：
- 读 Cron/README.md 的注册表（表格行），提取"active"状态的 job
- 读 Cron/Status/YYYY-MM-DD.md，看哪些 active job 今天没跑
- 追加 "MISSING" 条目到当天的 Status 文件
- 在末尾追加 "## Daily Report" 汇总
"""

from __future__ import annotations

import datetime
import re
from pathlib import Path

VAULT_ROOT = Path("/Users/zhanghui/2026")
CRON_README = VAULT_ROOT / "Cron" / "README.md"
STATUS_DIR = VAULT_ROOT / "Cron" / "Status"

TABLE_ROW_RE = re.compile(
    r"^\|\s*(?P<name>[^|]+?)\s*\|"
    r"\s*(?P<schedule>[^|]+?)\s*\|"
    r"\s*(?P<script>[^|]+?)\s*\|"
    r"\s*(?P<plist>[^|]+?)\s*\|"
    r"\s*(?P<status>[^|]+?)\s*\|"
)


def parse_registry() -> list[dict]:
    """从 Cron/README.md 抽取 job 行。"""
    if not CRON_README.exists():
        return []
    jobs: list[dict] = []
    for line in CRON_README.read_text(encoding="utf-8").splitlines():
        # 跳过表头与分隔线
        if line.startswith("| Job ") or line.startswith("|---"):
            continue
        m = TABLE_ROW_RE.match(line)
        if not m:
            continue
        name = m.group("name").strip()
        if name.lower() in {"job", ""}:
            continue
        jobs.append(
            {
                "name": name,
                "schedule": m.group("schedule").strip(),
                "status": m.group("status").strip(),
            }
        )
    return jobs


def parse_status_runs(status_file: Path) -> set[str]:
    """从当天的 Status 文件提取已运行的 job 名。"""
    if not status_file.exists():
        return set()
    runs: set[str] = set()
    for line in status_file.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^- \[[ x]\] \d{2}:\d{2} (\S+) ", line)
        if m:
            runs.add(m.group(1))
    return runs


def is_active(status_cell: str) -> bool:
    return "active" in status_cell.lower() or "🟢" in status_cell


def main() -> None:
    today = datetime.date.today().isoformat()
    status_file = STATUS_DIR / f"{today}.md"
    STATUS_DIR.mkdir(parents=True, exist_ok=True)

    registry = parse_registry()
    active_jobs = [j for j in registry if is_active(j["status"])]
    ran = parse_status_runs(status_file)
    missing = [j for j in active_jobs if j["name"] not in ran]

    if not status_file.exists():
        status_file.write_text(
            f"---\ntags: [cron, status]\ndate: {today}\n---\n\n"
            f"# Cron Status — {today}\n\n## Runs\n\n",
            encoding="utf-8",
        )

    with status_file.open("a", encoding="utf-8") as fp:
        for job in missing:
            fp.write(f"- [ ] MISSING: {job['name']} (expected {job['schedule']})\n")

        fp.write("\n## Daily Report\n\n")
        fp.write(f"- Active jobs registered: {len(active_jobs)}\n")
        fp.write(f"- Ran today: {len(ran & {j['name'] for j in active_jobs})}\n")
        fp.write(f"- Missing: {len(missing)}\n")
        if missing:
            fp.write("\n**Missing jobs**:\n")
            for job in missing:
                fp.write(f"  - {job['name']}\n")


if __name__ == "__main__":
    main()
