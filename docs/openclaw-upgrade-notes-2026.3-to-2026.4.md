# OpenClaw 升级说明 (2026.3.x → 2026.4.x)

> 升级时间: 2026-04-16
> 
> 升级版本: 2026.3.23-2 → 2026.4.14

---

## 📋 目录

- [新功能 (New Features)](#新功能-new-features)
- [安全修复 (Security Fixes)](#安全修复-security-fixes)
- [性能优化 (Performance)](#性能优化-performance)
- [Bug 修复 (Bug Fixes)](#bug-修复-bug-fixes)
- [弃用与移除](#弃用与移除)
- [插件与扩展](#插件与扩展)

---

## 新功能 (New Features)

### AI 模型支持

| 功能 | 描述 | 贡献者 |
|------|------|--------|
| **Claude Opus 4.7** | Anthropic 默认模型选择和图像理解升级到 Claude Opus 4.7 | @steipete |
| **Gemini TTS** | 添加 Google Gemini 文字转语音支持，包括 WAV/PCM 输出 | @barronlroth |
| **OpenAI Codex** | 支持 `gpt-5.4-pro` 定价和限制配置 | @jepson-liu |
| **Qwen3 on OpenRouter** | 修复 OpenRouter 上 Qwen3 的推理和工具调用混合支持 | @bladin |
| **MiniMax 图像生成** | 添加 `image-01` 模型支持，支持图像生成和图生图编辑 | @liyuan97 |
| **xAI Responses API** | xAI provider 迁移到 Responses API，支持 `x_search` | @huntharo |

### 内存与上下文管理

| 功能 | 描述 | 贡献者 |
|------|------|--------|
| **LanceDB 云存储** | 内存索引支持远程对象存储，而不仅是本地磁盘 | @rugvedS07 |
| **GitHub Copilot Embedding** | 添加 Copilot embedding provider 用于记忆搜索 | @feiskyer, @vincentkoc |
| **QMD 优化** | 默认梦境存储改为 `separate` 模式，减少日常内存文件大小 | @mjamiv |
| **上下文预算优化** | 精简启动/skills 提示预算，默认限制 `memory_get` 摘要长度 | @jalehman |

### 工具与插件

| 功能 | 描述 | 贡献者 |
|------|------|--------|
| **工具循环检测** | 默认启用未知工具流守护，10次后自动停止 | @xantorres |
| **TTS 流式监控** | 添加 30 秒流式看门狗，防止 TUI 卡在 `streaming` 状态 | @xantorres |
| **LM Studio 退避** | 模型预加载失败时使用指数退避，避免高频警告 | @xantorres |
| **Telegram 论坛主题** | 支持 Telegram 论坛主题名称显示和持久化 | @ptahdunbar |
| **Slack 文件上传** | 新增 `upload-file` 操作，支持 Teams、Google Chat | @vincentkoc |
| **BlueBubbles 消息重试** | 添加消息重试上限（默认10次），防止永久卡死 | @omarshahine |

### 用户界面

| 功能 | 描述 | 贡献者 |
|------|------|--------|
| **模型认证状态卡片** | Control UI 显示 OAuth token 健康状态和限流压力 | @omarshahine |
| **Control UI 优化** | 修复桌面端审批模态框溢出问题 | @Ziy1-Tan |
| **TUI 流式监控** | 30秒无活动时自动重置 streaming 状态指示器 | @xantorres |

### 开发者功能

| 功能 | 描述 | 贡献者 |
|------|------|--------|
| **任务流子系统** | 持久化等待目标和输出包的异步任务框架 | @mbelinky |
| **Config Schema** | 新增 `openclaw config schema` 命令打印 JSON schema | @kvokka |
| **本地模型轻量模式** | `agents.defaults.experimental.localModelLean: true` 减少提示大小 | @ImLukeF |

---

## 安全修复 (Security Fixes)

### 关键安全更新

| 编号 | 问题 | 修复 | 贡献者 |
|------|------|------|--------|
| [#61077](https://github.com/openclaw/openclaw/issues/61077) | 执行审批提示中凭据泄露 | 敏感信息脱敏 | @steipete |
| [#66636](https://github.com/openclaw/openclaw/issues/66636) | 工作区文件通过符号链接逃逸 | 使用 `fs-safe` 辅助函数验证路径 | @eleqtrizit |
| [#66665](https://github.com/openclaw/openclaw/issues/66665) | MCP 环回认证时序攻击 | 改用 `safeEqualSecret` 常数时间比较 | @eleqtrizit |
| [#66707](https://github.com/openclaw/openclaw/issues/66707) | 飞书 webhook 安全漏洞 | 强制签名验证，拒绝无密钥请求 | @eleqtrizit |
| [#66651](https://github.com/openclaw/openclaw/issues/66651) | 认证绕过风险 | 每次请求解析 bearer token | @mmaps |
| [#66692](https://github.com/openclaw/openclaw/issues/66692) | SSRF 保护回归 | 恢复私有网络音频转录支持 | @jhsmith409 |
| [#67298](https://github.com/openclaw/openclaw/issues/67298) | Webchat 音频嵌入路径安全 | 强制 `localRoots` 限制 | @pgondhi987 |
| [#67303](https://github.com/openclaw/openclaw/issues/67303) | 工具名称冲突安全 | 拒绝与内置工具冲突的客户端工具定义 | @steipete |
| [#67294](https://github.com/openclaw/openclaw/issues/67294) | Matrix DM 配对授权问题 | 阻止 DM 配对条目授权房间控制命令 | @pgondhi987 |

### 环境与文件系统加固

| 编号 | 修复内容 | 贡献者 |
|------|----------|--------|
| [#57767](https://github.com/openclaw/openclaw/issues/57767) | 阻止 workspace `.env` 覆盖 `OPENCLAW_BUNDLED_PLUGINS_DIR` | @nexrin |
| [#57559](https://github.com/openclaw/openclaw/issues/57559) | 剥离 `BROWSER`/`GIT_EDITOR` 等危险环境变量 | @nexrin |
| [#57693](https://github.com/openclaw/openclaw/issues/57693) | OpenShell 跳过符号链接，防止目录穿越 | @vincentkoc |
| [#57690](https://github.com/openclaw/openclaw/issues/57690) | ACP 附件读取路由到共享缓存 | @vincentkoc |
| [#57744](https://github.com/openclaw/openclaw/issues/57744) | 替换 `Math.random()` 为安全随机数 | @vincentkoc |

---

## 性能优化 (Performance)

### 内存与存储

| 优化 | 描述 | 贡献者 |
|------|------|--------|
| **QMD 梦境存储** | 梦境块存储在独立文件，减少日常内存文件大小 | @mjamiv |
| **记忆摘要限制** | `memory_get` 默认限制摘要长度，减少长会话上下文 | @jalehman |
| **插件打包优化** | 裁剪测试依赖，减小发布包体积 | @gumadeiras |
| **Cron 通知优化** | 静默回复不再泄露摘要文本 | @neo1027144 |

### 错误处理

| 优化 | 描述 | 贡献者 |
|------|------|--------|
| **工具循环保护** | 未知工具10次后自动停止，防止无限循环 | @xantorres |
| **模型降级保留上下文** | 模型重试时保留原始提示而非通用继续消息 | @WuKongAI-CMU |
| **Ollama 超时** | 转发配置的嵌入运行超时到全局流超时 | @mindcraftreader |

### 网络与连接

| 优化 | 描述 | 贡献者 |
|------|------|--------|
| **LM Studio 退避** | 预加载失败使用 5s→10s→20s→5min 退避策略 | @xantorres |
| **BlueBubbles 重试** | 10次失败后跳过消息并推进游标 | @omarshahine |
| **WhatsApp 凭证保存** | 重新打开前排空凭证保存队列，防止竞态 | @neeravmakwana |

---

## Bug 修复 (Bug Fixes)

### 频道与消息

| 频道 | 问题 | 修复 | 贡献者 |
|------|------|------|--------|
| **WhatsApp** | 自聊 DM 无限回声循环 | 过滤自己发送的出站消息 | @joelnishanth |
| **Telegram** | 长消息错误拆分 | 使用 HTML 长度搜索替代比例估算 | @vincentkoc |
| **Telegram** | 论坛主题路由丢失 | 正确携带 `threadId` | @cwmine |
| **Discord** | 按钮样式错误 | 映射到有效 Block Kit 按钮样式 | @vincentkoc |
| **Matrix** | E2EE 密码 UIA 限制 | 启动引导保守，允许无密码修复尝试 | @SARAMALI15792 |
| **Feishu** | webhook 安全漏洞 | 强制加密密钥验证 | @eleqtrizit |
| **Slack** | `/verbose` 按钮冲突 | 按钮使用唯一 action ID | @Wangmerlyn |
| **QQBot** | `event.content` 未定义崩溃 | 添加空值守卫 | @xinmotlanthua |

### 工具与执行

| 问题 | 修复 | 贡献者 |
|------|------|--------|
| Ollama 模型选择器不显示可用模型 | 包含配置的 Ollama 模型 | @Luckymingxuan |
| MCP 工具运行时泄漏 | 正确释放/重用 MCP 运行时 | @allan0509 |
| 浏览器截图跨域图片丢失 | 设置 `fromSurface: false` | @FMLS |
| 工具调用修复 Kimi/OpenRouter | 处理 provider 前导符 | @Originalwhite |
| 图片工具损坏的有效 Ollama 模型 | 规范化 provider/model 引用 | @yqli2420 |

### 内存与记忆

| 问题 | 修复 | 贡献者 |
|------|------|--------|
| QMD 可作为工作区文件读取绕过 | 仅允许规范内存文件 | @eleqtrizit |
| 梦境日记引用被错误分类 | 使用摄取日而非源文件日 | @Bartok9 |
| 每日刷新文件被覆盖 | 保持追加模式 | @HPluseven |
| QMD 集合重绑定失败 | 正确处理重绑定逻辑 | @Madruru |

### 配置与认证

| 问题 | 修复 | 贡献者 |
|------|------|--------|
| 配置更新失败哈希竞态 | 写入后重新读取哈希 | @vincentkoc |
| OAuth 刷新令牌重用 | 保存时刷新运行时快照 | @sam26880 |
| 设备令牌断开连接延迟 | 令牌轮换后立即断开 | @zsxsoft |
| 全局升级失败陈旧块 | 清理陈旧打包 `dist` 块 | @obviyus |

---

## 弃用与移除

### 已弃用

| 项目 | 替代方案 | 日期 |
|------|----------|------|
| `gateway run --claude-cli-logs` | `--cli-backend-logs` | 2026.4.x |
| `tts.<provider>` API 密钥格式 | 新的 TTS 配置结构 | 2026.4.x |
| 旧版 MiniMax 模型 (M2, M2.1, M2.5, VL-01) | 仅保留 M2.7 | 2026.4.x |

### 配置变更

| 配置 | 旧值 | 新值 | 影响 |
|------|------|------|------|
| `dreaming.storage.mode` | `inline` | `separate` | 梦境块存储到独立文件 |
| `tools.loopDetection.unknownToolThreshold` | 需要显式启用 | 默认 10 | 自动防护开启 |

---

## 插件与扩展

### 新增/更新插件

| 插件 | 更新内容 | 贡献者 |
|------|----------|--------|
| **google** | Gemini TTS 支持 | @barronlroth |
| **openai-codex** | GPT-5.4-pro 支持，自动启用 | @steipete |
| **xai** | Responses API 迁移，x_search | @huntharo |
| **memory-lancedb** | 云存储支持 | @rugvedS07 |
| **lmstudio** | 指数退避重试 | @xantorres |

### 插件系统改进

| 改进 | 描述 | 贡献者 |
|------|------|--------|
| **bundle 缓存分区** | 插件缓存按 `OPENCLAW_BUNDLED_PLUGINS_DIR` 分区 | @gumadeiras |
| **工具循环防护** | 默认启用未知工具检测 | @xantorres |
| **异步审批钩子** | `before_tool_call` 支持 `requireApproval` | @vaclavbelak |

---

## 向后兼容性

### 需要注意的变更

1. **梦境存储模式**: 如果依赖 `memory/YYYY-MM-DD.md` 中的梦境块，需要设置 `plugins.entries.memory-core.config.dreaming.storage.mode: "inline"`

2. **工具循环防护**: 禁用的工具现在会触发明确的 "Tool X not found" 错误，而非静默失败

3. **Ollama 模型前缀**: 配置的 `ollama/qwen3:14b-q8_0` 等 ID 会自动剥离 `ollama/` 前缀

4. **Telegram 论坛**: 主题名称现在持久化到 Telegram 会话边车存储

### 升级建议

```bash
# 升级命令
npm update -g openclaw

# 验证升级
openclaw --version

# 检查配置兼容性
openclaw doctor
```

---

## 贡献者致谢

感谢以下贡献者的参与（按贡献数量排序，来源：GitHub）：

@vincentkoc, @steipete, @gumadeiras, @xantorres, @eleqtrizit, @omarshahine, 
@obviyus, @joshavant, @jalehman, @openperf, @hexsprite, @bladin, @neo1027144-creator,
@pgondhi987, @neeravmakwana, @martinfrancois, @ImLukeF, @RugvedS07, @feiskyer 等。

---

*文档生成时间: 2026-04-16*
*来源: [OpenClaw Changelog](https://github.com/openclaw/openclaw/blob/main/CHANGELOG.md)*
