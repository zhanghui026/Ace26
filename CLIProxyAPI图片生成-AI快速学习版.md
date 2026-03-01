# CLIProxyAPI 图片生成 - AI 快速学习版

> 专为 AI 助手设计的快速参考文档，包含所有关键信息和可直接使用的命令

## 核心架构

```
用户请求 → CLIProxyAPI (端口8317) → Gemini 图片生成 → Base64图片 → 本地文件
```

**关键信息：**
- 服务地址: `http://127.0.0.1:8317`
- 认证: `Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746`
- 图片模型: `gemini-3-pro-image-preview`
- 响应格式: 两种（images数组 或 markdown content）

---

## 最小可用命令集

### 1. 检查服务状态
```bash
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -c "import sys,json; print('✓ 服务正常' if json.load(sys.stdin).get('data') else '✗ 服务异常')"
```

### 2. 获取图片模型列表
```bash
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  | python3 -c "import sys,json; [print(m['id']) for m in json.load(sys.stdin).get('data',[]) if 'image' in m['id'].lower()]"
```

### 3. 生成并保存图片（核心流程）
```bash
# 步骤 1: 发送请求
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{
    "model": "gemini-3-pro-image-preview",
    "extra_body": {"size": "1024x1024"},
    "messages": [{"role": "user", "content": "YOUR_PROMPT_HERE"}]
  }' > /tmp/response.json

# 步骤 2: 提取并保存
python3 << 'EOF'
import json, base64, re
with open('/tmp/response.json') as f:
    r = json.load(f)
m = r['choices'][0]['message']
# 兼容两种格式
u = m['images'][0]['image_url']['url'] if m.get('images') else (
    lambda c: re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', c).group(0) if re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', c) else None
)(m.get('content', ''))
if u:
    x = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', u)
    with open(f'output.{x.group(1)}', 'wb') as f:
        f.write(base64.b64decode(x.group(2)))
    print(f'✓ 保存: output.{x.group(1)}')
EOF
```

---

## API 请求格式（关键）

### 请求结构
```json
{
  "model": "gemini-3-pro-image-preview",
  "extra_body": {"size": "1024x1024"},
  "messages": [
    {"role": "user", "content": "图片描述"}
  ]
}
```

**尺寸选项：**
- `1024x1024` - 正方形
- `1792x1024` - 横屏 16:9
- `1024x1792` - 竖屏 9:16
- `1216x896` - 经典 4:3

### 响应结构（两种格式）

**Format 1（当前默认）：**
```json
{
  "choices": [{
    "message": {
      "content": null,
      "images": [{
        "type": "image_url",
        "image_url": {
          "url": "data:image/jpeg;base64,..."
        }
      }]
    }
  }]
}
```
提取路径: `response['choices'][0]['message']['images'][0]['image_url']['url']`

**Format 2（备选）：**
```json
{
  "choices": [{
    "message": {
      "content": "![image](data:image/jpeg;base64,...)"
    }
  }]
}
```
提取方法: 正则匹配 `data:image/(\w+);base64,([A-Za-z0-9+/=]+)`

---

## Python 通用解析代码

```python
import json, base64, re

def extract_and_save_image(response_json, output_path="output.jpg"):
    """从 CLIProxyAPI 响应中提取并保存图片"""
    with open(response_json) as f:
        response = json.load(f)

    message = response['choices'][0]['message']

    # 获取图片 URL（兼容两种格式）
    image_url = None
    if message.get('images'):
        image_url = message['images'][0]['image_url']['url']
    elif message.get('content'):
        match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', message['content'])
        if match:
            image_url = f"data:image/{match.group(1)};base64,{match.group(2)}"

    if not image_url:
        raise ValueError("响应中未找到图片数据")

    # 解析并保存
    match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', image_url)
    image_type = match.group(1)
    base64_data = match.group(2)
    image_data = base64.b64decode(base64_data)

    # 自动确定扩展名
    if output_path == "output.jpg":
        output_path = f"output.{image_type}"

    with open(output_path, 'wb') as f:
        f.write(image_data)

    return output_path, len(image_data)

# 使用
filepath, size = extract_and_save_image('/tmp/response.json')
print(f'✓ 保存: {filepath} ({size} bytes)')
```

---

## Claude Code Skill 使用

### 基本命令
```bash
/image-generator 描述文本
/image-generator --size 1792x1024 描述文本
/image-generator --output ./目录 描述文本
/image-generator --no-open 描述文本
```

### Skill 配置位置
- 配置文件: `~/.claude/skills/image-generator/config.yaml`
- 元数据: `~/.claude/skills/image-generator/skill.yaml`
- 脚本: `~/.claude/skills/image-generator/scripts/open-image.sh`

### 工作流程
1. 读取 `config.yaml` 获取 API URL、Key、Model
2. 构建 JSON 请求
3. curl 发送到 CLIProxyAPI
4. Python 解析响应（支持两种格式）
5. Base64 解码并保存
6. 打开图片（可选）

---

## 完整示例脚本（生产就绪）

```bash
#!/bin/bash
# generate-image.sh - 生产级图片生成脚本

set -euo pipefail  # 严格错误处理

# 配置
API_URL="http://127.0.0.1:8317/v1/chat/completions"
API_KEY="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
MODEL="gemini-3-pro-image-preview"

# 参数
PROMPT="${1:-a beautiful landscape}"
SIZE="${2:-1024x1024}"
OUTPUT_DIR="${3:-./images}"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

echo "⏳ 生成图片: $PROMPT"

# 发送请求
RESPONSE_FILE="$OUTPUT_DIR/response.json"
curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "{
    \"model\": \"$MODEL\",
    \"extra_body\": {\"size\": \"$SIZE\"},
    \"messages\": [{\"role\": \"user\", \"content\": \"$PROMPT\"}]
  }" > "$RESPONSE_FILE"

# 检查错误
if grep -q '"error"' "$RESPONSE_FILE"; then
    echo "❌ API 错误:"
    python3 -m json.tool < "$RESPONSE_FILE"
    exit 1
fi

# 提取并保存图片
export OUTPUT_DIR RESPONSE_FILE
RESULT=$(python3 << 'PYEOF'
import json, base64, re, os
from datetime import datetime

with open(os.environ['RESPONSE_FILE']) as f:
    r = json.load(f)

m = r['choices'][0]['message']
u = m['images'][0]['image_url']['url'] if m.get('images') else None

if not u and m.get('content'):
    match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', m['content'])
    if match:
        u = f"data:image/{match.group(1)};base64,{match.group(2)}"

if not u:
    print("ERROR: 未找到图片数据")
    exit(1)

x = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', u)
ts = datetime.now().strftime('%Y%m%d-%H%M%S')
filename = f"img-{ts}.{x.group(1)}"
filepath = os.path.join(os.environ['OUTPUT_DIR'], filename)

with open(filepath, 'wb') as f:
    f.write(base64.b64decode(x.group(2)))

print(filepath)
PYEOF
)

# 显示结果
if [ -f "$RESULT" ]; then
    SIZE_KB=$(du -h "$RESULT" | cut -f1)
    echo "✅ 生成成功: $RESULT ($SIZE_KB)"

    # 自动打开（macOS）
    command -v open >/dev/null && open "$RESULT" || true
else
    echo "❌ 保存失败"
    exit 1
fi
```

**使用：**
```bash
chmod +x generate-image.sh

# 基本使用
./generate-image.sh "a red apple"

# 指定尺寸
./generate-image.sh "a landscape" "1792x1024"

# 指定输出目录
./generate-image.sh "a portrait" "1024x1792" "./portraits"
```

---

## 故障排查决策树

```
无法生成图片？
├─ curl 失败？
│  ├─ YES → 检查服务是否运行 (ps aux | grep cliproxy)
│  └─ NO → 继续
├─ HTTP 401？
│  ├─ YES → 检查 API Key 是否正确
│  └─ NO → 继续
├─ HTTP 503？
│  ├─ YES → 模型容量耗尽，等待重试
│  └─ NO → 继续
├─ 响应为空？
│  ├─ YES → 检查请求格式，查看原始响应
│  └─ NO → 继续
├─ 找不到图片数据？
│  ├─ YES → 检查响应格式，使用调试脚本
│  └─ NO → 继续
└─ Python 解码错误？
   └─ YES → 检查 Base64 数据完整性
```

**调试命令：**
```bash
# 1. 检查服务
ps aux | grep cliproxy | grep -v grep

# 2. 测试连接
curl -s http://127.0.0.1:8317/v1/models \
  -H "Authorization: Bearer $API_KEY" | python3 -m json.tool > /dev/null
echo $?  # 应该输出 0

# 3. 查看完整响应
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"test"}]}' \
  | python3 -m json.tool | less

# 4. 检查响应结构
python3 << 'EOF'
import json
with open('/tmp/response.json') as f:
    r = json.load(f)
print("Has error:", 'error' in r)
print("Has choices:", 'choices' in r)
if 'choices' in r:
    m = r['choices'][0]['message']
    print("Has images:", 'images' in m)
    print("Has content:", 'content' in m and m['content'] is not None)
EOF
```

---

## 环境变量配置（推荐）

```bash
# 添加到 ~/.zshrc 或 ~/.bashrc
export CLIPROXY_URL="http://127.0.0.1:8317"
export CLIPROXY_KEY="cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746"
export CLIPROXY_MODEL="gemini-3-pro-image-preview"

# 别名
alias cliproxy-status='curl -s $CLIPROXY_URL/v1/models -H "Authorization: Bearer $CLIPROXY_KEY" | python3 -m json.tool > /dev/null && echo "✓ 服务正常" || echo "✗ 服务异常"'

alias cliproxy-models='curl -s $CLIPROXY_URL/v1/models -H "Authorization: Bearer $CLIPROXY_KEY" | python3 -c "import sys,json; [print(m[\"id\"]) for m in json.load(sys.stdin).get(\"data\",[])]"'

# 生成图片函数
cliproxy-gen() {
    local prompt="${1:-test image}"
    local size="${2:-1024x1024}"
    curl -s -X POST "$CLIPROXY_URL/v1/chat/completions" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $CLIPROXY_KEY" \
        -d "{\"model\":\"$CLIPROXY_MODEL\",\"extra_body\":{\"size\":\"$size\"},\"messages\":[{\"role\":\"user\",\"content\":\"$prompt\"}]}" \
        | python3 -c "
import json,base64,re,sys
r=json.load(sys.stdin)
m=r['choices'][0]['message']
u=m['images'][0]['image_url']['url'] if m.get('images') else ''
x=re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',u)
if x:
    open(f'output.{x.group(1)}','wb').write(base64.b64decode(x.group(2)))
    print(f'✓ output.{x.group(1)}')
"
}

# 使用
# source ~/.zshrc
# cliproxy-gen "a beautiful sunset"
```

---

## 关键要点总结（AI 记忆点）

### 1. 核心 API 调用
```bash
curl -X POST http://127.0.0.1:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" \
  -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"PROMPT"}]}'
```

### 2. 响应处理（Python）
```python
# 通用提取函数
def get_image_url(response):
    m = response['choices'][0]['message']
    return (m['images'][0]['image_url']['url'] if m.get('images')
            else re.search(r'data:image/\w+;base64,[A-Za-z0-9+/=]+', m.get('content', '')).group(0))

# 保存图片
match = re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', image_url)
open(f'out.{match.group(1)}', 'wb').write(base64.b64decode(match.group(2)))
```

### 3. 典型工作流
```
请求 → curl POST /v1/chat/completions
     → 响应 JSON
     → 提取 image_url (两种格式)
     → 正则匹配 Base64
     → 解码并保存
```

### 4. 关键配置
- 端口: **8317** (不是 8045)
- 模型: **gemini-3-pro-image-preview**
- 尺寸: 1024x1024 / 1792x1024 / 1024x1792 / 1216x896
- 响应: **images数组优先**，content备用

### 5. 启动服务
```bash
cd ~/workspace/github/CLIProxyAPI
go run ./cmd/server -config config.claude.yaml
# 或使用别名: cproxy
```

---

## 测试清单

AI 可使用以下命令快速验证功能：

```bash
# ✓ 测试 1: 服务运行
curl -s http://127.0.0.1:8317/v1/models -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" | python3 -m json.tool > /dev/null && echo "PASS" || echo "FAIL"

# ✓ 测试 2: 模型可用
curl -s http://127.0.0.1:8317/v1/models -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" | grep -q "gemini-3-pro-image" && echo "PASS" || echo "FAIL"

# ✓ 测试 3: 生成图片
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"red circle"}]}' | python3 -c "import sys,json; print('PASS' if json.load(sys.stdin)['choices'][0]['message'].get('images') else 'FAIL')"

# ✓ 测试 4: 保存图片
curl -s -X POST http://127.0.0.1:8317/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c49a00746" -d '{"model":"gemini-3-pro-image-preview","extra_body":{"size":"1024x1024"},"messages":[{"role":"user","content":"test"}]}' | python3 -c "import json,base64,re,sys; r=json.load(sys.stdin); u=r['choices'][0]['message']['images'][0]['image_url']['url']; x=re.search(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)',u); open(f'/tmp/test.{x.group(1)}','wb').write(base64.b64decode(x.group(2))); print('PASS' if x else 'FAIL')"
```

预期结果：全部输出 `PASS`

---

## 快速参考卡（打印/保存）

```
┌─────────────────────────────────────────────────────────────┐
│ CLIProxyAPI 图片生成 - 快速参考                             │
├─────────────────────────────────────────────────────────────┤
│ 端点: http://127.0.0.1:8317/v1/chat/completions             │
│ 认证: Bearer cpa_fd40204dfa63038d31b5d97775ba23cc8b96897c... │
│ 模型: gemini-3-pro-image-preview                            │
├─────────────────────────────────────────────────────────────┤
│ 生成命令（一行）:                                            │
│ curl -X POST http://127.0.0.1:8317/v1/chat/completions \    │
│   -H "Content-Type: application/json" \                     │
│   -H "Authorization: Bearer $KEY" \                         │
│   -d '{"model":"gemini-3-pro-image-preview",\               │
│        "extra_body":{"size":"1024x1024"},\                  │
│        "messages":[{"role":"user","content":"PROMPT"}]}'    │
├─────────────────────────────────────────────────────────────┤
│ 尺寸: 1024x1024 | 1792x1024 | 1024x1792 | 1216x896         │
│ 响应: choices[0].message.images[0].image_url.url            │
│ 格式: data:image/TYPE;base64,DATA                           │
├─────────────────────────────────────────────────────────────┤
│ Claude Skill: /image-generator PROMPT                       │
│ 启动服务: cproxy (或 go run ./cmd/server -config...)        │
└─────────────────────────────────────────────────────────────┘
```

---

*文档版本: 1.0 | 更新日期: 2026-02-05 | 用途: AI 快速学习*
