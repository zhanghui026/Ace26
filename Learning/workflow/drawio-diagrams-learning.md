# draw.io Diagrams - Learning Notes

**Source:** https://github.com/jgraph/drawio-diagrams
**Local Path:** `~/2026/Scripts/Diagrams/drawio-diagrams/`
**Date:** 2026-01-13

---

## Overview

这是官方 diagrams.net (原 draw.io) 的图表示例库，包含 150+ 实际示例，涵盖各种图表类型和行业场景。

---

## 仓库结构

```
drawio-diagrams/
├── blog/          (88 files)  - 博客文章示例
├── examples/      (56 files)  - 实用示例集合
├── templates/     (2 files)   - 模板文件
└── training-diagrams/          - 培训材料
```

---

## 分类概览

### AWS 架构示例
| 文件 | 描述 |
|------|------|
| `aws-simple-architecture.drawio` | 简单 AWS 架构 |
| `aws-saas-example.drawio` | SaaS 应用架构 |
| `aws-internet-of-things.drawio` | IoT 架构 |

**在线打开方式:**
```
https://app.diagrams.net/#Uhttps%3A%2F%2Fraw.githubusercontent.com%2Fjgraph%2Fdrawio-diagrams%2Fdev%2Fexamples%2Faws-simple-architecture.drawio
```

### UML 图表
| 类型 | 文件示例 |
|------|----------|
| 类图 | `uml-class-example.drawio` |
| 时序图 | `sequence-diagram-examples.drawio` |
| 活动图 | `uml-activity-example.drawio` |
| 组件图 | `uml-component-example.drawio` |
| 部署图 | `uml-deployment-example.drawio` |
| 用例图 | `uml-use-case-example.drawio` |
| 包图 | `uml-package-example.drawio` |
| 状态图 | (在 blog/ 目录) |

### 业务图表
| 类型 | 文件示例 |
|------|----------|
| 流程图 | `BPMN.xml`, `bpmn-example.drawio` |
| 思维导图 | `Mindmap.xml` |
| 甘特图 | `GanttChart.xml`, `gantt-table.drawio` |
| 网络图 | `NetworkDiagram.xml` |
| 组织架构 | `OrgChart.xml` |
| 信息图 | `infographic-example-*.drawio` |
| 时间线 | `timeline-example.drawio` |
| 看板 | `kanban-example.drawio` |

### 分析工具
| 工具 | 文件示例 |
|------|----------|
| SWOT 分析 | `SWOT.xml` |
| 鱼骨图 | `ishikawa-fishbone-examples.drawio` |
| PESTEL 分析 | `pestel-analysis.drawio` |
| 维恩图 | `VennDiagram.xml` |
| T 图表 | `t-chart-examples.drawio` |

### 其他专业图表
| 领域 | 文件示例 |
|------|----------|
| 网络拓扑 | `bus-topology-example.drawio` |
| 机架图 | `rack-diagram-simple-server.drawio` |
| 平面图 | `Floorplan.xml` |
| 电路图 | `circuit-logic-examples.drawio` |
| 数学示例 | `maths-examples.drawio` |
| 线框图 | `Wireframe.xml` |
| SOC 图 | `sociogram-example.drawio` |

### SysML (系统工程)
| 类型 | 文件示例 |
|------|----------|
| 活动图 | `sysml-activity-diagram.drawio` |
| 块定义 | `sysml-block-definition-diagram.drawio` |
| 内部块 | `sysml-internal-block-diagram.drawio` |
| 参数图 | `sysml-parametric-diagram.drawio` |
| 需求图 | `sysml-requirements-diagram.drawio` |
| 包图 | `sysml-package-diagram.drawio` |

---

## 文件格式说明

### XML 结构
所有 .drawio 文件都是 XML 格式，基于 mxGraph:

```xml
<mxfile host="app.diagrams.net" modified="2022-06-15T...">
  <diagram id="..." name="Page-1">
    <!-- 压缩的图形数据 -->
  </diagram>
</mxfile>
```

### 压缩格式
大部分示例使用了压缩编码以减小文件大小。draw.io 会自动处理压缩/解压缩。

### 未压缩格式
一些模板文件使用未压缩格式，便于阅读和理解结构。

---

## 使用方式

### 1. 直接打开 (在线)
```
https://app.diagrams.net/#U[编码的URL]
```

### 2. 作为模板使用
```
https://app.diagrams.net/?create=[编码的URL]
```

### 3. 本地编辑
```bash
# 打开任意示例
open ~/2026/Scripts/Diagrams/drawio-diagrams/examples/aws-simple-architecture.drawio

# 或从 draw.io 应用内: File → Open From → URL
```

### 4. URL 编码工具
https://jgraph.github.io/drawio-tools/tools/convert.html

---

## 关键学习点

### AWS 架构图最佳实践

1. **分层清晰**
   - 用户入口在顶部
   - 安全组件在边界
   - 数据层在底部

2. **颜色编码**
   - 计算资源: 蓝色系
   - 存储资源: 黄色系
   - 网络资源: 紫色系
   - 安全组件: 绿色系

3. **标注完整**
   - VPC CIDR 块
   - 子网 CIDR
   - 实例类型
   - 端口号

### UML 图表技巧

1. **使用标准符号库**
   - draw.io 内置 UML 形状库
   - 选择正确的箭头类型
   - 遵循 UML 规范

2. **保持简洁**
   - 避免过度详细
   - 重点展示关键关系
   - 使用注释说明复杂部分

### 信息图设计

1. **视觉层次**
   - 主标题醒目
   - 使用图标增强可读性
   - 适当的留白

2. **配色方案**
   - 使用品牌色
   - 对比度适中
   - 避免颜色过多

---

## 推荐学习路径

### 初级
1. 浏览 `examples/` 目录
2. 打开简单示例: `aws-simple-architecture.drawio`
3. 尝试修改元素和连接

### 中级
1. 学习 BPMN 流程图: `bpmn-example.drawio`
2. 练习 UML 类图: `uml-class-example.drawio`
3. 创建自己的模板

### 高级
1. 研究复杂架构: `aws-saas-example.drawio`
2. 学习 SysML: `sysml-activity-diagram.drawio`
3. 创建自定义形状库

---

## 常用快捷键

| 操作 | 快捷键 (macOS) |
|------|----------------|
| 选择 | Click |
| 多选 | Shift + Click |
| 框选 | Drag on canvas |
| 复制 | Cmd + D |
| 删除 | Delete |
| 撤销 | Cmd + Z |
| 重做 | Cmd + Shift + Z |
| 缩放 | Cmd + Mouse Wheel |
| 自动布局 | Cmd + Shift + A |

---

## 与本工作区集成

### 复制示例作为起点
```bash
# 复制 AWS 模板
cp ~/2026/Scripts/Diagrams/drawio-diagrams/examples/aws-simple-architecture.drawio \
   ~/2026/Scripts/Diagrams/drawio/my-aws-arch.drawio

# 编辑
open ~/2026/Scripts/Diagrams/drawio/my-aws-arch.drawio
```

### 导出格式选择
| 格式 | 用途 | 命令 |
|------|------|------|
| SVG | 文档嵌入 | File → Export as → SVG |
| PNG | 演示文稿 | File → Export as → PNG |
| PDF | 打印/分享 | File → Export as → PDF |
| XML | 源码版本控制 | File → Export as → XML |

---

## 资源链接

- **在线编辑器:** https://app.diagrams.net
- **文档:** https://www.diagrams.net/doc
- **GitHub:** https://github.com/jgraph/drawio-diagrams
- **URL 编码工具:** https://jgraph.github.io/drawio-tools/tools/convert.html

---

#drawio #diagrams #aws #uml #learning #visualization
