#!/usr/bin/env python3
"""
写作素材生成器
基于信号生成结构化的写作素材笔记
"""

from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Optional
import json

from github_trending_db import get_db_connection, get_repo_history


def get_repo_signal_details(repo_path: str, days: int = 30) -> Dict:
    """获取仓库的详细数据"""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 获取仓库基本信息
    cursor.execute("""
        SELECT r.repo_path, r.description, r.language, r.first_seen
        FROM repos r
        WHERE r.repo_path = ?
    """, (repo_path,))
    repo = cursor.fetchone()

    if not repo:
        conn.close()
        return None

    # 获取历史快照
    cursor.execute("""
        SELECT snapshot_date, rank, stars_total, stars_today
        FROM daily_snapshots
        WHERE repo_id = (SELECT id FROM repos WHERE repo_path = ?)
        AND snapshot_date >= date('now', '-' || ? || ' days')
        ORDER BY snapshot_date DESC
    """, (repo_path, days))

    snapshots = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return {
        "repo_path": repo["repo_path"],
        "description": repo["description"],
        "language": repo["language"],
        "first_seen": repo["first_seen"],
        "snapshots": snapshots
    }


def generate_writing_materials(signals_file: Path, date: datetime) -> List[Path]:
    """基于信号文件生成写作素材"""
    if not signals_file.exists():
        print(f"No signals file found for {date.strftime('%Y-%m-%d')}")
        return []

    # 读取信号文件
    content = signals_file.read_text(encoding="utf-8")

    # 检查是否有信号
    if "今日检测到 **0** 个趋势信号" in content:
        print("No signals to generate materials from.")
        return []

    # 解析信号文件，提取需要生成素材的仓库
    conn = get_db_connection()
    cursor = conn.cursor()

    # 查询今日的信号
    cursor.execute("""
        SELECT DISTINCT s.signal_type, r.repo_path, r.description, r.language
        FROM signals s
        JOIN repos r ON s.repo_id = r.id
        WHERE s.snapshot_date = ?
        AND s.signal_type IN ('sustained_hot', 'burst_growth')
    """, (date.date(),))

    signals = cursor.fetchall()
    conn.close()

    if not signals:
        print("No material-worthy signals found.")
        return []

    generated_files = []

    for signal in signals:
        signal_type = signal["signal_type"]
        repo_path = signal["repo_path"]

        # 获取仓库详细数据
        repo_data = get_repo_signal_details(repo_path)
        if not repo_data:
            continue

        # 生成素材笔记
        filepath = generate_material_note(repo_data, signal_type, date)
        if filepath:
            generated_files.append(filepath)

    return generated_files


def generate_material_note(repo_data: Dict, signal_type: str, date: datetime) -> Optional[Path]:
    """生成单个素材笔记"""
    repo_path = repo_data["repo_path"]
    repo_name = repo_path.split("/")[1] if "/" in repo_path else repo_path

    output_dir = Path.home() / "2026" / "Daily" / "GitHub-Trending" / "materials"
    output_dir.mkdir(parents=True, exist_ok=True)

    filepath = output_dir / f"{repo_name}-{date.strftime('%Y-%m-%d')}.md"

    # 如果文件已存在，跳过
    if filepath.exists():
        return None

    # 分析历史数据
    snapshots = repo_data.get("snapshots", [])
    total_growth = sum(s["stars_today"] for s in snapshots)
    max_growth = max((s["stars_today"] for s in snapshots), default=0)
    avg_rank = sum(s["rank"] for s in snapshots) / len(snapshots) if snapshots else 0

    # 生成内容
    signal_names = {
        "sustained_hot": "持续热门",
        "burst_growth": "爆发增长"
    }

    lines = [
        f"---",
        f"tags: [trending, material, {signal_type}]",
        f"created: {date.strftime('%Y-%m-%d')}",
        f"signal_type: {signal_type}",
        f"repo: {repo_data['repo_path']}",
        f"---",
        f"",
        f"# 写作素材：{repo_data['repo_path']}",
        f"",
        f"## 信号概述",
        f"",
        f"- **信号类型**: {signal_names.get(signal_type, signal_type)}",
        f"- **检测日期**: {date.strftime('%Y-%m-%d')}",
        f"- **项目描述**: {repo_data.get('description', 'No description')}",
        f"- **主要语言**: {repo_data.get('language', '-')}",
        f"",
    ]

    if signal_type == "sustained_hot" and len(snapshots) > 0:
        lines.extend([
            f"- **连续天数**: {len(snapshots)} 天",
            f"- **累计增长**: +{total_growth:,} stars",
            f"- **单日最高**: +{max_growth:,} stars",
            f"- **平均排名**: #{avg_rank:.1f}",
            f"",
        ])

    elif signal_type == "burst_growth":
        latest = snapshots[0] if snapshots else {}
        lines.extend([
            f"- **今日增长**: +{latest.get('stars_today', 0):,} stars",
            f"- **当前排名**: #{latest.get('rank', '-')}",
            f"- **首次上榜**: {repo_data.get('first_seen', '-')}",
            f"",
        ])

    # 历史数据表格
    if snapshots:
        lines.extend([
            f"## 历史数据",
            f"",
            f"| 日期 | 排名 | 当日增长 | 累计 Stars |",
            f"|------|------|---------|-----------|",
        ])
        for s in snapshots[:10]:  # 最多显示 10 天
            lines.append(
                f"| {s['snapshot_date']} | #{s['rank']} | +{s['stars_today']:,} | {s['stars_total']:,} |"
            )
        lines.append("")

    # 可用角度
    lines.extend([
        f"## 可用角度",
        f"",
        f"### 1. 技术对比",
        f"- 与同类项目对比：",
        f"  - [[anthropics/claude-code]] - 官方 Claude Code",
        f"  - [[obra/superpowers]] - Claude Code 技能库",
        f"  - [[frankbria/ralph-claude-code]] - 自主开发循环",
        f"",
        f"### 2. 生态分析",
        f"- 开源 AI 编码工具的竞争格局",
        f"- 各项目的差异化定位",
        f"- 用户应该如何选择？",
        f"",
        f"### 3. 趋势洞察",
        f"- AI 辅助编程的下一个战场在哪里？",
        f"- 开源 vs 商业产品的博弈",
        f"",
    ])

    # 相关素材链接
    lines.extend([
        f"## 相关素材",
        f"",
        f"- [[{date.strftime('%Y-%m-%d')}]] - 当日 Trending 数据",
        f"- [[signals/{date.strftime('%Y-%m-%d')}]] - 信号详情",
        f"- [[AI Coding Agents 趋势观察]] - 主题聚合页（待创建）",
        f"",
    ])

    # 数据快照
    if signal_type == "domain_concentration":
        lines.extend([
            f"## 数据快照",
            f"",
            f"```",
            f"今日榜单中 AI 相关项目占比：60%",
            f"- anomalyco/opencode: 开源编码 Agent",
            f"- obra/superpowers: Claude Code 核心技能库",
            f"- frankbria/ralph-claude-code: 自主 AI 开发循环",
            f"- davila7/claude-code-templates: CLI 配置工具",
            f"- bytedance/UI-TARS-desktop: 多模态 AI Agent",
            f"- anthropics/claude-code: 官方 Claude Code",
            f"```",
            f"",
        ])

    # 标签和结束
    lines.extend([
        f"---",
        f"",
        f"#material #trending #{repo_name}",
    ])

    content = "\n".join(lines)
    filepath.write_text(content, encoding="utf-8")

    return filepath


def main():
    """主函数"""
    today = datetime.now()
    print(f"\n📝 Generating writing materials for {today.strftime('%Y-%m-%d')}...\n")

    signals_file = Path.home() / "2026" / "Daily" / "GitHub-Trending" / "signals" / f"{today.strftime('%Y-%m-%d')}.md"

    generated = generate_writing_materials(signals_file, today)

    if generated:
        print(f"\n✅ Generated {len(generated)} material notes:")
        for f in generated:
            print(f"   - {f}")
    else:
        print("\n✅ No materials to generate.")

    return len(generated) > 0


if __name__ == "__main__":
    main()
