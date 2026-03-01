---
title: "推荐一个Claude Code干活组合：/ralph-loop + planning-with-files"
source: "https://mp.weixin.qq.com/s/z1iBuQ84_q30fSG_pTqMJA"
author:
  - "[[鲁工]]"
published:
created: 2026-01-12
description: "Vibe神仙组合。"
tags:
  - "clippings"
---
![cover_image](https://mmbiz.qpic.cn/sz_mmbiz_jpg/29gExhZKtdqKd6h0eiaSnR9ICngCgjHAgViaGpq7ziaIZApgQDcicgiaNGpxN0vdKpDjvJOpOqib8rebVzSiaeC4XKvLw/0?wx_fmt=jpeg)

Original 鲁工 [AI编程实验室](https://mp.weixin.qq.com/s/) *2026年1月7日 16:51*

大家好，我是鲁工。

今天给大家推荐一个Claude Code高效干活组合 /ralph-loop Plugin和 planning-with-files skills。

先说一个场景的痛点。

用Claude Code做复杂任务时，最常遇到两个问题：一是需要反复手动输入提示词让它继续干活，二是上下文一长它就容易错乱，之前做了什么、接下来要做什么，全乱套。

这两个插件正好对症下药。

ralph-loop是Anthropic官方插件市场claude-plugins-official里的一个循环执行器（官方还有个来自 claude-code-plugins的 同样功能的插件叫ralph-wiggum，二者功能差不多，调用命令略微有差异，二选一即可）。

![Image](https://mmbiz.qpic.cn/sz_mmbiz_png/29gExhZKtdqKd6h0eiaSnR9ICngCgjHAgEqph8xsBq2QeEBtfibl7a2V7ichwxrz9G3UNPupLTAic4XSOmiafsib734g/640?wx_fmt=png&from=appmsg&tp=webp&wxfrom=5&wx_lazy=1#imgIndex=0)

核心原理很简单，就是一个while true循环，让Claude Code反复执行同一个任务直到达到预设的目标和迭代次数后完成。你只需要启动一次，它就会自动迭代，看到之前写的代码、读取git历史、修复测试失败，直到任务完成。

![Image](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

ralph-loop插件安装方式也有两种，如果是安装 claude-plugins-official marketplace下的ralph，命令如下：

```bash
#添加marketplace/plugin marketplace add anthropics/claude-plugins-official#安装ralph-loop/plugin install ralph-loop@claude-plugins-official#使用方式/ralph-loop:ralph-loop "Your task description" --completion-promise "DONE"
```

![Image](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

那么如果是安装claude-code-plugins marketplace下的ralph，命令如下：

```bash
#添加marketplace/plugin marketplace add anthropics/claude-code-plugins#安装ralph-wiggum/plugin install ralph-wiggum@claude-code-plugins#使用方式/ralph-loop "Your task description" --completion-promise "DONE"
```

![Image](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

planning-with-files则是一个基于Manus AI上下文工程理念的规划系统skill。它用三个markdown文件来管理任务：task\_plan.md记录阶段和进度，notes.md存储研究发现，加上最终的交付文件。相当于给Claude Code装了一个外置记忆硬盘。

![Image](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

planning-with-files的安装也很简单：

```bash
cd ~/.claude/skillsgit clone https://github.com/OthmanAdi/planning-with-files.git
```

然后重启Claude Code即可。

单独用ralph-loop，Claude Code会不停迭代，但容易跑偏，做着做着就忘了最初的目标。

单独用planning-with-files，任务管理很清晰，但每次迭代还得手动触发。

组合起来就完美了。

具体操作是这样的：先用planning-with-files让Claude Code生成任务计划，然后再用/ralph-loop启动循环执行。使用示例：

```bash
/ralph-loop "按照task_plan.md的计划逐步实现MVP功能。每完成一个阶段就更新计划文件中的checkbox。所有阶段完成后输出<promise>COMPLETE</promise>"--max-iterations 30--completion-promise "COMPLETE"
```

这样一来，Claude Code每次迭代都会读取task\_plan.md，知道自己做到哪了、下一步该干什么。不会跑偏，也不会重复劳动。

![Image](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

ralph-loop插件地址：

http://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop

ralph-wiggum插件地址：

https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum

planning-with-files skills地址：

https://github.com/OthmanAdi/planning-with-files

  

  

  

我是鲁工，八年AI算法老兵，AI全栈开发者，深耕AI编程赛道。欢迎关注，感兴趣的朋友也可以加我微信（ louwill\_ ）交个朋友。

![图片](https://mp.weixin.qq.com/s/www.w3.org/2000/svg'%20xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ctitle%3E%3C/title%3E%3Cg%20stroke='none'%20stroke-width='1'%20fill='none'%20fill-rule='evenodd'%20fill-opacity='0'%3E%3Cg%20transform='translate(-249.000000,%20-126.000000)'%20fill='%23FFFFFF'%3E%3Crect%20x='249'%20y='126'%20width='1'%20height='1'%3E%3C/rect%3E%3C/g%3E%3C/g%3E%3C/svg%3E)

\>/ 作者：鲁工

作者提示: 个人观点，仅供参考

继续滑动看下一个

AI编程实验室

向上滑动看下一个