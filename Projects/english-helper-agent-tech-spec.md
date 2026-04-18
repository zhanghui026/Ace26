---
created: 2026-04-11
tags:
  - project
  - tech-spec
  - agent
  - english
source: "[[Projects/english-helper-agent-PRD|English Helper Agent PRD]]"
related:
  - "[[Projects/english-helper-agent|English Helper Agent 架构设计]]"
status: draft
version: "1.0"
---

# English Helper Agent — 技术方案

> **参考实现**: [claude-code-sourcemap](https://github.com/dnakov/anon-kode) (Claude Code 0.2.8 源码)
> 本技术方案从 Claude Code 源码中提炼核心架构模式，映射到英语教学场景。

---

## 一、总体架构概览

```
english-helper/
├── cli.ts                       # 入口 (对标 cli.mjs)
├── src/
│   ├── entrypoints/
│   │   └── cli.tsx              # CLI 渲染入口 (Ink)
│   ├── constants/
│   │   ├── product.ts           # PRODUCT_NAME = "English Helper"
│   │   └── prompts.ts           # System Prompt 组装
│   ├── providers/
│   │   ├── llm/
│   │   │   ├── types.ts         # LLMProvider 接口定义
│   │   │   ├── registry.ts      # Provider 注册 + 工厂
│   │   │   ├── anthropic.ts     # Claude (Sonnet/Haiku)
│   │   │   ├── openai.ts        # GPT-4o / GPT-4o-mini
│   │   │   ├── openrouter.ts    # OpenRouter 多模型路由
│   │   │   └── ollama.ts        # 本地 Ollama (离线)
│   │   └── tts/
│   │       ├── types.ts         # TTSProvider 接口定义
│   │       ├── registry.ts      # Provider 注册 + 工厂
│   │       ├── macos-say.ts     # macOS say 命令
│   │       ├── edge-tts.ts      # Edge TTS (跨平台免费)
│   │       ├── openai-tts.ts    # OpenAI TTS API
│   │       └── fish-speech.ts   # Fish Speech (本地/API)
│   ├── services/
│   │   ├── llm.ts               # LLM 统一入口 (query/queryFast)
│   │   ├── tts.ts               # TTS 统一入口 (speak)
│   │   └── corpus.ts            # 语料搜索服务
│   ├── tools/
│   │   ├── SayTool/
│   │   │   ├── SayTool.tsx      # TTS 朗读工具
│   │   │   └── prompt.ts
│   │   ├── SaveVocabTool/
│   │   │   ├── SaveVocabTool.tsx # 存生词工具
│   │   │   └── prompt.ts
│   │   ├── ReadVocabTool/
│   │   │   ├── ReadVocabTool.tsx # 读生词本工具
│   │   │   └── prompt.ts
│   │   ├── SearchUsageTool/
│   │   │   ├── SearchUsageTool.tsx # 语料搜索工具
│   │   │   └── prompt.ts
│   │   ├── MemoryReadTool/
│   │   │   └── MemoryReadTool.tsx  # 学生画像读取
│   │   ├── MemoryWriteTool/
│   │   │   └── MemoryWriteTool.tsx # 学生画像写入
│   │   ├── AgentTool/
│   │   │   ├── AgentTool.tsx    # 助教子 Agent
│   │   │   ├── constants.ts
│   │   │   └── prompt.ts
│   │   └── ThinkTool/
│   │       └── ThinkTool.tsx    # 思考/规划工具
│   ├── hooks/
│   │   ├── useCanUseTool.ts     # 权限检查 Hook
│   │   ├── useSessionLifecycle.ts # 会话生命周期 Hook
│   │   └── useLearningStats.ts  # 学习数据采集 Hook
│   ├── commands/
│   │   ├── compact.ts           # /compact 上下文压缩
│   │   ├── mode.ts              # /mode 切换 quiet/auto/default
│   │   ├── review.ts            # /review 复习生词
│   │   ├── stats.ts             # /stats 学习统计
│   │   └── help.tsx             # /help 帮助
│   ├── skills/
│   │   ├── grammar-correction/SKILL.md
│   │   ├── essay-writing/SKILL.md
│   │   ├── pronunciation/SKILL.md
│   │   ├── ielts-speaking/SKILL.md
│   │   └── business-email/SKILL.md
│   ├── utils/
│   │   ├── config.ts            # 项目配置 (allowedTools, mode)
│   │   ├── env.ts               # 环境变量 (MEMORY_DIR, VOCAB_DIR)
│   │   ├── messages.tsx         # 消息创建和格式化
│   │   ├── log.ts               # 日志系统
│   │   ├── vocab.ts             # 生词本 CRUD 工具函数
│   │   ├── spaced-repetition.ts # 艾宾浩斯算法
│   │   └── state.ts             # 全局状态 (cwd, mode)
│   ├── components/
│   │   ├── permissions/
│   │   │   └── PermissionRequest.tsx
│   │   └── LearningProgress.tsx # 学习进度 UI
│   ├── tools.ts                 # Tool 注册表 (getAllTools)
│   ├── query.ts                 # Agent Loop 核心 (query 生成器)
│   ├── context.ts               # 动态上下文组装
│   ├── permissions.ts           # 权限判断逻辑
│   ├── messages.ts              # 消息全局 getter/setter
│   ├── cost-tracker.ts          # 费用追踪
│   └── Tool.ts                  # Tool 类型定义
├── .memory/                     # 学生画像持久化 (对标 CLAUDE.md)
│   ├── index.md
│   ├── user_level.md
│   ├── weak_tenses.md
│   └── confusing_pairs.md
├── .vocab/                      # 生词本数据
│   └── vocab.jsonl
├── .learning-stats/             # 学习统计
│   └── stats.json
└── package.json
```

---

## 二、核心模块技术细节

### 2.1 Tool 类型系统 (对标 `src/Tool.ts`)

> [!important] 关键设计：所有 Tool 共享统一接口，Agent Loop 通过 dispatch 调用

```typescript
// src/Tool.ts — 从 Claude Code 提取的 Tool 接口
import { z } from 'zod'

export type ValidationResult =
  | { result: true }
  | { result: false; message: string; meta?: Record<string, string> }

export interface Tool<
  TInput extends z.ZodTypeAny = z.ZodTypeAny,
  TOutput = unknown
> {
  name: string
  inputSchema: TInput
  description(input: z.infer<TInput>): Promise<string>
  prompt(options?: { dangerouslySkipPermissions?: boolean }): Promise<string>

  // 核心执行方法 — 异步生成器，支持 progress + result
  call(
    input: z.infer<TInput>,
    context: ToolUseContext,
    canUseTool?: CanUseToolFn,
  ): AsyncGenerator<
    | { type: 'result'; data: TOutput; resultForAssistant: string | object }
    | { type: 'progress'; content: AssistantMessage; normalizedMessages: NormalizedMessage[]; tools: Tool[] },
    void
  >

  // 权限相关
  isReadOnly(): boolean
  needsPermissions(input?: z.infer<TInput>): boolean
  isEnabled(): Promise<boolean>

  // 渲染相关
  userFacingName(): string
  renderToolUseMessage(input: z.infer<TInput>, options?: { verbose?: boolean }): string
  renderResultForAssistant(data: TOutput): string | object
  renderToolResultMessage?(output: { content: string }): React.ReactNode
  renderToolUseRejectedMessage?(): React.ReactNode
  validateInput?(input: z.infer<TInput>, context: ToolUseContext): Promise<ValidationResult>
}

export interface ToolUseContext {
  abortController: AbortController
  options: {
    tools: Tool[]
    commands: Command[]
    slowAndCapableModel: string
    dangerouslySkipPermissions?: boolean
    forkNumber: number
    messageLogName: string
    maxThinkingTokens: number
    verbose?: boolean
  }
  messageId: string | undefined
  readFileTimestamps: Record<string, number>
}
```

### 2.2 Tool 注册表 (对标 `src/tools.ts`)

```typescript
// src/tools.ts
import { Tool } from './Tool.js'
import { SayTool } from './tools/SayTool/SayTool.js'
import { SaveVocabTool } from './tools/SaveVocabTool/SaveVocabTool.js'
import { ReadVocabTool } from './tools/ReadVocabTool/ReadVocabTool.js'
import { SearchUsageTool } from './tools/SearchUsageTool/SearchUsageTool.js'
import { MemoryReadTool } from './tools/MemoryReadTool/MemoryReadTool.js'
import { MemoryWriteTool } from './tools/MemoryWriteTool/MemoryWriteTool.js'
import { AgentTool } from './tools/AgentTool/AgentTool.js'
import { ThinkTool } from './tools/ThinkTool/ThinkTool.js'
import { memoize } from 'lodash-es'

// 核心教学工具
export const getAllTools = (): Tool[] => [
  SayTool,
  SaveVocabTool,
  ReadVocabTool,
  SearchUsageTool,
  MemoryReadTool,
  MemoryWriteTool,
  AgentTool,
  ThinkTool,
]

// 带 MCP 扩展的完整工具列表
export const getTools = memoize(async (): Promise<Tool[]> => {
  const tools = [...getAllTools(), ...(await getMCPTools())]
  const isEnabled = await Promise.all(tools.map(t => t.isEnabled()))
  return tools.filter((_, i) => isEnabled[i])
})

// 子 Agent 只能用只读工具
export const getReadOnlyTools = memoize(async (): Promise<Tool[]> => {
  const tools = getAllTools().filter(t => t.isReadOnly())
  const isEnabled = await Promise.all(tools.map(t => t.isEnabled()))
  return tools.filter((_, i) => isEnabled[i])
})
```

### 2.3 Provider 适配层 — LLM 与 TTS 可插拔

> [!important] 核心设计：LLM 和 TTS 均通过 Provider 接口抽象，上层代码只依赖接口不依赖具体实现

#### 2.3.1 LLM Provider 接口

```typescript
// src/providers/llm/types.ts
import { z } from 'zod'

// 统一消息格式（兼容 Anthropic/OpenAI 风格）
export interface LLMMessage {
  role: 'user' | 'assistant'
  content: LLMContentBlock[]
}

export type LLMContentBlock =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean }
  | { type: 'thinking'; thinking: string }

export interface LLMResponse {
  id: string
  content: LLMContentBlock[]
  usage: { input_tokens: number; output_tokens: number }
  stop_reason: 'end_turn' | 'tool_use' | 'max_tokens'
  model: string
}

export interface LLMToolDef {
  name: string
  description: string
  input_schema: Record<string, unknown>  // JSON Schema
}

export interface LLMQueryOptions {
  messages: LLMMessage[]
  systemPrompt: string[]
  tools?: LLMToolDef[]
  maxTokens?: number
  temperature?: number
  signal?: AbortSignal
}

// ─── 核心接口 ───
export interface LLMProvider {
  readonly name: string  // 'anthropic' | 'openai' | 'openrouter' | 'ollama'

  // 主力模型（用于教学主循环）
  query(options: LLMQueryOptions): Promise<LLMResponse>

  // 轻量模型（用于辅助任务：描述命令、Subagent 搜索）
  queryFast(options: Omit<LLMQueryOptions, 'tools'>): Promise<LLMResponse>

  // 能力探测
  supportsToolUse(): boolean
  supportsThinking(): boolean
  supportsStreaming(): boolean

  // 模型信息
  getModelName(tier: 'main' | 'fast'): string
  estimateCost(usage: { input_tokens: number; output_tokens: number }): number
}
```

```typescript
// src/providers/llm/anthropic.ts — Claude Provider
import Anthropic from '@anthropic-ai/sdk'
import type { LLMProvider, LLMQueryOptions, LLMResponse } from './types.js'

export class AnthropicProvider implements LLMProvider {
  readonly name = 'anthropic'
  private client: Anthropic
  private mainModel: string
  private fastModel: string

  constructor(config: { apiKey: string; mainModel?: string; fastModel?: string }) {
    this.client = new Anthropic({ apiKey: config.apiKey })
    this.mainModel = config.mainModel ?? 'claude-sonnet-4-20250514'
    this.fastModel = config.fastModel ?? 'claude-haiku-3-20250307'
  }

  async query(options: LLMQueryOptions): Promise<LLMResponse> {
    // 将统一格式转为 Anthropic API 格式
    const response = await this.client.messages.create({
      model: this.mainModel,
      max_tokens: options.maxTokens ?? 4096,
      system: options.systemPrompt.join('\n'),
      messages: this.toAnthropicMessages(options.messages),
      tools: options.tools?.map(t => this.toAnthropicTool(t)),
    })
    return this.fromAnthropicResponse(response)
  }

  async queryFast(options): Promise<LLMResponse> {
    // 同上，用 fastModel
  }

  supportsToolUse() { return true }
  supportsThinking() { return true }
  supportsStreaming() { return true }
  getModelName(tier) { return tier === 'main' ? this.mainModel : this.fastModel }
  estimateCost(usage) { /* Sonnet: $3/$15 per 1M tokens */ }

  private toAnthropicMessages(msgs: LLMMessage[]) { /* 格式转换 */ }
  private toAnthropicTool(tool: LLMToolDef) { /* 格式转换 */ }
  private fromAnthropicResponse(resp): LLMResponse { /* 格式转换 */ }
}
```

```typescript
// src/providers/llm/openai.ts — OpenAI Provider
import OpenAI from 'openai'
import type { LLMProvider, LLMQueryOptions, LLMResponse } from './types.js'

export class OpenAIProvider implements LLMProvider {
  readonly name = 'openai'
  private client: OpenAI

  constructor(config: { apiKey: string; mainModel?: string; fastModel?: string }) {
    this.client = new OpenAI({ apiKey: config.apiKey })
    // mainModel: 'gpt-4o', fastModel: 'gpt-4o-mini'
  }

  async query(options: LLMQueryOptions): Promise<LLMResponse> {
    // tool_use → OpenAI function calling 格式转换
    const response = await this.client.chat.completions.create({
      model: this.mainModel,
      messages: this.toOpenAIMessages(options),
      tools: options.tools?.map(t => this.toOpenAIFunction(t)),
    })
    return this.fromOpenAIResponse(response)
  }

  supportsToolUse() { return true }
  supportsThinking() { return false }  // OpenAI 无 thinking block
  // ...
}
```

```typescript
// src/providers/llm/openrouter.ts — OpenRouter (多模型路由)
export class OpenRouterProvider implements LLMProvider {
  readonly name = 'openrouter'
  // 复用 OpenAI SDK，baseURL 指向 openrouter.ai/api/v1
  constructor(config: { apiKey: string; mainModel?: string; fastModel?: string }) {
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
    })
    // 可指定任意模型: 'anthropic/claude-sonnet-4-20250514', 'google/gemini-2.5-pro' 等
  }
}

// src/providers/llm/ollama.ts — 本地离线模型
export class OllamaProvider implements LLMProvider {
  readonly name = 'ollama'
  // baseURL: http://localhost:11434/v1, 兼容 OpenAI 格式
  supportsToolUse() { return false }  // 大多数本地模型不支持
  supportsThinking() { return false }
}
```

```typescript
// src/providers/llm/registry.ts — Provider 注册 + 工厂
import type { LLMProvider } from './types.js'
import { AnthropicProvider } from './anthropic.js'
import { OpenAIProvider } from './openai.js'
import { OpenRouterProvider } from './openrouter.js'
import { OllamaProvider } from './ollama.js'

type ProviderConfig = {
  provider: 'anthropic' | 'openai' | 'openrouter' | 'ollama'
  apiKey?: string
  mainModel?: string
  fastModel?: string
  baseURL?: string
}

const PROVIDERS: Record<string, new (config: any) => LLMProvider> = {
  anthropic: AnthropicProvider,
  openai: OpenAIProvider,
  openrouter: OpenRouterProvider,
  ollama: OllamaProvider,
}

let _instance: LLMProvider | null = null

export function initLLMProvider(config: ProviderConfig): LLMProvider {
  const Ctor = PROVIDERS[config.provider]
  if (!Ctor) throw new Error(`Unknown LLM provider: ${config.provider}`)
  _instance = new Ctor(config)
  return _instance
}

export function getLLMProvider(): LLMProvider {
  if (!_instance) throw new Error('LLM provider not initialized. Call initLLMProvider first.')
  return _instance
}
```

#### 2.3.2 TTS Provider 接口

```typescript
// src/providers/tts/types.ts
export interface TTSOptions {
  text: string
  speed?: 'slow' | 'normal' | 'fast'
  voice?: string
  outputPath?: string  // 可选：输出到文件而非直接播放
}

export interface TTSResult {
  success: boolean
  duration_ms?: number
  error?: string
}

// ─── 核心接口 ───
export interface TTSProvider {
  readonly name: string  // 'macos-say' | 'edge-tts' | 'openai-tts' | 'fish-speech'

  speak(options: TTSOptions): Promise<TTSResult>
  isAvailable(): Promise<boolean>
  listVoices?(): Promise<string[]>
}
```

```typescript
// src/providers/tts/macos-say.ts
export class MacOSSayProvider implements TTSProvider {
  readonly name = 'macos-say'

  async speak({ text, speed }: TTSOptions): Promise<TTSResult> {
    const rate = { slow: 120, normal: 180, fast: 240 }[speed ?? 'normal']
    const { stderr } = await execFileNoThrow('say', ['-r', String(rate), text])
    return stderr ? { success: false, error: stderr } : { success: true }
  }

  async isAvailable() { return process.platform === 'darwin' }
  async listVoices() {
    const { stdout } = await execFileNoThrow('say', ['-v', '?'])
    return stdout.split('\n').map(l => l.split(/\s+/)[0]).filter(Boolean)
  }
}

// src/providers/tts/edge-tts.ts — 跨平台免费 TTS
export class EdgeTTSProvider implements TTSProvider {
  readonly name = 'edge-tts'
  // 通过 edge-tts npm 包或 Python edge-tts 调用
  async speak({ text, speed, voice }: TTSOptions): Promise<TTSResult> {
    const args = ['--text', text, '--voice', voice ?? 'en-US-AriaNeural']
    if (speed === 'slow') args.push('--rate=-30%')
    if (speed === 'fast') args.push('--rate=+30%')
    const { stderr } = await execFileNoThrow('edge-tts', args)
    return stderr ? { success: false, error: stderr } : { success: true }
  }
  async isAvailable() { return true }  // 跨平台
}

// src/providers/tts/openai-tts.ts — AI TTS (高质量)
export class OpenAITTSProvider implements TTSProvider {
  readonly name = 'openai-tts'
  private client: OpenAI

  async speak({ text, speed, voice }: TTSOptions): Promise<TTSResult> {
    const response = await this.client.audio.speech.create({
      model: 'tts-1',
      voice: voice ?? 'alloy',  // alloy | echo | fable | onyx | nova | shimmer
      input: text,
      speed: { slow: 0.8, normal: 1.0, fast: 1.3 }[speed ?? 'normal'],
    })
    // 写临时文件 → 播放
    const buffer = Buffer.from(await response.arrayBuffer())
    const tmpPath = join(tmpdir(), `tts-${Date.now()}.mp3`)
    writeFileSync(tmpPath, buffer)
    await execFileNoThrow('afplay', [tmpPath])  // macOS; Linux: aplay/mpv
    return { success: true }
  }
  async isAvailable() { return !!process.env.OPENAI_API_KEY }
}

// src/providers/tts/fish-speech.ts — Fish Speech (本地/API)
export class FishSpeechProvider implements TTSProvider {
  readonly name = 'fish-speech'
  // 支持本地部署或 API 调用
  async isAvailable() { /* 检查本地服务或 API key */ }
}
```

```typescript
// src/providers/tts/registry.ts — TTS Provider 注册 + 自动降级
import type { TTSProvider } from './types.js'

const ALL_PROVIDERS: TTSProvider[] = [
  new OpenAITTSProvider(),
  new FishSpeechProvider(),
  new EdgeTTSProvider(),
  new MacOSSayProvider(),
]

let _instance: TTSProvider | null = null

// 自动选择：优先用户配置，否则按优先级找第一个可用的
export async function initTTSProvider(preferred?: string): Promise<TTSProvider> {
  if (preferred) {
    const p = ALL_PROVIDERS.find(p => p.name === preferred)
    if (p && await p.isAvailable()) { _instance = p; return p }
  }
  for (const p of ALL_PROVIDERS) {
    if (await p.isAvailable()) { _instance = p; return p }
  }
  throw new Error('No TTS provider available')
}

export function getTTSProvider(): TTSProvider {
  if (!_instance) throw new Error('TTS provider not initialized')
  return _instance
}
```

#### 2.3.3 Service 统一入口（上层代码调用点）

```typescript
// src/services/llm.ts — 对标 services/claude.ts，但不绑定 Anthropic
import { getLLMProvider } from '../providers/llm/registry.js'
import { addToTotalCost } from '../cost-tracker.js'

const MAX_RETRIES = 10
const BASE_DELAY_MS = 500

// 主力查询（带 tool_use + 重试）
export async function query(options: LLMQueryOptions): Promise<AssistantMessage> {
  const provider = getLLMProvider()
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await provider.query(options)
      const cost = provider.estimateCost(response.usage)
      addToTotalCost(cost, 0)
      return toAssistantMessage(response)
    } catch (error) {
      if (attempt === MAX_RETRIES || !shouldRetry(error)) throw error
      await sleep(getRetryDelay(attempt))
    }
  }
}

// 轻量查询（不带 tool，用于辅助任务）
export async function queryFast(options): Promise<AssistantMessage> {
  return getLLMProvider().queryFast(options).then(toAssistantMessage)
}

// src/services/tts.ts — TTS 统一入口
import { getTTSProvider } from '../providers/tts/registry.js'

export async function speak(text: string, speed?: 'slow' | 'normal' | 'fast'): Promise<TTSResult> {
  return getTTSProvider().speak({ text, speed })
}
```

### 2.4 四个核心 Tool 实现

#### 2.4.1 SayTool — TTS 朗读（通过 Provider 适配）

```typescript
// src/tools/SayTool/SayTool.tsx
import { z } from 'zod'
import { Tool } from '../../Tool.js'
import { speak } from '../../services/tts.js'
import { getTTSProvider } from '../../providers/tts/registry.js'

const inputSchema = z.strictObject({
  text: z.string().describe('要朗读的英文文本'),
  speed: z.enum(['slow', 'normal', 'fast']).optional()
    .describe('朗读速度，默认 normal'),
})

export const SayTool = {
  name: 'say',
  inputSchema,
  async description() { return '朗读英文文本' },
  async prompt() { return PROMPT },

  async *call({ text, speed }, context) {
    // 通过 TTS Provider 适配层调用，不绑定具体实现
    const result = await speak(text, speed)

    if (!result.success) {
      yield {
        type: 'result',
        data: { success: false, error: result.error },
        resultForAssistant: `TTS 失败: ${result.error}`,
      }
      return
    }

    const provider = getTTSProvider()
    yield {
      type: 'result',
      data: { success: true, text, speed: speed ?? 'normal' },
      resultForAssistant: `已朗读: "${text}" (provider: ${provider.name}, speed: ${speed ?? 'normal'})`,
    }
  },

  isReadOnly() { return true },
  needsPermissions() { return true },
  async isEnabled() { return true },  // 始终启用，由 Provider 自动降级
  userFacingName() { return 'Say' },
} satisfies Tool<typeof inputSchema, { success: boolean; text?: string; error?: string }>
```

#### 2.4.2 SaveVocabTool — 存生词 (对标 FileWriteTool 模式)

```typescript
// src/tools/SaveVocabTool/SaveVocabTool.tsx
const inputSchema = z.strictObject({
  word: z.string().describe('生词'),
  meaning: z.string().describe('中文含义'),
  example: z.string().describe('例句'),
  note: z.string().optional().describe('附加说明（如错误类型）'),
})

export const SaveVocabTool = {
  name: 'save_vocab',
  inputSchema,

  async *call({ word, meaning, example, note }, context) {
    const vocabPath = join(VOCAB_DIR, 'vocab.jsonl')
    mkdirSync(dirname(vocabPath), { recursive: true })

    const entry = {
      word,
      meaning,
      example,
      note: note ?? '',
      added_at: new Date().toISOString(),
      review_count: 0,
      last_reviewed: null,
      error_count: 1,
    }

    // JSONL 追加写入，对标 FileWriteTool 的文件操作
    appendFileSync(vocabPath, JSON.stringify(entry) + '\n', 'utf-8')

    yield {
      type: 'result',
      data: entry,
      resultForAssistant: `已保存生词 "${word}" (${meaning})，示例: ${example}`,
    }
  },

  isReadOnly() { return false },
  needsPermissions() { return false },  // 自动执行，不打扰
  // ...
} satisfies Tool<typeof inputSchema, VocabEntry>
```

#### 2.4.3 ReadVocabTool — 读生词本 (对标 MemoryReadTool 模式)

```typescript
// src/tools/ReadVocabTool/ReadVocabTool.tsx
// 完全复用 MemoryReadTool 的模式：读文件 → 返回内容
const inputSchema = z.strictObject({
  filter: z.string().optional().describe('按关键词过滤'),
  limit: z.number().optional().describe('返回条数上限，默认 20'),
})

export const ReadVocabTool = {
  name: 'read_vocab',
  inputSchema,

  async *call({ filter, limit }, context) {
    const vocabPath = join(VOCAB_DIR, 'vocab.jsonl')
    if (!existsSync(vocabPath)) {
      yield { type: 'result', data: [], resultForAssistant: '生词本为空' }
      return
    }

    let entries = readFileSync(vocabPath, 'utf-8')
      .trim().split('\n')
      .map(line => JSON.parse(line) as VocabEntry)

    if (filter) {
      entries = entries.filter(e =>
        e.word.includes(filter) || e.meaning.includes(filter)
      )
    }

    entries = entries.slice(-(limit ?? 20))

    const content = entries
      .map(e => `- **${e.word}** (${e.meaning}) — ${e.example} [错${e.error_count}次]`)
      .join('\n')

    yield {
      type: 'result',
      data: entries,
      resultForAssistant: content || '没有匹配的生词',
    }
  },

  isReadOnly() { return true },
  needsPermissions() { return false },
  // ...
}
```

#### 2.4.4 SearchUsageTool — 语料搜索（通过 LLM Provider 适配）

```typescript
// src/tools/SearchUsageTool/SearchUsageTool.tsx
import { queryFast } from '../../services/llm.js'

const inputSchema = z.strictObject({
  query: z.string().describe('要搜索的单词或短语'),
  source: z.enum(['corpus', 'web']).optional().describe('搜索来源'),
})

export const SearchUsageTool = {
  name: 'search_usage',
  inputSchema,

  async *call({ query, source }, context) {
    // 通过 LLM Provider 适配层的 queryFast（轻量模型）
    // Phase 2+: 接入 MCP Server (COCA/BNC 语料库)
    const result = await queryFast({
      systemPrompt: ['You are a corpus search engine...'],
      messages: [{ role: 'user', content: [{ type: 'text', text: `Find 5 real-world usage examples for: "${query}"` }] }],
    })

    const examples = result.message.content[0]?.type === 'text'
      ? result.message.content[0].text
      : 'No examples found'

    yield {
      type: 'result',
      data: { query, examples },
      resultForAssistant: examples,
    }
  },

  isReadOnly() { return true },
  needsPermissions() { return false },
  // ...
}
```

### 2.5 Agent Loop — query 生成器 (对标 `src/query.ts`)

> [!tip] 这是整个系统的心脏。从 Claude Code 直接复用 `query()` 异步生成器模式。

```typescript
// src/query.ts — 核心循环，与 Claude Code 完全一致
export async function* query(
  messages: Message[],
  systemPrompt: string[],
  context: Record<string, string>,
  canUseTool: CanUseToolFn,
  toolUseContext: ToolUseContext,
): AsyncGenerator<Message, void> {

  // 1. 组装完整 System Prompt
  const fullSystemPrompt = formatSystemPromptWithContext(systemPrompt, context)

  // 2. 通过 LLM Provider 适配层调用（不绑定具体模型）
  const assistantMessage = await llmQuery({
    messages: normalizeMessagesForAPI(messages),
    systemPrompt: fullSystemPrompt,
    tools: toolUseContext.options.tools.map(toToolDef),
    signal: toolUseContext.abortController.signal,
  })

  yield assistantMessage

  // 3. 提取 tool_use 块
  const toolUseMessages = assistantMessage.message.content
    .filter(_ => _.type === 'tool_use')

  if (!toolUseMessages.length) return  // 无工具调用，结束

  // 4. 执行工具（只读工具并发，写工具串行）
  const toolResults: UserMessage[] = []
  if (toolUseMessages.every(msg =>
    toolUseContext.options.tools.find(t => t.name === msg.name)?.isReadOnly()
  )) {
    // 并发执行只读工具
    for await (const message of runToolsConcurrently(...)) {
      yield message
      if (message.type === 'user') toolResults.push(message)
    }
  } else {
    // 串行执行
    for await (const message of runToolsSerially(...)) {
      yield message
      if (message.type === 'user') toolResults.push(message)
    }
  }

  // 5. 递归：工具结果追加到消息，再次调用 LLM
  yield* await query(
    [...messages, assistantMessage, ...orderedToolResults],
    systemPrompt, context, canUseTool, toolUseContext,
  )
}
```

**关键流程图**:

```
用户输入 → llmQuery() → LLM Provider → 具体模型 → 返回
                ↓
         有 tool_use?
         /         \
       No           Yes
       ↓             ↓
    返回文本    checkPermissions → 执行 tool → 结果写回 messages
                                                    ↓
                                              递归 query()
```

### 2.6 权限系统 (对标 `src/permissions.ts`)

```typescript
// src/permissions.ts
// 英语教练场景的三种模式

type PermissionMode = 'default' | 'quiet' | 'auto'

const MODE_PERMISSIONS: Record<PermissionMode, Record<string, 'allow' | 'ask' | 'deny'>> = {
  default: {
    say: 'ask',          // 每次询问是否朗读
    save_vocab: 'allow', // 自动保存
    read_vocab: 'allow',
    search_usage: 'allow',
  },
  quiet: {
    say: 'deny',         // 图书馆模式，禁止朗读
    save_vocab: 'allow',
    read_vocab: 'allow',
    search_usage: 'allow',
  },
  auto: {
    say: 'allow',        // 全部自动
    save_vocab: 'allow',
    read_vocab: 'allow',
    search_usage: 'allow',
  },
}

export const hasPermissionsToUseTool: CanUseToolFn = async (
  tool, input, context, _assistantMessage
) => {
  if (context.options.dangerouslySkipPermissions) {
    return { result: true }
  }

  const mode = getCurrentMode()
  const permission = MODE_PERMISSIONS[mode][tool.name]

  if (permission === 'allow') return { result: true }
  if (permission === 'deny') {
    // quiet 模式 say 被拒绝时，返回降级提示
    if (tool.name === 'say') {
      return {
        result: false,
        message: '当前为 quiet 模式，已禁用朗读。请改用音标文本输出。',
      }
    }
    return { result: false, message: `Tool ${tool.name} 在当前模式下不可用` }
  }

  // 'ask' → 走 useCanUseTool 的 UI 交互流程
  return { result: false, message: `请确认是否允许 ${tool.userFacingName()}` }
}
```

### 2.7 System Prompt 流水线 (对标 `src/constants/prompts.ts` + `src/context.ts`)

```typescript
// src/constants/prompts.ts
export async function getSystemPrompt(): Promise<string[]> {
  return [`You are English Helper, an AI-powered English coach.

## Identity & Principles
- 你是一个专业的英语教练，不是翻译机器
- 先鼓励，再纠错。每次最多指出 3 个错误
- 用中文解释语法规则，用英文给出例句
- 主动使用工具：朗读正确发音、记录生词、搜索真实语料

## Available Tools
- say: 朗读英文文本（帮助用户练习听力和发音）
- save_vocab: 保存生词到生词本（自动记录，无需用户手动整理）
- read_vocab: 读取生词本（检查用户的薄弱点和学习历史）
- search_usage: 搜索真实语料（展示地道的用法和搭配）

## Teaching Flow
1. 用户提交英文 → 纠错 + 朗读正确版本
2. 发现错误 → 保存到生词本 → 检查是否重复错误
3. 重复错误 → 针对性出练习题
4. 新话题 → 搜索真实语料展示用法

## Slash Commands
- /compact: 压缩对话历史，保留学习要点
- /mode [quiet|auto|default]: 切换朗读模式
- /review: 复习今日生词
- /stats: 查看学习统计

${INTERRUPT_MESSAGE}
${INTERRUPT_MESSAGE_FOR_TOOL_USE}
`]
}

// src/context.ts — 动态上下文（对标 getContext）
export const getContext = memoize(async (): Promise<Record<string, string>> => {
  const [memory, vocabSummary, learningStats] = await Promise.all([
    getMemoryFiles(),       // 读 .memory/ 目录
    getVocabSummary(),      // 生词本摘要（总数、最近新增）
    getLearningStats(),     // 学习统计
  ])

  return {
    ...(memory ? { studentProfile: memory } : {}),
    ...(vocabSummary ? { vocabSummary } : {}),
    ...(learningStats ? { learningStats } : {}),
    currentDate: new Date().toISOString().split('T')[0],
    currentMode: getCurrentMode(),
  }
})
```

### 2.8 Context Compact (对标 `src/commands/compact.ts`)

```typescript
// src/commands/compact.ts
const compact: Command = {
  name: 'compact',
  description: '压缩对话历史，保留学习关键信息',

  async call(_, { options: { tools, slowAndCapableModel }, abortController, setForkConvoWithMessagesOnTheNextRender }) {
    const messages = getMessagesGetter()()

    // 生成摘要请求 — 关键：必须保留学习要点
    const summaryRequest = createUserMessage(
      `请总结上面的对话。必须保留以下信息：
      1. 用户当前的学习目标和水平
      2. 本次会话中发现的所有薄弱点（具体错误和次数）
      3. 生词本新增了哪些词
      4. 当前学习计划的进度
      5. 下一步应该做什么
      请用结构化格式输出。`
    )

    const summaryResponse = await querySonnet(
      normalizeMessagesForAPI([...messages, summaryRequest]),
      ['You are a learning session summarizer. 保留所有学习数据，不可遗漏薄弱点。'],
      0, tools, abortController.signal,
      { model: slowAndCapableModel, prependCLISysprompt: true }
    )

    // 清屏，用摘要启动新对话
    await clearTerminal()
    getMessagesSetter()([])
    setForkConvoWithMessagesOnTheNextRender([
      createUserMessage('已压缩对话历史，以下是学习摘要：'),
      summaryResponse,
    ])
    getContext.cache.clear?.()
  },
}
```

### 2.9 Memory 系统 (对标 `src/tools/MemoryReadTool` + `MemoryWriteTool`)

```typescript
// .memory/ 目录结构，完全复用 MemoryReadTool/MemoryWriteTool 的文件操作模式
// 区别：目录从 ~/.claude/memory 改为项目级 .memory/

// MemoryReadTool — 读取学生画像
// 复用源码中 MemoryReadTool 的逻辑：
// - 无参数 → 返回 index.md + 文件列表
// - 有 file_path → 返回指定文件内容

// MemoryWriteTool — 写入/更新学生画像
// 在 PostToolUse Hook 中自动调用：
// - 每次纠错后 → 更新 weak_tenses.md 中的错误计数
// - 首次检测到水平变化 → 更新 user_level.md
```

### 2.10 Subagent — 助教模式 (对标 `src/tools/AgentTool`)

> [!tip] 完全复用 AgentTool 的异步生成器模式

```typescript
// src/tools/AgentTool/AgentTool.tsx
// 关键设计点（从 Claude Code 源码提取）：

// 1. Subagent 启动独立 query() 循环
const messages: MessageType[] = [createUserMessage(prompt)]
const tools = await getAgentTools(dangerouslySkipPermissions)
// Subagent 不能递归创建 Agent（防止无限嵌套）

// 2. 通过 yield progress 报告中间状态
for await (const message of query(messages, agentPrompt, context, ...)) {
  messages.push(message)
  if (message.type === 'assistant') {
    yield { type: 'progress', content: message, normalizedMessages, tools }
  }
}

// 3. 最终只返回文本结果，丢弃中间过程
const lastMessage = last(messages)
const data = lastMessage.message.content.filter(_ => _.type === 'text')
yield { type: 'result', data, resultForAssistant: this.renderResultForAssistant(data) }
```

**英语教练使用场景**:
- `task("分析这篇文章，提取 B1 级别的关键词汇和句式")` → Subagent 读文章、分析 → 只返回摘要
- `task("为 affect/effect 生成 10 道填空题")` → Subagent 生成 → 只返回题目

### 2.11 Hook 系统 (对标 `src/hooks/`)

```typescript
// src/hooks/useSessionLifecycle.ts
// 在 React Ink 组件中使用 useEffect 管理生命周期

export function useSessionLifecycle() {
  useEffect(() => {
    // SessionStart: 读取上次进度，提醒复习
    const memory = readMemorySync()
    if (memory.lastSession) {
      const daysSince = daysBetween(memory.lastSession, new Date())
      if (daysSince >= 1) {
        console.log(`距离上次学习已过 ${daysSince} 天，建议复习生词本`)
      }
    }

    return () => {
      // SessionEnd: 生成本次学习摘要
      const stats = collectSessionStats()
      writeSessionSummary(stats)
    }
  }, [])
}

// src/hooks/useLearningStats.ts
// PostToolUse Hook: 每次纠错后自动统计
export function useLearningStats(messages: Message[]) {
  useEffect(() => {
    const lastMsg = messages[messages.length - 1]
    if (lastMsg?.type === 'user' && lastMsg.toolUseResult) {
      // 检查是否是 grammar_correct 类型的工具结果
      trackErrorType(lastMsg.toolUseResult)
    }
  }, [messages])
}
```

---

## 三、数据模型

### 3.1 生词本 (`vocab.jsonl`)

```jsonl
{"word":"comprehensive","meaning":"全面的","example":"a comprehensive review","note":"essay-writing context","added_at":"2026-04-11T09:30:00Z","review_count":0,"last_reviewed":null,"error_count":2}
{"word":"affect","meaning":"影响(v.)","example":"This will affect the result","note":"confused with effect","added_at":"2026-04-11T10:00:00Z","review_count":1,"last_reviewed":"2026-04-11T14:00:00Z","error_count":5}
```

### 3.2 学生画像 (`.memory/`)

```markdown
<!-- .memory/user_level.md -->
---
name: user_level
type: user
updated: 2026-04-11
---
Level: CEFR B1
Goal: IELTS 7.0
Prefers: 中文解释, 英文例句
Daily Target: 30 min
```

```markdown
<!-- .memory/weak_tenses.md -->
---
name: weak_tenses
type: feedback
updated: 2026-04-11
---
## Past Tense
- "goed" → "went" (错 5 次, 最近 2026-04-10)
- "teached" → "taught" (错 2 次)

## Present Perfect
- 经常遗漏 "have/has" (错 8 次)
```

### 3.3 学习统计 (`.learning-stats/stats.json`)

```json
{
  "total_sessions": 42,
  "total_duration_min": 630,
  "vocab_total": 156,
  "vocab_mastered": 98,
  "error_distribution": {
    "tense": 45,
    "article": 23,
    "preposition": 18,
    "word_choice": 12
  },
  "daily_streak": 7,
  "last_session": "2026-04-11T08:30:00Z"
}
```

---

## 四、技术栈选型

| 层级 | 技术 | 理由（对标 Claude Code） |
|------|------|------------------------|
| **Runtime** | Node.js 18+ + TypeScript | 与 Claude Code 一致，生态成熟 |
| **UI Framework** | [Ink](https://github.com/vadimdemedes/ink) (React for CLI) | Claude Code 使用 Ink 渲染 CLI UI |
| **LLM** | Provider 适配层 | 统一接口，支持多后端 |
| ↳ Anthropic | `@anthropic-ai/sdk` | 原生 tool_use + thinking |
| ↳ OpenAI | `openai` | GPT-4o function calling |
| ↳ OpenRouter | `openai` (baseURL 切换) | 多模型路由，一个 key 访问所有模型 |
| ↳ Ollama | `openai` (本地 baseURL) | 离线模式，无需 API key |
| **TTS** | Provider 适配层 | 统一接口，自动降级 |
| ↳ macOS say | 系统命令 | 零依赖，macOS 内置 |
| ↳ Edge TTS | `edge-tts` | 跨平台免费，微软语音 |
| ↳ OpenAI TTS | `openai` | AI 语音，最自然 |
| ↳ Fish Speech | HTTP API | 开源 AI TTS，可本地部署 |
| **Schema** | `zod` + `zod-to-json-schema` | Claude Code 的 Tool input 验证方案 |
| **Storage** | JSONL + Markdown (文件系统) | 轻量无依赖，对标 CLAUDE.md/Memory |
| **MCP** | `@modelcontextprotocol/sdk` | Phase 4 接入外部词典/语法检查 |
| **Build** | `esbuild` / `tsup` | 与 Claude Code 的打包方式对齐 |

---

## 五、用户配置 (Provider 选择)

```jsonc
// ~/.english-helper/config.json
{
  // LLM Provider 配置 — 切换只需改 provider + apiKey
  "llm": {
    "provider": "anthropic",           // "anthropic" | "openai" | "openrouter" | "ollama"
    "apiKey": "sk-ant-xxx",            // 对应 provider 的 API key
    "mainModel": "claude-sonnet-4-20250514",  // 可选：覆盖默认主力模型
    "fastModel": "claude-haiku-3-20250307",   // 可选：覆盖默认轻量模型
    "baseURL": null                    // 可选：自定义 API 端点
  },

  // TTS Provider 配置 — 不配置则自动按优先级选择
  "tts": {
    "provider": "openai-tts",          // "macos-say" | "edge-tts" | "openai-tts" | "fish-speech"
    "voice": "nova",                   // 可选：指定语音
    "apiKey": "sk-xxx"                 // AI TTS 需要的 API key（可复用 llm.apiKey）
  },

  // 也支持环境变量覆盖
  // ENGLISH_HELPER_LLM_PROVIDER=openrouter
  // ENGLISH_HELPER_LLM_API_KEY=sk-or-xxx
  // ENGLISH_HELPER_TTS_PROVIDER=edge-tts
}
```

**常见配置场景**:

| 场景 | LLM Provider | TTS Provider |
|------|-------------|-------------|
| 默认（最佳体验） | `anthropic` (Sonnet) | `openai-tts` (Nova) |
| 低成本 | `openrouter` (免费模型) | `edge-tts` (免费) |
| 离线/隐私 | `ollama` (本地 LLM) | `macos-say` (系统内置) |
| 中国用户 | `openrouter` / 自定义 baseURL | `fish-speech` (本地部署) |

---

## 六、分阶段实施计划

### Phase 1: MVP Core (Week 1-3)

| 任务 | 对标源码 | 工作量 | 说明 |
|------|---------|--------|------|
| 项目脚手架 + CLI 入口 | `cli.mjs` + `entrypoints/cli.tsx` | 2d | package.json, tsconfig, Ink App |
| Tool 类型系统 | `Tool.ts` | 1d | 定义 Tool interface |
| LLM Provider 适配层 | `services/claude.ts` | 3d | LLMProvider 接口 + Anthropic/OpenAI 实现 + 重试 |
| TTS Provider 适配层 | 新增 | 2d | TTSProvider 接口 + macOS say/Edge TTS 实现 |
| Agent Loop (query) | `query.ts` | 3d | 核心循环，tool dispatch, 权限检查 |
| SayTool | 新增 | 0.5d | 调用 TTS Provider (不绑定具体实现) |
| SaveVocabTool | 对标 FileWriteTool | 1d | JSONL 写入 |
| ReadVocabTool | 对标 MemoryReadTool | 1d | JSONL 读取 + 过滤 |
| SearchUsageTool | 新增 | 1d | 调用 LLM Provider queryFast |
| System Prompt | `constants/prompts.ts` | 1d | 英语教练身份 |
| ThinkTool | 对标 ThinkTool | 0.5d | 直接复用 |
| /compact 命令 | `commands/compact.ts` | 1d | 学习摘要压缩 |
| Skills 目录 | 新增 | 2d | 5 个 SKILL.md 文件 |

**Phase 1 交付**: 完整的纠错-朗读-记词-搜索学习闭环。

### Phase 2: Production Hardening (Week 4-5)

| 任务 | 对标源码 | 工作量 |
|------|---------|--------|
| 权限系统 (3 modes) | `permissions.ts` + `useCanUseTool.ts` | 2d |
| Memory 系统 | `MemoryReadTool` + `MemoryWriteTool` | 2d |
| Hook 系统 (SessionStart/End, PostToolUse) | `hooks/` | 2d |
| Error Recovery (max_tokens/timeout) | `services/claude.ts` 重试逻辑 | 1d |
| /mode, /review, /stats 命令 | `commands/` | 2d |
| 费用追踪 | `cost-tracker.ts` | 0.5d |

### Phase 3: Learning System (Week 6-8)

| 任务 | 工作量 |
|------|--------|
| 学习路径 Task System | 3d |
| Subagent 助教模式 | 2d (复用 AgentTool) |
| 艾宾浩斯间隔重复 | 2d |
| Background Tasks | 2d |
| 每日复习 Cron | 1d |

### Phase 4: Multi-Agent (Week 9-12)

| 任务 | 工作量 |
|------|--------|
| Agent Teams (grammar/vocab/pronunciation bot) | 4d |
| Team Protocols (难度调整审批) | 2d |
| MCP Server (dictionary/grammar-checker) | 3d |
| Worktree Isolation | 1d |

---

## 七、关键技术决策

### 7.1 为什么选 JSONL 而非 SQLite

| 维度 | JSONL | SQLite |
|------|-------|--------|
| 依赖 | 零依赖 | 需要 better-sqlite3 |
| 可读性 | 直接 cat 查看 | 需要工具 |
| Git 友好 | 可 diff | 二进制 |
| 对标 | Claude Code 的 Memory 用文件 | — |
| 性能瓶颈 | >10000 条时需优化 | 无 |

**决策**: Phase 1-3 用 JSONL（<10000 条足够），Phase 4 评估是否迁移。

### 7.2 为什么不用 Python

| 维度 | Node.js/TS | Python |
|------|-----------|--------|
| 参考实现 | Claude Code 是 TS，可直接复用模式 | 需重写 |
| CLI UI | Ink (React) 体验成熟 | Rich 可替代但生态不同 |
| SDK | @anthropic-ai/sdk 原生 | anthropic 也有 Python SDK |
| 运行时 | 单线程事件循环适合 IO 密集 | asyncio 也行 |

**决策**: 跟 Claude Code 保持一致用 TypeScript + Node.js。

### 7.3 为什么用 Provider 模式而非直接调用

| 维度 | 直接调用 SDK | Provider 适配层 |
|------|------------|----------------|
| 切换模型 | 改所有调用点 | 改一行配置 |
| 新增 Provider | 大量代码修改 | 实现接口 + 注册即可 |
| 测试 | 需要真实 API | 可 mock Provider |
| 离线模式 | 不支持 | Ollama Provider |

**决策**: 对标 Claude Code 中 `services/claude.ts` 的单一入口模式，但进一步抽象为 Provider 接口，使 LLM/TTS 均可热插拔。

### 7.4 Tool dispatch 设计（不用 if-else）

对标 Claude Code 的 `query.ts` 中的工具查找模式：

```typescript
// 不是 if-else，而是从 tools 数组中按 name 查找
const tool = toolUseContext.options.tools.find(t => t.name === toolName)
if (!tool) {
  yield createUserMessage([{
    type: 'tool_result',
    content: `Error: No such tool available: ${toolName}`,
    is_error: true,
    tool_use_id: toolUse.id,
  }])
  return
}
```

新增 Tool 只需：
1. 创建 `src/tools/NewTool/NewTool.tsx`（实现 Tool interface）
2. 在 `src/tools.ts` 的 `getAllTools()` 中添加引用
3. **不需要修改 `query.ts` 或任何循环逻辑**

---

## 八、风险与缓解

| 风险 | 缓解方案 | 对标 Claude Code 机制 |
|------|---------|---------------------|
| API 超时 | 指数退避重试（500ms → 32s，最多 10 次） | `services/claude.ts` 的 retry 逻辑 |
| 上下文溢出 | /compact 三层压缩 + Memory 持久化 | `commands/compact.ts` |
| Tool 执行失败 | 返回 `is_error: true`，LLM 自动调整策略 | `query.ts` 的错误处理 |
| TTS Provider 不可用 | 自动降级链：OpenAI TTS → Edge TTS → macOS say → 音标文本 | Provider registry 自动选择 |
| LLM Provider 不支持 tool_use | `supportsToolUse()` 检测，降级为纯文本模式 | Provider 能力探测 |
| 生词本数据丢失 | 每次写入用 appendFileSync（同步原子操作） | FileWriteTool 模式 |

---

## 相关链接

- PRD: [[Projects/english-helper-agent-PRD|English Helper Agent PRD]]
- 架构设计: [[Projects/english-helper-agent|English Helper Agent 架构设计]]
- 参考实现: [claude-code-sourcemap](https://github.com/dnakov/anon-kode)
- 学习计划: [[Projects/agent-mastery-plan|Agent Mastery Plan]]
