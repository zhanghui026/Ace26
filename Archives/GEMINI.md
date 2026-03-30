# 2026 AI OS Workspace - Gemini Context

This `GEMINI.md` file provides context and instructions for the Gemini AI agent operating within the `/Users/zhanghui/2026` directory.

## System Overview

This workspace is a **Personal Knowledge Management (PKM)** and **Automation System** ("AI OS"). It combines:
1.  **Obsidian:** A Markdown-based frontend for knowledge, journaling, and project management.
2.  **Automation Layer:** Scripts (Python/Shell) and AI agents (Claude Code/Gemini) that perform background tasks and workflows.

**Core Philosophy:**
*   **Everything is a File:** Data lives in Markdown files, readable by both humans and machines.
*   **Interconnected:** Heavy use of Wikilinks `[[Link]]` and tags to connect concepts.
*   **Templated:** New content is created from standardized templates to ensure consistency.
*   **Automated:** Routine tasks (like fetching trends) are delegated to scripts.

## Directory Structure & Purpose

*   **`Daily/`**:
    *   **Purpose:** Daily journals, logs, and automated reports.
    *   **Key Subfolder:** `GitHub-Trending/` (contains auto-generated daily reports).
    *   **Naming:** `YYYY-MM-DD.md`.
*   **`Projects/`**:
    *   **Purpose:** Active engineering and creative projects.
    *   **Structure:** Each project usually has a main Markdown file `Project-Name.md` or a dedicated subdirectory (e.g., `agent-browser-learning/`).
    *   **Status:** tracked via frontmatter (Planning, Active, Paused, Done).
*   **`Learning/`**:
    *   **Purpose:** Knowledge base and skill tracking.
    *   **Key Subfolder:** `skills/` (contains "Skill Cards" - individual Markdown files for tracked skills).
    *   **Files:** `*.base` files are Obsidian Dataview definitions for tracking progress.
*   **`Skills/`**:
    *   **Purpose:** The "Backend" of the OS. Contains automation scripts and tools.
    *   **Key Subfolder:** `scripts/` (Python scripts for data fetching, e.g., GitHub Trending).
*   **`Inbox/`**:
    *   **Purpose:** Landing zone for unprocessed notes and ideas.
*   **`Templates/`**:
    *   **Purpose:** **SOURCE OF TRUTH** for new files.
    *   **Rule:** Always read a template before creating a new file of that type.
*   **`Tools/`**:
    *   **Purpose:** External AI tools and plugin configurations.
*   **`Investments/`**:
    *   **Purpose:** Financial tracking portfolios.

## Operational Guidelines

### 1. File Creation & Editing
*   **Templates First:** When asked to create a new project, daily note, or skill card, **ALWAYS** check `Templates/` first.
    *   Project -> `Templates/Project-Template.md`
    *   Daily -> `Templates/Daily-Worksheet.md`
    *   Skill -> `Templates/Skills-Learning.md`
*   **Frontmatter:** All Markdown files **MUST** have valid YAML frontmatter.
    *   Required fields usually include: `tags`, `created`, `updated`, `aliases`.
    *   Skill cards have specific fields: `skill`, `category`, `status`, `source`, `learned`.
*   **Links:** Use **Wikilinks** (`[[Page Name]]`) for internal links. Do not use standard Markdown links `[Text](file.md)` for internal files unless necessary.

### 2. Code & Automation
*   **Location:** Automation scripts usually reside in `Skills/scripts/`.
*   **Python:**
    *   Virtual Environment: `Skills/scripts/venv/`.
    *   Dependencies: `Skills/scripts/requirements.txt`.
    *   Execution: Always activate venv or use the full path to the venv python executable.
*   **Node.js/Other:** Specific projects (like `Projects/agent-browser-learning`) have their own `package.json` and dependencies. Read their specific `README.md` first.

### 3. Date & Time
*   **Format:** ISO 8601 (`YYYY-MM-DD`) is the standard for filenames and date fields.

## Key Workflows

### Daily Routine
*   **GitHub Trending:** A Python script (`Skills/scripts/github_trending.py`) fetches data and writes it to `Daily/GitHub-Trending/YYYY-MM-DD.md`.
    *   *Trigger:* Scheduled via `launchd` (daily at 09:00).

### Project Management
1.  User initiates a project.
2.  Agent copies `Templates/Project-Template.md` to `Projects/New-Project-Name.md`.
3.  Agent fills in details (Goal, Stack, Status).
4.  If it's a code project, a subdirectory is created (e.g., `Projects/New-Project-Name/`).

### Skill Acquisition
1.  User starts learning a new skill.
2.  Agent creates a "Skill Card" in `Learning/skills/` using `Templates/Skills-Learning.md`.
3.  Metadata (`status: learning`) allows Obsidian to track it via Dataview.

## Technologies
*   **Core:** Obsidian, Markdown.
*   **Languages:** Python (Automation), Node.js (Web agents), Bash.
*   **Tools:** Claude Code, Gemini, Playwright (agent-browser).
*   **Querying:** Dataview (Obsidian plugin).

## User Context
*   **User:** Zhanghui.
*   **OS:** macOS (Darwin).
*   **Shell:** Zsh.
