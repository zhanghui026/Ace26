#!/usr/bin/env python3
"""
文本预处理和智能分段模块

功能：
1. 数字、日期、金额口语化
2. 英文处理
3. 标点规范化
4. 智能分段（180-320字/段）
"""

import re
from pathlib import Path
from typing import List

# 中文数字映射
DIGIT_MAP = {
    '0': '零', '1': '一', '2': '二', '3': '三', '4': '四',
    '5': '五', '6': '六', '7': '七', '8': '八', '9': '九'
}

# 数字单位
UNITS = ['', '十', '百', '千']
BIG_UNITS = ['', '万', '亿', '万亿']


def digit_to_chinese(digit: str) -> str:
    """单个数字转中文"""
    return DIGIT_MAP.get(digit, digit)


def number_to_chinese(num_str: str) -> str:
    """
    数字转中文读法
    支持整数和小数
    """
    if '.' in num_str:
        integer_part, decimal_part = num_str.split('.', 1)
        integer_chinese = number_to_chinese(integer_part)
        decimal_chinese = ''.join(digit_to_chinese(d) for d in decimal_part)
        return f"{integer_chinese}点{decimal_chinese}"

    # 移除千分位逗号
    num_str = num_str.replace(',', '')

    if not num_str.isdigit():
        return num_str

    num = int(num_str)
    if num == 0:
        return '零'

    # 简单处理：4位以内
    if num < 10000:
        return _small_number_to_chinese(num)

    # 大数字处理
    result = []
    unit_index = 0
    prev_part = -1  # 记录前一个 part，用于判断是否需要补零

    while num > 0:
        part = num % 10000
        if part > 0:
            part_chinese = _small_number_to_chinese(part)
            # 需要补零的情况：当前部分存在，且前一个部分的高位有空缺
            # 例如：10345 -> 一万零三百四十五（345 < 1000，需要在万和百之间加零）
            if unit_index > 0 and prev_part >= 0 and prev_part < 1000 and prev_part > 0:
                result.insert(0, '零')
            result.insert(0, part_chinese + BIG_UNITS[unit_index])
        elif prev_part > 0:
            # 当前位是0但前一位有值，记录需要补零
            pass
        prev_part = part
        num //= 10000
        unit_index += 1

    return ''.join(result) or '零'


def _small_number_to_chinese(num: int) -> str:
    """4位以内数字转中文"""
    if num == 0:
        return ''

    result = []
    unit_index = 0
    need_zero = False
    has_non_zero = False  # 是否已经遇到过非零数字

    while num > 0:
        digit = num % 10
        if digit > 0:
            if need_zero and has_non_zero:
                result.insert(0, '零')
            result.insert(0, DIGIT_MAP[str(digit)] + UNITS[unit_index])
            need_zero = False
            has_non_zero = True
        else:
            if has_non_zero:  # 只有在已经有非零数字后，零才有意义
                need_zero = True
        num //= 10
        unit_index += 1

    text = ''.join(result)
    # "一十" -> "十"
    if text.startswith('一十'):
        text = text[1:]
    return text


def year_to_chinese(year: str) -> str:
    """年份转中文（逐字读）"""
    return ''.join(digit_to_chinese(d) for d in year) + '年'


def process_dates(text: str) -> str:
    """处理日期格式"""
    # YYYY/MM/DD 或 YYYY-MM-DD
    def replace_date(match):
        year, month, day = match.groups()
        year_cn = ''.join(digit_to_chinese(d) for d in year)
        month_cn = number_to_chinese(month.lstrip('0'))
        day_cn = number_to_chinese(day.lstrip('0'))
        return f"{year_cn}年{month_cn}月{day_cn}日"

    text = re.sub(r'(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})', replace_date, text)

    # MM/DD 或 MM-DD（无年份）
    def replace_short_date(match):
        month, day = match.groups()
        month_cn = number_to_chinese(month.lstrip('0'))
        day_cn = number_to_chinese(day.lstrip('0'))
        return f"{month_cn}月{day_cn}日"

    text = re.sub(r'(?<!\d)(\d{1,2})[/\-](\d{1,2})(?!\d)', replace_short_date, text)

    # 中文日期格式：YYYY年M月D日（数字部分口语化）
    def replace_chinese_date(match):
        year, month, day = match.groups()
        year_cn = ''.join(digit_to_chinese(d) for d in year)
        month_cn = number_to_chinese(month.lstrip('0'))
        day_cn = number_to_chinese(day.lstrip('0'))
        return f"{year_cn}年{month_cn}月{day_cn}日"

    text = re.sub(r'(\d{4})年(\d{1,2})月(\d{1,2})日', replace_chinese_date, text)

    # 无年份的中文日期：M月D日
    def replace_chinese_short_date(match):
        month, day = match.groups()
        month_cn = number_to_chinese(month.lstrip('0'))
        day_cn = number_to_chinese(day.lstrip('0'))
        return f"{month_cn}月{day_cn}日"

    text = re.sub(r'(?<!\d)(\d{1,2})月(\d{1,2})日', replace_chinese_short_date, text)

    return text


def process_money(text: str) -> str:
    """处理金额"""
    # 人民币 ￥12,345 或 ¥12,345
    def replace_rmb(match):
        amount = match.group(1).replace(',', '')
        return number_to_chinese(amount) + '元'

    text = re.sub(r'[￥¥](\d[\d,]*\.?\d*)', replace_rmb, text)

    # 美元 $100
    def replace_usd(match):
        amount = match.group(1).replace(',', '')
        return number_to_chinese(amount) + '美元'

    text = re.sub(r'\$(\d[\d,]*\.?\d*)', replace_usd, text)

    return text


def process_numbers(text: str) -> str:
    """处理普通数字"""
    # 年份特殊处理（4位数字+年）
    def replace_year(match):
        year = match.group(1)
        return year_to_chinese(year)

    text = re.sub(r'(\d{4})年', replace_year, text)

    # 百分比
    def replace_percent(match):
        num = match.group(1)
        return '百分之' + number_to_chinese(num)

    text = re.sub(r'(\d+\.?\d*)%', replace_percent, text)

    # 普通数字（非日期、非金额、非年份的独立数字）
    def replace_number(match):
        num = match.group(0)
        # 跳过可能是日期的情况
        if '/' in num or '-' in num:
            return num
        return number_to_chinese(num)

    # 匹配独立的数字（包含小数和千分位）
    text = re.sub(r'\b\d[\d,]*\.?\d*\b', replace_number, text)

    return text


def process_english(text: str) -> str:
    """处理英文"""
    # 常见缩写拆开读（全大写2-5字母）
    # 使用前后断言处理中英文边界（\b 在中文边界不工作）
    def split_abbr(match):
        abbr = match.group(1)
        return ' '.join(abbr)

    # 匹配独立的全大写缩写（前后可以是中文、空格、标点或字符串边界）
    text = re.sub(r'(?<![A-Za-z])([A-Z]{2,5})(?![A-Za-z])', split_abbr, text)

    return text


def normalize_punctuation(text: str) -> str:
    """标点规范化"""
    # 英文标点转中文
    replacements = {
        '...': '……',
        '..': '……',
        '"': '"',
        '"': '"',
        "'": ''',
        "'": ''',
    }
    for old, new in replacements.items():
        text = text.replace(old, new)

    # 删除多余空行（保留单个换行）
    text = re.sub(r'\n{3,}', '\n\n', text)

    # 删除行首尾空白
    lines = [line.strip() for line in text.split('\n')]
    text = '\n'.join(lines)

    return text


def preprocess_text(text: str) -> str:
    """
    文本预处理主函数
    按顺序执行各项处理
    """
    text = process_dates(text)
    text = process_money(text)
    text = process_numbers(text)
    text = process_english(text)
    text = normalize_punctuation(text)
    return text.strip()


def smart_segment(
    text: str,
    min_chars: int = 180,
    max_chars: int = 320,
    strong_breaks: str = "。！？",
    weak_breaks: str = "；",
    soft_breaks: str = "，、"
) -> List[str]:
    """
    智能分段

    规则优先级：
    1. 优先在强停顿标点处切分
    2. 其次在弱停顿标点处切分
    3. 最后在软停顿标点处切分

    约束：
    - 每段 min_chars - max_chars 字
    - 不在引号中间切断
    - 保证每段以停顿标点结尾
    """
    if not text:
        return []

    segments = []
    current_segment = ""
    in_quote = False

    i = 0
    while i < len(text):
        char = text[i]
        current_segment += char

        # 跟踪引号状态（支持中英文引号）
        # 中文引号: 「」『』"" (ord: 12300, 12301, 12302, 12303, 8220, 8221)
        if char in '「『\u201c':  # 中文开引号
            in_quote = True
        elif char in '」』\u201d':  # 中文闭引号
            in_quote = False
        elif char == '"':  # ASCII 双引号 (ord=34) 用 toggle 逻辑
            in_quote = not in_quote

        current_len = len(current_segment)

        # 检查是否应该切分
        should_split = False
        is_break_point = False

        if char in strong_breaks:
            is_break_point = True
            # 达到最小长度且在强停顿处
            if current_len >= min_chars:
                should_split = True
        elif char in weak_breaks and current_len >= min_chars:
            is_break_point = True
            should_split = True
        elif char in soft_breaks and current_len >= max_chars:
            is_break_point = True
            should_split = True

        # 超过最大长度强制切分
        if current_len >= max_chars and not in_quote:
            # 回溯找最近的停顿点
            for j in range(len(current_segment) - 1, max(0, len(current_segment) - 50), -1):
                if current_segment[j] in strong_breaks + weak_breaks + soft_breaks:
                    # 在这里切分
                    segments.append(current_segment[:j + 1].strip())
                    current_segment = current_segment[j + 1:]
                    should_split = False
                    break
            else:
                # 找不到停顿点，强制切分
                should_split = True

        if should_split and is_break_point and not in_quote:
            segments.append(current_segment.strip())
            current_segment = ""

        i += 1

    # 处理剩余文本
    if current_segment.strip():
        # 如果剩余太短，合并到上一段
        if len(current_segment) < min_chars // 2 and segments:
            segments[-1] = segments[-1] + current_segment.strip()
        else:
            segments.append(current_segment.strip())

    # 清理：确保每段都有内容
    segments = [s for s in segments if s]

    return segments


def extract_text_from_markdown(content: str) -> str:
    """
    从 Markdown 中提取纯文本

    移除：
    - YAML frontmatter
    - 代码块
    - 图片/链接语法
    - 标题标记
    """
    # 移除 YAML frontmatter
    content = re.sub(r'^---\n.*?\n---\n', '', content, flags=re.DOTALL)

    # 移除代码块
    content = re.sub(r'```.*?```', '', content, flags=re.DOTALL)
    content = re.sub(r'`[^`]+`', '', content)

    # 移除图片
    content = re.sub(r'!\[.*?\]\(.*?\)', '', content)

    # 提取链接文本
    content = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', content)

    # 移除 wikilinks，保留文本
    content = re.sub(r'\[\[([^\]|]+)(\|[^\]]+)?\]\]', r'\1', content)

    # 移除标题标记
    content = re.sub(r'^#{1,6}\s+', '', content, flags=re.MULTILINE)

    # 移除粗体/斜体标记
    content = re.sub(r'\*\*([^*]+)\*\*', r'\1', content)
    content = re.sub(r'\*([^*]+)\*', r'\1', content)
    content = re.sub(r'__([^_]+)__', r'\1', content)
    content = re.sub(r'_([^_]+)_', r'\1', content)

    # 移除列表标记
    content = re.sub(r'^[\s]*[-*+]\s+', '', content, flags=re.MULTILINE)
    content = re.sub(r'^[\s]*\d+\.\s+', '', content, flags=re.MULTILINE)

    # 移除 callout 语法
    content = re.sub(r'^>\s*\[!.*?\].*$', '', content, flags=re.MULTILINE)
    content = re.sub(r'^>\s*', '', content, flags=re.MULTILINE)

    return content.strip()


def process_file(file_path: str, config: dict) -> List[str]:
    """
    处理文件，返回分段后的文本列表
    """
    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"文件不存在: {file_path}")

    content = path.read_text(encoding='utf-8')

    # 如果是 markdown，先提取纯文本
    if path.suffix.lower() in ['.md', '.markdown']:
        content = extract_text_from_markdown(content)

    # 预处理
    content = preprocess_text(content)

    # 分段
    seg_config = config.get('segmentation', {})
    segments = smart_segment(
        content,
        min_chars=seg_config.get('min_chars', 180),
        max_chars=seg_config.get('max_chars', 320),
        strong_breaks=seg_config.get('strong_breaks', '。！？'),
        weak_breaks=seg_config.get('weak_breaks', '；'),
        soft_breaks=seg_config.get('soft_breaks', '，、')
    )

    return segments


if __name__ == '__main__':
    # 测试
    test_text = """
    2026年1月18日，张三花了￥12,345买了一台新电脑。
    这台电脑的CPU是M4芯片，内存24GB，运行速度提升了50%。
    他打开了GitHub网站，发现API调用次数已经用完了...
    """

    print("原文：")
    print(test_text)
    print("\n处理后：")
    processed = preprocess_text(test_text)
    print(processed)
    print("\n分段结果：")
    segments = smart_segment(processed, min_chars=20, max_chars=50)
    for i, seg in enumerate(segments, 1):
        print(f"[{i}] ({len(seg)}字) {seg}")
