#!/usr/bin/env python3
"""
Twitter 简报生成器
生成每日 Twitter 发布内容（280 字以内）
"""

from datetime import datetime
from pathlib import Path
from typing import List, Dict, Optional

from github_trending_db import get_db_connection


def fetch_trending_data(date: datetime) -> List[Dict]:
    """获取当日 trending 数据"""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = """
        SELECT r.repo_path, ds.rank, ds.stars_today, r.description
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date = ?
        ORDER BY ds.rank ASC
        LIMIT 10
    """

    cursor.execute(query, (date.date(),))
    results = cursor.fetchall()
    conn.close()

    return [dict(row) for row in results]


def fetch_signals(date: datetime) -> List[Dict]:
    """获取当日信号"""
    signals_file = Path.home() / "2026" / "Daily" / "GitHub-Trending" / "signals" / f"{date.strftime('%Y-%m-%d')}.md"

    if not signals_file.exists():
        return []

    content = signals_file.read_text(encoding="utf-8")

    # 简单解析信号文件
    signals = []
    if "爆发增长" in content:
        signals.append("burst")
    if "持续热门" in content:
        signals.append("sustained")
    if "领域集中" in content:
        signals.append("domain")

    return signals


def generate_simple_brief(trending_data: List[Dict], date: datetime) -> str:
    """生成简版 Twitter 简报"""
    top3 = trending_data[:3]

    lines = [
        f"📊 GitHub Trending Today ({date.strftime('%Y-%m-%d')})",
        f"",
        f"🔥 Top 3:",
    ]

    for i, repo in enumerate(top3, 1):
        repo_name = repo["repo_path"].split("/")[1] if "/" in repo["repo_path"] else repo["repo_path"]
        lines.append(f"{i}. {repo_name} (+{repo['stars_today']:,})")

    # 计算语言分布
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT r.language, COUNT(*) as count
        FROM repos r
        JOIN daily_snapshots ds ON r.id = ds.repo_id
        WHERE ds.snapshot_date = ? AND r.language != '-'
        GROUP BY r.language
        ORDER BY count DESC
    """, (date.date(),))
    lang_stats = cursor.fetchall()
    conn.close()

    if lang_stats:
        lang_summary = ", ".join([f"{row['language']}({row['count']})" for row in lang_stats[:3]])
        lines.extend([
            f"",
            f"💡 Languages: {lang_summary}",
        ])

    lines.extend([
        f"",
        f"#GitHub #Trending"
    ])

    tweet = "\n".join(lines)

    # 确保不超过 280 字
    if len(tweet) > 280:
        # 简化版本
        tweet = f"""📊 GitHub Trending ({date.strftime('%m-%d')})

🔥 Top 3:
1. {top3[0]['repo_path'].split('/')[1]} (+{top3[0]['stars_today']:,})
2. {top3[1]['repo_path'].split('/')[1]} (+{top3[1]['stars_today']:,})
3. {top3[2]['repo_path'].split('/')[1]} (+{top3[2]['stars_today']:,})

#GitHub #Trending"""

    return tweet


def generate_insight_brief(trending_data: List[Dict], signals: List[str], date: datetime) -> str:
    """生成深度版 Twitter 简报（带洞察）"""
    # 检查是否有 AI 相关项目
    ai_repos = [r for r in trending_data if any(kw in r["repo_path"].lower() or (r.get("description") or "").lower() for kw in ["ai", "agent", "claude", "gpt", "llm"])]

    if len(ai_repos) >= 3:
        # AI Coding Agents 专题
        top_ai = ai_repos[0]
        repo_name = top_ai["repo_path"].split("/")[1]

        tweet = f"""🚀 为什么 {repo_name} 今天暴涨 +{top_ai['stars_today']:,}？

开源 AI 编码工具战场已经白热化。今日 Top 10 中，{len(ai_repos)} 个项目与 AI 辅助编程相关：

"""
        for repo in ai_repos[:4]:
            name = repo["repo_path"].split("/")[1]
            tweet += f"- {name}: +{repo['stars_today']:,}\n"

        tweet += f"""
这不是巧合，这是范式转移的信号...

完整分析：github.com/trending

#AI #Coding #GitHubTrending"""
        return tweet

    # 默认深度版
    top1 = trending_data[0]
    repo_name = top1["repo_path"].split("/")[1]

    tweet = f"""🔥 今日榜首：{repo_name}

📈 +{top1['stars_today']:,} stars today
📝 {top1.get('description', 'No description')[:50]}

为什么这个项目如此火爆？可能的原因：
1. 解决了实际问题
2. 社区活跃推广
3. 技术趋势契合

github.com/{top1['repo_path']}

#GitHub #Trending #{repo_name}"""

    return tweet


def generate_thread_starter(trending_data: List[Dict], date: datetime) -> str:
    """生成 Twitter Thread 开头"""
    top1 = trending_data[0]
    repo_name = top1["repo_path"].split("/")[1]

    return f"""🧵 我在研究 GitHub Trending 时发现了一个有趣的趋势...

今天最热门的项目是 {repo_name}，单日增长 +{top1['stars_today']:,} stars 🚀

让我来分析一下为什么这个项目如此受欢迎 🧵

#GitHub #Trending #OpenSource"""


def save_twitter_brief(briefs: Dict[str, str], date: datetime):
    """保存 Twitter 简报到文件"""
    output_dir = Path.home() / "2026" / "Daily" / "Twitter-Drafts"
    output_dir.mkdir(parents=True, exist_ok=True)

    filepath = output_dir / f"{date.strftime('%Y-%m-%d')}.md"

    lines = [
        f"# Twitter Drafts - {date.strftime('%Y-%m-%d')}",
        f"",
        f"选择一个模板发布到 Twitter：",
        f"",
        f"---",
        f"",
        f"## 1. 简版推文",
        f"",
        f"```",
        f"{briefs.get('simple', '')}",
        f"```",
        f"",
        f"---",
        f"",
        f"## 2. 深度推文（带洞察）",
        f"",
        f"```",
        f"{briefs.get('insight', '')}",
        f"```",
        f"",
        f"---",
        f"",
        f"## 3. Thread 开头",
        f"",
        f"```",
        f"{briefs.get('thread', '')}",
        f"```",
        f"",
        f"---",
        f"",
        f"#twitter #draft",
    ]

    content = "\n".join(lines)
    filepath.write_text(content, encoding="utf-8")

    print(f"Twitter drafts saved to: {filepath}")
    return filepath


def main():
    """主函数"""
    today = datetime.now()
    print(f"\n🐦 Generating Twitter briefs for {today.strftime('%Y-%m-%d')}...\n")

    # 获取数据
    trending_data = fetch_trending_data(today)
    signals = fetch_signals(today)

    if not trending_data:
        print("No trending data available.")
        return False

    # 生成各种简报
    briefs = {
        "simple": generate_simple_brief(trending_data, today),
        "insight": generate_insight_brief(trending_data, signals, today),
        "thread": generate_thread_starter(trending_data, today),
    }

    # 保存到文件
    save_twitter_brief(briefs, today)

    # 显示预览
    print(f"\n✅ Generated 3 Twitter brief variants:\n")
    print(f"【简版】({len(briefs['simple'])} chars)")
    print(f"{briefs['simple']}\n")
    print(f"【深度版】({len(briefs['insight'])} chars)")
    print(f"{briefs['insight']}\n")

    return True


if __name__ == "__main__":
    main()
