# 12 · 通用错误与修正（对照自查）

> 本文件是错误自查清单的第 1 篇：**与版本无关的设计 / 实现错误**。
> 带版本标记的破坏性变更见 `12b`（0.2.0 ~ 0.2.2-rc.3）、`12c`（rc.4 ~ 0.2.3-alpha.4）、`12d`（0.3.0 大版本）、`12e`（rc.3 补丁轮）、`12f`（rc.4 / rc.5 补丁轮）与 `12g`/`12h`（0.4.0-alpha.1）；升级指南原文索引见 `13-upgrade-guides.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

| 错误 | 修正 |
|---|---|
| 手动 `removeListener` / `clearInterval` | 全部改为 `ctx.on` / `ctx.effect`，卸载自动清理 |
| `export const Config = { ... }`（普通对象） | 用 `Schema.object({...})` 构建 Standard Schema |
| 硬编码 timeout/路径/阈值 | 移入 `Config` 字段并给默认值 |
| 在 `output.render` / `presentCall` 里做 I/O、读文件、用时钟 | 保持纯函数；I/O 进 `execute`，持久元数据进 `presentationMeta` |
| 工具 `execute` 返回人类可读文本而不是规范值 | 返回 `output.schema` 声明的规范 JSON 值；文本归 `output.render` |
| waterfall 监听器忘调 `next()` | 观察者必须 `next()`；不调 = 有意短路 |
| 用 `ctx.get()` 探测必需依赖 | 必需依赖写 `inject` |
| 服务名撞车（`ctx.tools`、`ctx.llm` 等） | 自有服务加辨识度前缀 |
| patch 覆盖别层行只写改动的键 | 重述该行全部所需键（整 config 替换语义） |
| 未声明 `inject` 却直接用 `ctx.xxx` | 补 `inject`（或改用 `ctx.get` 做可选探测） |
| waterfall 调用方忘传最后一个 `next` 实参 | 调用方传最内层延续：`ctx.waterfall(name, ...args, next)`（与「监听器必须调 `next()`」是两件事） |
| 怀疑 SKILL.md 与官方 DSH 不一致 | 跑 `bash scripts/verify.sh`：版本三处一致 + frontmatter 合法 + 官方链接 200 + 基线声明一致与跨文件引用（CI 也会跑） |
| 在 `agent/created` 监听器里 `await agent.whenIdle()` | **死锁**：创建期监听者不得等待 idle 或自己的 owner 拆卸；只返回必须装完的工具与提示词 |
| 靠 ambient 的 Agent 身份跨进程/队列/重启归属工作 | 发起者作用域只是**进程内**归属；跨边界必须**显式携带**身份 |
| 在 `agent.ctx` 上注册就以为事件会被过滤 | 过滤只取决于**分发方是否传 carrier**；注册上下文只决定 effect 归属 |
| `ctx.provide(name, value, check)` 传三个参数 | `Context` 上只有两参重载；要可用性谓词用 `ctx.reflect.provide(name, value, check)` |
| 自己造「每个 Agent 一套注册表」 | 用 `ctx.agents` 的作用域上下文（`agent.ctx`）或 `@deepseek-ai/dsh-scope`；不要在全局 ctx 上堆状态 |

## 官方文档链接

- 工具设计原则：https://deepseek-harness.github.io/deepseek-harness/reference/cookbook/extension-cookbook
- 防御性模式（仓库内）：https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/defensive-patterns
