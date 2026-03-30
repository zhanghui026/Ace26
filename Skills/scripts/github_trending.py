#!/usr/bin/env python3
"""
GitHub Trending Top 10 Tracker
自动获取 GitHub Trending (多语言/多时间维度) 并保存到 Obsidian + SQLite
增强版: 包含分类分析、关注度评级、总结简报
"""

import os
import requests
from bs4 import BeautifulSoup
from datetime import datetime
from pathlib import Path
import re
import time
import sys
from collections import Counter

# 导入数据库模块
from github_trending_db import init_schema, upsert_repo, insert_snapshot, DATABASE_PATH

# 配置
OBSIDIAN_PATH = Path.home() / "2026" / "Daily" / "GitHub-Trending"
WEEKDAYS_CN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

# 关键词分类映射
CATEGORY_KEYWORDS = {
    "🤖 AI & LLM": ["llm", "gpt", "transformer", "diffusion", "rag", "agent", "copilot", "ai", "artificial intelligence", "deepseek", "qwen", "llama", "inference", "model", "chatbot", "vision", "yolo"],
    "🌐 Web Dev": ["react", "vue", "nextjs", "frontend", "css", "html", "web", "browser", "javascript", "typescript", "ui", "framework", "component"],
    "🏗️ Infra & DevOps": ["docker", "kubernetes", "k8s", "cloud", "aws", "terraform", "devops", "server", "linux", "container", "monitoring", "proxy"],
    "🔗 Blockchain": ["blockchain", "web3", "crypto", "ethereum", "bitcoin", "solana", "wallet", "contract", "chain"],
    "🛠️ Developer Tools": ["cli", "terminal", "editor", "ide", "utility", "productivity", "bundler", "compiler", "debugger", "git"],
    "🛡️ Security": ["security", "hack", "penetration", "vulnerability", "exploit", "auth", "login"],
    "📊 Data & Analytics": ["database", "sql", "analytics", "visualization", "data", "pipeline", "etl", "pandas", "dataframe"],
    "📚 Education": ["course", "book", "tutorial", "awesome", "roadmap", "learn", "collection", "interview"],
    "📱 Mobile": ["android", "ios", "flutter", "react native", "swift", "kotlin", "mobile"],
    "🖥️ OS & System": ["kernel", "driver", "system", "windows", "macos", "emulator", "bootloader"]
}

# 定义数据源
TRENDING_SOURCES = [
    {
        "key": "daily",
        "title": "🔥 Overall Daily",
        "url": "https://github.com/trending?since=daily",
        "save_to_db": True
    },
    {
        "key": "python",
        "title": "🐍 Python Daily",
        "url": "https://github.com/trending/python?since=daily",
        "save_to_db": True
    },
    {
        "key": "shell",
        "title": "🐚 Shell Daily",
        "url": "https://github.com/trending/shell?since=daily",
        "save_to_db": True
    },
    {
        "key": "rust",
        "title": "🦀 Rust Daily",
        "url": "https://github.com/trending/rust?since=daily",
        "save_to_db": True
    },
    {
        "key": "zig",
        "title": "⚡ Zig Daily",
        "url": "https://github.com/trending/zig?since=daily",
        "save_to_db": True
    },
    {
        "key": "typescript",
        "title": "📘 TypeScript Daily",
        "url": "https://github.com/trending/typescript?since=daily",
        "save_to_db": True
    },
    {
        "key": "chinese",
        "title": "🇨🇳 Chinese Daily",
        "url": "https://github.com/trending?since=daily&spoken_language_code=zh",
        "save_to_db": True
    },
    {
        "key": "english",
        "title": "🇺🇸 English Daily",
        "url": "https://github.com/trending?since=daily&spoken_language_code=en",
        "save_to_db": True
    },
    {
        "key": "weekly",
        "title": "📅 Overall Weekly",
        "url": "https://github.com/trending?since=weekly",
        "save_to_db": False
    },
    {
        "key": "monthly",
        "title": "🗓️ Overall Monthly",
        "url": "https://github.com/trending?since=monthly",
        "save_to_db": False
    }
]

def fetch_trending(url):
    """获取 GitHub Trending 页面"""
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    print(f"Fetching {url}...")
    response = requests.get(url, headers=headers, timeout=30)
    response.raise_for_status()
    return response.text

def analyze_category(text):
    """根据描述文本分析分类"""
    text = text.lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in text for kw in keywords):
            return category
    return "📦 Other"

def calculate_attention_level(growth, stars):
    """计算关注度等级"""
    try:
        g = int(str(growth).replace(',', ''))
        s = int(str(stars).replace(',', ''))
    except:
        return ""

    if g > 2000:
        return "🔥🔥🔥"
    elif g > 1000:
        return "🔥🔥"
    elif g > 500:
        return "🔥"
    elif g > 200:
        return "👀"
    else:
        return ""

def parse_trending(html):
    """解析 Trending 页面，提取 Top 10"""
    soup = BeautifulSoup(html, "html.parser")
    repos = []

    articles = soup.select("article.Box-row")[:10]  # 只取前10

    for rank, article in enumerate(articles, start=1):
        # 仓库名
        h2 = article.select_one("h2 a")
        if h2:
            repo_path = h2.get("href", "").strip("/")
        else:
            continue

        # 描述 (保留完整描述，不截断)
        desc_elem = article.select_one("p")
        description = desc_elem.get_text(strip=True) if desc_elem else "No description"
        short_desc = description  # 不再截断

        # 语言
        lang_elem = article.select_one("[itemprop='programmingLanguage']")
        language = lang_elem.get_text(strip=True) if lang_elem else "-"

        # Stars 总数
        stars_elem = article.select_one("a[href$='/stargazers']")
        stars = stars_elem.get_text(strip=True).replace(",", "") if stars_elem else "0"

        # 周期增量
        today_elem = article.select_one("span.d-inline-block.float-sm-right")
        growth = "0"
        if today_elem:
            today_text = today_elem.get_text(strip=True)
            match = re.search(r"([\d,]+)", today_text)
            if match:
                growth = match.group(1).replace(",", "")

        # 分析
        category = analyze_category(description + " " + repo_path)
        attention = calculate_attention_level(growth, stars)

        repos.append({
            "repo": repo_path,
            "description": short_desc,
            "full_description": description,
            "language": language,
            "stars": stars,
            "growth": growth,
            "rank": rank,
            "category": category,
            "attention": attention
        })

    return repos

def generate_summary(all_data):
    """生成总体分析摘要"""
    total_repos = 0
    categories = Counter()
    top_growth_repos = []

    # 聚合所有 daily 数据
    for key, repos in all_data.items():
        if "daily" in key or key == "daily": # 包含所有 daily 源
            for repo in repos:
                categories[repo['category']] += 1
                try:
                    g = int(repo['growth'].replace(',', ''))
                    top_growth_repos.append((g, repo))
                except:
                    pass
                total_repos += 1

    # 获取 Top 3 热门方向
    top_categories = categories.most_common(3)

    # 获取增长最快的 Top 3 项目
    top_growth_repos.sort(key=lambda x: x[0], reverse=True)
    top_growth = [r[1] for r in top_growth_repos[:3]]

    # 避免重复 (如果同一个项目在不同列表出现)
    unique_top_growth = []
    seen = set()
    for r in top_growth:
        if r['repo'] not in seen:
            unique_top_growth.append(r)
            seen.add(r['repo'])

    lines = [
        f"## 📝 Daily Summary",
        f"",
        f"- **主要趋势方向**: " + ", ".join([f"{c[0]} ({c[1]})" for c in top_categories]),
        f"- **今日关注焦点**: {unique_top_growth[0]['repo']} (+{unique_top_growth[0]['growth']})",
        f"- **数据概览**: 追踪 {len(all_data)} 个维度，共分析 {total_repos} 个项目",
        f""
    ]
    return lines

def generate_markdown(all_data, date):
    """生成综合 Markdown 内容"""
    weekday = WEEKDAYS_CN[date.weekday()]

    lines = [
        f"---",
        f"created: {date.strftime('%Y-%m-%d')}",
        f"tags: [github, trending]",
        f"---",
        f"",
        f"# GitHub Trending Report",
        f"",
        f"> **Date:** {date.strftime('%Y-%m-%d')} ({weekday})",
        f""
    ]

    # 1. 插入分析摘要
    lines.extend(generate_summary(all_data))

    # 2. 概览：Overall Daily Top 3
    daily_data = all_data.get('daily', [])
    if daily_data:
        top3 = daily_data[:3]
        lines.extend([
            f"## 🏆 Daily Highlights",
            f"",
            f"| # | Attention | Repository | Growth | Category | Description (EN) |",
            f"|---|-----------|------------|--------|----------|------------------|",
        ])
        for repo in top3:
            repo_link = f"[{repo['repo']}](https://github.com/{repo['repo']})"
            lines.append(f"| {repo['rank']} | {repo['attention']} | {repo_link} | +{repo['growth']} | {repo['category']} | {repo['description']} |")
        lines.append("")

    # 3. 遍历所有源生成部分
    for source in TRENDING_SOURCES:
        key = source['key']
        title = source['title']
        repos = all_data.get(key, [])

        if not repos:
            continue

        lines.extend([
            f"---",
            f"",
            f"## {title}",
            f"",
            # 增加 Category 和 Attention 列，Description 改为 (EN) 提示暂无中文翻译
            f"| # | Attn | Repository | Lang | Stars | Growth | Category | Description (EN) |",
            f"|---|---|------------|------|-------|--------|----------|------------------|",
        ])

        for repo in repos:
            repo_link = f"[{repo['repo']}](https://github.com/{repo['repo']})"
            lines.append(
                f"| {repo['rank']} | {repo['attention']} | {repo_link} | {repo['language']} | {repo['stars']} | +{repo['growth']} | {repo['category']} | {repo['description']} |"
            )
        lines.append("")

    lines.extend([
        f"---",
        f"#github #trending #report",
    ])

    return "\n".join(lines)

def save_to_obsidian(content, date):
    """保存到 Obsidian"""
    OBSIDIAN_PATH.mkdir(parents=True, exist_ok=True)
    filepath = OBSIDIAN_PATH / f"{date.strftime('%Y-%m-%d')}.md"
    filepath.write_text(content, encoding="utf-8")
    print(f"Saved report to: {filepath}")
    return filepath

def save_to_database(repos, date):
    """保存数据到 SQLite 数据库"""
    # 确保数据库已初始化
    init_schema()

    saved_count = 0
    for repo_data in repos:
        try:
            # 插入或更新仓库信息
            repo_id = upsert_repo({
                'repo': repo_data['repo'],
                'description': repo_data['full_description'], # 保存完整描述
                'language': repo_data['language'],
                'first_seen': date.date()
            })

            # 插入每日快照
            snapshot_id = insert_snapshot(repo_id, {
                'rank': repo_data['rank'],
                'stars': repo_data['stars'],
                'today': repo_data['growth']
            }, date)

            if snapshot_id > 0:
                saved_count += 1

        except Exception as e:
            print(f"Error saving {repo_data['repo']}: {e}")

    return saved_count

def main():
    """主函数"""
    today = datetime.now()
    print(f"Starting GitHub Trending fetch for {today.strftime('%Y-%m-%d')}...")

    # 初始化数据库
    init_schema()

    all_data = {}

    # 遍历所有源
    for source in TRENDING_SOURCES:
        key = source['key']
        url = source['url']
        save_db = source['save_to_db']

        try:
            html = fetch_trending(url)
            repos = parse_trending(html)

            if repos:
                all_data[key] = repos
                print(f"  ✅ {key}: Found {len(repos)} repos")

                if save_db:
                    count = save_to_database(repos, today)
                    # print(f"     Saved {count} records to DB")
            else:
                print(f"  ⚠️ {key}: No repos found")

            time.sleep(1)

        except requests.RequestException as e:
            print(f"  ❌ {key} Error: {e}")
        except Exception as e:
            print(f"  ❌ {key} Unexpected Error: {e}")

    if not all_data:
        print("No data fetched from any source!")
        return

    # 生成并保存 Markdown
    try:
        markdown = generate_markdown(all_data, today)
        filepath = save_to_obsidian(markdown, today)
        print(f"Done! Report generated at: {filepath}")
    except Exception as e:
        print(f"Error generating/saving markdown: {e}")

# 本地仓库同步配置
LOCAL_REPO_BASE = Path.home() / "workspace" / "github"


def sync_local_repo(owner: str, repo: str) -> Path:
    """
    同步本地仓库: 存在则 pull，不存在则 shallow clone
    """
    repo_path = LOCAL_REPO_BASE / owner / repo
    
    if repo_path.exists():
        print(f"  📦 已存在: {owner}/{repo} → 拉取最新...")
        result = os.system(f"cd {repo_path} && git pull --ff-only")
        if result != 0:
            print(f"  ⚠️ pull 失败，尝试 rebase...")
            os.system(f"cd {repo_path} && git fetch origin && git rebase")
    else:
        print(f"  ⬇️ 克隆: {owner}/{repo}...")
        os.makedirs(repo_path.parent, exist_ok=True)
        result = os.system(f"git clone --depth 1 https://github.com/{owner}/{repo}.git {repo_path}")
        if result != 0:
            print(f"  ❌ 克隆失败")
            return None
    
    return repo_path if repo_path.exists() else None


def sync_repos_from_trending(trending_file: Path, limit: int = 3) -> list:
    """
    从 Trending 文件中提取热门项目并同步到本地
    """
    import yaml
    
    content = trending_file.read_text()
    # 提取 repo 链接
    repos = []
    for match in re.findall(r'\[([^\]]+)\]\(https://github\.com/([^)]+)\)', content):
        repo_name = match[1]  # owner/repo
        owner = repo_name.split('/')[0]
        repo = repo_name.split('/')[1]
        repos.append((owner, repo))
        if len(repos) >= limit:
            break
    
    synced = []
    for owner, repo in repos:
        path = sync_local_repo(owner, repo)
        if path:
            synced.append((owner, repo, path))
    
    return synced


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--sync":
        # 同步模式: --sync owner/repo [owner/repo ...]
        if len(sys.argv) < 2:
            print("Usage: python github_trending.py --sync owner/repo [owner/repo ...]")
            sys.exit(1)
        
        for arg in sys.argv[2:]:
            if '/' in arg:
                owner, repo = arg.split('/', 1)
                sync_local_repo(owner, repo)
            else:
                print(f"  ⚠️ 跳过无效格式: {arg}")
    
    elif len(sys.argv) > 1 and sys.argv[1] == "--sync-today":
        # 同步今日 Trending Top 3
        today = datetime.now().strftime("%Y-%m-%d")
        trending_file = OBSIDIAN_PATH / f"{today}.md"
        
        if trending_file.exists():
            print(f"从 {trending_file} 同步 Top 3 项目...")
            synced = sync_repos_from_trending(trending_file, limit=3)
            print(f"\n✅ 已同步 {len(synced)} 个项目到 ~/workspace/github/")
        else:
            print(f"❌ 今日 Trending 文件不存在: {trending_file}")
            print("请先运行 python github_trending.py 获取数据")
    
    else:
        main()
