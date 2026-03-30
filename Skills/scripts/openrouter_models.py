#!/usr/bin/env python3
"""
OpenRouter Free Models Manager
- 获取 OpenRouter 免费模型并评分
- 交互式选择（智能分类：新增/已有/失效）
- 同步写入 pi-agent 和 OpenClaw 配置
- 记录更新日志和模型概览
"""

import argparse
import json
import math
import os
import re
import shutil
import sys
from datetime import datetime, timedelta
from pathlib import Path

import requests

# === Paths ===
DATA_DIR = Path.home() / "2026" / "Skills" / "data" / "openrouter"
CACHE_FILE = DATA_DIR / "models_cache.json"
SELECTION_FILE = DATA_DIR / "selection.json"
CHANGELOG_FILE = DATA_DIR / "changelog.md"
STATUS_FILE = DATA_DIR / "status.md"

PI_MODELS = Path.home() / ".pi" / "agent" / "models.json"
OC_GLOBAL = Path.home() / ".openclaw" / "openclaw.json"
OC_AGENT = Path.home() / ".openclaw" / "agents" / "main" / "agent" / "models.json"

CACHE_TTL_DAYS = 7
API_URL = "https://openrouter.ai/api/v1/models"

OPENROUTER_PROVIDER_BASE = {
    "baseUrl": "https://openrouter.ai/api/v1",
    "api": "openai-completions",
}


# === Step 1: Fetch & Cache & Score ===

def fetch_free_models(force_refresh=False):
    """Fetch free models from OpenRouter API, with local cache (7-day TTL)."""
    if not force_refresh and CACHE_FILE.exists():
        cache = json.loads(CACHE_FILE.read_text())
        fetched_at = datetime.fromisoformat(cache.get("fetched_at", "2000-01-01"))
        if datetime.now() - fetched_at < timedelta(days=CACHE_TTL_DAYS):
            print(f"  使用本地缓存 (更新于 {fetched_at.strftime('%Y-%m-%d %H:%M')})")
            return cache["models"]

    print("  从 OpenRouter API 获取模型列表...")
    resp = requests.get(API_URL, timeout=30)
    resp.raise_for_status()
    all_models = resp.json().get("data", [])

    free_models = []
    for m in all_models:
        pricing = m.get("pricing", {})
        prompt_cost = pricing.get("prompt", "1")
        completion_cost = pricing.get("completion", "1")
        # Free = both prompt and completion cost are "0" or 0
        if str(prompt_cost) == "0" and str(completion_cost) == "0":
            scored = score_model(m)
            free_models.append(scored)

    free_models.sort(key=lambda x: x["score"], reverse=True)

    cache_data = {
        "fetched_at": datetime.now().isoformat(),
        "models": free_models,
    }
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_FILE.write_text(json.dumps(cache_data, indent=2, ensure_ascii=False))
    print(f"  找到 {len(free_models)} 个免费模型，已缓存")
    return free_models


def extract_param_size(model_id):
    """Extract parameter size from model ID (e.g., '120b' -> 120)."""
    match = re.search(r'(\d+(?:\.\d+)?)\s*[bB]', model_id)
    if match:
        return float(match.group(1))
    return 0


def score_model(m):
    """Score a model 0-100 based on capabilities metadata."""
    score = 0
    ctx = m.get("context_length", 0)
    arch = m.get("architecture", {})
    top = m.get("top_provider", {})

    # context_length (30%) - log scale, 4K=0, 256K=30
    if ctx > 0:
        score += min(30, 30 * math.log2(ctx / 4096) / math.log2(256000 / 4096))

    # max_completion_tokens (20%)
    max_out = top.get("max_completion_tokens", 0) or 0
    if max_out > 0:
        score += min(20, 20 * math.log2(max(1, max_out) / 1024) / math.log2(128000 / 1024))

    # image input (15%)
    modalities = arch.get("modality", "")
    if "image" in modalities:
        score += 15

    # tool use (15%)
    if m.get("supported_parameters") and "tools" in m.get("supported_parameters", []):
        score += 15

    # reasoning (10%)
    # Check architecture or name hints
    name_lower = m.get("name", "").lower()
    model_id = m.get("id", "").lower()
    if "thinking" in name_lower or "thinking" in model_id or "reason" in name_lower:
        score += 10

    # param size (10%) - log scale
    params = extract_param_size(m.get("id", ""))
    if params > 0:
        score += min(10, 10 * math.log2(max(1, params)) / math.log2(200))

    return {
        "id": m["id"],
        "name": m.get("name", m["id"]),
        "context_length": ctx,
        "max_completion_tokens": max_out,
        "modality": arch.get("modality", "text→text"),
        "score": round(score),
        "reasoning": "thinking" in model_id or "reason" in name_lower,
        "input": ["text", "image"] if "image" in modalities else ["text"],
    }


# === Step 2: Classify & Interactive Select ===

def get_existing_openrouter_ids():
    """Read currently configured openrouter model IDs from pi-agent and OpenClaw."""
    existing = set()
    for path in [PI_MODELS, OC_GLOBAL, OC_AGENT]:
        if path.exists():
            try:
                data = json.loads(path.read_text())
                providers = data.get("providers", {})
                # OpenClaw global has models.providers
                if "models" in data and "providers" in data["models"]:
                    providers = data["models"]["providers"]
                or_provider = providers.get("openrouter", {})
                for model in or_provider.get("models", []):
                    existing.add(model.get("id", ""))
            except (json.JSONDecodeError, KeyError):
                pass
    return existing


def classify_models(free_models, existing_ids):
    """Classify models into new, existing (still free), and expired."""
    free_ids = {m["id"] for m in free_models}
    free_map = {m["id"]: m for m in free_models}

    new_models = [m for m in free_models if m["id"] not in existing_ids]
    still_free = [free_map[mid] for mid in existing_ids if mid in free_ids]
    expired = [mid for mid in existing_ids if mid not in free_ids]

    return new_models, still_free, expired


def generate_recommendations(free_models):
    """Generate selection recommendations."""
    recommendations = {"recommended": [], "caution": []}
    for m in free_models:
        if m["score"] >= 60:
            recommendations["recommended"].append(m["id"])
        elif m["score"] < 30 or extract_param_size(m["id"]) < 5:
            recommendations["caution"].append(m["id"])
    return recommendations


def interactive_select(free_models, existing_ids, prev_selection):
    """Interactive selection with two layers: recommended first, then optional 'more'."""
    new_models, still_free, expired = classify_models(free_models, existing_ids)
    recs = generate_recommendations(free_models)

    # Compute max model ID length for alignment
    all_ids = [m["id"] for m in free_models] + list(expired)
    max_id_len = max((len(mid) for mid in all_ids), default=40)
    pad = max_id_len + 2

    # Split into primary (recommended + existing + expired) vs more (rest)
    recommended_threshold = 60
    primary_items = []  # (model_id, display_str, default_selected, category)
    more_items = []

    all_new_sorted = sorted(new_models, key=lambda x: x["score"], reverse=True)
    for m in all_new_sorted:
        ctx_str = f"{m['context_length'] // 1000}K" if m['context_length'] >= 1000 else str(m['context_length'])
        if m["score"] >= recommended_threshold:
            display = f"🆕 ★{m['score']:>2}  {m['id']:<{pad}} {ctx_str:>4} ctx  {m['modality']:<24} 💡推荐"
            primary_items.append((m["id"], display, True, "new"))
        else:
            tag = " ⚠️慎选" if m["id"] in recs["caution"] else ""
            display = f"🆕 ★{m['score']:>2}  {m['id']:<{pad}} {ctx_str:>4} ctx  {m['modality']:<24}{tag}"
            default = m["score"] >= 40
            more_items.append((m["id"], display, default, "new"))

    for m in sorted(still_free, key=lambda x: x["score"], reverse=True):
        ctx_str = f"{m['context_length'] // 1000}K" if m['context_length'] >= 1000 else str(m['context_length'])
        display = f"✅ ★{m['score']:>2}  {m['id']:<{pad}} {ctx_str:>4} ctx  {m['modality']:<24}"
        primary_items.append((m["id"], display, True, "existing"))

    for mid in expired:
        display = f"⚠️  ✗   {mid:<{pad}} (已从免费列表移除)"
        primary_items.append((mid, display, False, "expired"))

    # Select from primary
    use_menu = sys.stdin.isatty()
    if use_menu:
        try:
            from simple_term_menu import TerminalMenu  # noqa: F401
        except (ImportError, OSError):
            use_menu = False

    print("─── 推荐模型 ───")
    selected_primary, excluded_primary = _do_select(
        primary_items, prev_selection, use_menu, "选择要启用的 OpenRouter 免费模型（推荐）:"
    )

    # Ask about more
    selected_more, excluded_more = [], []
    if more_items:
        print(f"\n还有 {len(more_items)} 个模型未显示，是否查看？[y/N] ", end="", flush=True)
        try:
            answer = input().strip().lower()
        except EOFError:
            answer = "n"
        if answer == "y":
            print("\n─── 更多模型 ───")
            selected_more, excluded_more = _do_select(
                more_items, prev_selection, use_menu, "选择更多模型:"
            )
        else:
            # All more items go to excluded
            excluded_more = [mid for mid, _, _, _ in more_items]

    return selected_primary + selected_more, excluded_primary + excluded_more


def _do_select(items, prev_selection, use_menu, title):
    """Run selection on a list of items, using menu or numbered fallback."""
    if not items:
        return [], []
    if use_menu:
        return _select_with_menu(items, prev_selection, title)
    return _select_with_numbers(items, prev_selection)


def _select_with_menu(items, prev_selection, title):
    """Use simple-term-menu for interactive checkbox selection."""
    from simple_term_menu import TerminalMenu

    menu_items = []
    selectable_ids = []
    preselected = []

    for model_id, display, default, category in items:
        menu_items.append(display)
        selectable_ids.append(model_id)
        idx = len(menu_items) - 1
        if prev_selection and model_id in prev_selection.get("selected", []):
            preselected.append(idx)
        elif prev_selection and model_id in prev_selection.get("excluded", []):
            pass
        elif default:
            preselected.append(idx)

    menu = TerminalMenu(
        menu_items,
        multi_select=True,
        show_multi_select_hint=True,
        preselected_entries=preselected,
        multi_select_select_on_accept=False,
        title=title,
    )
    selected_indices = menu.show()

    if selected_indices is None:
        print("已取消")
        sys.exit(0)

    if isinstance(selected_indices, int):
        selected_indices = (selected_indices,)

    selected = [selectable_ids[i] for i in selected_indices]
    excluded = [mid for mid in selectable_ids if mid not in selected]
    return selected, excluded


def _select_with_numbers(items, prev_selection):
    """Fallback: numbered input selection."""
    selectable = []
    idx = 1

    for model_id, display, default, category in items:
        marker = "x" if default else " "
        if prev_selection:
            if model_id in prev_selection.get("selected", []):
                marker = "x"
            elif model_id in prev_selection.get("excluded", []):
                marker = " "
        print(f"  {idx:>2}. [{marker}] {display}")
        selectable.append((idx, model_id, marker == "x"))
        idx += 1

    defaults = [str(i) for i, _, sel in selectable if sel]
    print(f"\n默认选中: {','.join(defaults)}")
    print("输入编号（逗号分隔），直接回车使用默认:")

    try:
        user_input = input("> ").strip()
    except EOFError:
        user_input = ""

    if not user_input:
        chosen_nums = {i for i, _, sel in selectable if sel}
    else:
        try:
            chosen_nums = {int(x.strip()) for x in user_input.split(",") if x.strip()}
        except ValueError:
            print("输入格式错误，使用默认选择")
            chosen_nums = {i for i, _, sel in selectable if sel}

    selected = [mid for i, mid, _ in selectable if i in chosen_nums]
    excluded = [mid for i, mid, _ in selectable if i not in chosen_nums]
    return selected, excluded


def save_selection(selected, excluded):
    """Save selection state to file."""
    data = {
        "selected": selected,
        "excluded": excluded,
        "updated_at": datetime.now().strftime("%Y-%m-%d"),
    }
    SELECTION_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False))


def load_selection():
    """Load previous selection state."""
    if SELECTION_FILE.exists():
        return json.loads(SELECTION_FILE.read_text())
    return None


# === Step 3: Write configs ===

def build_model_entry(m, with_cost=False):
    """Build a model config entry from scored model data."""
    entry = {
        "id": m["id"],
        "name": m["name"],
        "reasoning": m.get("reasoning", False),
        "input": m.get("input", ["text"]),
        "contextWindow": m.get("context_length", 128000),
        "maxTokens": m.get("max_completion_tokens", 4096) or 4096,
    }
    if with_cost:
        entry["cost"] = {"input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0}
    return entry


def backup_file(path):
    """Create .bak backup of a file."""
    if path.exists():
        bak = path.with_suffix(path.suffix + ".bak")
        shutil.copy2(path, bak)


def update_pi_agent(selected_models):
    """Update pi-agent models.json with openrouter provider."""
    if not PI_MODELS.exists():
        print(f"  ⚠️ Pi-agent config not found: {PI_MODELS}")
        return False

    backup_file(PI_MODELS)
    data = json.loads(PI_MODELS.read_text())
    if "providers" not in data:
        data["providers"] = {}

    data["providers"]["openrouter"] = {
        **OPENROUTER_PROVIDER_BASE,
        "apiKey": "OPENROUTER_API_KEY",
        "models": [build_model_entry(m) for m in selected_models],
    }

    PI_MODELS.write_text(json.dumps(data, indent=2, ensure_ascii=False))
    print(f"  ✅ Pi-agent 已更新 ({len(selected_models)} 个模型)")
    return True


def update_openclaw_global(selected_models):
    """Update OpenClaw openclaw.json global config."""
    if not OC_GLOBAL.exists():
        print(f"  ⚠️ OpenClaw global config not found: {OC_GLOBAL}")
        return False

    backup_file(OC_GLOBAL)
    data = json.loads(OC_GLOBAL.read_text())

    # OpenClaw global uses models.providers structure
    if "models" not in data:
        data["models"] = {"mode": "merge", "providers": {}}
    if "providers" not in data["models"]:
        data["models"]["providers"] = {}

    data["models"]["providers"]["openrouter"] = {
        **OPENROUTER_PROVIDER_BASE,
        "apiKey": "${OPENROUTER_API_KEY}",
        "models": [build_model_entry(m) for m in selected_models],
    }

    OC_GLOBAL.write_text(json.dumps(data, indent=2, ensure_ascii=False))
    print(f"  ✅ OpenClaw 全局配置已更新 ({len(selected_models)} 个模型)")
    return True


def update_openclaw_agent(selected_models):
    """Update OpenClaw agent-level models.json."""
    if not OC_AGENT.exists():
        print(f"  ⚠️ OpenClaw agent config not found: {OC_AGENT}")
        return False

    backup_file(OC_AGENT)
    data = json.loads(OC_AGENT.read_text())
    if "providers" not in data:
        data["providers"] = {}

    data["providers"]["openrouter"] = {
        **OPENROUTER_PROVIDER_BASE,
        "apiKey": "${OPENROUTER_API_KEY}",
        "models": [build_model_entry(m, with_cost=True) for m in selected_models],
    }

    OC_AGENT.write_text(json.dumps(data, indent=2, ensure_ascii=False))
    print(f"  ✅ OpenClaw Agent 配置已更新 ({len(selected_models)} 个模型)")
    return True


# === Step 4: Changelog & Status ===

def update_changelog(selected, excluded, free_count, free_models_map, existing_ids):
    """Append to changelog."""
    today = datetime.now().strftime("%Y-%m-%d")

    new_added = [mid for mid in selected if mid not in existing_ids]
    removed = [mid for mid in excluded if mid in existing_ids]

    lines = [f"\n## {today}\n"]
    if new_added:
        for mid in new_added:
            m = free_models_map.get(mid)
            score = f"★{m['score']}" if m else "?"
            lines.append(f"- 新增: {mid} ({score})")
    if removed:
        for mid in removed:
            lines.append(f"- 移除: {mid}")
    if not new_added and not removed:
        lines.append(f"- 无变更 (保持 {len(selected)} 个模型)")
    lines.append(f"- 来源: OpenRouter API ({free_count} free models available)\n")

    content = ""
    if CHANGELOG_FILE.exists():
        content = CHANGELOG_FILE.read_text()
    if not content.startswith("# "):
        content = "# OpenRouter Free Models Changelog\n" + content

    # Insert after title
    title_end = content.find("\n") + 1
    content = content[:title_end] + "\n".join(lines) + content[title_end:]
    CHANGELOG_FILE.write_text(content)


def read_all_providers(path, is_openclaw_global=False):
    """Read all providers from a config file."""
    if not path.exists():
        return {}
    data = json.loads(path.read_text())
    if is_openclaw_global:
        return data.get("models", {}).get("providers", {})
    return data.get("providers", {})


def generate_status(selected_models):
    """Generate status.md with current model overview."""
    today = datetime.now().strftime("%Y-%m-%d")

    lines = [
        "# 模型配置状态",
        f"> 更新: {today}",
        "",
    ]

    # Pi-agent
    pi_providers = read_all_providers(PI_MODELS)
    lines.append("## Pi-agent")
    lines.append(f"> `{PI_MODELS}`\n")
    lines.append("| Provider | Models |")
    lines.append("|----------|--------|")
    for pname, pdata in pi_providers.items():
        models = pdata.get("models", [])
        model_names = []
        for m in models:
            mid = m.get("id", "?")
            # Shorten for display
            short = mid.split("/")[-1] if "/" in mid else mid
            model_names.append(short)
        lines.append(f"| {pname} | {', '.join(model_names)} ({len(models)}) |")

    lines.append("")

    # OpenClaw
    oc_providers = read_all_providers(OC_GLOBAL, is_openclaw_global=True)
    lines.append("## OpenClaw Ace")
    lines.append(f"> `{OC_GLOBAL}`\n")
    lines.append("| Provider | Models |")
    lines.append("|----------|--------|")
    for pname, pdata in oc_providers.items():
        models = pdata.get("models", [])
        model_names = []
        for m in models:
            mid = m.get("id", "?")
            short = mid.split("/")[-1] if "/" in mid else mid
            model_names.append(short)
        lines.append(f"| {pname} | {', '.join(model_names)} ({len(models)}) |")

    lines.append("")

    # OpenRouter selected detail
    if selected_models:
        lines.append("## OpenRouter 免费模型详情")
        lines.append("")
        lines.append("| 模型 | 评分 | 上下文 | 输入 | Reasoning |")
        lines.append("|------|------|--------|------|-----------|")
        for m in sorted(selected_models, key=lambda x: x["score"], reverse=True):
            ctx = f"{m['context_length'] // 1000}K"
            inp = ", ".join(m.get("input", ["text"]))
            reason = "✓" if m.get("reasoning") else ""
            lines.append(f"| {m['id']} | ★{m['score']} | {ctx} | {inp} | {reason} |")

    STATUS_FILE.write_text("\n".join(lines) + "\n")
    print(f"  ✅ 状态概览已生成: {STATUS_FILE}")


# === Main ===

def show_status():
    """Show current status without modifying anything."""
    if STATUS_FILE.exists():
        print(STATUS_FILE.read_text())
    else:
        print("还没有状态文件，请先运行一次模型选择。")
    sys.exit(0)


def main():
    parser = argparse.ArgumentParser(description="OpenRouter Free Models Manager")
    parser.add_argument("--refresh", action="store_true", help="强制刷新模型列表")
    parser.add_argument("--status", action="store_true", help="查看当前状态")
    args = parser.parse_args()

    if args.status:
        show_status()

    print("=" * 60)
    print("  OpenRouter Free Models Manager")
    print("=" * 60)

    # Step 1: Fetch
    print("\n📡 Step 1: 获取免费模型...")
    free_models = fetch_free_models(force_refresh=args.refresh)
    free_map = {m["id"]: m for m in free_models}
    print(f"  共 {len(free_models)} 个免费模型\n")

    # Step 2: Classify & Select
    print("🔍 Step 2: 模型分类与选择...")
    existing_ids = get_existing_openrouter_ids()
    prev_selection = load_selection()

    selected_ids, excluded_ids = interactive_select(free_models, existing_ids, prev_selection)

    if not selected_ids:
        print("\n未选择任何模型，退出。")
        sys.exit(0)

    save_selection(selected_ids, excluded_ids)
    selected_models = [free_map[mid] for mid in selected_ids if mid in free_map]

    print(f"\n  已选择 {len(selected_ids)} 个模型，排除 {len(excluded_ids)} 个")

    # Step 3: Write configs
    print("\n📝 Step 3: 写入配置...")
    update_pi_agent(selected_models)
    update_openclaw_global(selected_models)
    update_openclaw_agent(selected_models)

    # Step 4: Log & Status
    print("\n📊 Step 4: 更新日志...")
    update_changelog(selected_ids, excluded_ids, len(free_models), free_map, existing_ids)
    generate_status(selected_models)

    print("\n" + "=" * 60)
    print("  完成！")
    print(f"  选中: {len(selected_ids)} | 排除: {len(excluded_ids)}")
    print(f"  日志: {CHANGELOG_FILE}")
    print(f"  概览: {STATUS_FILE}")
    print("=" * 60)


if __name__ == "__main__":
    main()
