# 分析 english-bot 项目

**时间**: 2026-03-03 18:05
**类型**: 项目分析
**状态**: ✅ 完成

---

## 项目概览

**项目名称**: Pi English - CLI English Teacher Agent
**位置**: `~/workspace/english-bot/`
**版本**: 0.1.0
**语言**: TypeScript
**目的**: CLI 英语教师 Agent，通过日常对话帮助用户提高英语水平

---

## 技术栈

**核心依赖**:
- `@mariozechner/pi-agent-core` - Agent 运行时（v0.52.12）
- `@mariozechner/pi-ai` - 多提供商 LLM 抽象（v0.52.12）
- `@mariozechner/pi-tui` - 终端 UI（v0.52.12）
- `chalk` - 终端颜色（v5.3.0）
- `ora` - 加载动画（v8.0.1）

**开发依赖**:
- `typescript` - TypeScript 编译器（v5.7.3）
- `tsx` - TypeScript 执行器（v4.19.2）
- `biome` - Linter/Formatter（v1.9.4）
- `vitest` - 测试框架（v2.1.8）

**默认模型**: 智谱 AI glm-4.5-air（高性价比）

---

## 主要功能

1. **自由对话练习** - 自然聊天，实时获得纠正
2. **进度跟踪** - 追踪学习连续天数和常见错误
3. **场景练习** - 点餐、面试、旅行、购物等
4. **本地存储** - 所有数据存储在 `~/.pi-english/`
5. **反复错误检测** - 识别模式并帮助改进
6. **视觉定制** - 颜色、表情符号、打字效果等

---

## 项目结构

```
english-bot/
├── src/
│   ├── cli.ts           # 入口（CLI）
│   ├── agent.ts         # Agent 配置
│   ├── types.ts         # 类型定义
│   ├── config.ts        # 配置管理
│   ├── tools/           # 工具模块
│   │   ├── article      # 文章相关
│   │   ├── goals        # 目标管理
│   │   ├── progress     # 进度跟踪
│   │   ├── scenario     # 场景练习
│   │   └── vocabulary   # 词汇管理
│   ├── display/         # 显示工具
│   ├── commands/        # 命令处理
│   ├── prompts/         # 系统提示
│   └── storage/         # 文件存储
├── tasks/               # 任务管理
│   └── pending/         # 待办任务
├── dist/                # 编译输出
└── data/                # 数据文件
```

---

## 数据存储

所有数据存储在 `~/.pi-english/`:

```
~/.pi-english/
├── profile.json          # 用户水平和偏好
├── mistakes.json         # 分类错误记录
├── vocabulary.json       # 学到的单词
├── stats.json           # 连续天数和统计
└── sessions/            # 每日对话日志
    └── YYYY-MM-DD.jsonl
```

---

## 待办任务（tasks/pending/）

1. **TASK_001_commit_goals.md** - 提交目标
2. **TASK_002_code_review.md** - 代码审查
3. **TASK_003_unit_tests_tools.md** - 工具单元测试
4. **TASK_004_unit_tests_storage.md** - 存储单元测试
5. **TASK_005_unit_tests_display.md** - 显示单元测试

---

## 使用方式

**安装**:
```bash
npm install
npm run build
npm link  # 使 'pi-english' 全局可用
```

**运行**:
```bash
pi-english                    # 基本对话
pi-english --scenario ordering-food  # 场景练习
pi-english --stats            # 查看统计
pi-english --review           # 复习错误
pi-english --configure        # 配置向导
```

**会话内命令**:
- `/scenario <name>` - 切换场景
- `/stats` - 查看统计
- `/review` - 复习错误
- `/settings` - 调整视觉偏好
- `/quit` - 结束会话

---

## 特色功能

1. **场景练习**:
   - daily-routine - 日常作息
   - ordering-food - 点餐
   - job-interview - 面试
   - travel - 旅行
   - shopping - 购物

2. **视觉定制**:
   - 颜色方案（红/绿/黄/蓝）
   - 表情符号等级（none/minimal/moderate/rich）
   - 分隔符样式（line/box/minimal）
   - 打字效果

3. **智能纠正**:
   - 实时纠正语法错误
   - 解释错误原因
   - 记录反复出现的错误

---

## 项目状态

- ✅ 核心功能已完成
- ✅ 编译成功（dist/ 目录存在）
- 🔄 待办：代码审查、单元测试
- 📝 使用智谱 AI 作为默认模型

---

## 备注

- 这是一个完整的 CLI 英语学习工具
- 代码结构清晰，模块化设计
- 使用 pi-mono 框架构建
- 本地存储，隐私友好
- 适合中国用户（默认使用智谱 AI）
