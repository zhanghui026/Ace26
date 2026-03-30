# Diagrams System

**创建日期:** 2026-01-13
**位置:** `~/2026/Scripts/Diagrams/`

---

## 目录结构

```
Diagrams/
├── drawio/              # draw.io 源文件 (.drawio)
├── mermaid/             # Mermaid 示例 (.md)
├── plantuml/            # PlantUML 示例 (.puml)
└── templates/           # 模板文件
    ├── aws-architecture.drawio
    ├── flowchart-mermaid.md
    ├── system-design-plantuml.puml
    └── drawio-aws.md
```

---

## 三种作图方案对比

| 方案 | 格式 | 优势 | 劣势 | 适用场景 |
|------|------|------|------|----------|
| **draw.io** | `.drawio` (XML) | GUI、AWS 图标库、专业 | 需要桌面应用 | 复杂 AWS 架构图、演示文稿 |
| **Mermaid** | 文本 (markdown) | 代码即文档、Obsidian 原生 | 复杂图困难 | 流程图、简单架构图、文档 |
| **PlantUML** | 文本 (.puml) | 功能强大、AWS 库 | 需要插件渲染 | UML、详细设计图、系统设计 |

---

## 快速开始

### draw.io (推荐用于 AWS 架构图)

```bash
# 打开桌面应用
open -a "draw.io"

# 或在线编辑
open https://app.diagrams.net

# 打开 AWS 模板
open ~/2026/Scripts/Diagrams/templates/aws-architecture.drawio
```

### Mermaid (推荐用于流程图)

```markdown
# 在任何 .md 文件中
```mermaid
flowchart TD
    A[开始] --> B{判断}
    B -->|是| C[执行]
    B -->|否| D[跳过]
```
```

### PlantUML (推荐用于 UML)

```plantuml
@startuml
class User {
  +String id
  +login()
}
@enduml
```

---

## 在 Obsidian 中使用

### Mermaid (原生支持)

✅ **无需配置，直接使用**

在笔记中粘贴 Mermaid 代码块即可自动渲染。

### PlantUML

需要安装插件：
```bash
# Obsidian 设置 → 社区插件
# 搜索并安装: PlantUML
```

### draw.io

需要安装插件：
```bash
# Obsidian 设置 → 社区插件
# 搜索并安装: Draw.io Integration
```

---

## 常用图表类型

| 类型 | 推荐工具 | 模板位置 |
|------|----------|----------|
| AWS 架构图 | draw.io | `templates/aws-architecture.drawio` |
| 流程图 | Mermaid | `templates/flowchart-mermaid.md` |
| 时序图 | Mermaid | `templates/flowchart-mermaid.md` |
| UML 类图 | PlantUML | `templates/system-design-plantuml.puml` |
| 组件图 | PlantUML | `templates/system-design-plantuml.puml` |
| 状态图 | Mermaid/PlantUML | 两者都有模板 |
| 部署图 | PlantUML | `templates/system-design-plantuml.puml` |

---

## 工作流建议

### 场景 1: 设计文档中的架构图
```
1. 使用 draw.io 创建详细架构图
2. 导出为 SVG 嵌入文档
3. 源文件 .drawio 保存到 Scripts/Diagrams/drawio/
```

### 场景 2: 快速流程图
```
1. 直接在笔记中写 Mermaid 代码
2. Obsidian 自动渲染
3. 代码即文档，易于维护
```

### 场景 3: 系统 API 设计
```
1. 使用 PlantUML 绘制 UML
2. 导出 PNG 用于演示
3. 源码 .puml 用于版本控制
```

---

## 示例

### AWS 3-Tier 架构 (Mermaid)

```mermaid
flowchart TB
    User[User] --> CF[CloudFront]
    CF --> ALB[ALB]

    subgraph VPC[VPC]
        ALB --> EC2[EC2]
        EC2 --> RDS[(RDS)]
    end
```

### 用户认证流程 (Mermaid)

```mermaid
sequenceDiagram
    User->>Web: Login
    Web->>API: POST /auth/login
    API->>DB: Verify user
    DB-->>API: User data
    API-->>Web: JWT token
    Web-->>User: Dashboard
```

---

## 参考资源

- **draw.io**: https://app.diagrams.net
- **Mermaid 文档**: https://mermaid.js.org
- **PlantUML 文档**: https://plantuml.com
- **Mermaid Live**: https://mermaid.live
- **PlantUML Online**: https://www.plantuml.com/plantuml/uml/

---

#diagrams #aws #architecture #documentation
