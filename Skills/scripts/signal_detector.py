#!/usr/bin/env python3
"""
信号检测器
检测持续热门、爆发增长、领域集中等趋势信号
"""

from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Optional
import json

from github_trending_db import (
    get_db_connection,
    insert_signal,
    get_date_range_data
)

# 配置
SIGNAL_THRESHOLDS = {
    "sustained_days": 3,       # 持续热门天数
    "burst_growth": 1000,      # 爆发增长阈值
    "domain_concentration": 0.3  # 领域集中度 (30%)
}

# 领域关键词映射（用于检测领域集中）
DOMAIN_KEYWORDS = {
    "ai-coding": ["agent", "claude", "gpt", "ai", "llm", "copilot", "coding assistant"],
    "rust": ["rust", "cargo"],
    "web3": ["web3", "blockchain", "crypto", "ethereum", "solana"],
    "frontend": ["react", "vue", "angular", "frontend", "ui"],
    "devops": ["kubernetes", "docker", "devops", "ci/cd"],
}


def detect_sustained_trending(date: datetime) -> List[Dict]:
    """检测持续热门的仓库"""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 查询过去 N 天内连续出现的仓库
    min_days = SIGNAL_THRESHOLDS["sustained_days"]
    start_date = date - timedelta(days=min_days * 2)  # 扩大范围以确保有足够数据

    query = """
        SELECT r.repo_path, r.description, r.language,
               COUNT(DISTINCT ds.snapshot_date) as days_seen,
               SUM(ds.stars_today) as total_growth,
               MAX(ds.stars_today) as max_daily_growth
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date BETWEEN ? AND ?
        GROUP BY r.id
        HAVING days_seen >= ?
        ORDER BY total_growth DESC
    """

    cursor.execute(query, (start_date.date(), date.date(), min_days))
    results = cursor.fetchall()
    conn.close()

    signals = []
    for row in results:
        signals.append({
            "type": "sustained_hot",
            "repo_path": row["repo_path"],
            "consecutive_days": row["days_seen"],
            "total_growth": row["total_growth"],
            "max_daily_growth": row["max_daily_growth"],
            "description": row["description"],
            "language": row["language"]
        })

    return signals


def detect_burst_growth(date: datetime) -> List[Dict]:
    """检测爆发式增长的仓库"""
    conn = get_db_connection()
    cursor = conn.cursor()

    threshold = SIGNAL_THRESHOLDS["burst_growth"]

    query = """
        SELECT r.repo_path, r.description, r.language,
               ds.stars_today, ds.rank, r.first_seen
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date = ?
        AND CAST(ds.stars_today AS INTEGER) > ?
        ORDER BY ds.stars_today DESC
    """

    cursor.execute(query, (date.date(), threshold))
    results = cursor.fetchall()
    conn.close()

    signals = []
    for row in results:
        # 判断是否是"新秀"（首次出现）
        is_newcomer = (row["first_seen"] == date.date())

        signals.append({
            "type": "burst_growth",
            "repo_path": row["repo_path"],
            "stars_today": row["stars_today"],
            "rank": row["rank"],
            "is_newcomer": is_newcomer,
            "description": row["description"],
            "language": row["language"]
        })

    return signals


def detect_domain_concentration(date: datetime) -> List[Dict]:
    """检测领域集中（同类型项目占比过高）"""
    threshold = SIGNAL_THRESHOLDS["domain_concentration"]
    data = get_date_range_data(date - timedelta(days=1), date)

    # 统计各领域
    domain_counts = {domain: 0 for domain in DOMAIN_KEYWORDS}
    total_repos = len(data)

    if total_repos == 0:
        return []

    for item in data:
        repo_path = item["repo_path"].lower()
        description = item.get("description", "").lower()

        for domain, keywords in DOMAIN_KEYWORDS.items():
            if any(keyword in repo_path or keyword in description for keyword in keywords):
                domain_counts[domain] += 1
                break

    # 检测是否超过阈值
    signals = []
    for domain, count in domain_counts.items():
        concentration = count / total_repos
        if concentration >= threshold and count >= 2:  # 至少 2 个项目
            # 找出该领域的项目
            domain_repos = []
            for item in data:
                repo_path = item["repo_path"].lower()
                description = item.get("description", "").lower()
                keywords = DOMAIN_KEYWORDS[domain]
                if any(keyword in repo_path or keyword in description for keyword in keywords):
                    domain_repos.append(item["repo_path"])

            signals.append({
                "type": "domain_concentration",
                "domain": domain,
                "count": count,
                "concentration": round(concentration * 100, 1),
                "repos": domain_repos
            })

    return signals


def save_signals_to_markdown(signals: List[Dict], date: datetime):
    """保存信号到 Markdown 文件"""
    if not signals:
        print("No signals detected today.")
        return

    output_dir = Path.home() / "2026" / "Daily" / "GitHub-Trending" / "signals"
    output_dir.mkdir(parents=True, exist_ok=True)

    filepath = output_dir / f"{date.strftime('%Y-%m-%d')}.md"

    lines = [
        f"# Trending Signals - {date.strftime('%Y-%m-%d')}",
        f"",
        f"**检测时间**: {date.strftime('%Y-%m-%d %H:%M')}",
        f"",
        f"## 信号概览",
        f"",
        f"今日检测到 **{len(signals)}** 个趋势信号：",
        f"",
    ]

    # 按类型分组
    by_type = {}
    for signal in signals:
        signal_type = signal["type"]
        if signal_type not in by_type:
            by_type[signal_type] = []
        by_type[signal_type].append(signal)

    # 生成各类型的信号
    type_names = {
        "sustained_hot": "🔥 持续热门",
        "burst_growth": "🚀 爆发增长",
        "domain_concentration": "📊 领域集中"
    }

    for signal_type, type_signals in by_type.items():
        lines.extend([
            f"",
            f"## {type_names.get(signal_type, signal_type)}",
            f"",
        ])

        for signal in type_signals:
            if signal_type == "sustained_hot":
                lines.extend([
                    f"### [[{signal['repo_path']}]]",
                    f"",
                    f"- **连续天数**: {signal['consecutive_days']} 天",
                    f"- **累计增长**: +{signal['total_growth']:,} stars",
                    f"- **单日最高**: +{signal['max_daily_growth']:,}",
                    f"- **描述**: {signal['description']}",
                    f"",
                ])
            elif signal_type == "burst_growth":
                newcomer_badge = " 🆕" if signal.get("is_newcomer") else ""
                lines.extend([
                    f"### [[{signal['repo_path']}]]{newcomer_badge}",
                    f"",
                    f"- **今日增长**: +{signal['stars_today']:,} stars",
                    f"- **当前排名**: #{signal['rank']}",
                    f"- **描述**: {signal['description']}",
                    f"",
                ])
            elif signal_type == "domain_concentration":
                lines.extend([
                    f"### {signal['domain'].replace('-', ' ').title()} 领域",
                    f"",
                    f"- **项目数量**: {signal['count']}",
                    f"- **占比**: {signal['concentration']}%",
                    f"- **项目列表**:",
                ])
                for repo in signal['repos']:
                    lines.append(f"  - [[{repo}]]")
                lines.append("")

    lines.extend([
        f"---",
        f"",
        f"#signal #trending",
    ])

    content = "\n".join(lines)
    filepath.write_text(content, encoding="utf-8")
    print(f"Signals saved to: {filepath}")


def main():
    """主函数"""
    today = datetime.now()
    print(f"\n🔍 Detecting trend signals for {today.strftime('%Y-%m-%d')}...\n")

    all_signals = []

    # 1. 检测持续热门
    print("Checking for sustained trending...")
    sustained = detect_sustained_trending(today)
    print(f"  Found {len(sustained)} sustained trending repos")
    all_signals.extend(sustained)

    # 2. 检测爆发增长
    print("Checking for burst growth...")
    burst = detect_burst_growth(today)
    print(f"  Found {len(burst)} burst growth repos")
    all_signals.extend(burst)

    # 3. 检测领域集中
    print("Checking for domain concentration...")
    concentration = detect_domain_concentration(today)
    print(f"  Found {len(concentration)} domain concentrations")
    all_signals.extend(concentration)

    # 4. 保存到数据库
    for signal in all_signals:
        repo_id = None
        if "repo_path" in signal:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT id FROM repos WHERE repo_path = ?", (signal["repo_path"],))
            row = cursor.fetchone()
            if row:
                repo_id = row["id"]
            conn.close()

        insert_signal(signal["type"], repo_id, today, signal)

    # 5. 保存到 Markdown
    save_signals_to_markdown(all_signals, today)

    print(f"\n✅ Signal detection complete. Total signals: {len(all_signals)}")
    return len(all_signals) > 0


if __name__ == "__main__":
    main()
