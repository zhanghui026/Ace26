import argparse
import json
import logging
import sys
from datetime import date
from pathlib import Path

from assembler.aggregator import aggregate_signals, signals_to_json
from assembler.generator import generate_chinese_report, generate_report, save_report

logger = logging.getLogger(__name__)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="BuilderPulse – daily builder signal report"
    )
    parser.add_argument(
        "--date",
        default=date.today().isoformat(),
        help="Report date in YYYY-MM-DD format (default: today)",
    )
    parser.add_argument(
        "--collect-only",
        action="store_true",
        help="Only run collectors and save signals JSON, skip LLM generation",
    )
    parser.add_argument(
        "--generate-only",
        action="store_true",
        help="Skip collection, load signals from a JSON file and generate report",
    )
    parser.add_argument(
        "--signals-file",
        type=Path,
        help="Path to signals JSON file (for --generate-only)",
    )
    parser.add_argument(
        "--lang",
        choices=["en", "zh", "both"],
        default="both",
        help="Report language (default: both)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Collect and print signal counts but don't call LLM",
    )
    return parser.parse_args()


def print_summary(signals: dict) -> None:
    sources = [
        "hackernews", "github_trending", "google_trends",
        "huggingface", "producthunt", "reddit",
    ]
    print("\n=== Signal Summary ===")
    for src in sources:
        data = signals.get(src)
        if data is None:
            print(f"  {src}: FAILED")
        elif isinstance(data, list):
            print(f"  {src}: {len(data)} items")
        elif isinstance(data, dict):
            total = sum(len(v) if isinstance(v, list) else 1 for v in data.values())
            print(f"  {src}: {total} items")
        else:
            print(f"  {src}: collected")
    if signals.get("failed_sources"):
        print(f"  Failed: {', '.join(signals['failed_sources'])}")
    print()


def main() -> int:
    logging.basicConfig(
        level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
    )
    args = parse_args()
    date_str = args.date

    # --- Collect or load signals ---
    if args.generate_only:
        if not args.signals_file:
            logger.error("--signals-file is required with --generate-only")
            return 1
        if not args.signals_file.exists():
            logger.error("Signals file not found: %s", args.signals_file)
            return 1
        signals = json.loads(args.signals_file.read_text(encoding="utf-8"))
        print(f"Loaded signals from {args.signals_file}")
    else:
        print("Collecting signals...")
        signals = aggregate_signals()

    signals_json = signals_to_json(signals)
    print_summary(signals)

    # --- Collect-only: save and exit ---
    if args.collect_only:
        out_path = Path(f"signals_{date_str}.json")
        out_path.write_text(signals_json, encoding="utf-8")
        print(f"Signals saved to {out_path}")
        return 0

    # --- Dry run: stop before LLM ---
    if args.dry_run:
        print("Dry run complete. Skipping LLM generation.")
        return 0

    # --- Generate reports ---
    saved_paths = []
    try:
        if args.lang in ("en", "both"):
            print("Generating English report...")
            en_report = generate_report(signals_json, date_str, lang="en")
            path = save_report(en_report, date_str, "en")
            saved_paths.append(path)
            print(f"  Saved: {path}")

        if args.lang in ("zh", "both"):
            print("Generating Chinese report...")
            if args.lang == "both":
                zh_report = generate_chinese_report(en_report)
            else:
                en_report = generate_report(signals_json, date_str, lang="en")
                zh_report = generate_chinese_report(en_report)
            path = save_report(zh_report, date_str, "zh")
            saved_paths.append(path)
            print(f"  Saved: {path}")
    except Exception as e:
        logger.error("Report generation failed: %s", e)
        return 2

    print(f"\nDone! {len(saved_paths)} report(s) generated.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
