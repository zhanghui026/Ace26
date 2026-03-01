---
aliases: [Skills, Workflows, Automation]
tags: [moc, skills, 2026, automation, workflow]
created: 2026-01-10
updated: 2026-01-11
---

# Skills & Workflows

> AI-enabled workflow automation and skill development

---

## Quick Links

| Action | Description |
|--------|-------------|
| [[Home\|Dashboard]] | 返回主页 |
| [[Learning/Makepad Skills Catalog\|Makepad Skills]] | Makepad 技能库 |

---

## Active Skills

### GitHub Trending Tracker
> Auto-fetch daily trending repos

- Location: `scripts/github_trending.py`
- Schedule: Daily 09:00
- Output: [[Daily/GitHub-Trending/README\|GitHub Trending]]

---

## Skill Categories

### Claude Code Integration
> AI 工作流集成

- Quick reference for commands
- Custom prompts for tasks
- MCP server ideas
- Automation scripts

### Workflow Automation
> 自动化流程

- [[Daily/GitHub-Trending/README\|GitHub Trending]] - Daily fetch
- Daily routine scripts
- Data processing pipelines

### Development Skills
> 开发技能

- [[Learning/Makepad Skills Catalog\|Makepad Skills]] - UI Framework
- Code patterns & best practices
- Tool mastery

### Business Skills
> 商业技能

- Time management
- Decision making
- Investment analysis

---

## Quick Workflows

### Daily Worksheet Generation
```
Trigger: Morning
Action: Auto-generate Daily/[Date].md from template
Output: Fresh worksheet ready to fill
```

### GitHub Trending Fetch
```
Trigger: Daily 09:00 (launchd)
Action: Fetch GitHub trending, save to Obsidian
Output: Daily/GitHub-Trending/[Date].md
```

### Weekly Review
```
Trigger: Friday evening
Action: Summarize Projects, Learning, Investments
Output: Summary report in Daily/[Date]-Review.md
```

---

## Scripts Directory

```
Skills/scripts/
├── github_trending.py      # GitHub trending fetcher
├── run_github_trending.sh  # Runner script
├── venv/                   # Python virtual environment
└── com.zhanghui.github-trending.plist  # launchd config
```

---

## Planned Automations

### Q1 2026
- [x] GitHub Trending daily fetch
- [ ] Daily worksheet auto-generation
- [ ] Inbox batch processing
- [ ] Weekly summary reports

### Q2 2026
- [ ] Investment dashboard
- [ ] Learning analytics
- [ ] Project health checks

---

## Skill Ideas

- [ ] Auto-generate daily worksheets from [[Templates/Daily-Worksheet\|template]]
- [ ] Create investment portfolio analysis dashboard
- [ ] Build learning progress tracker
- [ ] Set up project status alerts
- [ ] Create weekly/monthly review reports
- [ ] Build Claude Code commands library

---

## Resources

### Documentation
- Claude Code Documentation
- Obsidian Plugin Development

### Related Notes
- [[Learning/Makepad Skills Catalog\|Makepad Skills]]
- [[CLAUDE\|CLAUDE.md]]

---

> [!tip] Pro Tip
> Use `launchd` on macOS for scheduling automated tasks

---

*Back to [[Home]]*
