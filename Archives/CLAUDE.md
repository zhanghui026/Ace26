# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Architecture & System Overview

This repository is an **AI OS Workspace**—a unified personal productivity system built on **Obsidian** (frontend/storage) and **Claude Code** (intelligence/automation).

### Core Components
1.  **Knowledge Base (Obsidian Vault)**:
    *   **Home/Dashboard**: `Home.md` acts as the Map of Content (MOC).
    *   **Domain Areas**: `Projects/` (Engineering), `Learning/` (Knowledge), `Investments/` (Finance), `Daily/` (Execution).
    *   **Interconnectivity**: Relies heavily on wikilinks `[[Link]]` and tags to connect concepts across domains.

2.  **Automation Layer (`Skills/`)**:
    *   **Python Scripts**: `github_trending.py` fetches GitHub Trending data, parses HTML, categorizes repos, and generates daily markdown reports.
    *   **Database Layer**: `github_trending_db.py` provides SQLite persistence for tracking repo trends over time.
    *   **Scheduling**: Uses macOS `launchd` via `com.zhanghui.github-trending.plist` for daily 09:00 execution.
    *   **Plugin Integration**: `Tools/ai-coding-agents/superpowers/` contains external Claude Code skills (TDD, debugging, workflows).

3.  **Skills Tracking System**:
    *   **Skill Cards**: Located in `Learning/skills/*.md` with YAML frontmatter defining metadata (skill name, category, status, source, learned date).
    *   **Obsidian Bases**: `*.base` files define database views for tracking skills progress (see `Learning/skills-tracker.base`).
    *   **Metadata Schema**: Each skill card uses properties like `skill:`, `category:`, `status:`, `source:`, `learned:` for filtering and views.

4.  **Data Flow**:
    *   *External Data* (GitHub Trending) → *Python Scripts* (`Skills/scripts/`) → *Markdown Files* (`Daily/GitHub-Trending/YYYY-MM-DD.md`) → *SQLite Database* → *User Review*.

---

## Common Commands

### Python Automation Scripts
```bash
# Activate the Python virtual environment
cd ~/2026/Skills/scripts
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run GitHub Trending fetcher manually
./run_github_trending.sh

# Or directly with Python
python github_trending.py
```

### Launchd Scheduling (macOS)
```bash
# Install the launchd agent (runs daily at 09:00)
cp ~/2026/Skills/scripts/com.zhanghui.github-trending.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.zhanghui.github-trending.plist

# Check if the service is running
launchctl list | grep github-trending

# Unload/remove the service
launchctl unload ~/Library/LaunchAgents/com.zhanghui.github-trending.plist

# View logs
tail -f ~/2026/Skills/scripts/trending.log
tail -f ~/2026/Skills/scripts/trending_error.log
```

### Content Creation
```bash
# Create today's worksheet from template
cp ~/2026/Templates/Daily-Worksheet.md ~/2026/Daily/$(date +%Y-%m-%d).md

# Create a new project
cp ~/2026/Templates/Project-Template.md ~/2026/Projects/New-Project-Name.md

# Create a new skill learning card
cp ~/2026/Templates/Skills-Learning.md ~/2026/Learning/skills/new-skill.md
```

---

## Directory Structure

*   **`Daily/`**: Daily worksheets and automated logs.
    *   `Daily/GitHub-Trending/`: Auto-generated daily GitHub Trending reports.
*   **`Projects/`**: Active engineering projects. Each file represents a project.
*   **`Learning/`**: Knowledge base.
    *   `Learning/skills/`: Skill cards with YAML frontmatter metadata (skill, category, status, source, learned).
    *   `Learning/*.base`: Obsidian database views for skills tracking.
    *   `Learning/makepad-skills/`: Git submodule containing Makepad development skills.
*   **`Skills/`**: Automation scripts and workflow tools.
    *   `scripts/github_trending.py`: Main script for fetching GitHub Trending.
    *   `scripts/github_trending_db.py`: SQLite database layer.
    *   `scripts/run_github_trending.sh`: Shell wrapper for the workflow.
    *   `scripts/venv/`: Python virtual environment for dependencies.
*   **`Tools/`**: External tools and plugins.
    *   `Tools/ai-coding-agents/superpowers/`: Claude Code plugin with skills for TDD, debugging, and workflows.
*   **`Investments/`**: Portfolio tracking and financial notes.
*   **`Templates/`**: Source of truth for new files. **Always copy from here.**

---

## File Standards & Conventions

### Markdown Frontmatter (REQUIRED)
All files must include YAML frontmatter:

```yaml
---
tags: [category, tag2]
created: YYYY-MM-DD
status: active | completed | learning
---
```

**Skill Card Frontmatter** (for `Learning/skills/*.md`):
```yaml
---
aliases: [Alternative Name]
tags: [skill, learning, category]
skill: skill-name
category: automation | claude-code | development | productivity
status: learning | practiced | created | mastered
source: self | official | community
learned: YYYY-MM-DD
updated: YYYY-MM-DD
---
```

### Obsidian Bases (*.base files)
These define database views for structured data. Key files:
- `Learning/skills-tracker.base`: Tracks all skill cards with formulas for status icons, categorization, and days since learned.

### Links and References
- Use **Wikilinks**: `[[Note Name]]` instead of `[Text](link.md)`
- Use **Callouts**: `> [!info] Title` for alerts and notes
- Use **Tags**: `#tagname` for cross-referencing (e.g., #skill, #project, #learning)

### Diagramming
- **AWS Architecture**: Use `Scripts/Diagrams/templates/aws-architecture.drawio`
- **Flowcharts**: Use Mermaid directly in markdown
- **UML/System Design**: Use PlantUML (`.puml` files)

---

## Development & Maintenance

### Python Environment
```bash
# Create or recreate the virtual environment
cd ~/2026/Skills/scripts
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Dependencies** (from `requirements.txt`):
- `requests>=2.28.0`: HTTP requests for fetching web content
- `beautifulsoup4>=4.11.0`: HTML parsing

### Configuration Files
- **`.claude/settings.json`**: Claude Code plugin configuration (enables obsidian-skills plugin)
- **`.claude/settings.local.json`**: Local overrides including permissions for script execution and web access
- **`Skills/scripts/com.zhanghui.github-trending.plist`**: macOS launchd agent configuration

### File Management
- **Do Not Delete**: Move deprecated files to `Archives/` instead of deleting them
- **Templates**: Always use files from `Templates/` as the source for new content
- **Naming**: Use `YYYY-MM-DD.md` format for daily notes, `Project-Name.md` for projects
