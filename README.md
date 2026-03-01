# 2026 技术文档索引

> 快速访问和查找技术文档

## CLIProxyAPI 图片生成

### 📚 [完整使用指南](./CLIProxyAPI图片生成使用指南.md)
**适合人类深度学习**
- 详细的 API 说明和使用方法
- 完整的 curl 命令示例
- 端到端工作流程
- 故障排查指南
- 23 KB | 1000+ 行

**关键章节：**
- [快速开始](./CLIProxyAPI图片生成使用指南.md#快速开始)
- [获取可用模型列表](./CLIProxyAPI图片生成使用指南.md#获取可用模型列表)
- [使用 curl 生成图片](./CLIProxyAPI图片生成使用指南.md#使用-curl-生成图片)
- [完整工作流程](./CLIProxyAPI图片生成使用指南.md#完整工作流程)
- [API 参考](./CLIProxyAPI图片生成使用指南.md#api-参考)

### 🤖 [AI 快速学习版](./CLIProxyAPI图片生成-AI快速学习版.md)
**专为 AI 助手优化**
- 精简核心概念
- 关键命令集合
- 快速参考卡片
- 测试清单
- 16 KB | 600+ 行

**关键章节：**
- [核心架构](./CLIProxyAPI图片生成-AI快速学习版.md#核心架构)
- [最小可用命令集](./CLIProxyAPI图片生成-AI快速学习版.md#最小可用命令集)
- [Python 通用解析代码](./CLIProxyAPI图片生成-AI快速学习版.md#python-通用解析代码)
- [关键要点总结](./CLIProxyAPI图片生成-AI快速学习版.md#关键要点总结)

---

## 快速命令参考

### 检查服务状态
```bash
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -m json.tool > /dev/null && echo "✓ 服务正常" || echo "✗ 服务异常"
```

### 使用 Claude Code Skill
```bash
/image-generator 你的图片描述
```

### 使用 curl 命令
```bash
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{
    "model": "gemini-3-pro-image-preview",
    "extra_body": {"size": "1024x1024"},
    "messages": [{"role": "user", "content": "描述"}]
  }' > response.json
```

---

## 相关资源

### 项目链接
- CLIProxyAPI GitHub: https://github.com/router-for-me/CLIProxyAPI
- 本地路径: `/Users/zhanghui/workspace/github/CLIProxyAPI`

### 配置文件
- CLIProxyAPI 配置: `~/workspace/github/CLIProxyAPI/config.claude.yaml`
- Skill 配置: `~/.claude/skills/image-generator/config.yaml`
- 认证目录: `~/.cli-proxy-api/auths/`

### 常用命令
```bash
# 启动 CLIProxyAPI
cd ~/workspace/github/CLIProxyAPI
go run ./cmd/server -config config.claude.yaml

# 或使用别名（如果已配置）
cproxy

# 运行 skill 测试
~/.claude/skills/image-generator/test-skill.sh
```

---

## 文档更新记录

| 日期 | 文档 | 版本 | 说明 |
|------|------|------|------|
| 2026-02-05 | CLIProxyAPI图片生成使用指南.md | 1.0 | 初始版本，完整文档 |
| 2026-02-05 | CLIProxyAPI图片生成-AI快速学习版.md | 1.0 | AI 优化版本 |
| 2026-02-05 | README.md | 1.0 | 索引文件 |

---

## 目录结构

```
~/2026/
├── README.md                              # 本文件（索引）
├── CLIProxyAPI图片生成使用指南.md          # 完整指南
└── CLIProxyAPI图片生成-AI快速学习版.md     # AI 学习版
```

---

## 使用建议

### 对于人类用户
1. 首次学习：阅读[完整使用指南](./CLIProxyAPI图片生成使用指南.md)
2. 快速查找：使用本 README 的快速命令参考
3. 深入了解：查看完整指南的相关章节

### 对于 AI 助手
1. 快速掌握：优先阅读 [AI 快速学习版](./CLIProxyAPI图片生成-AI快速学习版.md)
2. 关键信息：记住"关键要点总结"章节
3. 实际应用：使用"最小可用命令集"和"Python 通用解析代码"

---

*最后更新: 2026-02-05*
