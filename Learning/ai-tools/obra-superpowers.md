# obra/superpowers - Claude Code Superpowers

**Date Discovered:** 2026-01-13
**Source:** GitHub Trending #1 (+1,566 stars)
**Repository:** [obra/superpowers](https://github.com/obra/superpowers)
**Author:** Jesse (@obra)
**License:** MIT

---

## What is Superpowers?

Superpowers is a **complete software development workflow** for coding agents, built on composable "skills" that trigger automatically. It transforms Claude Code from a chatbot into an autonomous software engineering teammate.

---

## Core Philosophy

| Principle | Meaning |
|-----------|---------|
| **Test-Driven Development** | Write tests first, always |
| **Systematic over ad-hoc** | Process over guessing |
| **Complexity reduction** | Simplicity as primary goal |
| **Evidence over claims** | Verify before declaring success |

---

## The Superpowers Workflow

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  1. Brainstorm  │ →  │  2. Git Worktree │ →  │  3. Write Plan  │
│  Design review  │    │  Isolated branch │    │  Breakdown      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                          ↓
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ 7. Finish Branch│ ←  │  6. Code Review  │ ←  │ 4. Execute Plan │
│ Merge/PR/cleanup│    │  Quality checks  │    │ Subagent dev    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        ↑                                               ↓
        └───────────────── 5. TDD ──────────────────────┘
                        RED-GREEN-REFACTOR
```

### Phase Breakdown

1. **Brainstorming** - Socratic design refinement, explores alternatives
2. **Git Worktrees** - Creates isolated workspace on new branch
3. **Writing Plans** - Breaks work into 2-5 minute tasks with exact paths
4. **Execute Plan** - Subagent-driven or batch execution with checkpoints
5. **TDD** - RED-GREEN-REFACTOR cycle (failing test → minimal code → passing)
6. **Code Review** - Two-stage review (spec compliance, then code quality)
7. **Finish Branch** - Merge/PR decision workflow

---

## Complete Skills Library

### Testing

| Skill | Purpose |
|-------|---------|
| `test-driven-development` | RED-GREEN-REFACTOR cycle with anti-patterns reference |

### Debugging

| Skill | Purpose |
|-------|---------|
| `systematic-debugging` | 4-phase root cause process |
| `verification-before-completion` | Ensure fixes actually work |

### Collaboration

| Skill | Purpose |
|-------|---------|
| `brainstorming` | Interactive design refinement |
| `writing-plans` | Detailed implementation plans |
| `executing-plans` | Batch execution with human checkpoints |
| `dispatching-parallel-agents` | Concurrent subagent workflows |
| `requesting-code-review` | Pre-review checklist |
| `receiving-code-review` | Response framework for feedback |
| `using-git-worktrees` | Parallel development branches |
| `finishing-a-development-branch` | Merge/PR/cleanup decisions |
| `subagent-driven-development` | Fast iteration with two-stage review |

### Meta

| Skill | Purpose |
|-------|---------|
| `writing-skills` | Create new skills following best practices |
| `using-superpowers` | Introduction to the skills system |

---

## Installation (Claude Code)

```bash
# Register marketplace
/plugin marketplace add obra/superpowers-marketplace

# Install plugin
/plugin install superpowers@superpowers-marketplace

# Verify commands are available
/superpowers:brainstorm      # Interactive design refinement
/superpowers:write-plan      # Create implementation plan
/superpowers:execute-plan    # Execute plan in batches
```

### Update

```bash
/plugin update superpowers
```

---

## In This Workspace

This workspace **already uses Superpowers**. The skills are installed globally in `~/.claude/settings.json`:

- Available commands: `/research`, `/plan`, `/execute`, `/review`, `/reset`
- This session follows Superpowers workflows automatically
- See [[Skills Quick Reference]] for full skill list

### Key Connection

The "mandatory skill invocation" behavior is why I must check for relevant skills before ANY task. It's baked into the Superpowers philosophy:
- **1% chance a skill applies = MUST invoke**
- This prevents ad-hoc coding and ensures disciplined workflow

---

## How It Changes Claude Code

| Before Superpowers | After Superpowers |
|-------------------|-------------------|
| Jump straight to coding | Brainstorm design first |
| Guess at requirements | Ask clarifying questions |
| Write code then think | TDD: test first |
| Claim "it works" | Verify before claiming |
| Single linear path | Parallel subagents |
| Manual process | Automatic skill triggers |

---

## Why It Trended (+1,566 in one day)

1. **Claude Code ecosystem is exploding** - More developers using AI coding agents
2. **Solves real pain** - Transforms chatbot into disciplined engineer
3. **Composable system** - Skills can be mixed and matched
4. **Proven results** - "Autonomous for hours without deviating"
5. **Open source with MIT license** - Free to use and extend

---

## Key Insight

Superpowers isn't just a collection of prompts—it's a **paradigm shift** in how we work with AI coding agents:

> "As soon as it sees that you're building something, it doesn't just jump into trying to write code. Instead, it steps back and asks you what you're really trying to do."

This reflective, disciplined approach is what separates "chatbot that writes code" from "autonomous software engineering teammate."

---

## Resources

- **GitHub:** https://github.com/obra/superpowers
- **Issues:** https://github.com/obra/superpowers/issues
- **Sponsor:** https://github.com/sponsors/obra
- **Marketplace:** https://github.com/obra/superpowers-marketplace

---

#github #trending #claude-code #skills #workflow #tdd #automation #learning
