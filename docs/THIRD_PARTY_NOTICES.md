# Mentory 上游来源与许可

本项目实现了 Mentory 的界面、课程模型、板书持久化、提交协议和教学工具，并使用以下上游代码与运行能力。

| 来源 | 固定版本或提交 | 实际使用 | 许可 |
| --- | --- | --- | --- |
| [DS Bot](https://github.com/Fei-Craft/DS-Bot) | npm `ds-bot 0.3.8`，源码提交见 [上游版本记录](UPSTREAM.lock.json) | `createRuntime`、长期 Bot、团队会话、消息投递、历史检索、个人记忆、上下文管理和后台续段。前端改编与宿主适配见下文。 | Copyright 2026 Fei2411 and the DS Bot contributors。[Apache-2.0](licenses/DS-Bot-Apache-2.0.txt) · [NOTICE](licenses/DS-Bot-NOTICE.txt) |
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | `0.2.2-rc.1` | 实际 agent loop、模型服务、原生图像附件、工具注册、JSONL 会话持久化、pi-ai 多协议适配器，以及实验性 SenseVoice 本地语音服务 | MIT，见 [许可文本](licenses/DeepSeek-Harness-LICENSE.txt) |
| [OpenMAIC 主仓与 SDK](https://github.com/THU-MAIC/OpenMAIC/tree/2da5a456e4f0330fe0963fbd0da22869c6fb9870) | `2da5a456`，`@openmaic/dsl 0.13.0`、`@openmaic/generation 0.3.32`、`@openmaic/importer 0.3.1` | 课堂动作校验、场景与讲稿生成、互动教具 HTML 后处理、公式处理、资源重写及 PPTX 导入 | [MIT](licenses/OpenMAIC-generation-MIT.txt)，THU-MAIC，涵盖 OpenMAIC 主仓和这三个 SDK |
| [OpenMAIC Stage](https://github.com/THU-MAIC/OpenMAIC/tree/2da5a456e4f0330fe0963fbd0da22869c6fb9870/components) | `1.5.0-rc.3` / `2da5a456` | 播放界面、场景轨、圆桌、画布编辑器及上游课堂渲染器 | MIT，构建及许可见 [Stage 资源](../public/vendor/openmaic-stage/README.md) |
| [OpenMAIC standalone player](https://github.com/THU-MAIC/OpenMAIC/tree/2da5a456e4f0330fe0963fbd0da22869c6fb9870/lib/standalone-player) | `2da5a456e4f0330fe0963fbd0da22869c6fb9870` | 已发布 v2 课堂的四类场景、播放控制和字幕。Mentory 加入宿主停点、课堂角色和离线教具适配。 | MIT，构建来源、源码差异和资产 SHA-256 见 [vendor 说明](../public/vendor/openmaic-standalone/README.md) |
| OpenMAIC standalone bundle 依赖 | React / React DOM `19.2.3`、ECharts / zrender `6.0.0`、KaTeX `0.16.38`、Lucide `0.562.0` | 预编译渲染、图表、图标、公式和字体 | MIT、Apache-2.0、BSD-3-Clause、ISC 等。许可、附属依赖和公告见 [LICENSES.txt](../public/vendor/openmaic-standalone/LICENSES.txt) |
| 宿主 React、React DOM | `18.3.1` | 渲染原生会话卡片及沙箱内的 OpenMAIC 幻灯片视图 | MIT，npm 包含各自的 `LICENSE` |
| Deep View | `0.1.2` | DS Bot 的 `show_view` 校验、图表、表单和内容渲染 | Apache-2.0，上游 npm 包附许可证 |
| [dsh-openmaic](https://github.com/THU-MAIC/dsh-openmaic) | `0.4.0` / `09c1693cfe83224db89fdd4abd245ac9174d3a05` | `.runtime/openmaic/` 包含上游原样发布的运行时、客户端模块与技能资源。同一 Harness profile 加载插件，Mentory 将 HTML 教具的回执接到常驻板书。`public/widget-shell.js` 从上游 `src/client/shell.ts` 改编并保存控件状态。 | [MIT](licenses/dsh-openmaic-MIT.txt)，OpenMAIC contributors，另见 [插件原件](../.runtime/openmaic/LICENSE) |
| [JSXGraph](https://jsxgraph.org/docs/) | `1.14.3` | 在本机黑板沙箱中绘制可拖动、可测量的联动图形，安装包提供脚本和样式 | 采用上游双许可中的 MIT，见 [许可文本](licenses/JSXGraph-MIT.txt) |
| [KaTeX](https://katex.org/) | `0.16.38` | 本地公式渲染与字体 | MIT，见 [许可文本](licenses/KaTeX-MIT.txt) |
| fflate | `0.8.3` | 生成课堂 ZIP | MIT，许可随 npm 包分发 |
| PptxGenJS | `4.0.1` | 生成可编辑课堂 PPTX | MIT，许可随 npm 包分发 |
| [Playwright](https://github.com/microsoft/playwright)（`playwright-core`） | `1.64.1` | 真实黑板元素截图和浏览器验收 | Apache-2.0，包内保留LICENSE |
| [markdown-it](https://github.com/markdown-it/markdown-it) | `14.1.0` | 成熟Markdown解析；本项目在解析前隔离数学，保护代码、金额与反斜杠 | MIT，见 [许可文本](licenses/markdown-it-MIT.txt) |
| [highlight.js](https://github.com/highlightjs/highlight.js) | `11.11.1` | 语言语法高亮；本地托管官方cdn-assets | BSD-3-Clause，见 [许可文本](licenses/highlight.js-BSD-3-Clause.txt) |
| [mathjs](https://github.com/josdejong/mathjs) | `15.1.0` | 解析黑板函数图的数学表达式 | Apache-2.0，见 [许可文本](licenses/mathjs-Apache-2.0.txt)，npm 包另附 `NOTICE` |
| [sharp](https://github.com/lovell/sharp) | `0.35.5` | 按照页面显示方向裁出学生框选的 PDF 或图片区域，生成给视觉模型的 PNG | Apache-2.0，许可随依赖分发 |
| [pngjs](https://github.com/pngjs/pngjs) | `7.0.0` | 验收时对照实际可见黑板与重建 PNG 的像素 | MIT，见 [许可文本](licenses/pngjs-MIT.txt) |
| [OpenMAIC 教学技能](https://github.com/THU-MAIC/OpenMAIC/tree/2da5a456e4f0330fe0963fbd0da22869c6fb9870/skills) | `2da5a456` | `server/assets/openmaic-skills/` 中共有 54 份教学技能文件（含参考资料与配置），50 份保留原件，4 份有调整 | 主仓 [MIT](licenses/OpenMAIC-generation-MIT.txt)，THU-MAIC |
| DeepSeek 原生系统接口 | `@deepseek-ai/node-addon-system 0.1.2` | 通过原生 `flock` 保证学习空间只有一个写入进程 | npm 元数据和 [Linux x64 平台包许可](licenses/DeepSeek-native-system-BSD-3-Clause.txt) 为 BSD-3-Clause，入口包根目录的 `LICENSE` 正文为 MIT（DeepSeek）。两者存在差异。 |
| LibreOffice Kit | `@deepseek-ai/libreoffice-kit 0.1.5` | Office 文档转换和字体处理 | MPL-2.0。包内 NOTICE 说明源自 DeepSeek Harness 的集成代码和 LibreOffice Core 的字体名数据，另有引擎包随附的第三方声明。 |
| sherpa-onnx-node | DSH 语音识别依赖 `1.13.8`，课堂语音合成可选依赖 `2.0.3` | 本地语音识别与合成 | 两版 npm 元数据均标 Apache-2.0。`2.0.3` 的 npm 根包未附独立 LICENSE 或 NOTICE。 |

## 上游改编与加载方式

**DS Bot** 的原仓库地址 `Fei2411/DS-Bot` 已重定向至 [Fei-Craft/DS-Bot](https://github.com/Fei-Craft/DS-Bot)。前端 [ds-bot-source.js](../public/vendor/ds-bot-source.js) 仅提取了上游 `src/client/sources.js` 中的 `createSource`，并调整了取消订阅时的清理逻辑。相同的取消订阅写法也见于同版上游测试。

服务端 [宿主适配器](../server/runtime/ds-bot-host.mjs) 在加载时核对原件 SHA-256，在内存中适配 `src/host/` 下的 9 个模块，保留依赖目录中的原文件。会话与恢复涉及 `parts.js`、`resume.js`、`handoffs.js`，权限与团队管理涉及 `capabilities.js`、`roster.js`、`groups.js`、`tools.js`，存储与教师记忆涉及 `store.js`、`memory.js`。

Mentory 的 `server/runtime/bootstrap.mjs` 参考并改编了 DS Bot 桌面应用的 profile 组装与预设处理逻辑，`server/advisor-memory.mjs` 沿用了其记忆作用域目录命名规则。宿主适配器包含用于定位和替换的上游源码及工具说明片段。`scripts/verify-native-dsbot.mjs` 核对原生搜索回执。

**DeepSeek Harness（DSH）** 的 JSONL 会话持久化规则也用于工作区迁移与会话加锁。`scripts/workspace-relocation.mjs` 沿用其 `projectKey` 路径编码规则，`server/data-lock.mjs` 在 Windows 上使用与其兼容的命名信号量锁。`server/scheduled-turns.mjs` 按 DSH 的定时消息格式解析消息，`.runtime/office/dependencies.mjs` 参考其工作区依赖工具的说明模板，改为读取本地 Office 依赖清单。

**OpenMAIC** 的内置课堂生成路径直接调用 SDK，需要配置相应模型。远程 OpenMAIC 工具另行连接用户配置的服务。Mentory 还适配了主仓的角色选角提示词，通过 `server/vendor/openmaic-director/` 中的 Director 驱动课堂讨论，并保留了项目样例 `server/vendor/openmaic-projects/future-self-lite/`。这些内容沿用 [THU-MAIC 的 MIT 许可](licenses/OpenMAIC-generation-MIT.txt)。

以下部分改编了 OpenMAIC 的源码或文案：PPTX 导入 worker（`server/classroom-pptx-worker.mjs`）、双折线路由（`server/classroom-artifact.mjs`）、测验兼容报错文案（`server/classroom-quiz-runtime.mjs`）和离线播放器中文词表（`public/classroom-player/openmaic.html`）。Stage 构建补丁脚本 `scripts/openmaic-stage/build.mjs` 包含用于定位和替换的上游代码及样式片段。

测试夹具 `tests/fixtures/widget-rendering-fixture.js` 保留了 OpenMAIC 生成的教具代码，`tests/fixtures/classroom-player/classroom.json` 保留了 `@openmaic/generation` 的默认幻灯片主题。

**THU-MAIC/dsh-openmaic** 是独立的 Harness 插件，版权署名为 OpenMAIC contributors，与 DeepSeek Harness 的作者 DeepSeek 不同。插件提供教具、客户端和技能模板，Mentory 改编了沙箱外壳以保存和恢复黑板交互状态。

## 其他依赖与构建产物

- MIT 依赖包括 `@deepseek-ai/cordis-plugin-include 1.1.0`、`@deepseek-ai/schemastery 3.19.0`、`js-yaml 4.3.2`、`koffi 3.1.1`、`parse5 8.1.1`、`pnpm 11.7.0` 和开发工具 `esbuild 0.25.12`。
- ISC 依赖包括 `linkedom 0.18.12`、`saxes 6.0.0` 和 `semver 7.8.6`。
- 可选视频导出工具 `ffmpeg-static 5.3.0` 的 npm 包标注 GPL-3.0-or-later，实际使用的 FFmpeg 二进制文件另按其构建版本核对。
- 构建产物的附属第三方声明见 [Stage JS](../public/vendor/openmaic-stage/stage.js.LEGAL.txt)、[Stage CSS](../public/vendor/openmaic-stage/stage.css.LEGAL.txt)、[Director](../server/vendor/openmaic-director/director.cjs.LEGAL.txt) 和 [独立播放器](../public/vendor/openmaic-standalone/LICENSES.txt)。这些文件记录了随构建保留的许可或声明，未逐项核查所有传递依赖。

本机真实课程资料只用于用户授权的验收，原件与副本不会随源码公开发布。`docs/examples/` 为本项目自编、可分享的例子。API凭据、个人学习记录、上游源码快照和浏览器二进制均不提交到版本库。npm 依赖的许可信息见各包元数据、随附的许可文件和上游声明。

语音识别使用锁定 Harness 版本的 SenseVoiceSmall INT8、Silero VAD 与 sherpa-onnx CPU worker。模型权重按上游校验清单在使用时准备，源码仓库不分发权重。语音识别提供方安装包内的 `runtime/assets.json` 记录每份权重的版本、大小与 SHA-256。下载的识别与合成模型、音色和词典各自适用其上游许可。 [本地语音识别提供方](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/experimental/speech-to-text-sensevoice)

## Recorded video narration

The optional online voice for MP4 export uses the separately installed
`edge-tts` client (LGPL-3.0-only AND MIT). The pinned client and Python dependencies are
listed in [the export narration lock file](../.runtime/export-audio/requirements.txt).
Daily playback and classroom discussion use local speech.
