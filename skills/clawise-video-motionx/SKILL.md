---
name: clawise-video-motionx
description: Use for editable motion graphics, product launch videos, animated explainers, UI demonstrations, kinetic typography and short loops; 动效视频、产品发布片、动画解说、动态图文、视频片头、指着画面改，或将 Clawise 生图、TTS 配音与山谦 AI 视频素材编排成可编辑短片。
license: MIT; bundled fonts and third-party notices retain their respective licenses.
---

# Clawise Video MotionX

把用户的内容变成可编辑、可预览、可导出的动画。默认使用真实产品素材和本地资源，交付工程与成片。

需要图片、声音、AI 视频时，读取 [multimedia.md](references/multimedia.md)：Clawise 图片插件生图，Clawise TTS 配音，已安装的 `shanqian-ai` 生成视频、数字人或混剪素材，MotionX 负责统一编排。按用户指定的能力执行；这些能力是可选协作项，不随安装器复制或自动启用。

## 入口和边界

- 当前技能目录记为 `<skill>`。通过 `node "<skill>/bin/motionx" <command>` 运行完整随包引擎；以下用 `motionx` 表示这条命令。始终把路径作为独立参数并引用含空格的路径。
- 先运行 `motionx doctor`。Node.js 22+，本机 Chrome/Chromium/Edge、FFmpeg、ffprobe 为必需环境；`MOTIONX_CHROME` 可指定浏览器。缺失时给出具体缺项及可继续做的源文件工作。
- 此技能负责代码动效和画面修改。用户明确要求 Remotion，或要长口播、复杂剪辑与现有 Remotion 工程时，使用对应技能；不要擅自迁移现有工程。
- 技能已包含模板、字体、时间轴和运行工具。不要自动安装外部技能、npm 包、模型或音色。安装损坏时重新安装完整包，不回退到其他作者的工具。
- 产品、工作台、生成说明均使用 Clawise 品牌；客户片内使用客户品牌。默认没有平台水印或强制片尾署名。版权与第三方声明保留在随包许可证文件中。

## 开工前先问清（新片必做）

新片第一次开工前，用当前会话可用的提问工具（Clawise 里是 `clawise_question_ask`，`inputKind: "choice"`）把下面六项逐项问清，一次问一个，每个选项都写成用户能判断的具体结果；用户选了"自定义"就按自由文本继续。不问清楚就动手，返工成本远高于一次提问。

| 要问 | 选项怎么写 |
|---|---|
| 用途与主题 | 官网首屏 / 发布会 / 社交投放 / 内部汇报；一句话说清想让观众记住什么 |
| 风格 | 2–3 个具体方向（如：品牌深色极简 / 浅色产品感 / 故事叙述）。不要只写"高级感" |
| 配色 | 品牌色 hex、或"沿用 logo 色"、或给 2–3 套配色让用户挑 |
| 时长与画幅 | 如 12 / 16 / 24 秒；16:9 1920×1080、9:16 1080×1920、1:1、或两版都要 |
| 声音 | 男声 / 女声配音 + 字幕、只要字幕、只要配音、只要音乐、全静音 |
| 素材来源 | 生图做背景+前景排版 / 生图做关键画面 / 纯排版 / 用户提供真实素材 |

已有的片子改一版、只改文案或只调一帧时不要重新问一遍；先读 `index.html` 和 `.motionx/`，保留上一版有效修改，仅修改反馈涉及的内容。确实缺关键素材、事实或授权时才停下来问，其余情况按已回答的选项执行，不再重复确认。

提问工具不可用时，把同样六项写成一条消息请用户一次回答，然后继续。

## 制作流程

1. **理解内容并收集素材。** 明确一个观看后应记住的信息。`motionx grab <project-folder|url> <film-folder>` 可收集产品材料；优先项目中已有的 logo、UI 截图、录屏、图标、字体。产品功能、客户评价、数值均应有来源。缺素材时用明确标注的占位，不伪造真实截图或指标。

   **画面素材先想到生图，不要都用 CSS 和 JS 画。** 背景、氛围图、概念插画、场景、纹理、人物与环境，调用 Clawise 生图插件 `clawise-openai-image`（界面名 Clawise Image Providers）注册的生图工具，生成实际图片再编排；只有纯排版、图表、信息图、几何图形和必须精确对齐的界面骨架才用代码画。用 CSS 硬画本来该有真实质感的画面，结果通常一眼假。

   工具名以当前会话实际注册的为准：先在本次可用工具里找到这个插件注册的生图工具并读取它的参数，不要照抄文档里的示例名。会话里没有该工具时，说明插件未启用或未挂载，如实告知用户后改用真实素材或纯排版，不要凭空调用一个不存在的工具。
2. **定方向和分镜。** 阅读 [director.md](references/director.md) 和 [craft.md](references/craft.md)。直接选择适合内容的一套视觉方向，记录到工程的 `direction.md`；用户要比较时再出多个方向。用 3–5 个关键帧列出信息、主体、动作、镜头和时长。先确定构图，再加运动。
3. **建立工程。** `motionx templates` 查看可用模板；`motionx new <film-folder> --template <name>` 不覆盖已有 `index.html`。按内容选用 blank、keynote-ui、talking-head、kinetic-type、math-explainer、finance-chart、flat-science、editorial-collage、whiteboard、ui-space、object-3d 或 clawise-launch。模板是结构起点，替换其示例文案和素材。`motionx demo <folder> --no-open` 展示自带 Clawise 示例。
4. **生成并归档所需素材。** 插画、背景图、场景与氛围图用 `clawise-openai-image` 插件注册的生图工具；先读取该工具在当前会话的实际参数，沿用 Clawise 已配置的图片模型，不要固化模型名或接口地址。一次生成够用的一组（同一风格、同一色调、同一光线），不要每帧换风格。图生视频、数字人等读取实际安装的 `shanqian-ai/SKILL.md` 及相应参考，使用它自己的 helper。异步任务必须成功并取得实际本地文件，才能执行 `motionx asset <folder> --file <file> --id <name> --source <source>`。来源取 `clawise-image`、`clawise-tts` 或 `shanqian-ai`。命令返回相对路径和媒体信息，写入 `assets/media.json`；它归档素材，不自动改画面。详情及故障处理见 [multimedia.md](references/multimedia.md)。
5. **实现可编辑画面。** 阅读 [contract.md](references/contract.md)。用户会修改的标题、数值、颜色与停留时间声明成 composition variables；可点击对象设稳定 `data-mx-id`；分镜设 `scene:` labels。`motionx set title=… <folder>` 可改变量。使用 `asset` 返回的相对路径加入画面，并显式设置视频的片内起点、素材起点和时长；不依赖 CDN。
6. **先预览和检查。** `motionx studio <folder> --no-open` 启动本机预览，保留进程并给用户实际返回的 URL。运行 `motionx still <folder> --at 0.5,3,7`，用可用的图像查看工具检查实际图片；选时间应覆盖每个场景，不能只看首尾。运行 `motionx check <folder>`，处理错误；对剩余警告说明证据。不要把机械检查通过等同于创意完成。
7. **处理音频。** 优先使用用户录音；需合成时用 Clawise TTS：`clawise_tts_list_voices` 按语言/性别挑真实音色，`clawise_tts_synthesize` 合成并读取其 `outputPath`。返回 `socket error`、空文件或时长异常时，按 [voice.md](references/voice.md) 的排查顺序换音色、去掉不支持的 `style`、降低语速重试；连续失败才改用本机兜底音色，并在交付说明里写明降级原因。山谦克隆音色和数字人需求交由已安装的山谦技能处理，不假定它有独立的通用 TTS 动作。用 `motionx voice <folder> --audio <file> --text <script.txt> --asr off` 导入。只有允许片长跟随配音时才加 `--fit`；固定时长先校对实际音频长度与分镜，不能截断口播。`--asr off` 是估算词时间，必须试听修正。接口例子见 [voice.md](references/voice.md)。无配音的短片可用 `motionx sound <folder>` 本地合成配乐；静音循环用 `motionx sound <folder> --off`，渲染加 `--silent`。
   字幕：`motionx voice` 现在直接把字幕画到画面上（注入 `#motionx-captions`、样式块和一份数据），位置与字号按画幅自动计算，任意 seek 都正确。不要再手写 `MX.clock` 或把句子时间硬编码进 `index.html`。要改位置、字号或颜色，只改 `#motionx-captions-style`；要换文案必须重新导入配音，让字幕与语音同步。

8. **导出和交付。** 修改后重新 `check`，运行 `motionx render <folder> --workers 2`，再对实际视频运行 `motionx qa <folder>`。按需使用 `--blur`、`--format webm|mov|gif`；透明叠加用 `--transparent`。交付已存在的成片绝对路径、工程路径、预览地址、使用的素材来源和未解决的问题。只有用户需要分享材料时运行 `motionx share <folder>` 或 `motionx export html <folder>`；这些命令只生成本地文件。对外发布或上传需遵循用户授权。

## 指着画面改

工作台里点画面可标注对象、时间和修改意见。用 `motionx inbox <folder> --json` 查看待办，`motionx look <comment-id> <folder>` 获取原帧与局部图。对照源文件改完后重新截图与检查，`motionx done <comment-id> <folder> --note "具体改动"` 回写处理说明。

只有用户要求持续协作时才轮询评论；每次等待不超过 30 秒：`motionx inbox <folder> --wait --timeout 30`。超时退出码 3 表示没有新评论。不要无限阻塞等待，先交付当前结果并保持预览可用。`motionx undo <folder>` 可恢复上一版保存。

## 动效规则

- 时间是唯一输入：任意 seek 顺序都得到相同画面。使用暂停的 `MotionX.timeline`、`MX.clock`、`MX.space`；禁止依赖 wall clock、随机计时器或历史累积状态驱动成片。
- 同屏信息有主次，动作服务于理解：变化、关系、因果、反馈。留足阅读和结尾停留时间，避免全画面持续抖动。
- **不要加没有来由的装饰动效。** 流光、扫光、光斑、粒子雨、呼吸光晕、循环旋转的装饰环这类"科技感"贴图，如果没有叙事作用就不要加；它们不解释任何信息，只会让片子显得廉价，还容易被误认为产品特效。每个动效都要能说出它让观众看懂了什么；说不出来就删掉。
- 背景可以安静，但不要靠加特效来"显得高级"。质感来自构图、留白、字号层级、真实素材和准确的节奏。
- 不把截图裁到无法识别，不遮挡关键文字；长句优先重排布局，不能只缩小字号。
- 在内容可读与模型效果之间，优先可读性。复杂 3D 先证明单个镜头与任意 seek 可用。
- MotionX 时间轴只实现随包模板需要的能力；见 [timeline.md](references/timeline.md)。不要引用其他动画库或猜测不存在的 API。

## 按需读取

| 任务 | 参考 |
|---|---|
| 工程、变量、场景、对象选择 | [contract.md](references/contract.md) |
| 时间轴能力与限制 | [timeline.md](references/timeline.md) |
| Clawise 生图、TTS、山谦视频协作与素材归档 | [multimedia.md](references/multimedia.md) |
| 产品演示连续性 | [product-demo-continuity.md](references/product-demo-continuity.md) |
| 视觉方向和构图 | [visual-direction.md](references/visual-direction.md)、[library/README.md](references/library/README.md) |
| 口播字幕、音频导入 | [voice.md](references/voice.md)、[talking-head.md](references/talking-head.md) |
| 配乐与音效 | [sound.md](references/sound.md) |
| 节奏、色彩、3D 相机 | [rhythm.md](references/rhythm.md)、[colour.md](references/colour.md)、[depth.md](references/depth.md) |
| 导出验收 | [verification.md](references/verification.md) |

用户明确表达偏好时，可用 `motionx learn add` 记录原话与证据；不要把某次项目的猜测写成全局规则。个人数据默认保存在所选 Clawise state 的 `motionx/` 中，不进入发布包。
