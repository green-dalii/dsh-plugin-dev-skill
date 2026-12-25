# 参考资料索引（References）

> 本目录是 DSH 插件开发的**操作手册正文**，由官方文档站（https://deepseek-harness.github.io/deepseek-harness/ ）与仓库源码
> 提炼而成——**不是官方文档的照搬**，而是面向「开发插件」这一目标的高信号浓缩。仓库根的 `SKILL.md` 是**索引与铁律**（≤ 8192 字符）。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

**为何每篇 ≤ 8192 字符**：DSH pruner（`thresholdChars: 8192`）超阈只留首尾；技能经 tool result 送达，超限即长会话丢中段。`verify.sh` 强制守线。

## 文件总览

| 文件 | 主题 | 上游对应 |
|---|---|---|
| `00-INDEX.md` | 本文件：文件总览、SDK 基线、原始材料 | — |
| `00b-rename-glossary.md` | 上游重命名术语对照表（Code Mode → PTC mode 等） | upgrade-guide/* |
| `01-dsh-architecture.md` | 架构总览：CLI、profile/bundle、配置层、加载、主干、事件域 | guide + develop/basic + docs/architecture |
| `02-plugin-basics.md` | 插件形态、包地图、inject/effect、Fiber、HMR | develop/basic/、framework/、tutorial 1-2 |
| `02b-agent-lifecycle.md` | Agent 生命周期：`ctx.agents` 创建/恢复/销毁、作用域、preset | core/agent、core/agent-loop 包源码 |
| `03-tools.md` | 工具基础：最小形态、execute 契约、元数据、schema | develop/basic/tool、cookbook |
| `03b-tools-advanced.md` | 后台任务、执行策略与观测、UI 卡片 | subsystems/tools、流水线文档 |
| `03c-tools-pipeline.md` | 工具流水线：作用域、根注册表、每-Agent 注册表 | reference/subsystems/tools、registry 包源码 |
| `03d-ptc-runtime.md` | PTC 模式与运行时：程序格式、scoped REPL、bootstrap 6、截断 | docs/upgrade-guide/*、ptc-runtime 包源码 |
| `03e-execution-hosts.md` | 执行主机：`host` 取代 `environment`、`ctx.execHosts`、SSH 迁移 | core/tools 契约、experimental/exec-host |
| `04-config.md` | 配置与 Schemastery：Config、校验、`!!js`、设置页 | develop/basic/config、tutorial 5 |
| `05-llm-adapter.md` | LLM 适配器：协议、GenerateOptions、注册 | develop/practice、cookbook |
| `05b-llm-errors.md` | LLM 错误：失败码、重试、HarnessError、pi-ai 版本 | subsystems/llm-streaming |
| `06-services.md` | 服务与依赖：供方/消费方、隔离、依赖语义 | framework/、tutorial 3-4 |
| `06b-events.md` | 事件：分发模式、类型安全、作用域过滤、速览 | framework/、cordis-api/* |
| `07-publish.md` | 打包安装：bundle/profile、移除、配置层 | develop/basic/publish |
| `07b-publish-advanced.md` | 发布进阶：git 安装、组合包作者、重装 | CLI 参考 + upgrade-guide/* |
| `08-capability-layering.md` | 能力分层：Definition / Provider / Consumer | develop/practice/、capability-seams |
| `08b-seams-core.md` | Seam 目录（一）：核心服务 | capability-seams |
| `08c-seams-platform.md` | Seam 目录（二）：平台/UI 与演进 | capability-seams |
| `08d-session-state-and-scopes.md` | Session 状态层与作用域：State Map、投影读取、`dsh-scope` | core/session-data、core/session-projection、core/scope |
| `09-cordis-primer.md` | Cordis 入门：概念、分发、Service、Fiber、Loader | cordis-primer、tutorial |
| `09b-cordis-ctx-api.md` | ctx API 速查 | cordis-api/*、vendor/cordis |
| `10-spatiotemporal.md` | 时空可组合性论文解读 | [arXiv:2608.25512](https://arxiv.org/abs/2608.25512) |
| `11-cookbook.md` | 扩展模式与功能→机制映射 | cookbook/extension-cookbook |
| `12-mistakes.md` | 通用设计/实现错误（与版本无关） | defensive-patterns |
| `12b-migration-errors.md` | 版本迁移错误（0.2.0 ~ 0.2.2-rc.3） | docs/upgrade-guide/* |
| `12c-migration-errors.md` | 版本迁移错误（rc.4 ~ 0.2.3-alpha.4） | docs/upgrade-guide/* |
| `12d-migration-errors.md` | 版本迁移错误（0.3.0-alpha.1 ~ rc.2） | docs/upgrade-guide/* |
| `12e-migration-errors.md` | 版本迁移错误（0.3.0-rc.3 补丁轮） | docs/upgrade-guide/* |
| `12f-migration-errors.md` | 版本迁移错误（0.3.0-rc.4 / rc.5 补丁轮） | 源码 diff（发布当时无指南，后补详情见 `13`） |
| `12g-migration-errors.md` | 版本迁移错误（0.4.0-alpha.1 · 上：Agent / 工具 / 数据层） | docs/upgrade-guide/*（v0.3.0-rc.2~rc.4 与 v0.4.0-alpha.1 补录） |
| `12h-migration-errors.md` | 版本迁移错误（0.4.0-alpha.1 · 下：Cordis / 配置模型 / 工作区 / UI） | 同上 |
| `13-upgrade-guides.md` | 指南索引、官方链接、master 陷阱 | upgrade-guide/* |
| `13b-dsh-doc-division.md` | 本技能与上游内置 skill `dsh-doc` 的分工 | `dsh-doc` 源码 |
| `14-workflow-and-scope.md` | 四阶段流程 + 覆盖边界 | upgrade-guide（宿主侧） |
| `15-self-update.md` | 本技能自我更新（完整版） | 本仓库 |

原始材料：

- 官方文档站（中英双语）：`develop/basic/`、`develop/framework/`、`develop/practice/`、`develop/cordis-tutorial/`、`reference/`
- 仓库：https://github.com/deepseek-ai/deepseek-harness
- 论文：《A Programming Paradigm for Spatiotemporal Composability》（DeepSeek-AI / 北京大学，Cordis 框架的学术基础，Shi / Zhang / Cui, 2026）：https://arxiv.org/abs/2608.25512

## 阅读路径建议

| 你要做的事 | 先读 |
|---|---|
| 第一次写 DSH 插件 | `02-plugin-basics.md` → `03-tools.md` → `07-publish.md` → `12-mistakes.md` |
| 把旧插件升到 0.3.0 | `12d-migration-errors.md` → `12e`（rc.3）→ `12f`（rc.4 / rc.5）→ 对应 `02b`/`03c`/`03e`/`08d` → `13-upgrade-guides.md` |
| 把旧插件升到 0.4.0-alpha.1 | `12g-migration-errors.md`（Agent / 子代理 / 工具 / 数据层）→ `12h-migration-errors.md`（Cordis / 配置模型 / 工作区 / UI）→ `02b`/`03e`/`09b`/`14` |
| 只想知道「某个 `ctx.*` 是什么角色」 | `08b-seams-core.md` / `08c-seams-platform.md` / `09b-cordis-ctx-api.md` |
| 查「这个旧名字现在叫什么」 | `00b-rename-glossary.md` |
| 判断该用本技能还是上游内置 `dsh-doc` | `13b-dsh-doc-division.md` |

> 术语对照表（上游重命名备忘）已独立成篇：**`00b-rename-glossary.md`**。
