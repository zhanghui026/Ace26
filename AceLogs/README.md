# Ace Logs - 工作记录

**创建时间**: 2026-03-03
**维护者**: Ace (OpenClaw)

---

## 目录结构

```
AceLogs/
├── droid/                    # Droid 任务记录
│   ├── 2026-03-03-*.md      # 按日期 + 任务类型命名
│   └── ...
├── sessions/                 # 重要会话记录（可选）
└── README.md                 # 本文件
```

## 文件命名规范

**格式**: `YYYY-MM-DD-任务类型-简短描述.md`

**任务类型**:
- `coding` - 编码任务
- `refactor` - 重构任务
- `bugfix` - Bug 修复
- `config` - 配置变更
- `test` - 测试编写
- `docs` - 文档生成
- `research` - 技术调研

**示例**:
- `2026-03-03-coding-hello-factory.md`
- `2026-03-03-config-droid-default-model.md`
- `2026-03-03-refactor-auth-module.md`

## 记录模板

每个 Droid 任务记录应包含：

```markdown
# 任务标题

**时间**: YYYY-MM-DD HH:MM
**模型**: minimax-m2.5 (默认) / 其他
**Autonomy**: low / medium / high
**状态**: ✅ 成功 / ❌ 失败 / 🔄 进行中

---

## 任务描述

（让 Droid 做什么）

## 调用命令

```bash
droid exec --auto medium "任务描述"
```

## 输出结果

（Droid 的输出）

## 备注

（任何需要注意的事项）
```

---

## 工作流程

1. **Ace** 接收用户任务
2. **Ace** 判断是否需要 Droid（编码任务）
3. **Ace** 根据升级决策树选择模型
4. **Ace** 调用 Droid 执行任务
5. **Ace** 记录任务到 `droid/` 目录
6. **Ace** 向用户汇报结果

---

## 相关文档

- Droid 使用策略: `~/2026/Tools/Droid-Usage.md`
- Ace 长期记忆: `~/.openclaw/workspace/MEMORY.md`
- Ace 工具笔记: `~/.openclaw/workspace/TOOLS.md`
