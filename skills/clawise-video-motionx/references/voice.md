# 语音、录音与字幕

优先使用用户已有录音。需要合成时，使用已启用的 Clawise TTS 插件；本技能不保存 API key。

1. 调用 `clawise_tts_list_voices`，按实际需要传 `locale: "zh-CN"`、语言、性别或风格过滤；从结果选择真实 `shortName`，不猜音色 id。
2. 调用 `clawise_tts_synthesize`，参数 `text` 为完整脚本，`voice` 为所选 shortName；`outputPath` 可指定工程内实际绝对输出路径。`rate`、`pitch`、`volume` 为百分比字符串，`style` 仅传音色实际支持值。先检查当前会话工具 schema。
3. 只接受 `ok: true` 且非空的 `outputPath` 文件作为成功。返回没有逐词时间戳，不能当成精准字幕。

   合成失败按这个顺序排查，每步只改一个变量：

   | 现象 | 先查 |
   |---|---|
   | `socket error` / 连接中断 | 插件是否启用、网络是否可达；换一个音色再试一次（有时是单个音色失败） |
   | 音色报不支持 `style` | 去掉 `style`、`role`，只保留 `voice` |
   | 返回成功但文件为空 / 只有 1 秒 | 文本是否为空或全是标点；换音色重试，并检查文件时长 |
   | 时长明显超出片长 | 降低语速（`rate: "-5%"`）或删句，不要靠截断音频 |

   连续两次失败再降级到本机音色（macOS `say`、Windows 可用系统语音或其他已安装 TTS），并在交付说明里写明用的是兜底音色。
4. 可用 `motionx asset ./film --file <outputPath> --id narration --source clawise-tts` 归档，再把返回相对路径传给 `voice`。

插件调用参数示例（不是 shell 命令）：

```json
{"text":"欢迎体验 Clawise。","voice":"<实际 shortName>","outputPath":"<工程绝对路径>/assets/narration.mp3","rate":"+0%"}
```

山谦克隆音色、数字人或混剪中的配音按 [multimedia.md](multimedia.md) 交给已安装的 `shanqian-ai`；不假设它存在独立 TTS 工具。

取得实际音频后，按归档返回的路径导入：

```sh
motionx voice ./film --audio ./film/assets/generated/narration-HASH.mp3 --text ./script.txt --asr off
```

生成 `assets/voice.wav`、`assets/voice.words.json`、版本化 `.srt` 和 HTML 里的 `motionx-cues`。静音区间法是估算，需要试听核对。`MX.cue('词')` 可把画面锚定到已导入词时间。

导入时还会把**字幕直接画进画面**，Agent 不需要再写任何代码：

- `<style id="motionx-captions-style">` — 位置、字号、颜色、字体栈（含中文字体与 Windows 字体）。字号按画幅高度计算（1080 高约 33px，竖屏按短边换算），底部留 13.9% 边距。
- `<div id="motionx-captions">` — 字幕层，带 `data-mx-id="captions"`，可以在 studio 里直接指着它改。
- `<script id="motionx-caption-data">` — 每行文本与起止时间（与 `.srt` 同一套切行规则，每行不超过 16 个可见字符）。
- `<script id="motionx-captions-runtime">` — 把绘制挂到 composition 自己的 `onUpdate` 上，所以任意 seek、任意渲染顺序都正确，不依赖 wall clock。

要调整样式只改那个样式块；要改文案必须重新跑 `motionx voice`，让字幕跟着语音重新对齐。删掉这四块就回到"只有 .srt 文件"的状态。

`assertAudible` 会在导入时拦下空音轨（全静音或时长异常），避免出现"有字幕没声音"的成片。

示例 HASH 用真实归档结果替换。只有允许片长跟随音频时才增加 `--fit`；用户指定固定时长时，先检查真实时长并调整文案或节奏，不能静默截断语音或改变片长。

本机可选项：

- macOS 已安装的 `say` 音色：`--text ./script.txt --voice say:Tingting`。不要在 Windows/Linux 假设可用；Windows 上请用 Clawise TTS 或 `--audio` 传入已有录音。
- 先跑 `clawise_tts_synthesize` 拿到 mp3/wav，再 `motionx voice --audio` 导入，比让 `voice` 自己合成更可控（字幕时间来自 TTS 实测句边界，precision 为 `tts`）。
- Kokoro：用户自备安装了 `kokoro-onnx` 和 `soundfile` 的 Python 环境，用 `MOTIONX_TTS_PYTHON` 指定可执行文件。模型放在 `<Clawise state>/motionx/cache/tts/`。中文音质需试听；不承诺适合正式中文口播。
- Whisper：需要本机 `whisper-cli`，用 `--asr on` 对录音识别。仍要检查转录与字幕。无模型时不会默默下载。
- 用户明确选择后，以上命令可增加 `--allow-download` 下载所需模型；大小约数百 MB，供应方条款适用。不要为安装技能而预先下载模型。

`MOTIONX_HOME` 可移动个人经验及缓存目录。Clawise state 优先 `CLAWISE_STATE_DIR`，其次 `OPENCLAW_STATE_DIR`，默认 `~/.clawise`。
