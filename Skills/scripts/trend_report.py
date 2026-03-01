#!/usr/bin/env python3
"""
趋势回顾报告生成器
生成周度/月度趋势回顾报告
"""

from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Optional
from collections import Counter
import json

from github_trending_db import get_db_connection


def get_weekly_data(end_date: datetime) -> List[Dict]:
    """获取一周的数据"""
    start_date = end_date - timedelta(days=7)
    conn = get_db_connection()
    cursor = conn.cursor()

    query = """
        SELECT r.repo_path, r.description, r.language,
               ds.snapshot_date, ds.rank, ds.stars_today, ds.stars_total
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date > ? AND ds.snapshot_date <= ?
        ORDER BY ds.snapshot_date DESC, ds.rank ASC
    """

    cursor.execute(query, (start_date.date(), end_date.date()))
    results = cursor.fetchall()
    conn.close()

    return [dict(row) for row in results]


def get_monthly_data(end_date: datetime) -> List[Dict]:
    """获取一个月的数据"""
    start_date = end_date - timedelta(days=30)
    conn = get_db_connection()
    cursor = conn.cursor()

    query = """
        SELECT r.repo_path, r.description, r.language,
               ds.snapshot_date, ds.rank, ds.stars_today, ds.stars_total
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date > ? AND ds.snapshot_date <= ?
        ORDER BY ds.snapshot_date DESC, ds.rank ASC
    """

    cursor.execute(query, (start_date.date(), end_date.date()))
    results = cursor.fetchall()
    conn.close()

    return [dict(row) for row in results]


def analyze_weekly_trends(data: List[Dict], end_date: datetime) -> Dict:
    """分析周度趋势"""
    # 统计最热门项目（累计增长最高）
    repo_growth = {}
    repo_appearances = {}

    for item in data:
        repo = item["repo_path"]
        repo_growth[repo] = repo_growth.get(repo, 0) + item["stars_today"]
        repo_appearances[repo] = repo_appearances.get(repo, 0) + 1

    top_repos = sorted(repo_growth.items(), key=lambda x: x[1], reverse=True)[:10]

    # 统计语言分布
    languages = [item["language"] for item in data if item["language"] != "-"]
    lang_dist = Counter(languages).most_common(5)

    # 统计持续热门项目（出现 >= 3 天）
    sustained = [r for r, count in repo_appearances.items() if count >= 3]
    sustained.sort(key=lambda r: repo_growth[r], reverse=True)

    # 计算总数据量
    total_stars = sum(item["stars_today"] for item in data)

    return {
        "top_repos": top_repos,
        "language_distribution": lang_dist,
        "sustained_repos": sustained[:5],
        "total_stars": total_stars,
        "data_points": len(data)
    }


def generate_weekly_report(analysis: Dict, end_date: datetime) -> str:
    """生成周度报告 Markdown"""
    # 计算周数
    week_number = end_date.isocalendar()[1]
    year = end_date.year

    lines = [
        f"# GitHub Trending 周报",
        f"",
        f"**时间**: {end_date.strftime('%Y')} 第 {week_number} 周",
        f"**数据点**: {analysis['data_points']} 个项目记录",
        f"**总增长**: +{analysis['total_stars']:,} stars",
        f"",
        f"---",
        f"",
        f"## 🔥 本周热门 Top 10",
        f"",
        f"| 排名 | 项目 | 累计增长 | 出现天数 |",
        f"|------|------|---------|---------|",
    ]

    for i, (repo, growth) in enumerate(analysis["top_repos"], 1):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT COUNT(DISTINCT snapshot_date) as days
            FROM daily_snapshots
            WHERE repo_id = (SELECT id FROM repos WHERE repo_path = ?)
            AND snapshot_date > date(?, '-7 days')
        """, (repo, end_date.date()))
        days = cursor.fetchone()["days"]
        conn.close()

        repo_name = repo.split("/")[1] if "/" in repo else repo
        lines.append(f"| {i} | [[{repo}]] | +{growth:,} | {days} |")

    lines.extend([
        f"",
        f"---",
        f"",
        f"## 📊 语言分布",
        f"",
    ])

    for lang, count in analysis["language_distribution"]:
        percentage = (count / analysis["data_points"]) * 100
        lines.append(f"- **{lang}**: {count} 次 ({percentage:.1f}%)")

    lines.extend([
        f"",
        f"---",
        f"",
        f"## 🌟 持续热门项目",
        f"",
        f"连续 3+ 天出现在榜单的项目：",
        f"",
    ])

    for repo in analysis["sustained_repos"]:
        repo_name = repo.split("/")[1] if "/" in repo else repo
        growth = analysis.get("top_repos", {}).get(repo, [0])[0]
        lines.append(f"- [[{repo}]] (+{growth:,})")

    lines.extend([
        f"",
        f"---",
        f"",
        f"## 💡 洞察",
        f"",
        f"- 本周最热门的项目是 {analysis['top_repos'][0][0]}",
        f"- 主要语言趋势：{analysis['language_distribution'][0][0]} 占比最高",
        f"- {len(analysis['sustained_repos'])} 个项目持续热门",
        f"",
        f"---",
        f"",
        f"#weekly #report #trending",
    ])

    return "\n".join(lines)


def save_weekly_report(content: str, end_date: datetime):
    """保存周度报告"""
    week_number = end_date.isocalendar()[1]
    year = end_date.year

    output_dir = Path.home() / "2026" / "Daily" / "GitHub-Trending" / "reports"
    output_dir.mkdir(parents=True, exist_ok=True)

    filepath = output_dir / f"weekly-{year}-W{week_number:02d}.md"
    filepath.write_text(content, encoding="utf-8")

    print(f"Weekly report saved to: {filepath}")
    return filepath


def main():
    """主函数"""
    today = datetime.now()

    # 检查是否是周末（适合生成周报）
    is_weekend = today.weekday() >= 5  # 5=Saturday, 6=Sunday

    if is_weekend:
        print(f"\n📊 Generating weekly trend report...\n")

        data = get_weekly_data(today)
        if not data:
            print("No weekly data available.")
            return False

        analysis = analyze_weekly_trends(data, today)
        report = generate_weekly_report(analysis, today)
        filepath = save_weekly_report(report, today)

        print(f"\n✅ Weekly report generated!")
        print(f"   Top repo: {analysis['top_repos'][0][0]} (+{analysis['top_repos'][0][1]:,})")
        print(f"   Sustained: {len(analysis['sustained_repos'])} repos")

        return True
    else:
        print(f"\n⏰ Weekly reports are generated on weekends.")
        print(f"   Today is {today.strftime('%A')}. Come back on Saturday/Sunday!\n")
        return True


if __name__ == "__main__":
    main()
