# Repository Guidelines

This is an **Obsidian vault** - a personal knowledge management and research workspace. The repository contains markdown notes, canvas files, and research data managed via Git.

## Project Structure

```
/Users/zhanghui/2026/
├── .obsidian/         # Obsidian configuration and plugins
├── Archives/          # Archived notes and completed projects
├── Catalog/           # GitHub Trending categorized lists
├── Clippings/         # Bookmarks and external references
├── Daily/             # Daily notes (GitHub Trending, BuilderPulse, AI-Feed)
├── docs/              # Documentation and guides
├── Inbox/             # Unprocessed notes and drafts
├── Learning/          # Skill learning notes and tutorials
├── Notes/             # Core knowledge notes and research
├── Projects/          # Project plans and specs
├── Skills/            # Droid/Skill configurations
└── Templates/         # Note templates (Project, Daily, Learning, etc.)
```

## Common Commands

- **Git operations**: `git add`, `git commit`, `git push` for version control
- **Search**: Use Grep/Glob tools for finding notes and patterns
- **Note creation**: Use existing templates in `/Templates/` folder
- **Daily workflow**: Notes in `/Daily/GitHub-Trending/` use date-based naming (YYYY-MM-DD.md)

## Naming Conventions

- **Markdown files**: Use kebab-case or Chinese descriptive titles (e.g., `2026-04-18.md`, `AI-时代的人类核心判断力.md`)
- **Daily notes**: Prefix with date `YYYY-MM-DD-`
- **Project specs**: Use descriptive names with `-spec.md` or `-plan.md` suffixes
- **Canvas files**: `.canvas` extension

## File Organization

- **Active work**: Place in `/Notes/` or `/Projects/`
- **Archive completed**: Move to `/Archives/`
- **Temporary notes**: Use `/Inbox/Unread/` folder
- **Templates**: Reference `/Templates/` for new notes

## Commit Guidelines

Follow existing commit style - be descriptive and concise:
- "Archive research outputs and learning notes"
- "Update autoresearch.md with experiment results"
- "Created comprehensive research report"

Use clear, action-oriented messages that explain what changed and why.

## Notes for AI Assistants

- This is a personal knowledge base - focus on research, analysis, and note organization
- Use markdown formatting consistently
- When creating new notes, follow the existing templates in `/Templates/`
- Be mindful of file organization - keep related content together
- Check `/Daily/GitHub-Trending/` for existing entries before creating duplicates
