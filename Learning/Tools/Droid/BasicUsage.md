以下是 Factory.ai Droid 的完整使用手册解析，以及关于将工作流封装成 CLI 方式的深度分析：

---

## 安装与快速启动

安装 Droid CLI 只需一条命令 ：[[docs.factory](https://docs.factory.ai/cli/getting-started/quickstart)]​

bash

`# macOS / Linux curl -fsSL https://app.factory.ai/cli | sh # Windows irm https://app.factory.ai/cli/windows | iex`

安装后，进入你的项目目录并启动交互式会话 ：[[docs.factory](https://docs.factory.ai/cli/getting-started/overview)]​

bash

`cd /path/to/your/project droid`

首次运行会提示通过浏览器完成账号认证，之后可通过设置 `FACTORY_API_KEY` 环境变量实现免登录自动化 。[[docs.factory](https://docs.factory.ai/)]​

---

## 两种运行模式

Droid CLI 支持两种核心运行模式 ：[[docs.factory](https://docs.factory.ai/)]​

|模式|命令|适用场景|
|---|---|---|
|交互模式（REPL）|`droid`|日常开发对话、代码审查|
|非交互模式|`droid exec "query"`|自动化、脚本、CI/CD|

---

## ✅ 封装成 CLI 方式的核心能力

这正是 Droid 的强项所在。以下是最适合封装为 CLI 工作流的功能：

## 1. `droid exec` — 单次执行（最重要）

`droid exec` 是非交互式执行的核心命令，适合脚本化和自动化 ：[[docs.factory](https://docs.factory.ai/)]​

bash

`# 直接执行任务 droid exec "summarize src/auth" # 从 Markdown 文件读取 prompt（强烈推荐用于封装） droid exec -f .factory/prompts/review.md # 管道输入 git diff | droid exec "draft release notes" # 恢复会话继续执行 droid exec -s session-123 "continue"`

## 2. 自主模式（Autonomy Levels）

通过 `--auto` 参数控制 AI 的操作权限，封装 CI/CD 时尤为关键 ：[[docs.factory](https://docs.factory.ai/)]​

bash

`droid exec --auto low "Add JSDoc comments to all functions"    # 只编辑文件 droid exec --auto medium "Install deps, run tests, fix issues" # 可安装依赖、提交 droid exec --auto high "Run tests, commit, and push changes"   # 完全自动化`

## 3. 常用封装场景示例

bash

`# 代码审查（集成到 PR 流程） droid exec "Review this PR for security issues" # 修复测试 droid exec --auto medium "Fix failing tests and run test suite" # 重构计划 droid exec --use-spec "Refactor auth module"  # --use-spec 先规划再执行 # 生成文档 droid exec "Generate comprehensive OpenAPI specification for the payments service"`

## 4. GitHub Actions 集成示例

text

`- name: Run Droid Analysis   env:    FACTORY_API_KEY: ${{ secrets.FACTORY_API_KEY }}  run: |    droid exec --auto medium -f .github/prompts/deploy.md`

这让 Droid 能在 CI/CD 流水线中全自动运行 。[[docs.factory](https://docs.factory.ai/)]​

---

## 高级封装功能

## 自定义 Slash Commands

在 `~/.factory/commands/` 目录下创建 Markdown 文件，可定义可复用的自定义命令，通过 `/commands` 管理 。[[docs.factory](https://docs.factory.ai/cli/getting-started/video-walkthrough)]​

## Custom Droids（子智能体）

在 `.factory/droids/` 下编写带 YAML frontmatter 的 Markdown 文件，定义专用子 Agent（指定模型、工具权限、系统提示等），主 Droid 可将任务委派给子 Droid 。sidbharath+1

text

`--- name: test-runner model: claude-sonnet-4-6 tools: [Bash, ReadFile] --- 你是一个专门运行和修复测试的 Agent...`

## 输出格式控制

封装到脚本时，可使用结构化输出 ：[[docs.factory](https://docs.factory.ai/)]​

bash

`droid exec -o json "document API"           # JSON 输出 droid exec -o stream-json "analyze code"    # 流式 JSON`

---

## 关键 CLI Flags 速查

|参数|说明|
|---|---|
|`-f <path>`|从文件读取 prompt|
|`-m <model>`|指定模型（如 `claude-sonnet-4-6`）|
|`--auto <level>`|自主级别 low/medium/high|
|`--use-spec`|先规划再执行|
|`-o <format>`|输出格式 text/json/stream-json|
|`--cwd <path>`|指定工作目录|
|`--tag <name>`|会话标签，便于日志过滤|
|`--enabled-tools` / `--disabled-tools`|精细控制可用工具 [[docs.factory](https://docs.factory.ai/)]​|

---

## 建议的封装策略

1. **将 prompt 写入 `.factory/prompts/` 目录**下的 Markdown 文件，用 `droid exec -f` 调用，便于版本管理
    
2. **CI/CD 场景**用 `--auto high` + `FACTORY_API_KEY` 环境变量实现完全无人值守
    
3. **危险操作**（如 deploy）建议用 `--use-spec` 先生成规划再执行，降低风险
    
4. **创建 Custom Droids** 将特定领域任务（测试、安全审查、文档生成）封装为独立子 Agent，复用性更强[[docs.factory](https://docs.factory.ai/cli/configuration/custom-droids)]​
    

你当前想封装的是哪类工作流（代码审查、测试自动化、还是部署流水线）？