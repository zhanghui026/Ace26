---
name: gemini-image-gen
description: Generate images via Google Gemini using camofox-browser automation. Inject Google cookies, navigate to gemini.google.com, type a prompt, and download the AI-generated images as PNG files. Use when the user wants to create images with Gemini, generate AI art, or use Gemini's image creation feature programmatically.
allowed-tools: Bash(~/2026/Skills/scripts/gemini-image-gen/gemini-gen.js*), Bash(~/2026/Skills/scripts/gemini-image-gen/gemini-gen.sh*), Bash(node *gemini-gen*)
---

# Gemini Image Generator

Generate AI images via Google Gemini using [camofox-browser](https://github.com/jo-inc/camofox-browser) automation. Headless Firefox with C++ anti-detection, cookie-injected login, and programmatic image extraction.

Triggers:
- "用 Gemini 生成图片"
- "generate an image with Gemini"
- "create a picture using Gemini"
- "Gemini 画图"

## Architecture

```
~/.camofox/cookies/cookies.txt          ← 本地 Netscape cookie 导出
        │ (filter google.com / accounts.google.com)
        ▼
camofox-browser :9377 (must be running)  ← Camoufox headless
        │  POST /tabs   (create tab)
        │  POST /sessions/:userId/cookies (inject cookies)
        │  POST /tabs/:id/navigate (go to gemini.google.com/app)
        │  POST /tabs/:id/type     (type prompt)
        │  POST /tabs/:id/click    (click Send)
        │  GET  /tabs/:id/snapshot (poll for response)
        │  POST /tabs/:id/evaluate (canvas-based image extraction)
        ▼
gemini-gen.js                           ← 主流程脚本
        │
        └─ PNG output files
```

## Preconditions

- `~/.camofox/cookies/cookies.txt` 存在且含有效的 Google 登录 cookie（Netscape 格式，从已登录 Gemini 的浏览器导出）。关键 cookie：`SID`, `HSID`, `SSID`, `APISID`, `SAPISID`, `__Secure-1PSID`, `LSID`, `__Host-GAPS` 等。
- `camofox-browser` 已在运行（默认端口 9377）。如果未运行：
  ```bash
  cd ~/Projects/camofox-browser && npm start
  ```
- Node.js ≥ 18（需要内置 `fetch`）。
- 你的 Google 账号已开通 Gemini 的图片生成功能（Gemini Advanced / Workspace 等）。

## Critical Cookie Injection Order

Cookie 必须在 **tab 创建之后** 注入，然后 **刷新页面** 才生效：

```
❌ 错误：先注入 cookie → 再创建 tab → 登录不生效
✅ 正确：先创建 tab → 注入 cookie → 刷新页面 → 登录生效
```

## Run

```bash
# 基础用法
~/2026/Skills/scripts/gemini-image-gen/gemini-gen.sh "生成一只可爱的小猫图片"

# 指定输出目录
~/2026/Skills/scripts/gemini-image-gen/gemini-gen.sh "a cyberpunk cityscape at night" -o ~/Pictures

# 或直接调用 node
node ~/2026/Skills/scripts/gemini-image-gen/gemini-gen.js "prompt here" -o ./output
```

### Parameters

| Flag | Default | Description |
|---|---|---|
| positional arg | required | The image generation prompt |
| `-o, --output` | `./` | Output directory for PNG files |

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `CAMOFOX_HOST` | `http://127.0.0.1:9377` | Camofox server URL |
| `GOOGLE_COOKIES` | `~/.camofox/cookies/cookies.txt` | Path to Netscape cookies file |
| `GEMINI_OUTPUT_DIR` | `./` | Default output directory |
| `GEMINI_USER_ID` | `pi-agent` | Camofox session userId |
| `GEMINI_TIMEOUT_MS` | `60000` | Max wait time for image generation |

## Output

- `prompt_timestamp_0.png`, `prompt_timestamp_1.png`, ... — AI 生成的 PNG 图片（Gemini 通常会生成 2 张变体）
- 文件名中的 prompt 会被清理（保留字母、数字、中文，其余替换为 `_`，最多 40 字符）

## How It Works

1. **健康检查** — `GET /health` 确认 camofox 运行中
2. **清理旧 session** — `DELETE /sessions/:userId` 确保干净状态
3. **创建 tab** — `POST /tabs` with `url: about:blank`（必须先创建 tab 才能注入 cookie）
4. **注入 cookie** — `POST /sessions/:userId/cookies` 注入从 `cookies.txt` 解析的 Google cookie
5. **导航到 Gemini** — `POST /tabs/:id/navigate` → `gemini.google.com/app`
6. **检测登录** — 检查 snapshot 是否包含 `Google Account`（不含则刷新重试）
7. **点击 New chat** — 如有则点击，开始新对话
8. **输入 prompt** — `type` 到输入框，`click` Send message
9. **轮询等待** — 每 3s 检查 snapshot，直到出现 `Gemini said` 和 `AI generated` 标记
10. **提取图片** — `evaluate` 执行 JS：通过 canvas 将 `<img alt="...AI generated...">` 元素转为 base64 PNG
11. **保存文件** — base64 解码后写入 `output_dir/prompt_timestamp_N.png`

## Troubleshooting

- **`Login failed`**：cookie 过期。重新从浏览器导出 `cookies.txt`，确保访问过 `gemini.google.com` 后再导出。
- **`Could not find Gemini input textbox`**：页面结构变化。snapshot 中搜索 `Enter a prompt for Gemini` 的 ref。
- **`Gemini refused to create images`**：账号未开通图片生成功能，或地区限制。检查 Gemini 网页版能否正常生成图片。
- **`No images extracted`**：图片可能是懒加载或 blob URL。脚本会自动 fallback 到所有大尺寸图片的提取。
- **`Camofox health check failed`**：camofox 未启动。在 `~/Projects/camofox-browser` 目录下运行 `npm start`。

## Manual Steps (for debugging)

```bash
# 1. Start camofox
cd ~/Projects/camofox-browser && npm start

# 2. In another terminal, create tab
curl -X POST http://127.0.0.1:9377/tabs \
  -H 'Content-Type: application/json' \
  -d '{"userId":"pi-agent","sessionKey":"gemini","url":"about:blank"}'

# 3. Inject cookies (parse cookies.txt to JSON first)
curl -X POST http://127.0.0.1:9377/sessions/pi-agent/cookies \
  -H 'Content-Type: application/json' \
  -d '{"cookies":[{"name":"SID","value":"...","domain":".google.com","path":"/","expires":...,"secure":true}]}'

# 4. Navigate to Gemini
curl -X POST http://127.0.0.1:9377/tabs/TAB_ID/navigate \
  -H 'Content-Type: application/json' \
  -d '{"userId":"pi-agent","url":"https://gemini.google.com/app"}'

# 5. Refresh to activate cookies
curl -X POST http://127.0.0.1:9377/tabs/TAB_ID/refresh \
  -H 'Content-Type: application/json' \
  -d '{"userId":"pi-agent"}'

# 6. Get snapshot, find refs, click/type, etc.
```
