# 共享黑板教具示例

`tax-incidence.mjs` 是可选的微观经济学课程素材，通过现有 `board_widget` / `teachingWidget` 的 JSXGraph 接口加载，不进入通用模型提示或新增专用工具。模型和教师可按当前实际题目改编。

需求为 `P=100-bQ`，供给为 `P=20+dQ`；正斜率滑块范围均为 0.25～3，单位税为 0～120。数量约束为非负；税额达到 80 后没有成交，不报告虚构成交价或税负分摊。无谓损失由丢失的总剩余计算，停止交易后不会继续无限增长。蓝、绿、橙色阴影分别对应消费者剩余、生产者剩余和无谓损失。

以默认参数 `b=d=1,t=20` 为例，成交量为 30，买方价格 70，卖方价格 50，税收 600，无谓损失 100。恢复初始位置按钮由现有图形引擎提供，参数和可见读数沿用 `Mentory.getState/setState`、`mindalong:widget` 消息桥。

只使用项目本地 JSXGraph、KaTeX 与原生表单；无需模型 Key，无新增依赖。使用 Node >=24.9.0，先在仓库根目录执行 `npm ci`，浏览器测试沿用 `.tools` 的 Playwright 与 `.tools/browsers` 安装目录：

```sh
npm ci --prefix .tools
PLAYWRIGHT_BROWSERS_PATH=.tools/browsers node .tools/node_modules/playwright/cli.js install chromium
TMPDIR=<仓库外独立临时目录> node tests/tax-incidence-browser.mjs
```

Windows PowerShell 用 `$env:TMPDIR`、`$env:TMP`、`$env:TEMP` 指向同一个可写临时目录。浏览器测试从学生课程入口创建板书，核对图形、公式、零税、停止交易、快速调参、消息回传、落盘和刷新恢复；截图写入 `test-results/tax-incidence.png`。这是协议替身下的离线验证，不能替代真实模型和实体触屏测试。
