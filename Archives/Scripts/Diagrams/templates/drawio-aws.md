# draw.io AWS Icons Template

## AWS Architecture (完整版)

在 draw.io 中打开 `templates/aws-architecture.drawio` 查看完整模板。

## 常用 AWS 图标库 URL

在 draw.io 中使用这些库：
- `https://raw.githubusercontent.com/aws/aws-icons-for-plantuml/master/assets/aws-icons-for-drawio.xml`
- 或使用 draw.io 自带的 AWS 图标库

## 绘制 AWS 架构图的步骤

### 1. 打开 draw.io
```bash
# 桌面版
open -a "draw.io"

# 或在线版
open https://app.diagrams.net
```

### 2. 启用 AWS 图标库
- 左侧面板 → 形状库 → 更多形状
- 勾选 "AWS"

### 3. 创建 AWS 架构图
常用组件：
- **Compute**: EC2, Lambda, ECS, EKS
- **Networking**: VPC, Subnet, IGW, NAT, Route 53, CloudFront
- **Storage**: S3, EBS, EFS
- **Database**: RDS, DynamoDB, ElastiCache
- **Security**: IAM, Security Group, KMS
- **Monitoring**: CloudWatch, X-Ray

### 4. 保存格式
| 格式 | 用途 |
|------|------|
| `.drawio` | 编辑源文件 (版本控制) |
| `.svg` | 文档嵌入 (可缩放) |
| `.png` | 演示文稿 (高质量) |
| `.pdf` | 打印/归档 |

---

## 示例：简单 Web 应用架构

```
┌─────────────┐
│   Route 53  │
└──────┬──────┘
       │
┌──────▼──────┐
│ CloudFront  │
└──────┬──────┘
       │
┌──────▼──────┐      ┌─────────────┐
│    ALB     │─────▶│   EC2       │
└─────────────┘      └──────┬──────┘
                            │
                     ┌──────▼──────┐
                     │  RDS MySQL  │
                     └─────────────┘
```

## 最佳实践

1. **分层布局**
   - 用户入口在上
   - 安全组件在边界
   - 私有子网在内层

2. **颜色编码**
   - 公网: 浅蓝色/橙色
   - 私网: 浅绿色
   - 存储: 浅黄色
   - 安全: 浅紫色

3. **连接清晰**
   - 使用正交连线
   - 标注协议 (HTTP/HTTPS/TCP)
   - 区分数据流和控制流

4. **标注完整**
   - CIDR 块 (VPC/Subnet)
   - 实例类型 (EC2)
   - 端口号 (Security Group)
