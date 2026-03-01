#!/usr/bin/env python3
"""
GitHub Trending Enhanced Workflow
主工作流编排：抓取 → 分析 → 生成素材 → 输出
"""

from datetime import datetime
from pathlib import Path
import subprocess
import sys

# 导入各模块
from github_trending_db import get_db_connection, init_schema
from github_trending import main as run_trending_scraper


def run_step(step_name: str, script_path: str = None, function=None) -> bool:
    """运行工作流步骤"""
    print(f"\n{'='*60}")
    print(f"🔄 Running: {step_name}")
    print('='*60)

    try:
        if function:
            result = function()
            return result is not False
        elif script_path:
            result = subprocess.run(
                [sys.executable, script_path],
                capture_output=False,
                text=True
            )
            return result.returncode == 0
        return True
    except Exception as e:
        print(f"❌ Error in {step_name}: {e}")
        return False


def main():
    """主工作流"""
    start_time = datetime.now()
    print(f"\n🚀 GitHub Trending Enhanced Workflow")
    print(f"📅 {start_time.strftime('%Y-%m-%d %H:%M:%S')}\n")

    results = {}

    # Step 1: 抓取数据并保存到数据库
    results['scrape'] = run_step(
        "Step 1: 抓取 GitHub Trending 数据",
        function=run_trending_scraper
    )

    # Step 2: 信号检测 (待实现)
    results['signals'] = run_step(
        "Step 2: 检测趋势信号",
        script_path=str(Path(__file__).parent / "signal_detector.py")
    )

    # Step 3: 生成写作素材 (待实现)
    results['materials'] = run_step(
        "Step 3: 生成写作素材",
        script_path=str(Path(__file__).parent / "material_generator.py")
    )

    # Step 4: 生成 Twitter 简报 (待实现)
    results['twitter'] = run_step(
        "Step 4: 生成 Twitter 简报",
        script_path=str(Path(__file__).parent / "twitter_brief.py")
    )

    # Step 5: 趋势回顾报告 (仅周末)
    is_weekend = start_time.weekday() >= 5
    if is_weekend:
        results['report'] = run_step(
            "Step 5: 生成趋势回顾报告",
            script_path=str(Path(__file__).parent / "trend_report.py")
        )
    else:
        results['report'] = True  # 跳过，标记为成功

    # 汇总结果
    print(f"\n{'='*60}")
    print("📊 Workflow Summary")
    print('='*60)

    for step, success in results.items():
        status = "✅" if success else "❌"
        print(f"{status} {step}")

    elapsed = (datetime.now() - start_time).total_seconds()
    print(f"\n⏱️  Total time: {elapsed:.2f} seconds")

    return all(results.values())


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
