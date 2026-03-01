---
aliases: [Skills Problem Solver, 技能问题解决, Code Issues]
tags: [moc, skills, reference, troubleshooting]
created: 2026-01-11
updated: 2026-01-11
---

# Skills Problem Solver

> 遇到代码问题？找到对应的 Skill 解决它

---

## Quick Decision Tree

```
代码问题
│
├─ 性能问题？ → application-performance
├─ 需要重构？ → code-refactoring + code-simplifier
│
├─ 想添加功能？ → /feature-dev
├─ 需要写文档？ → code-documentation
│
├─ PR 审查？ → /code-review
├─ 安全检查？ → security-guidance (自动)
│
├─ 文档处理？ → xlsx/docx/pptx/pdf
└─ 需要解释？ → explanatory-output-style (自动)
```

---

## 问题分类速查

### 性能相关

| 问题 | Skill | 触发方式 |
|------|-------|----------|
| 代码运行慢 | `application-performance` | "优化性能", "分析瓶颈" |
| 需要监控 | `application-performance` | "添加监控", "可观测性" |
| 内存泄漏 | `application-performance` | "内存泄漏", "分析内存" |
| 前端性能 | `application-performance` | "前端性能", "渲染优化" |

### 代码质量

| 问题 | Skill | 触发方式 |
|------|-------|----------|
| 代码难懂 | `code-simplifier` | "简化代码", "让代码更清晰" |
| 需要重构 | `code-refactoring` | "重构代码", "技术债务" |
| 安全隐患 | `security-guidance` | 自动触发 (编辑时) |
| 全面审查 | `comprehensive-review` | "全面审查", "安全扫描" |

### 开发流程

| 问题 | Skill | 触发方式 |
|------|-------|----------|
| 开发新功能 | `/feature-dev` | "/feature-dev" 或 "开发功能" |
| 提交代码 | `/commit` | "/commit" 或 "提交代码" |
| 创建 PR | `/commit-push-pr` | "/commit-push-pr" |
| 审查 PR | `/code-review` | "/code-review" 或 "审查 PR" |

### 架构设计

| 问题 | Skill | 触发方式 |
|------|-------|----------|
| 架构审查 | `code-review-ai` | "审查架构", "设计模式" |
| 认证授权 | `developer-essentials` | "实现认证", "OAuth" |
| 错误处理 | `developer-essentials` | "错误处理模式" |
| 调试问题 | `developer-essentials` | "调试策略" |

### 文档处理

| 问题 | Skill | 输出格式 |
|------|-------|----------|
| 分析 Excel | `xlsx` | 表格、图表 |
| 生成 Word | `docx` | .docx 文档 |
| 创建 PPT | `pptx` | .pptx 演示文稿 |
| 处理 PDF | `pdf` | 提取、合并、填写 |

### 设计相关

| 问题 | Skill | 输出 |
|------|-------|------|
| 前端设计 | `frontend-design` | React/HTML/CSS |
| 海报设计 | `canvas-design` | .png, .pdf |
| 生成艺术 | `algorithmic-art` | p5.js 艺术品 |
| Web 组件 | `web-artifacts-builder` | 复杂 React 组件 |

### 工具创建

| 问题 | Skill | 说明 |
|------|-------|------|
| 创建 MCP | `mcp-builder` | MCP 服务器 |
| 创建 Skill | `skill-creator` | 新技能文件 |
| Web 测试 | `webapp-testing` | Playwright 测试 |

---

## 具体场景举例

### 场景 1: 代码慢，需要优化

```
问题: "这个 API 响应太慢了"
解决: application-performance

触发词:
- "优化这个函数的性能"
- "分析这段代码的瓶颈"
- "添加性能监控"
```

### 场景 2: 代码乱，需要重构

```
问题: "这段代码太难维护了"
解决: code-refactoring + code-simplifier

触发词:
- "重构这段代码"
- "简化这个函数"
- "减少技术债务"
```

### 场景 3: 开发新功能

```
问题: "我要添加一个用户登录功能"
解决: /feature-dev

流程:
1. 探索代码库结构
2. 设计架构方案
3. 实现代码
4. 质量审查
```

### 场景 4: 审查 Pull Request

```
问题: "帮我审查这个 PR"
解决: /code-review

触发词:
- "/code-review https://github.com/xxx/pull/123"
- "审查这个 PR 的代码质量"
```

### 场景 5: 提交代码

```
问题: "帮我提交这些更改"
解决: /commit

触发词:
- "/commit"
- "提交代码"
```

### 场景 6: 写技术文档

```
问题: "需要给这个项目写文档"
解决: code-documentation

触发词:
- "写文档"
- "生成 API 文档"
- "创建教程"
```

### 场景 7: 处理 Excel 数据

```
问题: "分析这个 Excel 表格"
解决: xlsx

触发词:
- "创建表格分析"
- "处理 Excel 数据"
```

### 场景 8: 创建演示文稿

```
问题: "做一个技术分享 PPT"
解决: pptx

触发词:
- "创建 PPT"
- "生成演示文稿"
```

---

## Slash Commands (直接命令)

| 命令 | 用途 | 示例 |
|------|------|------|
| `/commit` | 提交代码 | "/commit 添加用户认证" |
| `/code-review` | 审查 PR | "/code-review" |
| `/feature-dev` | 开发功能 | "/feature-dev 添加搜索功能" |
| `/github-trending` | GitHub 热门 | "/github-trending" |
| `/research` | 代码研究 | "/research 这个项目结构" |
| `/plan` | 计划模式 | "/plan 实现缓存层" |
| `/execute` | 执行模式 | "/execute 重构此文件" |
| `/review` | 审查模式 | "/review 安全问题" |
| `/reset` | 重置模式 | "/reset" |

---

## 自动触发的 Skills

这些 Skills 会在适当时候自动激活，无需手动调用：

| Skill | 何时触发 |
|-------|----------|
| `security-guidance` | 编辑文件时检测不安全代码 |
| `explanatory-output-style` | 自动添加 `★ Insight` 解释 |

---

## 技能组合建议

### 性能优化场景
```
1. application-performance - 分析瓶颈
2. code-refactoring - 重构优化
3. code-simplifier - 简化代码
```

### 新功能开发场景
```
1. /feature-dev - 完整开发流程
2. developer-essentials - 最佳实践
3. code-documentation - 编写文档
```

### 代码审查场景
```
1. /code-review - PR 审查
2. comprehensive-review - 全面检查
3. security-guidance - 安全确认
```

### 重构维护场景
```
1. code-refactoring - 重构架构
2. code-simplifier - 简化实现
3. code-documentation - 更新文档
```

---

## Related

- [[Learning/Skills Quick Reference]] - 所有技能详细列表
- [[Learning/Skills Mastery]] - 技能掌握追踪

---

*遇到问题？先找对应的 Skill！*
