# 参考资料索引（References）

> 本目录是 DSH 插件开发的**操作手册正文**，由官方文档站（https://deepseek-harness.github.io/deepseek-harness/ ）与仓库源码
> 提炼而成——**不是官方文档的照搬**，而是面向「开发插件」这一目标的高信号浓缩。仓库根的 `SKILL.md` 是**索引与铁律**（≤ 8192 字符）。
> SDK 基线：`@deepseek-ai/*` **0.2.3-alpha.4**（cordis **4.2.0-alpha.3**）。

**为何每篇 ≤ 8192 字符**：DSH pruner（`thresholdChars: 8192`）超阈只留首尾；技能经 tool result 送达，超限即长会话丢中段。`verify.sh` 强制守线。

## 文件总览

| 文件 | 主题 | 上游对应 |
|---|---|---|
| `00-INDEX.md` | 本文件：文件总览、SDK 基线、术语对照 | — |
| `01-dsh-architecture.md` | 架构总览：CLI、profile/bundle、配置层、加载、主干、事件域 | guide + develop/basic + docs/architecture |
| `02-plugin-basics.md` | 插件形态、包地图、inject/effect、Fiber、HMR | develop/basic/、framework/、tutorial 1-2 |
| `03-tools.md` | 工具基础：最小形态、execute 契约、元数据、schema | develop/basic/tool、cookbook |
| `03b-tools-advanced.md` | 后台任务、执行策略与观测、UI 卡片 | subsystems/tools、流水线文档 |
| `03c-tools-pipeline.md` | 工具流水线：作用域、根注册表与 PTC mode | reference/subsystems/tools、registry 包源码 |
| `03d-ptc-runtime.md` | PTC 运行时：程序格式、scoped REPL、截断、检查 | docs/upgrade-guide/* |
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
| `09-cordis-primer.md` | Cordis 入门：概念、分发、Service、Fiber、Loader | cordis-primer、tutorial |
| `09b-cordis-ctx-api.md` | ctx API 速查 | cordis-api/*、vendor/cordis |
| `10-spatiotemporal.md` | 时空可组合性论文解读 | [arXiv:2608.25512](https://arxiv.org/abs/2608.25512) |
| `11-cookbook.md` | 扩展模式与功能→机制映射 | cookbook/extension-cookbook |
| `12-mistakes.md` | 通用设计/实现错误（与版本无关） | defensive-patterns |
| `12b-migration-errors.md` | 版本迁移错误（至 rc.3）：带版本标记的破坏性变更对照表 | docs/upgrade-guide/* |
| `12c-migration-errors.md` | 版本迁移错误（rc.4 ~ 0.2.3-alpha.4） | docs/upgrade-guide/* |
| `13-upgrade-guides.md` | 指南索引、官方链接、master 陷阱、dsh-doc 分工 | upgrade-guide/README、`dsh-doc` 源码 |
| `14-workflow-and-scope.md` | 四阶段流程 + 覆盖边界 | upgrade-guide（宿主侧） |
| `15-self-update.md` | 本技能自我更新（完整版） | 本仓库 |

原始材料：

- 官方文档站（中英双语）：`develop/basic/`、`develop/framework/`、`develop/practice/`、`develop/cordis-tutorial/`、`reference/`
- 仓库：https://github.com/deepseek-ai/deepseek-harness
- 论文：《A Programming Paradigm for Spatiotemporal Composability》（DeepSeek-AI / 北京大学，Cordis 框架的学术基础，Shi / Zhang / Cui, 2026）：https://arxiv.org/abs/2608.25512

## 术语对照（上游重命名备忘）

| 旧 | 新 | 说明 |
|---|---|---|
| Code Mode / `code-mode` | **PTC mode** / `ptc` | rc.2 起由根注册表行决定（native/PTC）；alpha.3 起行 `tool-registry-native` / `-ptc` |
| `CallId` | **`ToolCallId`** | `@deepseek-ai/dsh-llm` 已不再导出旧名 |
| `ctx.codeRuntime` | **`ctx.ptcRuntime`** | **0.2.0 已落地**：包 `dsh-code-runtime`→`dsh-ptc-runtime`，提供方 `dsh-code-runtime-worker-thread`→`dsh-ptc-runtime-node` |
| `agent/session-start` | **`agent/created`** | 0.2.0 合并进 `agent/created`，且分发模式由 `emit` 改为 **`serial`** |
| profile `patchReload` | **（字段已删除）** | HMR 改由 YAML 组合里 `dsh-hmr` 行的 `disabled` / `root` 决定 |
| `e2b` / `fs-e2b` / `subprocess-e2b` / `ctx.e2b` | **SSH 家族** | 0.2.0 移除 E2B，远程能力改由 `ssh` / `fs-ssh` / `subprocess-ssh` / `sandbox-ssh` 承担 |
| `cordis-plugin-hmr` | **`dsh-hmr`** | 插件包改名；`ctx.hmr` 仍可用 |
| `preset/agent-presets` | **`preset/agent-preset` + `preset/agent-preset-registry`** | 0.2.0 拆包 |
| `dsh-tools` 的 `mode` / `presentAs()` / executor 插件 | **根注册表插件** | rc.2 删 mode；alpha.3 删 executor 包，改 `dsh-tool-registry-*` |
| assemble 工具数组 / `register(tool,{when})` | **每-Agent 注册表 + `guidance`** | rc.2 起不携带数组；alpha.3 删 `when` |
| `ctx.sessionProjections.register(def)` 返回 disposer | **`Promise<ProjectionHandle<S>>`** | 0.2.1-rc.2 起返回 thenable（`instanceof Promise` 为 `false`），须 await 并持有 handle |
| `dsh-app-boot` bundle 清单导出 | **`dsh-official-bundles`** | rc.2 迁包（`initProfile` 仍在 app-boot） |
| `dsh-tool-subagent` 的 `modelSelectionSettings` | **`modelSelection`** | 0.2.1-rc.1 改名；模型发现另需 `modelDiscovery: true` |
| `ctx.officeToPdf` / `dsh-office-to-pdf` | **`ctx.officeKit` / `dsh-office-kit`** | 0.2.2-alpha.3 改名；行 id `office-kit`、Remote `officeKit/*`、类型 `OfficeKit*` |
| `send_message({ agent_id })` / `interrupt_agent({ agent_id })` | **`{ agent }`** | 0.2.2-alpha.3 起按名寻址（名字或 Session id）；旧参数校验失败 |
| `list_agents` 行 `{ kind, id, label, parent, depth, reason }` | **`{ name, status, description? }`** | 0.2.2-alpha.3 起；Team 任务 `ownerId` → `owner` |
| `AgentCreateOptions.parentAgent` / `ctx.agents.enter(agent, parent)` | **（已移除）** | 0.2.2-alpha.3 起创建者关系由 `subagent/catalog` 表达（名字路径，根是 `lead`） |
| `BundleInfo.updatable` | **`update?: 'registry' \| 'git'`** | rc.1 起 |
| `LlmError` 构造的 `code: string` | **`code: BuiltinLlmFailureCode`** | 0.2.2-rc.3 起；自有码改用 `LlmError.fromFailure(failure)` |
| `@deepseek-ai/dsh-llm` 的 `HarnessError` | **`@deepseek-ai/dsh-error`** | 0.2.2-rc.3 起单独成包，`dsh-llm` 再导出同一个类 |
| `Session.append(type, data)` | **另加数组重载** | rc.3 起；替身须实现两重载 |
| `LoggerLevel` 的 `INFO=1` / `WARN=2` | **`WARN=1` / `INFO=2`** | cordis 4.1.0 数值重排；按枚举名比较，勿按下标 |
| `Fiber.update()` 返回 `void` | **返回 `Awaitable<void>`** | cordis 4.1.0 起；alpha.3 仍成立 |
| `cordis_inspect_list` / `_query` | **`cordis_inspect({ query })`** | rc.4 起合并 |
| `create_worktree` / `working_directory` | **`enter_worktree`** / 删除 | rc.4 起 |
| `ctx.profileContext.overlays` | **`overlayPaths`** | 0.2.2-rc.4 起改为 `readonly string[]` |
| `resolveDeepSeekApiKey` / `normalizeApiKey` 等 | **`ctx.deepseekAuth.authorize(...)`** | 0.2.2-rc.4 起；凭据工具移到 `@deepseek-ai/dsh-credentials` |
| DeepSeek `imageMaxBytes` | **`imageTargetBytes`** | 0.2.2-rc.5 起；`ImageRequestTarget.maxBytes` → `maxImageBytes` |
| PTC 默认 `per-call` | **`persistent-in-memory`（`scoped-repl`）** | 0.2.2-rc.5 起；顶层 `return` 被拒，末条表达式为返回值 |
| `list_agents` 返回数组 | **`{ running, limit, agents }`** | 0.2.2-rc.5 起；遍历 `result.agents` |
| Action Card `callId` / `propose_action` | **`cardId`** / fenced `action-card` 块 | 0.2.2-rc.3~rc.4 起；`ActionCardKind` 去 `skill` / `invitation` |
| `ctx.sessionQuery.inspectSession` | **`observeSession`** | 0.2.2-rc.5 起；读 `observation.projections?.values[key]` |
| `systemMessages` / 完整 `system/message` | **`PromptAssembly.systemUpdates(retry)`** / 增量 section | 0.2.2-rc.5 起；组合须先挂 `session-projection` |
| `dsh-personalized-recommendations` | **（退役）** | 0.2.2-rc.5 起六行由 `dsh-web-app` 默认挂载 |
| `engines.node` 旧范围 | **`^24.22.3 || >=26.13.1`** | 0.2.3-alpha.1 起 |
| `@deepseek-ai/dsh-tool-executor-*` / `setExecutor()` / `ToolExecutor` | **`dsh-tool-registry-*` / `setRoot(ToolRegistry)`** | 0.2.3-alpha.3；根无 `execute()`，统一走 `ctx.tools.execute()` |
| `register(tool, { when })` / `resolve()` / `ResolvedToolSet` | **`AgentToolRegistry.set(agent, names)`** / `ToolStep.capture` | 0.2.3-alpha.3 删除前者；per-Agent 可见集成套替换 |
| `ToolExecutionInput.parent`（token 本身） | **`ToolCallParent { token, environment }`** | 0.2.3-alpha.3；读 `parent?.token` |
| `@deepseek-ai/dsh-session`（插件+类） | **`dsh-session` 接口 + `dsh-session-store` 插件 + `ctx.sessionData`** | 0.2.3-alpha.3 三包拆分；无 data 提供方 AgentLoop 不加载 |
| 空 seed 写 `session/end-seed` 于 seq 0 | 与省略 seed 相同（日志空） | 0.2.3-alpha.3；恢复/fork 仍写标记 |
| `ctx.emit()` 首错中断、promised 拒绝逃逸 | 跑完所有再抛单个 `AggregateError`，拒绝走 logger | cordis 4.2.0-alpha.2 起；分发中已注销者跳过 |
| `dsh-tool-office` / `office_*` 工具 | **`dsh-tool-document` / `document_*`** | 0.2.3-alpha.2 改名；行 `tool-document` |
| 无效工具参数报 `MALFORMED_RESPONSE` | **`INVALID_TOOL_ARGUMENTS`**（默认重试） | 0.2.3-alpha.2 起；见 `05b` §6 |
| `tool-cordis/host` 插件入口 | **`cordis-host-runner` 注册 Host 提供方** | 0.2.3-alpha.2 删除 `/host` 入口 |
| SQLite `frameEvents` 帧存储 | 一行一事件（schema v3） | 0.2.3-alpha.2 起；删 `frameEvents`，先备份再升级 |

