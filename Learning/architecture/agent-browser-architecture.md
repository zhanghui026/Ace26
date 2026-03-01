---
tags: [architecture, ai-agent, browser-automation, learning]
created: 2025-01-28
status: learning
category: ai-agent-architecture
---

# Agent-Browser 架构学习笔记

> 来源: https://github.com/vercel-labs/agent-browser

## 核心架构：CLI-Daemon-Tool 三层模式

```
┌─────────────────────────────────────────────────────────────┐
│  1. CLI Layer (Rust)                                        │
│  - 快速原生二进制，解析命令                                    │
│  - Unix Socket (Linux/macOS) 或 TCP (Windows) 通信           │
│  - 处理会话管理、平台特定逻辑                                  │
└────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  2. Daemon Layer (Node.js)                                  │
│  - 长期运行进程，管理工具生命周期                              │
│  - 命令间持久化，提升性能                                     │
│  - 处理命令协议解析与执行                                     │
└────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  3. Tool Layer (Playwright)                                 │
│  - 封装具体工具 API                                          │
│  - 管理上下文、状态                                          │
│  - 支持本地与云端 Provider                                   │
└────────────────────────────────────────────────────────────┘
```

## 关键设计模式

### 1. Ref 引用系统
- Snapshot 生成可寻址引用 `@e1`, `@e2`
- AI 直接使用引用操作，无需复杂选择器
- 确定性：同一快照中引用始终指向同一元素

### 2. Command-Response 协议
```json
// Request
{ "id": "r1234", "action": "click", "selector": "@e2" }

// Response  
{ "id": "r1234", "success": true, "data": {} }
```

### 3. Session 隔离
- 每个 session 独立：浏览器实例、Cookie、认证状态
- 通过环境变量或 `--session` 标志切换

### 4. Provider 抽象
- 统一接口支持：本地浏览器、Browserbase、Kernel 等云服务
- 通过 Playwright CDP 连接

## 技术栈

| 层级 | 技术 | 作用 |
|------|------|------|
| CLI | Rust | 零开销命令解析 |
| Daemon | Node.js + TypeScript | 服务器、命令执行 |
| Tool | Playwright | 浏览器控制 |
| 验证 | Zod | 命令类型安全 |

## AI Agent 工作流

```bash
# 1. 导航并获取快照
agent-browser open example.com
agent-browser snapshot -i --json

# 2. AI 分析快照，识别 refs
# 3. 使用 refs 执行操作
agent-browser click @e2
agent-browser fill @e3 "input text"

# 4. 页面变化后重新快照
agent-browser snapshot -i --json
```

## 架构优势

1. **AI 友好**: Ref 系统让 LLM 易于推理和操作
2. **高性能**: Daemon 持久化避免重复启动开销
3. **可扩展**: Provider 抽象支持多种后端
4. **类型安全**: Zod 验证确保命令正确性
5. **跨平台**: Unix Socket + TCP 双模式

## 可借鉴点

- [ ] CLI-Daemon 分离模式可用于其他 Agent 工具
- [ ] Ref 系统思想可推广到其他结构化数据
- [ ] Session 隔离模式适用于多租户场景
- [ ] Provider 抽象适用于多后端切换

---

## 相关链接

- [[AI-Agent-Patterns]] - Agent 设计模式
- [[CLI-Architecture]] - CLI 架构设计
