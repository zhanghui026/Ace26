# GPT-Image-2 提示词研究与案例分析

> 研究日期：2026-04-23
> 数据来源：Awesome-GPT-Image-2-API-Prompts、awesome-gpt-image-2-prompts、awesome-gpt-image-2、awesome-gpt-image、magiccreator-ai-awesome-gpt-image-2-prompts

---

## 📊 概述

GPT-Image-2 是 OpenAI 下一代图像生成模型，核心能力突破：

- **文字渲染** — 中文、英文、日文字符精准渲染，无错字无扭曲
- **跨图一致性** — 同一角色、风格、IP 在多张图间保持像素级一致
- **插画质量** — 商业级插画输出，无需精修即可商用
- **风格理解** — 真正理解并再现艺术风格的灵魂
- **故事板与系列** — 适合需要多图一致性的场景

---

## 🎯 核心提示词模式

### 1. 摄影风格类

#### 便利店霓虹人像
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
35mm film photography with harsh convenience store fluorescent lighting mixed with colorful neon signs from outside, authentic film grain, high contrast, slight color cast, cinematic street editorial style, intimate medium shot, early 20s woman with ultra-realistic delicate features, seductive almond-shaped eyes with natural double eyelids, high nose bridge, small sharp V-shaped jawline, flawless porcelain skin with cool ivory undertone and visible specular highlights from fluorescent light, subtle skin texture and micro pores, natural dewy makeup with soft flush on cheeks, glossy natural pink lips slightly parted, long dark hair in a messy high ponytail with loose strands falling around face, wearing an oversized white button-up shirt loosely tied at the waist, paired with a tiny black pleated mini skirt, seductive casual leaning pose against the glass door of a 24-hour convenience store at late night, bright cold fluorescent store light from inside mixed with pink and blue neon glow from outside signs, realistic reflections on glass door, blurred convenience store interior in background, authentic 35mm film color grading, no plastic skin, no watermark, no text
```

**解释：** 通过指定 `35mm film photography` 和 `convenience store fluorescent lighting` 来控制整体风格和色调，细节描写确保皮肤纹理真实自然。

---

#### 复古胶片肖像（CCD 风格）
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
CCD compact camera direct on-camera flash, full-body portrait, eye-level straight-on shot, gorgeous Korean idol woman, early 20s, 9-head body proportion, standing in confident S-curve pose with weight on back leg, front leg slightly forward and bent at knee, elongating leg line, one hand forming finger-gun gesture pressed against temple, head tilted, sharp cold gaze directly into lens, lips slightly parted, expression reads effortless danger — sexy and unbothered, long jet-black pin-straight hair reaching lower back, silky texture with fine strand separation under flash, no bangs, hair tucked behind one ear revealing jawline, cold-toned porcelain skin with authentic texture — visible fine pores on cheeks and nose, soft peach fuzz on jawline and cheekbones catching light, subtle subsurface scattering at ear edges and nose tip, natural skin micro-texture with faint expression lines, matte healthy glow with zero oiliness or plastic sheen, cool-white undertone, no yellow cast, black thin-strap deep-V camisole top, fitted, fabric clinging to torso sculpting slim waist and lifted bust, black high-waisted bodycon mini skirt ending mid-thigh, black pointed-toe stiletto heels 10cm, direct on-camera flash lighting, hard light quality, properly exposed, ultra-realistic skin detail under harsh direct light, 8K UHD, RAW photograph, masterpiece, best quality, photorealistic, zero stylization
```

**解释：** 强调 `CCD compact camera`、`direct on-camera flash`、`hard light quality` 来模拟老式 CCD 相机的独特质感。

---

#### 黄金时刻逆光人像
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Soft golden hour backlighting, ethereal portrait of a young woman on a rooftop at sunset, rim light creating a halo around her hair, warm orange and pink tones in the sky, silhouette with soft facial features visible, cinematic composition, bokeh lights in background, dreamy and romantic atmosphere, 85mm lens, f/1.8 aperture
```

**解释：** 通过 `golden hour backlighting`、`rim light`、`bokeh lights` 控制光影氛围。

---

#### 模拟 iPhone RAW 照片
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Create a completely RAW quality, unprocessed, unedited image with full iPhone camera quality. A subway station in USA, a momentary blur. The subway is in motion. In front of the subway, there is an elderly woman and man.
```

**解释：** 直接指定 `RAW quality`、`iPhone camera quality`，并加入 `momentary blur` 等真实摄影特征。

---

### 2. 海报与插画类

#### 城市海报
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
A striking Spring 2026 city poster for Boston with an elegant celebratory mood and a bold contemporary design. On a clean off-white textured background with large areas of negative space, a miniature single sculler rows across the lower right corner of the image on a narrow ribbon of reflective water. The wake from the oar sweeps upward in a dynamic calligraphic curve, gradually transforming into the Charles River and then into a dreamlike hand-painted panorama of Boston. Inside this flowing river-shaped composition are iconic Boston elements: the Back Bay skyline, Beacon Hill brownstones, Acorn Street, Boston Public Garden, Swan Boats, Zakim Bridge, Fenway-inspired details, historic brick architecture, harbor ferries, and the city's waterfront atmosphere. Soft morning fog, golden spring light, subtle festive accents in crimson and gold, rich detail, layered depth, sophisticated city-poster aesthetics, fresh and refined, visually powerful but not overcrowded. Elegant typography in the lower left reads "SPRING 2026" with a vertical slogan "BOSTON, A CITY OF RIVER, MEMORY, AND INVENTION", text clear and beautifully composed, premium graphic design, 9:16
```

**解释：** 通过具体地名和元素描述，让模型生成特定城市的标志性景观，配合 `city-poster aesthetics` 风格指导。

---

#### 复古旅行海报
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Modern pencil illustration of Vintage travel poster illustration of the Amalfi Coast, Italy, panoramic coastal cliff road scene, classic 1960s white car driving along a curved seaside road, deep blue Mediterranean sea with small sailboats, colorful pastel hillside village, bright blue sky with soft clouds, lemon tree branches with vibrant yellow lemons framing the foreground, warm summer sunlight, bold vibrant colors, retro 1950s travel poster style, cinematic composition, high detail, screen print texture, graphic illustration. Hand-drawn style, illustration with loose strokes and defined contours. High-contrast color palette, maintaining chromatic harmony between background and elements. Contemporary and decorative aesthetic.
```

**解释：** 指定 `Vintage travel poster`、`retro 1950s travel poster style`、`screen print texture` 来控制复古风格。

---

#### 新中式美学 S 形撕纸海报
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
极简新中式美学风格，画面以淡雅的灰白色为底，呈现出一种纸艺剪影般的立体感。一条S形蜿蜒的裂痕状边缘将画面分割，仿佛撕开了一层纸面，露出内部色彩斑斓的东方山水景象。裂口内，一条蜿蜒的河流自上而下贯穿整个构图，河水以深浅不一的蓝色渲染，层次分明，仿佛流动的丝带。河岸两侧点缀着青翠的山丘与梯田，色彩柔和，绿红交织，展现出田园的宁静之美。沿河而建的古风建筑错落有致，飞檐翘角，白墙黛瓦，在光影的映衬下更显古朴典雅。岸边树木葱茏，枝叶轻盈，一艘小船静泊于水中央，增添了几分悠然意境。整体构图呈S形曲线，富有韵律感，仿佛自然与人文的和谐共生。画作边缘采用撕纸效果，营造出立体浮雕般的视觉体验。下方题字"东方美学"以黑色楷体书写，日期"2026/04/18"与红色印章相呼应，底部"CHINA"字样庄重醒目，整体氛围静谧深远，充满诗意与哲思。
```

**解释：** 详细描述中国风元素（撕纸效果、水墨山水、S形构图），并明确文字排版位置。

---

#### 超写实产品广告
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Product advertising photo, seasonal summer product, carbonated beverage, name="Summer Citrus SODA", shape=500ml plastic bottle, research 2025 high-CTR drink ad designs and generate accordingly, aspect ratio 3:4
```

**解释：** 指定 `Product advertising photo`、具体产品名 `Summer Citrus SODA`、容器形状 `500ml plastic bottle`。

---

### 3. UI 与社交媒体类

#### 电商 App 首页
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Generate a high-fidelity mobile e-commerce app homepage screenshot inspired by mainstream Chinese e-commerce apps in 2026. The interface should look fully realistic, with complete mobile-app UI logic and strong commercial design polish.

Layout requirements:
- status bar with time 9:41, 5G signal, and battery icon
- search area with a city selector on the left, a rounded search box in the center, and message plus scan icons on the right
- horizontal category tabs below the search area
- top promotional carousel banner
- 10-icon function grid
- flash-sale module with countdown and three product cards
- "guess you like" two-column product waterfall with at least 6 product cards
- bottom tab bar with five tabs

Use these exact Chinese labels where appropriate:
- city: "杭州"
- search placeholder: "搜索耳机、咖啡机、运动鞋"
- category tabs: "推荐、数码、家电、服饰、美妆、食品、运动、家居"
- top banner: "618 预售开启" and "每满300减50"
- function grid: "超市、百亿补贴、秒杀、直播、充值中心、到家、领券、品牌馆、全球购、排行榜"
- flash sale title: "限时秒杀"
- recommendation section: "猜你喜欢"
- bottom tabs: "首页、分类、购物车、消息、我的"

All Chinese text must be clear and readable with realistic fonts. Spacing, icon style, white space, shadows, rounded corners, dividers, and tag treatments should closely resemble a real app screenshot rather than concept art.
```

**解释：** 详细描述 UI 布局结构、中文标签内容，让模型生成高度真实的电商 App 截图。

---

#### 抖音直播截图
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
9:16 aspect ratio, generate a screenshot of a Douyin live stream, inside is Liu Yifei live streaming, Liu Yifei is holding a sign in her hand, the sign says Tonight's live stream, welcome to join Yifei for a chat!
```

**解释：** 指定 `Douyin live stream` 平台特征和具体人物内容。

---

#### 电商直播 UI 样机
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
{
  "type": "直播 UI 样机",
  "subject": {
    "description": "Elon Musk 的肖像，面带微笑，身穿印有白色技术示意图的黑色 T 恤",
    "background": "左侧显示带有 'SPACEX' 文字的屏幕，右侧显示红色的 'Tesla T logo' 和一辆深色汽车"
  },
  "ui_overlay": {
    "top_header": {
      "host_info": "头像，名称 'Elon Musk'，副标题 '55.6万本场点赞'，红色 '关注' 按钮",
      "rank_badge": "带有 '全站第1名' 的金币图标",
      "viewer_stats": "3 个顶部观众头像，显示 '12.3w'、'8.6w'、'5.7w'，总计 '68.7万'"
    },
    "bottom_left_chat": {
      "message_count": 7,
      "messages": [
        "小火箭: 马斯克！未来可期！🚀",
        "future: 特斯拉Model 2什么时候出？",
        "星空梦想家: SpaceX今年能上火星吗？",
        "AI探索者: Neuralink进展如何？"
      ]
    },
    "bottom_right_product_card": {
      "hot_tag": "橙色 '热卖 x 1888'",
      "image": "Tesla Cybertruck",
      "title": "特斯拉Cybertruck 电动皮卡",
      "price": "¥ 1,618,000",
      "button": "红色 '抢' 按钮"
    }
  }
}
```

**解释：** 使用 JSON 结构描述 UI 组件和具体内容，适合复杂界面的精确生成。

---

#### 宋代朋友圈
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
"Song Dynasty People's Moments"/"SONG DYNASTY SOCIAL MEDIA FEED", Ancient and modern time-travel humor fusion interface design style, The image simulates a mobile phone social media interface, but the content is entirely Song Dynasty scenes, The avatar is a portrait of a Song Dynasty literati, Username "Su Dongpo SuShi_Official", Post content "Just arrived in Huangzhou, demoted but feeling okay. Made Dongpo pork myself today, tastes amazing, recipe attached:", The attached image is a close-up of Dongpo pork in Gongbi painting style, Likes list "Huang Tingjian, Qin Guan, Fo Yin etc. 126 people", Comments section "Wang Anshi: Hehe" "Sima Guang: Still the same taste", Interface elements such as the like icon are replaced with Song Dynasty patterns, The status bar shows "Great Song Mobile 5G" and "Third Year of Yuanfeng", The color scheme is mobile phone dark mode paired with elegant Song Dynasty tones, A masterpiece of fun collision between history and social media
```

**解释：** 创造性地融合古代元素与现代社交媒体 UI，形成独特的幽默效果。

---

### 4. 游戏与娱乐类

#### GTA 风格游戏截图
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
GTA 6 in-game footage, very detailed, very realistic. Close-up shot taken from a stationary 4k monitor. (There's a slight blurriness in the image, as it feels like it was taken handheld). A wide, bright environment. Realistic details. The character is walking on the beach with a dog.
```

**解释：** 通过 `GTA 6 in-game footage` 指定游戏风格，添加 `slight blurriness` 等真实游戏截图特征。

---

#### 塞尔达传说风格
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
In the game Zelda TOTK, Link is in a custom e531 series train he built himself
```

**解释：** 直接指定游戏名和角色，让模型理解游戏风格进行创作。

---

#### 我的世界风格
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Create a Minecraft-style first-person screenshot inside "Claude Headquarters." Show blocky office architecture, the Claude logo on the wall, a desk with a confidential document, and a held paper titled "Internal Document: Claude Opus 5" listing next-generation model features. Include Minecraft HUD elements, inventory bar, chat text, pixelated lighting, and readable document typography.
```

**解释：** 指定 `Minecraft-style` 并详细描述 HUD 元素，确保游戏界面真实感。

---

### 5. 信息图表与教育类

#### 咖啡旅程信息图
|      参考图       |
| :------------: |
| <!-- 图片待添加 --> |

**提示词：**
```
Infographic poster themed "How a Cup of Coffee Reaches You". Style: High-end information design with educational and commercial visual appeal, clear layout with path arrows, data boxes, icons, simple illustrations, and modular cards. Color scheme: coffee brown, milk white, ink black, copper accents. Must include: 01 Planting (elevation 1200–2200m, temperature 18–24°C, harvest season), 02 Processing (sun-dried, washed, honey process), 03 Roasting (light = brighter, medium = balanced, dark = richer), 04 Grinding (pour-over = coarse, espresso = fine, cold brew = medium-coarse), 05 Extraction (ratio, temperature, time all affect flavor), flavor keywords (floral/citrus/nutty/caramel/chocolate/smoky). Must look like a high-quality display board, not a classroom slide.
```

**解释：** 使用结构化布局指定 5 个步骤、颜色方案、具体数据内容。

---

#### 博物馆级中国文物拆解图
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Please automatically generate a "museum catalog-style Chinese disassembly infographic" based on the [Subject].

The overall style should be: national museum exhibition boards, historical clothing catalogs, and cultural/museum thematic infographics, rather than ordinary posters, ancient-style portraits, e-commerce detail pages, or anime illustrations. The background uses paper textures such as off-white, silk white, and light tea color, making the overall look premium, restrained, professional, and collectible.

The layout is fixed as:
- Top: Chinese main title + subtitle + introduction
- Left: Structural disassembly area, with Chinese lead lines annotating key components
- Upper right: Material / craftsmanship / texture area
- Middle right: Pattern / color / meaning area
- Bottom: Composition flowchart + core feature summary

All text must be in Simplified Chinese, clear, neat, and readable.
```

**解释：** 指定 `museum catalog-style` 整体风格和固定布局结构。

---

#### 健身信息图
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Generate a Chinese fitness infographic for [topic].

The graphic should be both professional and practical for a normal adult to use as a training reference. Unless otherwise specified, assume the audience is a healthy adult with no major injuries, the goal is muscle gain plus basic strength improvement, the level is beginner to intermediate, the setting is a normal gym, and the total session length should stay within 40 to 60 minutes.

The infographic must include:
A. Title area with main title and subtitle
B. Training goal area
C. Warm-up area
D. Main training area with 4 to 6 core exercises
E. Progression or unlock logic area
F. Alternative exercises area
G. Execution reminders area
H. Recovery suggestions area
```

**解释：** 按模块化结构组织信息图内容，确保实用性和专业性。

---

### 6. 角色与一致性类

#### 16 宫格表情包
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Create a 16-panel expression grid of a silver-haired, blue-eyed anime girl. Her face shape, hairstyle, and clothing must remain highly consistent across all panels. The 16 expressions should include: happy, sad, angry, surprised, shy, speechless, evil grin, contemplative, curious, proud, wronged, disdainful, confused, scared, crying, and a heart expression.
```

**解释：** 通过详细描述角色特征确保一致性，列出所有表情类型便于全面测试。

---

#### 官方角色设定卡
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Based on this character and background, please create a character reference sheet similar to official design materials.
- Include three-view drawings: front, side, and back
- Add variations of the character's facial expressions
- Break down and display detailed parts of the clothing and equipment
- Add a color palette
- Include a brief explanation of the worldview setting
- Overall, use an organized layout (white background, illustration style)
High resolution, professional concept art style
```

**解释：** 指定 `official design materials` 风格，包含三视图、表情、装备拆解等标准角色设定元素。

---

#### Persona 5 风格角色卡
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Based on this character and background, create a character reference card in the style of Persona 5 setting materials.
- Includes three-view drawings: front, side, and back
- Add character facial expression variations
- Break down and display detailed parts of clothing and equipment
- Add a color palette
- Include a brief worldview description
- Overall use an organized layout (white background, illustration style), high resolution, professional concept art style
```

**解释：** 明确指定 `Persona 5 style` 作为参考风格，确保视觉一致性。

---

### 7. 文字排版类

#### 书法字帖生成
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Generate a calligraphy copybook practice sheet in [script style]
```

**解释：** 简洁明确，直接指定 `calligraphy copybook practice sheet` 和字体风格。

---

#### 密度中文排版测试
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Generate an image of a 2026 Gaokao exam paper for [subject name]
```

**解释：** 通过模拟考试试卷来测试密集中文排版的渲染能力。

---

#### 极端透视文字海报
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Scene: Side view of a cross-sea bridge, dramatic cinematic angle. Giant bold sans-serif text "[text]" painted onto the surface of the bridge, progressively foreshortened from near to far end, letterforms conforming to surface curvature, surface-integrated not floating. Text partially occluded by foreground elements, creating depth-layering effect. Oversized bright yellow + sharp orange outline, extreme perspective distortion aligned to vanishing point. Cinematic lighting, motion blur, poster-grade dynamic integrated typography, modern advertising aesthetics.
```

**解释：** 详细描述透视角度、文字处理方式（`surface-integrated not floating`）、颜色和氛围。

---

### 8. 图像编辑与风格转换类

#### 宠物品牌联名海报
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Theme: "[Pet name] X KFC" collaboration poster. Generate a collaboration poster featuring the same pet (absolutely consistent in appearance and coloring) with KFC brand identity (red-white color scheme, classic logo, restaurant scenes). Have the pet wear a KFC employee uniform and hat, standing at the counter, selling fried chicken, burgers, and meals, interacting with chicken buckets, fries, soda, and other elements. Style should be lively and fun with a commercial collaboration feel, suitable for online promotion and event posters.
```

**解释：** 指定品牌联名主题，描述角色一致性和品牌视觉元素。

---

#### 漫画页着色翻译
| 参考图 |
|:------:|
| <!-- 图片待添加 --> |

**提示词：**
```
Colorize this comic page and translate it into English, placing the translated text in the original speech bubble positions while maintaining the composition and image details consistently
```

**解释：** 指定 `colorize` 和 `translate` 两个任务，保持构图一致性。

---

## 🛠️ 提示词工程技巧

### 1. 风格指定法
```markdown
- 摄影类：35mm film photography, CCD camera, RAW iPhone quality
- 插画类：gouache illustration, watercolor, ink painting, retro travel poster
- UI 类：e-commerce app screenshot, social media feed, live stream interface
- 游戏类：GTA 6 footage, Minecraft screenshot, Zelda TOTK style
```

### 2. 光线控制法
```markdown
- 自然光：golden hour, diffused window light, natural daylight
- 人造光：fluorescent, neon, on-camera flash, rim lighting
- 电影感：cinematic lighting, volumetric light, bokeh
```

### 3. 细节描写法
```markdown
- 皮肤：porcelain skin, visible pores, micro texture, subsurface scattering
- 服装：fabric texture, wrinkles, drape
- 毛发：fine strand separation, natural loose strands
```

### 4. 负面提示法
```markdown
no plastic skin, no watermark, no text, no airbrushing, no blemishes
```

### 5. 比例与构图
```markdown
--ar 9:16, --ar 3:4, --ar 16:9
eye-level, low-angle, bird's-eye view
intimate medium shot, close-up, full-body
```

---

## 📁 仓库索引

| 仓库 | 特点 | 路径 |
|------|------|------|
| Awesome-GPT-Image-2-API-Prompts | 详细分类、结构化提示词 | `Projects/ai-image/Awesome-GPT-Image-2-API-Prompts/` |
| awesome-gpt-image-2-prompts | 中文为主、丰富案例 | `Projects/ai-image/awesome-gpt-image-2-prompts/` |
| awesome-gpt-image-2 | 超大规模（1123条提示词） | `Projects/ai-image/awesome-gpt-image-2/` |
| awesome-gpt-image | 精选高质量案例 | `Projects/ai-image/awesome-gpt-image/` |
| magiccreator-ai-awesome-gpt-image-2-prompts | 社区精选 | `Projects/ai-image/magiccreator-ai-awesome-gpt-image-2-prompts/` |

---

## 🔗 参考链接

- [OpenAI GPT-Image-2 官方文档](https://platform.openai.com/docs/guides/image-generation)
- [YouMind GPT Image 2 提示词图库](https://youmind.com/zh-CN/gpt-image-2-prompts)
- [MuAPI GPT-Image-2 API](https://muapi.ai)

---

*文档持续更新中...*
