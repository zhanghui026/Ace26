# Go CLI 最佳实践 — 从 discrawl 源码中学到的

> 源码路径：`~/workspace/github/discrawl/internal/cli/`

## 1. 极简入口：main.go 只做三件事

```go
// cmd/discrawl/main.go — 仅 7 行有效代码
func main() {
    if err := cli.Run(context.Background(), os.Args[1:], os.Stdout, os.Stderr); err != nil {
        fmt.Fprintln(os.Stderr, err.Error())
        os.Exit(cli.ExitCode(err))
    }
}
```

**为什么这样做：**
- `main()` 不含任何业务逻辑，只负责调用和退出
- 所有逻辑在 `cli.Run()` 中，接受 `context`、`args`、`stdout`、`stderr` 参数
- 这意味着 **整个 CLI 都可以在测试中调用**，无需启动子进程

**对比反面教材：** 很多项目在 `main()` 里直接解析 flag、初始化数据库、创建 HTTP 客户端——这些都无法测试。

---

## 2. 函数签名可测试化

```go
func Run(ctx context.Context, args []string, stdout, stderr io.Writer) error
```

**关键设计：**
- 不直接读 `os.Args`，而是接收 `args []string`
- 不直接写 `os.Stdout`，而是接收 `io.Writer`
- 返回 `error` 而不是直接 `os.Exit()`

这样测试可以这样写：

```go
var out bytes.Buffer
err := Run(context.Background(), []string{"help"}, &out, &bytes.Buffer{})
require.Contains(t, out.String(), "discrawl")
```

**规则：永远不要在 `cli` 包内调用 `os.Exit()`。** 让 `main()` 负责退出码转换。

---

## 3. 语义化退出码

```go
// helpers.go
type cliError struct {
    code int
    err  error
}

func usageErr(err error)  error { return &cliError{code: 2, err: err} }  // 用法错误
func configErr(err error) error { return &cliError{code: 3, err: err} }  // 配置错误
func authErr(err error)   error { return &cliError{code: 4, err: err} }  // 认证错误
func dbErr(err error)     error { return &cliError{code: 5, err: err} }  // 数据库错误
```

**惯例映射：**

| 退出码 | 含义 | 何时使用 |
|--------|------|----------|
| 0 | 成功 | 正常完成 |
| 1 | 未知错误 | 兜底（非 cliError） |
| 2 | 用法错误 | 参数解析失败、缺少必要参数 |
| 3 | 配置错误 | 配置文件缺失或格式错误 |
| 4 | 认证错误 | Token 无效或缺失 |
| 5 | 数据库错误 | DB 无法打开或迁移失败 |

**提取退出码使用 `errors.As`，而非类型断言：**

```go
func ExitCode(err error) int {
    var codeErr *cliError
    if errors.As(err, &codeErr) {
        return codeErr.code
    }
    return 1
}
```

这保证即使 error 被包装（`fmt.Errorf("... %w", err)`），退出码也能正确提取。

---

## 4. runtime 结构体 — 依赖注入的核心

```go
type runtime struct {
    ctx        context.Context
    configPath string
    cfg        config.Config
    stdout     io.Writer
    stderr     io.Writer
    json       bool
    plain      bool
    logger     *slog.Logger
    store      *store.Store
    client     discordClient       // 接口，非具体类型
    syncer     syncService          // 接口，非具体类型
    openStore  func(context.Context, string) (*store.Store, error)  // 工厂函数
    newDiscord func(config.Config) (discordClient, error)           // 工厂函数
    newSyncer  func(syncer.Client, *store.Store, *slog.Logger) syncService  // 工厂函数
    now        func() time.Time     // 可替换的时间源
}
```

**设计精妙之处：**

1. **接口依赖：** `discordClient` 和 `syncService` 是接口，测试中用 fake 实现替换
2. **工厂函数：** `openStore`、`newDiscord`、`newSyncer` 允许测试注入假工厂
3. **可替换时间：** `now func() time.Time` 让时间相关逻辑可测试
4. **输出通道分离：** `stdout` 给数据，`stderr` 给日志

测试中的用法：

```go
rt := &runtime{
    ctx:        ctx,
    configPath: cfgPath,
    stdout:     &bytes.Buffer{},
    stderr:     &bytes.Buffer{},
    logger:     slog.New(slog.DiscardHandler),
    openStore:  store.Open,
    newDiscord: func(cfg config.Config) (discordClient, error) { return fakeDiscord, nil },
    newSyncer:  func(c syncer.Client, s *store.Store, l *slog.Logger) syncService { return fakeSync },
    now:        func() time.Time { return time.Date(2026, 3, 8, 12, 0, 0, 0, time.UTC) },
}
```

---

## 5. 两层 flag 解析：全局 + 子命令

```go
func Run(ctx context.Context, args []string, stdout, stderr io.Writer) error {
    // 第一层：全局 flag
    global := flag.NewFlagSet("discrawl", flag.ContinueOnError)
    global.SetOutput(io.Discard)  // 禁用默认 usage 输出
    configPath := global.String("config", "", "")
    jsonOut := global.Bool("json", false, "")
    quiet := global.Bool("quiet", false, "")
    global.BoolVar(quiet, "q", false, "")  // 短别名
    verbose := global.Bool("verbose", false, "")
    global.BoolVar(verbose, "v", false, "")
    global.Parse(args)

    // 第二层：子命令 flag
    rest := global.Args()
    return runtime.dispatch(rest)
}

func (r *runtime) runSync(args []string) error {
    fs := flag.NewFlagSet("sync", flag.ContinueOnError)
    fs.SetOutput(io.Discard)
    full := fs.Bool("full", false, "")
    since := fs.String("since", "", "")
    concurrency := fs.Int("concurrency", r.cfg.Sync.Concurrency, "")
    fs.Parse(args)
    // ...
}
```

**关键技巧：**
- `flag.ContinueOnError` — 解析错误不会 `os.Exit()`，而是返回 error
- `SetOutput(io.Discard)` — 禁用标准库自动打印的 usage，自己控制帮助输出
- 全局 flag（`--config`、`--json`、`--quiet`）在外层解析，子命令 flag 在各自函数内解析
- 支持短别名：`global.BoolVar(quiet, "q", false, "")` 让 `-q` 等价于 `--quiet`
- 子命令默认值来自配置：`fs.Int("concurrency", r.cfg.Sync.Concurrency, "")` — 不是硬编码

---

## 6. withServices 模式 — 延迟初始化与资源管理

```go
func (r *runtime) withServices(withDiscord bool, fn func() error) error {
    // 1. 加载配置
    cfg, err := config.Load(r.configPath)
    if err != nil { return configErr(err) }

    // 2. 打开数据库
    r.store, err = store.Open(r.ctx, dbPath)
    if err != nil { return dbErr(err) }
    defer func() { _ = r.store.Close() }()

    // 3. 按需连接 Discord（只读命令不需要）
    if withDiscord {
        r.client, err = discord.New(token.Token)
        if err != nil { return authErr(err) }
        defer func() { _ = r.client.Close() }()
        r.syncer = syncer.New(r.client, r.store, r.logger)
    }

    // 4. 执行实际命令
    return fn()
}
```

**设计亮点：**
- **延迟初始化：** 只有需要服务时才创建，`search` 命令不需要 Discord 连接
- **资源自动清理：** `defer Close()` 确保数据库和网络连接不泄漏
- **错误域分类：** 配置失败返回 configErr，DB 失败返回 dbErr，认证失败返回 authErr
- **工厂注入点：** `r.openStore`、`r.newDiscord` 为 nil 时用真实实现，测试时注入 fake

调用方式：

```go
case "sync":
    return r.withServices(true, func() error { return r.runSync(rest[1:]) })
case "search":
    return r.withServices(false, func() error { return r.runSearch(rest[1:]) })
```

`true` 表示需要 Discord 连接（写操作），`false` 表示只需本地数据库（读操作）。

---

## 7. 三模式输出：human / json / plain

```go
func (r *runtime) print(value any) error {
    if r.json {
        enc := json.NewEncoder(r.stdout)
        enc.SetIndent("", "  ")
        return enc.Encode(value)
    }
    if r.plain {
        if err := printPlain(r.stdout, value); err == nil {
            return nil
        }
    }
    if err := printHuman(r.stdout, value); err == nil {
        return nil
    }
    // 兜底：JSON
    enc := json.NewEncoder(r.stdout)
    enc.SetIndent("", "  ")
    return enc.Encode(value)
}
```

**三种模式的适用场景：**

| 模式 | Flag | 用途 | 格式 |
|------|------|------|------|
| human | 默认 | 人类阅读 | `tabwriter` 对齐表格、key=value、富文本 |
| json | `--json` | 程序解析 | 缩进 JSON |
| plain | `--plain` | 管道处理 | TAB 分隔，适合 `awk`、`cut` |

**关键：命令函数从不直接 `fmt.Printf`，总是通过 `r.print(value)` 输出。** 这保证了：
- 输出格式统一可切换
- 新增输出格式只改 `output.go` 一个文件
- 命令函数只关心"输出什么"，不关心"怎么输出"

---

## 8. 子命令嵌套：switch 分发

```go
func (r *runtime) dispatch(rest []string) error {
    switch rest[0] {
    case "init":    return r.runInit(rest[1:])
    case "sync":    return r.withServices(true, func() error { return r.runSync(rest[1:]) })
    case "search":  return r.withServices(false, func() error { return r.runSearch(rest[1:]) })
    case "members": return r.withServices(false, func() error { return r.runMembers(rest[1:]) })
    // ...
    default:        return usageErr(fmt.Errorf("unknown command %q", rest[0]))
    }
}

// members 内部再分发子命令
func (r *runtime) runMembers(args []string) error {
    switch args[0] {
    case "list":   // ...
    case "show":   return r.runMembersShow(args[1:])
    case "search": // ...
    default:       return usageErr(fmt.Errorf("unknown members subcommand %q", args[0]))
    }
}
```

**为什么不用 cobra/urfave/cli 框架？**
- 这个项目只有 ~11 个命令，`switch` 足够清晰
- 零外部依赖开销
- 完全掌控 flag 解析、帮助文本、错误处理
- 标准库 `flag` 就够了

**适用场景：** 命令数 ≤ 20，嵌套层数 ≤ 2 时，手写 switch 比引入框架更简洁。

---

## 9. 信号处理：优雅停止

```go
func (r *runtime) runTail(args []string) error {
    // ...
    ctx, stop := signal.NotifyContext(r.ctx, os.Interrupt, syscall.SIGTERM)
    defer stop()
    return r.syncer.RunTail(ctx, guilds, *repairEvery)
}
```

**只在需要的命令上注册信号处理。** `tail` 是长时间运行的命令，需要 Ctrl+C 优雅退出。其他一次性命令不需要。

---

## 10. 安全护栏：SQL 命令的双重确认

```go
func (r *runtime) runSQL(args []string) error {
    unsafe := fs.Bool("unsafe", false, "")
    confirm := fs.Bool("confirm", false, "")

    if !*unsafe {
        // 默认只允许只读查询
        cols, rows, err := r.store.ReadOnlyQuery(r.ctx, query)
        // ...
    }
    if !*confirm {
        return usageErr(fmt.Errorf("--unsafe requires --confirm"))
    }
    // 需要同时 --unsafe --confirm 才能执行写操作
}
```

**层层递进：**
1. 默认模式：只读 SQL，安全
2. `--unsafe`：声明意图，但还不够
3. `--unsafe --confirm`：双重确认，才能执行 DELETE/UPDATE

这是 CLI 工具处理危险操作的标准模式。

---

## 11. 测试策略总结

从 `cli_test.go` 中提炼的测试模式：

### 11.1 端到端测试：直接调用 `Run()`
```go
var out bytes.Buffer
require.NoError(t, Run(ctx, []string{"--config", cfgPath, "search", "panic"}, &out, &bytes.Buffer{}))
require.Contains(t, out.String(), "panic")
```

### 11.2 表驱动批量测试
```go
tests := [][]string{
    {"--config", cfgPath, "status"},
    {"--config", cfgPath, "search", "panic"},
    {"--config", cfgPath, "sql", "select count(*) as total from messages"},
    {"--config", cfgPath, "members", "list"},
}
for _, args := range tests {
    var out bytes.Buffer
    require.NoError(t, Run(ctx, args, &out, &bytes.Buffer{}))
    require.NotEmpty(t, out.String())
}
```

### 11.3 Fake 实现注入
```go
type fakeDiscordClient struct { guilds []*discordgo.UserGuild }
func (f *fakeDiscordClient) Guilds(context.Context) ([]*discordgo.UserGuild, error) {
    return f.guilds, nil
}
```

### 11.4 退出码断言
```go
require.Equal(t, 2, ExitCode(rt.runMessages([]string{"--hours", "-1", "--channel", "general"})))
```

### 11.5 真实 SQLite 数据库
测试用 `t.TempDir()` 创建临时目录，用真实 SQLite 写入测试数据，而不是 mock 数据库。这确保了端到端路径的正确性。

---

## 模式速查表

| 实践 | 关键词 | 文件 |
|------|--------|------|
| 极简 main | 7 行入口 | `cmd/discrawl/main.go` |
| 可测试签名 | `io.Writer`, `[]string` | `cli.go:39` |
| 语义化退出码 | `cliError` | `helpers.go:65-79` |
| 依赖注入 | `runtime` 结构体 | `cli.go:82-98` |
| 两层 flag | global + subcommand | `cli.go:40-53`, `admin_commands.go:93-102` |
| 延迟初始化 | `withServices` | `cli.go:146-196` |
| 三模式输出 | human/json/plain | `output.go:16-33` |
| switch 分发 | 无框架依赖 | `cli.go:117-144` |
| 信号处理 | `signal.NotifyContext` | `admin_commands.go:137` |
| 安全护栏 | 双重确认 | `query_commands.go:48-81` |
| 接口测试 | fake 实现 | `cli_test.go:134-205` |
