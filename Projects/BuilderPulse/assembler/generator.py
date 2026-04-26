import logging
from pathlib import Path

import anthropic

import config

logger = logging.getLogger(__name__)


def generate_report(signals_json: str, date_str: str, lang: str = "en") -> str:
    template_path = config.TEMPLATES_DIR / "report_prompt.md"
    prompt = template_path.read_text(encoding="utf-8")
    prompt = prompt.replace("{signals_json}", signals_json)
    prompt = prompt.replace("{date}", date_str)

    client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
    message = client.messages.create(
        model=config.LLM_MODEL,
        max_tokens=config.LLM_MAX_TOKENS,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text


def generate_chinese_report(english_report: str) -> str:
    template_path = config.TEMPLATES_DIR / "translate_prompt.md"
    prompt = template_path.read_text(encoding="utf-8")
    prompt = prompt.replace("{english_report}", english_report)

    client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
    message = client.messages.create(
        model=config.LLM_MODEL,
        max_tokens=config.LLM_MAX_TOKENS,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text


def save_report(report: str, date_str: str, lang: str) -> Path:
    year = date_str[:4]
    out_dir = config.OUTPUT_DIR / lang / year
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{date_str}.md"
    out_path.write_text(report, encoding="utf-8")
    return out_path


if __name__ == "__main__":
    import json
    import sys

    logging.basicConfig(level=logging.INFO)
    sample_path = sys.argv[1] if len(sys.argv) > 1 else "sample_signals.json"
    signals_json = Path(sample_path).read_text(encoding="utf-8")
    signals = json.loads(signals_json)
    date_str = signals.get("collected_at", "2026-04-16")[:10]
    report = generate_report(signals_json, date_str)
    path = save_report(report, date_str, "en")
    print(f"Report saved to {path}")
