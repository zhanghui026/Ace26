# CLIProxyAPI 图片生成使用指南

> 快速参考：使用 CLIProxyAPI 通过 Gemini 模型生成图片的完整指南

## 目录

- [概述](#概述)
- [快速开始](#快速开始)
- [获取可用模型列表](#获取可用模型列表)
- [使用 curl 生成图片](#使用-curl-生成图片)
- [使用 Claude Code Skill](#使用-claude-code-skill)
- [完整工作流程](#完整工作流程)
- [响应格式说明](#响应格式说明)
- [故障排查](#故障排查)
- [API 参考](#api-参考)

---

## 概述

CLIProxyAPI 是一个统一的代理服务器，提供 OpenAI 兼容的 API 接口来访问多个 AI 提供商的服务，包括 Gemini 的图片生成能力。

**关键信息：**
- 默认端口：`8317`
- API 端点：`http://127.0.0.1:8317`
- 认证方式：Bearer Token
- 图片生成模型：`gemini-3-pro-image-preview`

---

## 快速开始

### 1. 启动 CLIProxyAPI

```bash
# 使用 Claude 配置启动
cd /Users/zhanghui/workspace/github/CLIProxyAPI
go run ./cmd/server -config config.claude.yaml

# 或使用别名（如果已配置）
cproxy
```

### 2. 验证服务运行

```bash
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -m json.tool | head -20
```

---

## 获取可用模型列表

### 基础命令

```bash
# 获取所有模型
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -m json.tool
```

### 过滤图片生成模型

```bash
# 只显示图片生成相关模型
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -c "
import sys, json
data = json.load(sys.stdin)
image_models = [m['id'] for m in data.get('data', []) if 'image' in m['id'].lower()]
print('可用的图片生成模型:')
for m in image_models:
    print(f'  - {m}')
"
```

**当前可用模型：**
- `gemini-3-pro-image-preview` - Gemini 图片生成预览版本

### 查看所有可用模型

```bash
# 格式化显示所有模型
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -c "
import sys, json
data = json.load(sys.stdin)
models = [m['id'] for m in data.get('data', [])]
print(f'共 {len(models)} 个可用模型:\n')
for i, m in enumerate(models, 1):
    print(f'{i:2d}. {m}')
"
```

---

## 使用 curl 生成图片

### 方法 1：直接 curl 请求（推荐用于脚本）

```bash
# 创建请求 JSON
cat > /tmp/image-request.json << 'EOF'
{
  "model": "gemini-3-pro-image-preview",
  "extra_body": {"size": "1024x1024"},
  "messages": [
    {
      "role": "user",
      "content": "一只可爱的熊猫在吃竹子"
    }
  ]
}
EOF

# 发送请求并保存响应
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d @/tmp/image-request.json \
  > /tmp/image-response.json

# 提取并保存图片
python3 << 'PYEOF'
import json, base64, re

with open('/tmp/image-response.json', 'r') as f:
    response = json.load(f)

# 获取图片 URL
message = response['choices'][0]['message']
if message.get('images'):
    image_url = message['images'][0]['image_url']['url']
else:
    # 备选：从 content 中提取
    content = message.get('content', '')
    match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', content)
    if match:
        image_url = f"data:image/{match.group(1)};base64,{match.group(2)}"

# 解析并保存
match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', image_url)
if match:
    image_type = match.group(1)
    base64_data = match.group(2)
    image_data = base64.b64decode(base64_data)

    with open(f'panda.{image_type}', 'wb') as f:
        f.write(image_data)

    print(f'✓ 图片已保存: panda.{image_type} ({len(image_data)} bytes)')
PYEOF
```

### 方法 2：一行命令（用于快速测试）

```bash
# 快速生成并保存图片
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{
    "model": "gemini-3-pro-image-preview",
    "extra_body": {"size": "1024x1024"},
    "messages": [{"role": "user", "content": "一朵红玫瑰"}]
  }' | python3 -c "
import json, base64, re, sys
resp = json.load(sys.stdin)
msg = resp['choices'][0]['message']
url = msg['images'][0]['image_url']['url'] if msg.get('images') else ''
match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', url)
if match:
    with open(f'rose.{match.group(1)}', 'wb') as f:
        f.write(base64.b64decode(match.group(2)))
    print(f'✓ 保存成功: rose.{match.group(1)}')
"
```

### 支持的图片尺寸

```bash
# 正方形 (1:1)
"extra_body": {"size": "1024x1024"}

# 横屏 (16:9)
"extra_body": {"size": "1792x1024"}

# 竖屏 (9:16)
"extra_body": {"size": "1024x1792"}

# 经典 (4:3)
"extra_body": {"size": "1216x896"}
```

---

## 使用 Claude Code Skill

### 安装和配置

skill 已安装在：`~/.claude/skills/image-generator/`

**目录结构：**
```
~/.claude/skills/image-generator/
├── skill.yaml           # Skill 元数据
├── SKILL.md            # 详细文档
├── config.yaml         # API 配置
├── test-skill.sh       # 测试脚本
└── scripts/
    └── open-image.sh   # 跨平台图片打开脚本
```

### 基本使用

```bash
# 在 Claude Code 中使用（最简单）
/image-generator 生成一只可爱的猫咪

# 指定尺寸
/image-generator --size 1792x1024 生成一个科技感的背景图

# 指定输出目录
/image-generator --output ./diagrams 生成一个流程图

# 不自动打开图片
/image-generator --no-open 生成一个风景画
```

### 配置文件说明

**位置：** `~/.claude/skills/image-generator/config.yaml`

```yaml
api:
  url: "http://127.0.0.1:8317/v1/chat/completions"
  key: "cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
  model: "gemini-3-pro-image-preview"

output:
  directory: "./images"
  open_after_save: true

default_size: "1024x1024"
```

---

## 完整工作流程

### 端到端示例：生成一张城市天际线图片

```bash
#!/bin/bash
# 文件名: generate-city-skyline.sh

# 1. 配置
API_URL="http://127.0.0.1:8317/v1/chat/completions"
API_KEY="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
MODEL="gemini-3-pro-image-preview"
PROMPT="A futuristic city skyline at sunset with flying cars"
SIZE="1792x1024"
OUTPUT_DIR="./generated-images"

# 2. 创建输出目录
mkdir -p "$OUTPUT_DIR"

# 3. 创建请求
REQUEST=$(cat << EOF
{
  "model": "$MODEL",
  "extra_body": {"size": "$SIZE"},
  "messages": [
    {
      "role": "user",
      "content": "$PROMPT"
    }
  ]
}
EOF
)

# 4. 发送 API 请求
echo "⏳ 正在生成图片..."
RESPONSE_FILE="$OUTPUT_DIR/response.json"
curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "$REQUEST" \
  > "$RESPONSE_FILE"

# 5. 检查错误
if grep -q '"error"' "$RESPONSE_FILE"; then
    echo "❌ API 错误:"
    cat "$RESPONSE_FILE" | python3 -m json.tool
    exit 1
fi

# 6. 提取并保存图片
export OUTPUT_DIR
RESULT=$(python3 << 'PYEOF'
import json, base64, re, os
from datetime import datetime

with open(os.environ['OUTPUT_DIR'] + '/response.json', 'r') as f:
    response = json.load(f)

message = response['choices'][0]['message']

# 获取图片 URL (支持两种格式)
image_url = None
if message.get('images'):
    image_url = message['images'][0]['image_url']['url']
elif message.get('content'):
    match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', message['content'])
    if match:
        image_url = f"data:image/{match.group(1)};base64,{match.group(2)}"

if not image_url:
    print("ERROR: No image found")
    exit(1)

# 解析并保存
match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', image_url)
image_type = match.group(1)
base64_data = match.group(2)
image_data = base64.b64decode(base64_data)

timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
filename = f"city-skyline-{timestamp}.{image_type}"
filepath = os.path.join(os.environ['OUTPUT_DIR'], filename)

with open(filepath, 'wb') as f:
    f.write(image_data)

print(filepath)
PYEOF
)

# 7. 显示结果
if [ -f "$RESULT" ]; then
    FILE_SIZE=$(ls -lh "$RESULT" | awk '{print $5}')
    echo "✅ 图片生成成功!"
    echo "   文件: $RESULT"
    echo "   大小: $FILE_SIZE"
    echo ""
    echo "Markdown 嵌入代码:"
    echo "![City Skyline]($RESULT)"

    # 8. 打开图片
    if command -v open &> /dev/null; then
        open "$RESULT"
    fi
else
    echo "❌ 图片保存失败"
    exit 1
fi
```

**使用方法：**
```bash
chmod +x generate-city-skyline.sh
./generate-city-skyline.sh
```

---

## 响应格式说明

CLIProxyAPI 支持两种响应格式：

### Format 1: 扩展格式（默认）

图片数据在 `images` 数组中：

```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 0,
  "model": "gemini-3-pro-image",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": null,
      "images": [{
        "type": "image_url",
        "image_url": {
          "url": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
        }
      }]
    },
    "finish_reason": "stop"
  }]
}
```

**提取代码：**
```python
image_url = response['choices'][0]['message']['images'][0]['image_url']['url']
```

### Format 2: Markdown 格式（备选）

图片数据在 `content` 字段中：

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "![image](data:image/jpeg;base64,/9j/4AAQSkZJRg...)"
    }
  }]
}
```

**提取代码：**
```python
import re
content = response['choices'][0]['message']['content']
match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', content)
if match:
    image_url = f"data:image/{match.group(1)};base64,{match.group(2)}"
```

### 通用解析函数

```python
def extract_image_url(response):
    """从响应中提取图片 URL，兼容两种格式"""
    message = response.get('choices', [{}])[0].get('message', {})

    # 尝试 Format 1
    if message.get('images'):
        return message['images'][0]['image_url']['url']

    # 尝试 Format 2
    if message.get('content'):
        import re
        match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',
                         message['content'])
        if match:
            return f"data:image/{match.group(1)};base64,{match.group(2)}"

    return None
```

---

## 故障排查

### 1. 连接失败

**错误：** `curl: (7) Failed to connect to 127.0.0.1 port 8317`

**解决方案：**
```bash
# 检查 CLIProxyAPI 是否运行
ps aux | grep cliproxy

# 启动服务
cd /Users/zhanghui/workspace/github/CLIProxyAPI
go run ./cmd/server -config config.claude.yaml

# 或使用别名
cproxy
```

### 2. 认证失败

**错误：** `{"error": {"message": "Unauthorized", "code": 401}}`

**解决方案：**
```bash
# 检查 API Key 是否正确
CONFIG_PATH="$HOME/.claude/skills/image-generator/config.yaml"
grep "key:" "$CONFIG_PATH"

# 验证 API Key
API_KEY="your-api-key-here"
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer $API_KEY" | python3 -m json.tool
```

### 3. 模型容量耗尽

**错误：**
```json
{
  "error": {
    "code": 503,
    "message": "No capacity available for model gemini-3-pro-image",
    "status": "UNAVAILABLE"
  }
}
```

**解决方案：**
- 等待几分钟后重试
- 检查是否有其他可用的图片生成模型
- 确认 Gemini 账户配额

### 4. 响应中没有图片数据

**症状：** `ERROR: No image data found in response`

**调试步骤：**
```bash
# 1. 保存完整响应
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"test"}]}' \
  > debug-response.json

# 2. 检查响应结构
python3 << 'EOF'
import json
with open('debug-response.json', 'r') as f:
    data = json.load(f)
print("Keys in response:", data.keys())
print("Message keys:", data['choices'][0]['message'].keys())
print("Has images:", 'images' in data['choices'][0]['message'])
print("Has content:", 'content' in data['choices'][0]['message'])
EOF
```

### 5. Python 解析错误

**错误：** `json.decoder.JSONDecodeError: Expecting value`

**原因：** curl 返回空响应或非 JSON 数据

**解决方案：**
```bash
# 检查 curl 返回的原始内容
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"test"}]}' \
  | tee response.txt | head -c 500
```

---

## API 参考

### 基础信息

| 项目 | 值 |
|-----|---|
| 基础 URL | `http://127.0.0.1:8317` |
| 端点 | `/v1/chat/completions` |
| 方法 | `POST` |
| 认证 | Bearer Token |
| Content-Type | `application/json` |

### 请求格式

```json
{
  "model": "gemini-3-pro-image-preview",
  "extra_body": {
    "size": "1024x1024"
  },
  "messages": [
    {
      "role": "user",
      "content": "图片描述（英文或中文）"
    }
  ]
}
```

### 请求参数

| 参数 | 类型 | 必需 | 说明 |
|-----|------|-----|------|
| `model` | string | ✓ | 模型名称 |
| `extra_body.size` | string | ✓ | 图片尺寸 |
| `messages` | array | ✓ | 消息数组 |
| `messages[].role` | string | ✓ | 固定为 "user" |
| `messages[].content` | string | ✓ | 图片描述 |

### 支持的尺寸

| 尺寸 | 宽高比 | 用途 |
|-----|--------|------|
| `1024x1024` | 1:1 | 正方形，适合头像、图标、Logo |
| `1792x1024` | 16:9 | 横屏，适合宽屏背景、架构图 |
| `1024x1792` | 9:16 | 竖屏，适合手机壁纸、海报 |
| `1216x896` | 4:3 | 经典，适合传统照片比例 |

### 响应字段

| 字段路径 | 类型 | 说明 |
|---------|------|------|
| `id` | string | 请求 ID |
| `object` | string | 固定为 "chat.completion" |
| `model` | string | 实际使用的模型 |
| `choices[0].message.images` | array | 图片数组（Format 1） |
| `choices[0].message.content` | string | Markdown 图片（Format 2） |
| `choices[0].finish_reason` | string | "stop" 表示成功 |

### cURL 模板

```bash
# 基础模板
curl -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "MODEL_NAME",
    "extra_body": {"size": "SIZE"},
    "messages": [
      {"role": "user", "content": "PROMPT"}
    ]
  }'

# 实际示例
curl -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{
    "model": "gemini-3-pro-image-preview",
    "extra_body": {"size": "1024x1024"},
    "messages": [
      {"role": "user", "content": "a beautiful sunset over mountains"}
    ]
  }'
```

---

## 快速参考卡片

### 环境检查

```bash
# 1. 检查服务状态
curl -s http://127.0.0.1:8317/v1/models -H "Authorization: Bearer $API_KEY" | python3 -m json.tool > /dev/null && echo "✓ 服务正常" || echo "✗ 服务异常"

# 2. 检查图片模型
curl -s http://127.0.0.1:8317/v1/models -H "Authorization: Bearer $API_KEY" | grep -o "gemini.*image[^\"]*"

# 3. 查看端口占用
lsof -i :8317 | grep LISTEN
```

### 常用命令

```bash
# 启动服务
cd ~/workspace/github/CLIProxyAPI && go run ./cmd/server -config config.claude.yaml

# 生成图片（Claude Code）
/image-generator 你的描述

# 生成图片（curl + 一行保存）
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"描述"}]}' \
  | python3 -c "import json,base64,re,sys;r=json.load(sys.stdin);m=r['choices'][0]['message'];u=m['images'][0]['image_url']['url'] if m.get('images') else '';x=re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',u);open(f'out.{x.group(1)}','wb').write(base64.b64decode(x.group(2))) if x else None;print(f'✓ out.{x.group(1)}')"
```

### 环境变量设置

```bash
# 添加到 ~/.zshrc 或 ~/.bashrc
export CLIPROXY_API_URL="http://127.0.0.1:8317"
export CLIPROXY_API_KEY="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
export CLIPROXY_IMAGE_MODEL="gemini-3-pro-image-preview"

# 使用环境变量
curl -X POST $CLIPROXY_API_URL/v1/chat/completions \
  -H "Authorization: Bearer $CLIPROXY_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"$CLIPROXY_IMAGE_MODEL\",\"extra_body\":{\"size\":\"1024x1024\"},\"messages\":[{\"role\":\"user\",\"content\":\"test\"}]}"
```

---

## 示例集合

### 示例 1：批量生成图片

```bash
#!/bin/bash
# batch-generate.sh - 批量生成图片

PROMPTS=(
    "a red apple on a white table"
    "a blue butterfly on a flower"
    "a golden sunset over the ocean"
    "a snow-covered mountain peak"
)

API_URL="http://127.0.0.1:8317/v1/chat/completions"
API_KEY="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"

mkdir -p batch-output

for i in "${!PROMPTS[@]}"; do
    prompt="${PROMPTS[$i]}"
    echo "[$((i+1))/${#PROMPTS[@]}] 生成: $prompt"

    curl -s -X POST "$API_URL" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $API_KEY" \
        -d "{\"model\":\"gemini-3-pro-image-preview\",\"extra_body\":{\"size\":\"1024x1024\"},\"messages\":[{\"role\":\"user\",\"content\":\"$prompt\"}]}" \
        | python3 -c "
import json,base64,re,sys
r=json.load(sys.stdin)
m=r['choices'][0]['message']
u=m['images'][0]['image_url']['url'] if m.get('images') else ''
x=re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',u)
if x:
    with open(f'batch-output/image-$i.{x.group(1)}','wb') as f:
        f.write(base64.b64decode(x.group(2)))
    print(f'✓ 保存: batch-output/image-$i.{x.group(1)}')
" i="$i"

    sleep 2  # 避免请求过快
done

echo "✓ 批量生成完成！共 ${#PROMPTS[@]} 张图片"
ls -lh batch-output/
```

### 示例 2：Python 封装

```python
#!/usr/bin/env python3
# image_generator.py - Python 封装类

import json
import base64
import re
import requests
from pathlib import Path
from datetime import datetime

class CLIProxyImageGenerator:
    def __init__(self, api_url, api_key, model="gemini-3-pro-image-preview"):
        self.api_url = api_url
        self.api_key = api_key
        self.model = model

    def generate(self, prompt, size="1024x1024", output_dir="./images"):
        """生成图片"""
        # 创建输出目录
        Path(output_dir).mkdir(parents=True, exist_ok=True)

        # 构建请求
        payload = {
            "model": self.model,
            "extra_body": {"size": size},
            "messages": [
                {"role": "user", "content": prompt}
            ]
        }

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }

        # 发送请求
        response = requests.post(
            f"{self.api_url}/v1/chat/completions",
            headers=headers,
            json=payload
        )

        if not response.ok:
            raise Exception(f"API 错误: {response.status_code} - {response.text}")

        data = response.json()

        # 提取图片
        image_url = self._extract_image_url(data)
        if not image_url:
            raise Exception("响应中未找到图片数据")

        # 解析并保存
        image_data = self._decode_image(image_url)
        filepath = self._save_image(image_data, output_dir, prompt)

        return filepath

    def _extract_image_url(self, response):
        """提取图片 URL（兼容两种格式）"""
        message = response.get('choices', [{}])[0].get('message', {})

        # Format 1: images array
        if message.get('images'):
            return message['images'][0]['image_url']['url']

        # Format 2: markdown content
        if message.get('content'):
            match = re.search(
                r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',
                message['content']
            )
            if match:
                return f"data:image/{match.group(1)};base64,{match.group(2)}"

        return None

    def _decode_image(self, image_url):
        """解码 Base64 图片"""
        match = re.search(
            r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',
            image_url
        )
        if not match:
            raise Exception("无效的图片数据格式")

        image_type = match.group(1)
        base64_data = match.group(2)
        image_data = base64.b64decode(base64_data)

        return {
            'type': image_type,
            'data': image_data
        }

    def _save_image(self, image_data, output_dir, prompt):
        """保存图片"""
        timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
        # 创建安全的文件名
        safe_prompt = re.sub(r'[^\w\s-]', '', prompt)[:30].strip().replace(' ', '-')
        filename = f"{safe_prompt}-{timestamp}.{image_data['type']}"
        filepath = Path(output_dir) / filename

        with open(filepath, 'wb') as f:
            f.write(image_data['data'])

        return str(filepath)

# 使用示例
if __name__ == "__main__":
    generator = CLIProxyImageGenerator(
        api_url="http://127.0.0.1:8317",
        api_key="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
    )

    filepath = generator.generate(
        prompt="a majestic eagle flying over mountains",
        size="1792x1024",
        output_dir="./generated"
    )

    print(f"✓ 图片已生成: {filepath}")
```

**使用方法：**
```bash
chmod +x image_generator.py
./image_generator.py
```

---

## 附录

### A. 配置文件位置

| 项目 | 路径 |
|-----|------|
| CLIProxyAPI 配置 | `/Users/zhanghui/workspace/github/CLIProxyAPI/config.claude.yaml` |
| Skill 配置 | `~/.claude/skills/image-generator/config.yaml` |
| 认证文件目录 | `~/.cli-proxy-api/auths/` |
| 日志目录 | `/Users/zhanghui/workspace/github/CLIProxyAPI/logs/` |

### B. 相关文档链接

- [CLIProxyAPI GitHub](https://github.com/router-for-me/CLIProxyAPI)
- [Gemini API 文档](https://ai.google.dev/docs)
- [OpenAI API 兼容性](https://platform.openai.com/docs/api-reference)

### C. 版本信息

- CLIProxyAPI: v6
- 文档版本: 1.0
- 最后更新: 2026-02-05
- 维护者: Claude Code Assistant

---

## 总结

这份文档涵盖了使用 CLIProxyAPI 进行图片生成的所有方面：

✅ **核心功能：** curl 命令、Python 脚本、Claude Code skill
✅ **实用示例：** 端到端工作流、批量生成、封装类
✅ **故障排查：** 常见错误和解决方案
✅ **API 参考：** 完整的请求/响应格式文档

**快速开始命令：**
```bash
# 1. 启动服务
cd ~/workspace/github/CLIProxyAPI && go run ./cmd/server -config config.claude.yaml

# 2. 验证服务
curl -s http://127.0.0.1:8317/v1/models -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" | python3 -m json.tool | head

# 3. 生成图片（三选一）
# 方式 1: Claude Code
/image-generator 一只可爱的猫咪

# 方式 2: curl 脚本
./generate-city-skyline.sh

# 方式 3: Python
./image_generator.py
```

**重要提示：** 确保 CLIProxyAPI 服务在使用前已启动，并且 Gemini OAuth 认证已配置完成。

---

*本文档由 Claude Code Assistant 生成，基于实际测试和验证的工作流程。*
