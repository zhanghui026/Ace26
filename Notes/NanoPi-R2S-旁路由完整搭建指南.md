# NanoPi R2S 旁路由完整搭建指南

> 基于实际搭建过程整理，涵盖硬件配置、科学上网、双订阅分流、AI服务专线等完整方案。

---

## 一、硬件与网络环境

| 项目 | 详情 |
|------|------|
| 设备 | NanoPi R2S (RK3328, ARM64) |
| 存储 | 8GB micro SD 卡 |
| 固件 | OpenWrt 24.10.5 (bigbugcc/OpenWrts, kernel 6.12.77) |
| 主路由 | 小米路由器 192.168.31.1 |
| 宽带 | 2000M |
| 光猫 | 192.168.1.1 (与 R2S 默认 IP 冲突) |
| R2S 接口 | eth0=WAN, eth1=LAN |

---

## 二、固件烧录

**固件来源**: [bigbugcc/OpenWrts](https://github.com/bigbugcc/OpenWrts) 的 FriendlyWrt 版本

```bash
# macOS 烧录命令
sudo dd if=firmware.img of=/dev/diskN bs=1m status=progress
```

---

## 三、旁路由配置

### **重点: 旁路由模式核心要点**

旁路由不做路由转发，只做代理网关：
- **不开 DHCP**
- **网关指向主路由**
- **需要代理的设备手动设置网关+DNS 指向旁路由**

### 3.1 网络配置 `/etc/config/network`

```conf
config interface 'lan'
    option device 'br-lan'
    option proto 'static'
    option ipaddr '192.168.31.2'
    option netmask '255.255.255.0'
    option gateway '192.168.31.1'
    list dns '223.5.5.5'
    list dns '119.29.29.29'
```

### 3.2 关闭 DHCP `/etc/config/dhcp`

```conf
config dhcp lan
    option interface lan
    option ignore 1
```

### 3.3 防火墙 `/etc/config/firewall`

- `synflood_protect=0`
- `forward=ACCEPT`
- Masquerade 启用

### **重点: IP 冲突问题**

> 光猫 192.168.1.1 = R2S 默认 IP 192.168.1.1，导致无法访问 R2S 管理界面。

**解决方案**: Mac 无网线口，无法直连修改。通过拔 SD 卡回 Mac，用 `debugfs`（e2fsprogs）直接编辑 ext4 分区文件：

```bash
brew install e2fsprogs
# 找到 SD 卡的 ext4 分区 (通常是 disk4s2)
sudo /opt/homebrew/sbin/debugfs -w /dev/disk4s2
# 在 debugfs 中编辑 /etc/config/network
```

---

## 四、OpenClash 科学上网配置

### 4.1 基本信息

| 项目 | 值 |
|------|-----|
| 版本 | OpenClash v0.47.075 |
| 核心 | Mihomo/Meta (alpha-gdd4eb63) |
| 模式 | Fake-IP + Enhanced |
| 代理端口 | 7890 (HTTP) / 7891 (SOCKS) / 7892 (Redir) / 7893 (Mixed) |
| API | 127.0.0.1:9090, Bearer token `mqNxuTej` |

### 4.2 运行模式

- **代理模式**: rule (规则分流)
- **DNS**: Fake-IP 模式 + DNS 劫持
- **Fake-IP Filter**: 包含 `geosite:cn` 确保国内域名绕过

---

## 五、双订阅分流架构

### **重点: 这是整个配置的核心架构**

```
┌─────────────────────────────────────────────────────────┐
│                      流量分流架构                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  AI 域名 (Claude/OpenAI/Gemini/Cursor...)               │
│    → AI服务 [Select] → US丨伊利诺伊1 (固定,不回退)        │
│                                                         │
│  YouTube/电报/奈飞/Twitter 等代理流量                      │
│    → 代理/油管/电报/奈飞 [Select]                         │
│      → 主代理 [Fallback]                                 │
│        → 二线节点 [URLTest, 67节点, 按速度选] (优先)       │
│        → 一线节点 [URLTest, 40节点, 按速度选] (备用)       │
│                                                         │
│  规则外外网 IP                                            │
│    → 规则外路由选择 [Select] → 主代理 (同上)               │
│                                                         │
│  国内流量                                                │
│    → DIRECT (直连 2000M)                                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 5.1 第一订阅 (一线)

- **地址**: `https://sub.grempt.com
- **协议**: VMess
- **节点**: 41 个 (全球分布)
- **用途**: AI服务专用（伊利诺伊1）+ 一线备用

### 5.2 第二订阅 (二线)

- **地址**: `https://linka.lmscunb.cc:
- **协议**: VLESS + Reality (xtls-rprx-vision)
- **节点**: 67 个（香港20 + 台湾10 + 新加坡10 + 日本10 + 美国10 + 马来西亚5 + 土耳其1 + 阿根廷1）
- **流量**: 56GB/月，到期 2027-10-11
- **用途**: YouTube/Telegram/流媒体/规则外 (优先使用)

### **重点: proxy-provider 方案失败的教训**

> 最初尝试用 Mihomo 的 `proxy-provider` (HTTP type) 加载第二订阅，结果节点的 `server` 和 `port` 字段为空，VLESS+Reality 节点无法被正确解析。

> **最终方案**: 在 overwrite 脚本中用 `ruby_arr_insert_hash` 逐个注入 67 个节点到 `proxies` 数组，绕过 proxy-provider 的解析限制。

---

## 六、AI 服务专线配置

### **重点: 为什么 AI 服务必须走固定美国节点**

1. **Claude/OpenAI**: 对非美国 IP 有风控，可能导致封号
2. **Gemini**: 香港被屏蔽，必须走美国 IP
3. **Cursor/AMP/Factory.ai**: 关联 AI 账号，需要一致的 IP 地区

### 6.1 AI服务 策略组

```
类型: Select (手动选择，只有一个节点)
节点: US丨伊利诺伊1 (固定)
特性: 节点挂了直接失败，不会回退到其他国家节点
```

### 6.2 AI 域名规则 (19条)

| 服务 | 域名 |
|------|------|
| Claude | `anthropic.com`, `claude.ai` |
| OpenAI | `openai.com`, `chatgpt.com`, `oaistatic.com`, `oaidalleapigw.com` |
| Google/Gemini | `google.com`, `googleapis.com`, `gstatic.com`, `google.dev`, `deepmind.google` |
| Cursor | `cursor.sh`, `cursor.com`, `sourcegraph.com` |
| AMP | `ampcode.com` |
| Factory.ai | `factory.ai` |
| Warp | `warp.dev` |
| Manus | `manus.im` |
| Perplexity | `perplexity.ai` |

### **重点: Google 域名全走 AI服务 的副作用**

> `googleapis.com` 规则会导致 `youtubei.googleapis.com`（YouTube API）也走 AI服务 → 美国节点，而非二线节点。目前不影响使用，但如果需要优化 YouTube 速度，可以加一条优先规则。

---

## 七、OpenClash Overwrite 脚本详解

### **重点: 这是所有自定义配置的核心文件**

文件路径: `/etc/openclash/custom/openclash_custom_overwrite.sh`

### 7.1 执行顺序

```
1. OpenClash 从订阅生成 config.yaml
2. custom_rules.list 处理 (此时自定义组还不存在，规则会被跳过!)
3. custom_rules_2.list 处理
4. ★ overwrite 脚本执行 (在这里注入节点、组、规则)
5. Clash 核心启动
```

### **重点: 为什么规则必须放在 overwrite 脚本而不是 custom_rules.list**

> `custom_rules.list` 在 overwrite 脚本之前执行。如果规则引用了自定义策略组（如 "AI服务"），但该组还不存在（因为是 overwrite 脚本创建的），规则会被跳过并报 Warning。

### 7.2 关键 Ruby 函数

```bash
# 注入代理节点
ruby_arr_insert_hash "$CONFIG_FILE" "['proxies']" "0" "{'name'=>'...', 'type'=>'vless', ...}"

# 注入策略组
ruby_arr_insert_hash "$CONFIG_FILE" "['proxy-groups']" "0" "{'name'=>'AI服务', 'type'=>'select', 'proxies'=>[...]}"

# 注入规则 (插入到位置0，优先级最高)
ruby_arr_insert "$CONFIG_FILE" "['rules']" "0" "DOMAIN-SUFFIX,claude.ai,AI服务"

# 合并 hash (用于 proxy-provider)
ruby_merge_hash "$CONFIG_FILE" "['proxy-providers']" "'name'=>{...}"

# 内联 Ruby 脚本 (用于复杂修改，如批量改写现有组)
ruby -ryaml -rYAML -I "/usr/share/openclash" -E UTF-8 -e "..."
```

### 7.3 脚本结构

```
1. 注入第二订阅 67 个 VLESS 节点 → proxies 数组
2. 创建 AI服务 组 (select, 伊利诺伊1)
3. 创建 二线节点 组 (url-test, 67个二线节点)
4. 创建 一线节点 组 (url-test, 40个一线节点)
5. 创建 主代理 组 (fallback, 二线→一线)
6. Ruby 脚本修改现有组 (代理/油管/电报/奈飞/规则外) 指向主代理
7. 注入 AI服务 域名规则
```

---

## 八、设备接入配置

### **重点: 设备必须同时设置网关和 DNS**

> iPad 最初只设了网关 192.168.31.2，DNS 没改。结果 DNS 查询直接走小米路由器（同子网 Layer 2 直达），完全绕过了 R2S，导致 YouTube 无法访问。

**正确设置**:
- 网关: `192.168.31.2`
- DNS: `192.168.31.2`
- 两者缺一不可

---

## 九、踩坑记录

### 9.1 SSH 转义地狱

通过 SSH + expect 执行远程命令时，shell 转义（特别是方括号 `[]` 和单引号 `'`）极易出错。

**解决**: 设置 SSH 密钥认证 (`ssh-copy-id`)，之后直接 `ssh root@192.168.31.2 "command"` 避免 expect。

### 9.2 Heredoc 变量展开陷阱

```bash
# 错误: SSH 内嵌 heredoc，$CONFIG_FILE 被本地 shell 展开为空
ssh root@x.x.x.x 'cat >> file << EOF
$CONFIG_FILE  # 变成空字符串!
EOF'

# 正确: 在本地生成文件，用 scp 上传
scp -O /tmp/script.sh root@x.x.x.x:/path/script.sh
```

> 注意: R2S 的 ash shell 不支持 SFTP，scp 需要 `-O` 参数使用旧协议。

### 9.3 Gemini 地区限制

**现象**: Gemini 提示 "在此国家和地区无法使用"

**原因**: Google OAuth/API 调用 (`*.googleapis.com`) 匹配了订阅自带的 `DomainKeyword(google)` 规则，走了香港节点。Gemini 在香港被屏蔽。

**解决**: 把 `google.com`、`googleapis.com`、`gstatic.com` 全部加入 AI服务 规则（优先级最高），强制走美国节点。

### 9.4 proxy-provider 不支持 VLESS+Reality

Mihomo 的 HTTP proxy-provider 解析 VLESS+Reality 订阅时，`server` 和 `port` 字段为空，节点无法使用。

**解决**: 放弃 proxy-provider，改用 overwrite 脚本逐个注入节点。

### 9.5 OpenClash 自动禁用

连续启动失败（如引用了不存在的节点名）会导致 OpenClash 自动设置 `enable=0`。

```bash
# 手动恢复
uci set openclash.config.enable='1'
uci commit openclash
/etc/init.d/openclash start
```

---

## 十、验证方法

### 10.1 Clash API 查询

```bash
# 查看所有策略组状态
curl -s -H "Authorization: Bearer mqNxuTej" http://127.0.0.1:9090/proxies

# 查看活跃连接及其路由链
curl -s -H "Authorization: Bearer mqNxuTej" http://127.0.0.1:9090/connections

# 查看已加载的规则
curl -s -H "Authorization: Bearer mqNxuTej" http://127.0.0.1:9090/rules

# 测试节点延迟
curl -s -H "Authorization: Bearer mqNxuTej" "http://127.0.0.1:9090/group/二线节点/delay?url=http://cp.cloudflare.com/generate_204&timeout=5000"
```

### 10.2 实际流量验证结果

| 服务 | 链路 | 节点 |
|------|------|------|
| Claude (iPad) | AI服务 → US丨伊利诺伊1 | 美国(一线) ✅ |
| YouTube | 油管 → 主代理 → 二线节点 → 香港_09 | 香港(二线) ✅ |
| Telegram | 电报 → 主代理 → 二线节点 → 香港_09 | 香港(二线) ✅ |
| X/Twitter | 代理 → 主代理 → 二线节点 → 香港_09 | 香港(二线) ✅ |
| PikPak | 规则外 → 主代理 → 二线节点 → 香港_09 | 香港(二线) ✅ |

---

## 十一、待完成事项

- [ ] Tailscale 认证完成 + 子网路由审批
- [ ] Tailscale 防火墙 zone 配置
- [ ] Alita (Mac Mini) 网络优化: 固定 IP 192.168.31.10, 网关+DNS → 192.168.31.2
- [ ] `youtubei.googleapis.com` 走油管组而非 AI服务（可选优化）
- [ ] AdGuard Home 广告过滤
- [ ] 网络监控 (nlbwmon)
- [ ] 定时重启（每周一次）
- [ ] 第二订阅节点自动更新机制（当前是静态注入，订阅更新需重新生成脚本）

---

## 附录: 关键文件路径

| 文件 | 用途 |
|------|------|
| `/etc/config/network` | 网络配置 (IP/网关/DNS) |
| `/etc/config/dhcp` | DHCP 配置 (已关闭) |
| `/etc/config/firewall` | 防火墙规则 |
| `/etc/config/openclash` | OpenClash UCI 配置 (订阅地址等) |
| `/etc/openclash/config/config.yaml` | Clash 运行配置 (自动生成) |
| `/etc/openclash/custom/openclash_custom_overwrite.sh` | **★ 核心自定义脚本** |
| `/etc/openclash/custom/openclash_custom_rules.list` | 自定义规则 (执行早于 overwrite，不推荐) |
| `/tmp/openclash.log` | OpenClash 运行日志 |
| `/etc/openclash/core/clash_meta` | Mihomo 核心二进制 |

---

*搭建日期: 2026-03-31 ~ 2026-04-01*
