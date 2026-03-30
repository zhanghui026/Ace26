# ⚡ Quick Start Guide - AI OS Workspace

**Your personal workflow system is ready!**

---

## 🎯 One-Minute Setup

### Step 1: Open CLAUDE.md
This is your dashboard. Update with your info:

```markdown
- Timezone: Asia/Shanghai (example)
- Working Hours: 09:00-18:00
- Current Projects: [Add your projects]
- Active Learning: [Add what you're learning]
```

### Step 2: Create Today's Worksheet
Copy `/Templates/Daily-Worksheet.md` to `/Daily/2026-01-10.md`

Fill in your 3 key tasks and you're done.

---

## 📁 Folder Guide

```
📦 Your Vault
├── CLAUDE.md              ← START HERE (Dashboard & Context)
├── QUICK-START.md         ← You are here
├── 📂 Projects/           → All 2026 工程项目
│   ├── Project-A.md
│   ├── Project-B.md
│   └── ...
├── 📂 Learning/           → 学习进度与笔记
│   ├── AI-ML-Path.md
│   ├── System-Design.md
│   └── ...
├── 📂 Skills/             → 工作流自动化脚本
│   ├── Claude-Code-Tips.md
│   ├── Automation-Ideas.md
│   └── ...
├── 📂 Investments/        → 投资追踪
│   ├── 2026-Portfolio.md
│   └── ...
├── 📂 Daily/              → 每日Worksheet
│   ├── 2026-01-10.md
│   ├── 2026-01-11.md
│   └── ...
├── 📂 Inbox/              → 待处理事项
├── 📂 Templates/          → 模板库
│   ├── Daily-Worksheet.md
│   ├── Project-Template.md
│   ├── Learning-Curriculum.md
│   └── Investment-Tracker.md
└── 📂 Archives/           → 已完成项目

```

---

## 🚀 Typical Workflow

### Morning (5 min)

```
1. Open Daily/2026-01-10.md
2. Set your 3 priorities (P1, P2, P3)
3. Review blockers
```

### During Day

```
1. Update worksheet as you go
2. Capture inbox items
3. Log learning notes
```

### Evening (10 min)

```
1. Complete "End of Day Review"
2. Mark completed tasks ✅
3. Plan tomorrow's priorities
```

### Weekly Review (30 min)

```
1. Review CLAUDE.md status
2. Update Projects/ progress
3. Check Learning/ curriculum
4. Review Investments/ portfolio
5. Move completed items to Archives/
```

---

## 💡 Pro Tips

### 1. Use Markdown Links
```markdown
[[Project-A]]  # Easy navigation
[[Daily/2026-01-10]]  # Link to daily notes
```

### 2. Claude Code Integration
Tell Claude: "Summarize my Projects" or "What's my learning progress?"
I'll read CLAUDE.md + relevant files automatically.

### 3. Tag System
Use tags for filtering:
```markdown
#2026 #ai-os #project
#learning #high-priority
#blocker #investment
```

### 4. Quick Templates
```bash
# Create new daily worksheet
cp Templates/Daily-Worksheet.md Daily/2026-01-10.md

# Create new project
cp Templates/Project-Template.md Projects/My-New-Project.md
```

### 5. File Naming Convention
```
Projects/[Project-Name].md
Learning/[Subject-Area].md
Daily/[YYYY-MM-DD].md
Investments/[Category].md
```

---

## 🤖 Claude Code Commands

```bash
# View dashboard
claude: show dashboard

# Get today's worksheet
claude: today

# Show projects
claude: projects status

# Learning progress
claude: learning progress

# Investment portfolio
claude: portfolio

# Inbox
claude: inbox

# Create new daily worksheet
claude: new daily [YYYY-MM-DD]
```

---

## ✨ Customization Ideas

### Add Metrics
Track your own KPIs:
- Code commits/week
- Learning hours/week
- Investment returns
- Project velocity

### Add Reminders
Use Obsidian Templater to auto-generate daily worksheets

### Add Integration
Link external tools:
- GitHub projects → Projects/
- Learning platforms → Learning/
- Investment platforms → Investments/

---

## 📞 Need Help?

Just ask me! I can:
- ✅ Help plan projects
- ✅ Summarize learning progress
- ✅ Analyze investments
- ✅ Process inbox items
- ✅ Generate reports

---

**Ready to start? Create your first daily worksheet!** 📋

