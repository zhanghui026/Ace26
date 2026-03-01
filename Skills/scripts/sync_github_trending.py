#!/usr/bin/env python3
"""
Sync GitHub Trending repositories to local OneDrive folder.

Parses today's trending markdown file and clones/updates repos.
"""

import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse
from typing import Set, Dict, List
import time


# Configuration
TRENDING_DIR = Path.home() / "2026" / "Daily" / "GitHub-Trending"
TARGET_DIR = Path.home() / "Library" / "CloudStorage" / "OneDrive-Personal" / "github"
GITHUB_BASE = "https://github.com"


def get_trending_file() -> Path:
    """Get today's trending markdown file path."""
    today = datetime.now().strftime("%Y-%m-%d")
    return TRENDING_DIR / f"{today}.md"


def parse_repos_from_markdown(file_path: Path) -> Set[str]:
    """
    Parse repository URLs from trending markdown file.

    Extracts repos from Daily sections (Overall, Python, Shell, Rust, TypeScript).
    Skips Weekly and Monthly sections to avoid clutter.
    """
    if not file_path.exists():
        return set()

    repos = set()
    content = file_path.read_text(encoding="utf-8")

    # Track which section we're in
    in_daily_section = False
    daily_sections = ["Overall Daily", "Python Daily", "Shell Daily", "Rust Daily", "TypeScript Daily", "Zig Daily"]

    lines = content.split("\n")
    for line in lines:
        # Check if we're entering a daily section
        if any(section in line for section in daily_sections):
            in_daily_section = True
            continue

        # Check if we're leaving daily sections (hit Weekly or Monthly)
        if "Weekly" in line or "Monthly" in line:
            in_daily_section = False
            continue

        # Only parse repos from daily sections
        if in_daily_section:
            # Match markdown links: [owner/repo](https://github.com/owner/repo)
            match = re.search(r'\[([\w-]+/[\w-]+)\]\(https://github\.com/[\w-]+/[\w-]+\)', line)
            if match:
                repos.add(match.group(1))

    return repos


def clone_or_pull(repo: str, target_dir: Path) -> str:
    """Clone new repo or pull updates for existing repo."""
    repo_path = target_dir / repo

    if repo_path.exists():
        # Repo exists, pull updates
        try:
            result = subprocess.run(
                ["git", "pull"],
                cwd=repo_path,
                capture_output=True,
                text=True,
                timeout=30
            )
            if result.returncode == 0:
                # Check if actually updated
                if "Already up to date" in result.stdout:
                    return "skipped"
                return "updated"
            else:
                return f"error: {result.stderr.strip()}"
        except subprocess.TimeoutExpired:
            return "timeout"
        except Exception as e:
            return f"error: {e}"
    else:
        # New repo, clone it
        try:
            repo_path.parent.mkdir(parents=True, exist_ok=True)
            url = f"{GITHUB_BASE}/{repo}"
            result = subprocess.run(
                ["git", "clone", "--depth", "1", url, str(repo_path)],
                capture_output=True,
                text=True,
                timeout=120
            )
            if result.returncode == 0:
                return "cloned"
            else:
                return f"error: {result.stderr.strip()}"
        except subprocess.TimeoutExpired:
            return "timeout"
        except Exception as e:
            return f"error: {e}"


def sync_repos(repos: Set[str], target_dir: Path) -> Dict[str, List[str]]:
    """Sync all repos to target directory."""
    # Ensure target directory exists
    target_dir.mkdir(parents=True, exist_ok=True)

    results = {
        "cloned": [],
        "updated": [],
        "skipped": [],
        "errors": []
    }

    print(f"Syncing {len(repos)} unique repos to {target_dir}...\n")

    for i, repo in enumerate(sorted(repos), 1):
        print(f"[{i}/{len(repos)}] {repo}... ", end="", flush=True)
        result = clone_or_pull(repo, target_dir)

        if result == "cloned":
            print("✓ cloned")
            results["cloned"].append(repo)
        elif result == "updated":
            print("✓ updated")
            results["updated"].append(repo)
        elif result == "skipped":
            print("○ up-to-date")
            results["skipped"].append(repo)
        else:
            print(f"✗ {result}")
            results["errors"].append(f"{repo}: {result}")

        # Small delay to avoid rate limiting
        time.sleep(0.1)

    return results


def main():
    """Main sync workflow."""
    print("Syncing GitHub Trending repos to OneDrive...\n")

    # Check if today's trending file exists
    trending_file = get_trending_file()
    if not trending_file.exists():
        print(f"Today's trending file not found: {trending_file}")
        print("Please run /github-trending first to fetch today's data.")
        sys.exit(1)

    print(f"Found trending file: {trending_file}")

    # Parse repos from markdown
    repos = parse_repos_from_markdown(trending_file)
    if not repos:
        print("No repositories found in trending file.")
        sys.exit(1)

    print(f"Found {len(repos)} unique repos from daily trends\n")

    # Sync repos
    results = sync_repos(repos, TARGET_DIR)

    # Print summary
    print("\n" + "="*50)
    print("Sync Summary:")
    print(f"  New clones:  {len(results['cloned'])}")
    print(f"  Updated:     {len(results['updated'])}")
    print(f"  Up-to-date:  {len(results['skipped'])}")
    print(f"  Errors:      {len(results['errors'])}")

    if results['cloned']:
        print(f"\nNew repositories:")
        for repo in results['cloned']:
            print(f"  - {repo}")

    if results['updated']:
        print(f"\nUpdated repositories:")
        for repo in results['updated']:
            print(f"  - {repo}")

    if results['errors']:
        print(f"\nErrors:")
        for error in results['errors']:
            print(f"  - {error}")

    print(f"\nDone: {TARGET_DIR}")


if __name__ == "__main__":
    main()
