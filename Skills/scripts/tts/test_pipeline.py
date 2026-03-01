#!/usr/bin/env python3
"""
端到端测试：文本预处理 → edge-tts 生成 → 音频拼接
"""

import logging
import shutil
import time
from datetime import datetime
from pathlib import Path

from text_processor import preprocess_text, smart_segment
from tts_edge import generate_segments, DEFAULT_VOICE
from audio_merger import merge_audio_files

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def test_full_pipeline():
    """完整流水线测试"""

    # 测试文本（模拟小说片段）
    test_text = """
    2026年1月18日，张明站在窗前，望着外面的城市。
    他刚刚完成了一个重要的项目，花费了整整三个月的时间。
    这个项目涉及到人工智能和语音合成技术，是公司今年最重要的产品。

    "终于完成了。"他轻声说道，脸上露出了欣慰的笑容。

    窗外的阳光透过玻璃照进来，给房间镀上了一层金色。
    张明转身走向书桌，拿起那杯已经凉了的咖啡，喝了一口。
    咖啡的苦涩让他清醒了许多，他开始思考接下来的计划。

    手机响了，是老板打来的电话。
    "张明，项目完成得很好，客户非常满意。下周一来我办公室，我们讨论一下你的晋升事宜。"
    挂断电话后，张明的心情更加愉悦了。
    """

    print("=" * 60)
    print("TTS 流水线端到端测试")
    print("=" * 60)

    start_time = time.time()

    # Step 1: 文本预处理
    print("\n[1/4] 文本预处理...")
    processed = preprocess_text(test_text)
    print(f"  原文字数: {len(test_text)}")
    print(f"  处理后字数: {len(processed)}")
    print(f"  预览: {processed[:100]}...")

    # Step 2: 智能分段
    print("\n[2/4] 智能分段...")
    segments = smart_segment(processed, min_chars=50, max_chars=150)
    print(f"  分段数量: {len(segments)}")
    for i, seg in enumerate(segments):
        print(f"  [{i+1}] ({len(seg)}字) {seg[:40]}...")

    # Step 3: 生成音频
    print("\n[3/4] 生成音频...")
    temp_dir = Path("/tmp/tts-test-segments")
    if temp_dir.exists():
        shutil.rmtree(temp_dir)
    temp_dir.mkdir(parents=True)

    audio_files, failed = generate_segments(
        segments,
        temp_dir,
        voice=DEFAULT_VOICE,
        rate="+0%"
    )

    valid_files = [f for f in audio_files if f is not None]
    print(f"  成功: {len(valid_files)}/{len(segments)}")
    if failed:
        print(f"  失败段落: {failed}")

    # Step 4: 拼接音频
    print("\n[4/4] 拼接音频...")
    output_dir = Path.home() / "2026/Daily/TTS-Output"
    output_dir.mkdir(parents=True, exist_ok=True)

    timestamp = datetime.now().strftime("%Y-%m-%d-%H%M%S")
    output_file = output_dir / f"{timestamp}-test.m4a"

    merge_audio_files(
        audio_files=valid_files,
        output_path=output_file,
        crossfade_ms=50,
        bitrate="128k"
    )

    # 清理临时文件
    shutil.rmtree(temp_dir, ignore_errors=True)

    elapsed = time.time() - start_time

    print("\n" + "=" * 60)
    print("测试完成!")
    print("=" * 60)
    print(f"  输出文件: {output_file}")
    print(f"  文件大小: {output_file.stat().st_size / 1024:.1f} KB")
    print(f"  总耗时: {elapsed:.1f} 秒")
    print(f"\n播放命令: afplay \"{output_file}\"")

    return output_file


if __name__ == "__main__":
    test_full_pipeline()
