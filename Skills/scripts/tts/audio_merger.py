#!/usr/bin/env python3
"""
音频拼接模块

功能：
1. 将多个 wav 片段拼接成一个完整音频
2. 支持 crossfade 平滑过渡
3. 输出 m4a/mp3 格式
"""

import logging
import subprocess
import tempfile
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


def check_ffmpeg() -> bool:
    """检查 ffmpeg 是否可用"""
    try:
        subprocess.run(
            ['ffmpeg', '-version'],
            capture_output=True,
            check=True
        )
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False


def get_audio_duration(file_path: Path) -> float:
    """获取音频时长（秒）"""
    try:
        result = subprocess.run(
            [
                'ffprobe',
                '-v', 'error',
                '-show_entries', 'format=duration',
                '-of', 'default=noprint_wrappers=1:nokey=1',
                str(file_path)
            ],
            capture_output=True,
            text=True,
            check=True
        )
        return float(result.stdout.strip())
    except Exception:
        return 0.0


def merge_with_silence_ffmpeg(
    audio_files: List[Path],
    output_path: Path,
    crossfade_ms: int = 0,
    silence_between_ms: int = 800,
    bitrate: str = '128k'
) -> None:
    """
    使用 ffmpeg 拼接音频，段落间添加静音

    参数：
    - crossfade_ms: 段落间交叉淡化（0=禁用，使用静音代替）
    - silence_between_ms: 段落间静音时长（毫秒）
    """
    if not check_ffmpeg():
        raise RuntimeError("ffmpeg 未安装或不可用")

    if len(audio_files) == 0:
        raise ValueError("没有音频文件可拼接")

    if len(audio_files) == 1:
        # 单个文件直接转码
        convert_single_file(audio_files[0], output_path, bitrate)
        return

    n = len(audio_files)
    silence_sec = silence_between_ms / 1000.0

    # 创建临时文件，为每个音频（除最后一个）添加静音后缀
    import tempfile
    temp_files = []
    temp_dir = tempfile.mkdtemp()

    try:
        # 为每个音频添加静音后缀
        for i, audio_file in enumerate(audio_files):
            if i == n - 1:
                # 最后一个音频直接复制
                temp_files.append(audio_file)
            else:
                # 音频 + 静音
                temp_file = Path(temp_dir) / f"segment_{i}.wav"
                temp_files.append(temp_file)

                cmd = [
                    'ffmpeg', '-y',
                    '-i', str(audio_file),
                    '-f', 'lavfi',
                    '-i', f'anullsrc=r=44100:cl=mono:d={silence_sec}',
                    '-filter_complex', '[0:a][1:a]concat=n=2:v=0:a=1',
                    str(temp_file)
                ]
                subprocess.run(cmd, capture_output=True, check=True)

        # 使用简单拼接方式拼接所有带静音的音频
        merge_simple_concat(temp_files, output_path, bitrate)

    finally:
        # 清理临时文件
        import shutil
        shutil.rmtree(temp_dir, ignore_errors=True)


# 保留旧函数名以兼容
def merge_with_crossfade_ffmpeg(
    audio_files: List[Path],
    output_path: Path,
    crossfade_ms: int = 50,
    bitrate: str = '128k'
) -> None:
    """兼容性包装，使用新的静音拼接方式"""
    merge_with_silence_ffmpeg(audio_files, output_path, crossfade_ms, silence_between_ms=800, bitrate=bitrate)


def merge_simple_concat(
    audio_files: List[Path],
    output_path: Path,
    bitrate: str = '128k'
) -> None:
    """
    简单拼接模式（无 crossfade）

    当 crossfade 模式失败时的备选方案
    """
    with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
        list_file = Path(f.name)
        for audio in audio_files:
            # 写入绝对路径，避免路径问题
            f.write(f"file '{audio.absolute()}'\n")

    suffix = output_path.suffix.lower()
    if suffix == '.m4a':
        codec_args = ['-c:a', 'aac', '-b:a', bitrate]
    elif suffix == '.mp3':
        codec_args = ['-c:a', 'libmp3lame', '-b:a', bitrate]
    else:
        codec_args = ['-c:a', 'aac', '-b:a', bitrate]

    cmd = [
        'ffmpeg',
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', str(list_file),
        *codec_args,
        str(output_path)
    ]

    try:
        subprocess.run(cmd, capture_output=True, check=True)
    finally:
        list_file.unlink(missing_ok=True)


def convert_single_file(
    input_path: Path,
    output_path: Path,
    bitrate: str = '128k'
) -> None:
    """转换单个文件格式"""
    suffix = output_path.suffix.lower()
    if suffix == '.m4a':
        codec_args = ['-c:a', 'aac', '-b:a', bitrate]
    elif suffix == '.mp3':
        codec_args = ['-c:a', 'libmp3lame', '-b:a', bitrate]
    else:
        codec_args = ['-c:a', 'aac', '-b:a', bitrate]

    cmd = [
        'ffmpeg',
        '-y',
        '-i', str(input_path),
        *codec_args,
        str(output_path)
    ]

    subprocess.run(cmd, capture_output=True, check=True)


def merge_audio_files(
    audio_files: List[Path],
    output_path: Path,
    crossfade_ms: int = 0,
    silence_between_ms: int = 800,
    bitrate: str = '128k'
) -> None:
    """
    音频拼接主函数

    参数：
    - audio_files: wav 文件路径列表
    - output_path: 输出文件路径
    - crossfade_ms: crossfade 时长（毫秒，0=禁用）
    - silence_between_ms: 段落间静音时长（毫秒）
    - bitrate: 输出比特率
    """
    if not audio_files:
        raise ValueError("没有音频文件可拼接")

    # 过滤不存在的文件
    valid_files = [f for f in audio_files if f.exists()]

    if not valid_files:
        raise ValueError("所有音频文件都不存在")

    if len(valid_files) != len(audio_files):
        logger.warning(
            f"部分文件不存在，跳过 {len(audio_files) - len(valid_files)} 个"
        )

    logger.info(f"拼接 {len(valid_files)} 个音频文件...")

    # 计算总时长（不包括段间静音）
    total_duration = sum(get_audio_duration(f) for f in valid_files)
    silence_duration = (len(valid_files) - 1) * (silence_between_ms / 1000.0)
    logger.info(f"预计总时长: {total_duration + silence_duration:.1f} 秒（含 {len(valid_files)-1} 段停顿）")

    # 确保输出目录存在
    output_path.parent.mkdir(parents=True, exist_ok=True)

    # 执行拼接
    merge_with_silence_ffmpeg(
        valid_files,
        output_path,
        crossfade_ms=crossfade_ms,
        silence_between_ms=silence_between_ms,
        bitrate=bitrate
    )

    # 验证输出
    if output_path.exists():
        final_duration = get_audio_duration(output_path)
        file_size = output_path.stat().st_size / (1024 * 1024)  # MB
        logger.info(f"输出: {output_path}")
        logger.info(f"时长: {final_duration:.1f} 秒, 大小: {file_size:.1f} MB")
    else:
        raise RuntimeError("输出文件生成失败")


if __name__ == '__main__':
    # 测试
    import sys

    if len(sys.argv) < 3:
        print("用法: python audio_merger.py output.m4a input1.wav input2.wav ...")
        sys.exit(1)

    output = Path(sys.argv[1])
    inputs = [Path(f) for f in sys.argv[2:]]

    logging.basicConfig(level=logging.INFO)
    merge_audio_files(inputs, output)
