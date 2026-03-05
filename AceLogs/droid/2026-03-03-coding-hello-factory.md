# 创建 hello_factory.py

**时间**: 2026-03-03 17:10
**模型**: glm-5（旧默认）
**Autonomy**: medium
**状态**: ✅ 成功

---

## 任务描述

在 workspace 目录下创建一个简单的 Python 程序，打印欢迎信息和当前时间。

## 调用命令

```bash
cd ~/.openclaw/workspace && droid exec --auto medium "在当前目录下创建一个名为 hello_factory.py 的 Python 程序，内容是打印 'Hello from Factory AI!' 和当前时间。完成后运行这个程序并显示输出。"
```

## 输出结果

**Droid 输出**:
```
已完成！创建了 `hello_factory.py` 文件并成功运行：

**输出结果：**
```
Hello from Factory AI!
Current time: 2026-03-03 17:10:57
```

程序包含打印欢迎信息和当前时间两个功能。
```

**生成的代码** (`hello_factory.py`):
```python
#!/usr/bin/env python3
from datetime import datetime

print('Hello from Factory AI!')
print(f'Current time: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}')
```

## 备注

- 首次使用 Droid
- 当时使用的是旧默认模型 glm-5
- 任务简单，成功完成
- 如果用新默认模型 MiniMax M2.5，成本会更低（0.12x vs 0.4x）
