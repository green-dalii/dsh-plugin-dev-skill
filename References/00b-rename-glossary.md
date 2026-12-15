# 00b · 上游重命名术语对照表

> SDK 基线：`@deepseek-ai/*` **0.3.0-rc.2**（cordis **4.2.0**）。

> 「上游把什么改名了，我该写什么」的单页速查。破坏性变更的**完整对照**见 `12b-migration-errors.md`、`12c-migration-errors.md`、`12d-migration-errors.md`；源指南索引见 `13-upgrade-guides.md`。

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
| `AgentCreateOptions.parentAgent` / `ctx.agents.enter(agent, parent)` | **（已移除）** | 0.2.2-alpha.3 起创建者关系由 `subagent/catalog` 表达 |
| `BundleInfo.updatable` | **`update?: 'registry' \| 'git'`** | rc.1 起 |
| `LlmError` 构造的 `code: string` | **`code: BuiltinLlmFailureCode`** | 0.2.2-rc.3 起；自有码改用 `LlmError.fromFailure(failure)` |
| `@deepseek-ai/dsh-llm` 的 `HarnessError` | **`@deepseek-ai/dsh-error`** | 0.2.2-rc.3 起单独成包，`dsh-llm` 再导出同一个类 |
| `Session.append(type, data)` | **另加数组重载** | rc.3 起；替身须实现两重载 |
| `LoggerLevel` 的 `INFO=1` / `WARN=2` | **`WARN=1` / `INFO=2`** | cordis 4.1.0 数值重排；按枚举名比较，勿按下标 |
| `Fiber.update()` 返回 `void` | **返回 `Awaitable<void>`** | cordis 4.1.0 起；4.2.0 仍成立 |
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
| `@deepseek-ai/dsh-session`（插件+类） | **`dsh-session` 接口 + `dsh-session-store` 插件 + `ctx.sessionData`** | 0.2.3-alpha.3 三包拆分；无 data 提供方 AgentLoop 不加载 |
| 空 seed 写 `session/end-seed` 于 seq 0 | 与省略 seed 相同（日志空） | 0.2.3-alpha.3；恢复/fork 仍写标记 |
| `ctx.emit()` 首错中断、promised 拒绝逃逸 | 跑完所有再抛单个 `AggregateError`，拒绝走 logger | cordis 4.2.0-alpha.2 起；分发中已注销者跳过 |
| `dsh-tool-office` / `office_*` 工具 | **`dsh-tool-document` / `document_*`** | 0.2.3-alpha.2 改名；行 `tool-document` |
| 无效工具参数报 `MALFORMED_RESPONSE` | **`INVALID_TOOL_ARGUMENTS`**（默认重试） | 0.2.3-alpha.2 起；见 `05b` §6 |
| `tool-cordis/host` 插件入口 | **`cordis-host-runner` 注册 Host 提供方** | 0.2.3-alpha.2 删除 `/host` 入口 |
| SQLite `frameEvents` 帧存储 | 一行一事件（schema v3） | 0.2.3-alpha.2 起；删 `frameEvents`，先备份再升级 |
| `ctx.agentLoop.createAgent` / `resume` / `createFromData` | **`ctx.agents.create()` / `resume()` / `createFromData()`** | **0.3.0** 起私有；`ctx.agentLoop.create(id, options?, meta?)` 保留 |
| `agent-loop` 配置的声明式 `agents:` 数组 | **（deprecated 忽略项）** | **0.3.0** 起不再生效；改由应用插件显式调 `ctx.agents` |
| `agent-loop/config-start-failed` 事件 | **（删除）** | **0.3.0** 起；改处理 `ctx.agents.create()` / `resume()` 的 reject |
| `CONFIGURED_AGENT_IDENTITIES_KEY` / `ctx.configuredAgentIdentities` | **（删除）** | **0.3.0** 起 |
| `ctx.sessionProjections.evaluateState(def)` | **`ctx.sessionData.register(def)`** + `data.getState(key)` / `getStates(keys?)` | **0.3.0** 起；状态注册搬进 `ctx.sessionData` |
| `ctx.sessionProjections.checkpoint` / `restore` / `viewCheckpoint` / `hydrate` | **`getProjectionsFromCache(header, keys?, options?)`** | **0.3.0** 起删除；`ProjectionCheckpoint*` 类型也没了 |
| `ctx.sessionProjectionCache.cachedPredecessorTitle` | **`ctx.sessionProjections.getProjectionsFromCache(header, ['title'], { acceptLowerFormatVersion: true })`** | **0.3.0** 起 |
| `new ArraySessionData(log)` 单参 | **`new ArraySessionData(log, service)`** | **0.3.0** 起必须传绑定的 service；服务过期抛 `SESSION_DATA_SERVICE_UNAVAILABLE` |
| `ToolDefinition.environment` / `exec.environment` | **`host` / `exec.host`** | **0.3.0**；`'bound'` / `'explicit'` / `'independent'` |
| `ctx.tools.setEnvironments` | **`ctx.tools.setHosts`** | **0.3.0** |
| `ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` | **`HOST_UNSUPPORTED` / `HOST_UNAVAILABLE`** | **0.3.0**；错误类改 `HostUnsupportedError` / `HostUnavailableError` |
| `ToolCallParent { token, environment }` | **`ToolCallParent { token, host }`** | **0.3.0** |
| `@deepseek-ai/dsh-environment*` / `dsh-tool-environment` / `dsh-fs-env` | **`dsh-exec-host*` / `dsh-tool-exec-host` / `dsh-fs-exec-host`** | **0.3.0** 整族改名；`ctx.execHosts` / `ctx.toolExecHosts`，事件 `exec-hosts/change` |
| `workspace-root/change` 的 `data.environment` | **`data.host`**（`{ id, cwd }`） | **0.3.0**；投影 `workingDirectoryHost` / `toolExecHost` |
| `SubagentProvider.prepareContinuable()` / `ContinuableCreate*` | **`readonly continuable = true`** + `inheritsParentContext` | **0.3.0** |
| `childSessionMeta(parent, depth, isSeeded, preset)` | **`childSessionMeta(parent, depth, preset)`** | **0.3.0** 去掉 `isSeeded`；改用 `meta.isSeeded: true` |
| PTC bootstrap 协议 **5** | **协议 6** | **0.3.0**；携带 `ProgramBootData.disableNodeApi?: boolean` |
| `@deepseek-ai/dsh-cua-bundle` | **（退役）** | **0.3.0-rc.1**；改 `dsh-web-app/cua.patch.yml` + `ui-cua.enabled`（默认 false） |
| `@deepseek-ai/dsh-deepseek-chat-import` 作为 bundle | **（bundle 角色移除）** | **0.3.0**；`dsh-web-app` 默认挂行；`archive` → `archiveFd` |
| `@deepseek-ai/dsh-client-ui-rewind` | **（整包删除）** | **0.3.0**；含 `ctx.rewind` 与 `rewind` Remote |
| `@deepseek-ai/dsh-agent-tool-presentation` | **（Deprecated）** | **0.3.0**；用 `dsh-tool-registry-native` / `-ptc` |
| pi-ai **1.8.0** | **1.9.0** | **0.3.0**；删 22 个模型 ID、新增 55 个、部分容量下调 |
