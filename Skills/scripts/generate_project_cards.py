#!/usr/bin/env python3
"""
Scan ~/workspace and generate Obsidian project card markdown files.

Usage:
    python generate_project_cards.py           # skip existing cards
    python generate_project_cards.py --force   # overwrite existing cards
"""

import argparse
import json
import re
import subprocess
import sys
from configparser import ConfigParser
from datetime import datetime, timedelta
from pathlib import Path

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

WORKSPACE = Path.home() / "workspace"
PROJECTS_ROOT = Path.home() / "2026" / "Projects"
TODAY = datetime.now().strftime("%Y-%m-%d")

CATEGORY_MAP = {
    "openclaw": "AI-Agents",
    "pi-mono": "AI-Agents",
    "pi-mono-swarm": "AI-Agents",
    "english-bot": "AI-Agents",
    "whispering_woods": "AI-Agents",
    "GLM": "AI-Skills",
    "airead": "Apps",
    "ip": "Enterprise",
    "ip-eidp-audit-sync": "Enterprise",
    "ipo": "Enterprise",
    "data": "AI-Agents",
}

DEFAULT_CATEGORY = "Experiments"
EXTERNAL_CATEGORY = "External"

# Language detection by manifest file
LANG_MANIFESTS = {
    "package.json": "TypeScript",
    "Cargo.toml": "Rust",
    "go.mod": "Go",
    "pyproject.toml": "Python",
    "setup.py": "Python",
    "requirements.txt": "Python",
    "Gemfile": "Ruby",
    "build.gradle": "Java",
    "pom.xml": "Java",
}

MAX_STACK_ITEMS = 10


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def run_git(args: list[str], cwd: Path) -> str | None:
    """Run a git command and return stdout, or None on failure."""
    try:
        result = subprocess.run(
            ["git"] + args,
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=10,
        )
        if result.returncode == 0:
            return result.stdout.strip()
    except (subprocess.TimeoutExpired, FileNotFoundError):
        pass
    return None


def detect_language(project_dir: Path) -> str:
    """Detect primary language from manifest files."""
    for manifest, lang in LANG_MANIFESTS.items():
        if (project_dir / manifest).exists():
            # Refine TypeScript vs JavaScript
            if lang == "TypeScript":
                if (project_dir / "tsconfig.json").exists():
                    return "TypeScript"
                # Check package.json for TS indicators
                pkg = load_package_json(project_dir)
                dev_deps = pkg.get("devDependencies", {})
                if "typescript" in dev_deps:
                    return "TypeScript"
                return "JavaScript"
            return lang
    return "Unknown"


def load_package_json(project_dir: Path) -> dict:
    """Load and return package.json as dict, or empty dict on failure."""
    pkg_path = project_dir / "package.json"
    if not pkg_path.exists():
        return {}
    try:
        with open(pkg_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return {}


def extract_description(project_dir: Path, pkg: dict) -> str:
    """Extract description from package.json or README fallback."""
    desc = pkg.get("description", "")
    if desc:
        return desc

    # Try pyproject.toml
    pyproject = project_dir / "pyproject.toml"
    if pyproject.exists():
        try:
            text = pyproject.read_text(encoding="utf-8")
            m = re.search(r'^description\s*=\s*"([^"]+)"', text, re.MULTILINE)
            if m:
                return m.group(1)
        except OSError:
            pass

    # Fallback: first non-heading paragraph from README
    for readme_name in ("README.md", "readme.md", "Readme.md"):
        readme = project_dir / readme_name
        if readme.exists():
            try:
                text = readme.read_text(encoding="utf-8")
                return _first_paragraph(text)
            except OSError:
                pass

    return ""


def _first_paragraph(md_text: str) -> str:
    """Extract the first non-empty, non-heading paragraph from markdown."""
    lines = md_text.split("\n")
    paragraph_lines: list[str] = []
    in_paragraph = False

    for line in lines:
        stripped = line.strip()
        # Skip headings, badges, HTML, empty lines before paragraph starts
        if not in_paragraph:
            if (
                not stripped
                or stripped.startswith("#")
                or stripped.startswith("!")
                or stripped.startswith("[!")
                or stripped.startswith("<")
                or stripped.startswith("[![")
                or stripped.startswith("```")
            ):
                continue
            in_paragraph = True
            paragraph_lines.append(stripped)
        else:
            if not stripped:
                break
            if stripped.startswith("#"):
                break
            paragraph_lines.append(stripped)

    result = " ".join(paragraph_lines)
    # Truncate if too long
    if len(result) > 300:
        result = result[:297] + "..."
    return result


def extract_stack(pkg: dict) -> list[str]:
    """Extract top dependency names from package.json."""
    deps = pkg.get("dependencies", {})
    names = list(deps.keys())[:MAX_STACK_ITEMS]
    # Clean up scope prefixes for readability
    cleaned = []
    for name in names:
        # Keep the short name: @scope/pkg → pkg
        if "/" in name:
            cleaned.append(name.split("/")[-1])
        else:
            cleaned.append(name)
    return cleaned


def extract_github_url(project_dir: Path, pkg: dict) -> str:
    """Extract GitHub URL from package.json repository field or git remote."""
    # Try package.json repository
    repo = pkg.get("repository", "")
    if isinstance(repo, dict):
        repo = repo.get("url", "")
    if isinstance(repo, str) and repo:
        url = _normalize_git_url(repo)
        if url:
            return url

    # Fall back to git remote
    git_config = project_dir / ".git" / "config"
    if git_config.exists():
        try:
            cp = ConfigParser()
            cp.read(str(git_config), encoding="utf-8")
            for section in cp.sections():
                if section.startswith('remote "') and cp.has_option(section, "url"):
                    raw = cp.get(section, "url")
                    url = _normalize_git_url(raw)
                    if url:
                        return url
        except Exception:
            pass

    return ""


def _normalize_git_url(raw: str) -> str:
    """Convert various git URL formats to an https:// URL."""
    raw = raw.strip()
    # Remove git+ prefix
    if raw.startswith("git+"):
        raw = raw[4:]
    # Remove trailing .git
    if raw.endswith(".git"):
        raw = raw[:-4]
    # SSH format: git@github.com:user/repo
    m = re.match(r"git@([^:]+):(.+)", raw)
    if m:
        return f"https://{m.group(1)}/{m.group(2)}"
    if raw.startswith("https://") or raw.startswith("http://"):
        return raw
    return ""


def get_last_commit_date(project_dir: Path) -> str:
    """Get the date of the last commit in ISO format (YYYY-MM-DD)."""
    output = run_git(["log", "-1", "--format=%ci"], project_dir)
    if output:
        # Format: "2026-03-20 14:30:00 +0800" → "2026-03-20"
        return output[:10]
    return ""


def compute_status(last_commit: str) -> str:
    """Determine project status based on last commit date."""
    if not last_commit:
        return "unknown"
    try:
        commit_date = datetime.strptime(last_commit, "%Y-%m-%d")
        now = datetime.now()
        delta = now - commit_date
        if delta < timedelta(days=30):
            return "active"
        elif delta < timedelta(days=90):
            return "maintained"
        else:
            return "archived"
    except ValueError:
        return "unknown"


def language_tag(lang: str) -> str:
    """Convert language name to a lowercase tag."""
    return lang.lower().replace(" ", "-")


def category_tag(category: str) -> str:
    """Convert category to a lowercase tag."""
    return category.lower()


# ---------------------------------------------------------------------------
# GLM special handling
# ---------------------------------------------------------------------------


def scan_glm_subprojects(glm_dir: Path) -> list[str]:
    """List GLM sub-project directory names."""
    subs = []
    if not glm_dir.is_dir():
        return subs
    for child in sorted(glm_dir.iterdir()):
        if child.is_dir() and not child.name.startswith("."):
            subs.append(child.name)
    return subs


def generate_glm_card(glm_dir: Path) -> str:
    """Generate the GLM parent card with sub-project listing."""
    subs = scan_glm_subprojects(glm_dir)
    last_commit = get_last_commit_date(glm_dir)
    status = compute_status(last_commit)
    github_url = extract_github_url(glm_dir, {})

    sub_list = "\n".join(f"- **{s}**" for s in subs) if subs else "- _none found_"

    lines = [
        "---",
        "type: project-card",
        "title: GLM",
        f"tags: [project, python, ai-skills]",
        "category: AI-Skills",
        f"status: {status}",
        "language: Python",
        "stack: []",
        "workspace_path: ~/workspace/GLM",
        f"github_url: {github_url}" if github_url else "github_url:",
        f"last_commit: {last_commit}" if last_commit else "last_commit:",
        f"created: {TODAY}",
        f"updated: {TODAY}",
        "---",
        "",
        "# GLM",
        "",
        "> GLM (General Language Model) toolkit — a collection of AI media generation sub-projects.",
        "",
        "## Sub-Projects",
        "",
        sub_list,
        "",
        "## Purpose",
        "",
        "_TODO: describe why this project exists_",
        "",
        "## Architecture",
        "",
        "_TODO: key technical decisions_",
        "",
        "## Links",
        "",
        "- Workspace: `~/workspace/GLM`",
    ]
    if github_url:
        lines.append(f"- GitHub: {github_url}")
    lines.append("")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Card generation
# ---------------------------------------------------------------------------


def generate_card(project_dir: Path, name: str, category: str) -> str:
    """Generate a project card markdown string."""
    pkg = load_package_json(project_dir)
    lang = detect_language(project_dir)
    description = extract_description(project_dir, pkg)
    stack = extract_stack(pkg)
    github_url = extract_github_url(project_dir, pkg)
    last_commit = get_last_commit_date(project_dir)
    status = compute_status(last_commit)

    lang_t = language_tag(lang)
    cat_t = category_tag(category)
    tags = f"[project, {lang_t}, {cat_t}]"
    stack_yaml = f"[{', '.join(stack)}]" if stack else "[]"
    workspace_rel = f"~/workspace/{project_dir.relative_to(WORKSPACE)}"

    lines = [
        "---",
        "type: project-card",
        f"title: {name}",
        f"tags: {tags}",
        f"category: {category}",
        f"status: {status}",
        f"language: {lang}",
        f"stack: {stack_yaml}",
        f"workspace_path: {workspace_rel}",
        f"github_url: {github_url}" if github_url else "github_url:",
        f"last_commit: {last_commit}" if last_commit else "last_commit:",
        f"created: {TODAY}",
        f"updated: {TODAY}",
        "---",
        "",
        f"# {name}",
        "",
    ]

    if description:
        lines.append(f"> {description}")
    else:
        lines.append("> _No description available._")

    lines += [
        "",
        "## Purpose",
        "",
        "_TODO: describe why this project exists_",
        "",
        "## Architecture",
        "",
        "_TODO: key technical decisions_",
        "",
        "## Links",
        "",
        f"- Workspace: `{workspace_rel}`",
    ]
    if github_url:
        lines.append(f"- GitHub: {github_url}")
    lines.append("")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def collect_projects() -> list[tuple[Path, str, str]]:
    """
    Collect (project_dir, display_name, category) tuples.

    Returns top-level workspace dirs + workspace/github/* dirs.
    """
    projects: list[tuple[Path, str, str]] = []

    # Top-level workspace projects
    if WORKSPACE.is_dir():
        for child in sorted(WORKSPACE.iterdir()):
            if not child.is_dir():
                continue
            name = child.name
            if name.startswith("."):
                continue
            if name == "github":
                continue  # handled separately
            category = CATEGORY_MAP.get(name, DEFAULT_CATEGORY)
            projects.append((child, name, category))

    # workspace/github/* projects
    github_dir = WORKSPACE / "github"
    if github_dir.is_dir():
        for child in sorted(github_dir.iterdir()):
            if not child.is_dir():
                continue
            if child.name.startswith("."):
                continue
            projects.append((child, child.name, EXTERNAL_CATEGORY))

    return projects


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate Obsidian project cards from ~/workspace"
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing card files",
    )
    args = parser.parse_args()

    projects = collect_projects()
    created = 0
    skipped = 0
    errors = 0

    for project_dir, name, category in projects:
        out_dir = PROJECTS_ROOT / category
        out_file = out_dir / f"{name}.md"

        # Skip existing unless --force
        if out_file.exists() and not args.force:
            skipped += 1
            continue

        try:
            out_dir.mkdir(parents=True, exist_ok=True)

            # Special handling for GLM
            if name == "GLM":
                content = generate_glm_card(project_dir)
            else:
                content = generate_card(project_dir, name, category)

            out_file.write_text(content, encoding="utf-8")
            created += 1
            print(f"  + {category}/{name}.md")
        except Exception as exc:
            errors += 1
            print(f"  ! {category}/{name}.md — {exc}", file=sys.stderr)

    # Summary
    print()
    print(f"Done. {created} created, {skipped} skipped, {errors} errors.")
    total = created + skipped + errors
    print(f"Total projects scanned: {total}")


if __name__ == "__main__":
    main()
