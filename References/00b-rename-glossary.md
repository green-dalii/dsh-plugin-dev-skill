# 00b · 上游重命名术语对照表

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 「上游把什么改名了，我该写什么」的单页速查。破坏性变更的**完整对照**见 `12b` / `12c` / `12d` / `12e` 系列；源指南索引见 `13-upgrade-guides.md`。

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
| `dsh-tools` 的 `mode` / `presentAs()` | **根注册表插件** | rc.2 删 mode；alpha.3 改用 `dsh-tool-registry-*` |
| assemble 工具数组 | **每-Agent 注册表 + `guidance`** | rc.2 起不携带数组；alpha.3 删 `when` |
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
| `Fiber.update()` 返回 `void` | **返回 `Awaitable<void>`** | cordis 4.1.0 起；4.2.2-alpha.3 仍成立 |
| `cordis_inspect_list` / `_query` | **`cordis_inspect({ query })`** | 0.2.3-alpha.1 起合并 |
| `create_worktree` / `working_directory` | **`enter_worktree`** / 删除 | rc.4 起 |
| `ctx.profileContext.overlays` | **`overlayPaths`** | 0.2.2-rc.4 起改为 `readonly string[]` |
| `resolveDeepSeekApiKey` / `normalizeApiKey` 等 | **`ctx.deepseekAuth.authorize(...)`** | 0.2.2-rc.4 起；凭据工具移到 `@deepseek-ai/dsh-credentials` |
| PTC 默认 `per-call` | **`persistent-in-memory`（`scoped-repl`）** | 0.2.2-rc.5 起；顶层 `return` 被拒，末条表达式为返回值 |
| `list_agents` 返回数组 | **`{ running, limit, agents }`** | 0.2.2-rc.5 起；遍历 `result.agents` |
| Action Card `callId` / `propose_action` | **`cardId`** / fenced `action-card` 块 | 0.2.2-rc.3~rc.4 起；`ActionCardKind` 去 `skill` / `invitation` |
| `ctx.sessionQuery.inspectSession` | **`observeSession`** | 0.2.2-rc.5 起；读 `observation.projections?.values[key]` |
| `@deepseek-ai/dsh-tool-executor-*` / `setExecutor()` / `ToolExecutor` | **`dsh-tool-registry-*` / `setRoot(ToolRegistry)`** | 0.2.3-alpha.3；根无 `execute()`，统一走 `ctx.tools.execute()` |
| `register(tool, { when })` / `resolve()` / `ResolvedToolSet` | **`AgentToolRegistry.set(agent, names)`** / `ToolStep.capture` | 0.2.3-alpha.3 删除前者；per-Agent 可见集成套替换 |
| `@deepseek-ai/dsh-session`（插件+类） | **`dsh-session` 接口 + `dsh-session-store` 插件 + `ctx.sessionData`** | 0.2.3-alpha.3 三包拆分；无 data 提供方 AgentLoop 不加载 |
| `dsh-tool-office` / `office_*` 工具 | **`dsh-tool-document` / `document_*`** | 0.2.3-alpha.2 改名；行 `tool-document` |
| 无效工具参数报 `MALFORMED_RESPONSE` | **`INVALID_TOOL_ARGUMENTS`**（默认重试） | 0.2.3-alpha.2 起；见 `05b` §6 |
| `ctx.agentLoop.createAgent` / `resume` / `createFromData` | **`ctx.agents.create()` / `resume()` / `createFromData()`** | **0.3.0** 起私有；`ctx.agentLoop.create(id, options?, meta?)` 保留 |
| `agent-loop` 配置的声明式 `agents:` 数组 | **（deprecated 忽略项）** | **0.3.0** 起不再生效；改由应用插件显式调 `ctx.agents` |
| `agent-loop/config-start-failed` 事件 | **（删除）** | **0.3.0** 起；改处理 `ctx.agents.create()` / `resume()` 的 reject |
| `CONFIGURED_AGENT_IDENTITIES_KEY` / `ctx.configuredAgentIdentities` | **（删除）** | **0.3.0** 起 |
| `ctx.sessionProjections.evaluateState(def)` | **`ctx.sessionData.register(def)`** + `data.getState(key)` / `getStates(keys?)` | **0.3.0** 起；状态注册搬进 `ctx.sessionData` |
| `ctx.sessionProjections.checkpoint` / `restore` / `viewCheckpoint` / `hydrate` | **`getProjectionsFromCache(header, keys?, options?)`** | **0.3.0** 起删除；`ProjectionCheckpoint*` 类型也没了 |
| `ToolDefinition.environment` / `exec.environment` | **`host` / `exec.host`** | **0.3.0**；`'bound'` / `'explicit'` / `'independent'` |
| `ctx.tools.setEnvironments` | **`ctx.tools.setHosts`** | **0.3.0** |
| `ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` | **`HOST_UNSUPPORTED` / `HOST_UNAVAILABLE`** | **0.3.0**；错误类改 `HostUnsupportedError` / `HostUnavailableError` |
| `ToolCallParent { token, environment }` | **`ToolCallParent { token, host }`** | **0.3.0** |
| `@deepseek-ai/dsh-environment*` / `dsh-tool-environment` / `dsh-fs-env` | **`dsh-exec-host*` / `dsh-exec-host-policy` / `dsh-fs-exec-host`** | **0.3.0** 整族改名；`ctx.execHosts`，事件 `exec-hosts/change`；0.4.0-alpha.1 再改策略服务（见下） |
| `workspace-root/change` 的 `data.environment` | **`data.host`**（`{ id, cwd }`） | **0.3.0**；投影 `workingDirectoryHost` / `toolExecHost` |
| `@deepseek-ai/dsh-client-ui-rewind` | **（整包删除）** | **0.3.0**；含 `ctx.rewind` 与 `rewind` Remote |
| `@deepseek-ai/dsh-agent-tool-presentation` | **（0.4.0-alpha.1 移除）** | **0.3.0** 标记 Deprecated；改用 `dsh-tool-registry-native` / `-ptc` |
| pi-ai **1.9.0** | **1.11.0** | **0.4.0-alpha.1**（含 1.10.0）；两版共删 96 个 ID，部分容量下调（见 `05b` §8） |
| `AgentFactory.createAgent` / `createFromData` / `resume` | **`AgentFactory.start(ownerCtx, request)`** | 0.4.0-alpha.1；`request.kind` 为 `'create'` / `'data'` / `'resume'` |
| `ctx.agents.create({ seed, parentSource, inheritedEventCount })` | **`createFromData(data)`** | 0.4.0-alpha.1；`create()` 只造空 Session，`createFromData` 去 `mode`，恢复只走 `resume()` |
| `agent/request-error` | **`agent/request-finish`** | 0.4.0-alpha.1；每次尝试都派发；`failure`→`reason`、`provider`→`config` |
| `agentCarrier(agent)` | **`scopeTarget(agent, agent)`** | 0.4.0-alpha.1；`agentEvents(ctx, agent)` 省第三参 |
| `ctx.on(e, h, true)` | **`ctx.on(e, h, { prepend: true })`** | cordis 4.2.2-alpha.3；布尔简写移除 |
| `inject: ['remote.goals']` | **`'remote:goals'`** | cordis 4.2.2-alpha.3；关联服务键 `.`→`:`，属性访问仍 `ctx.remote.goals`（旧 `.` 静默兼容） |
| `@deepseek-ai/dsh-tool-exec-host` / `ctx.toolExecHosts` | **`dsh-exec-host-policy` / `ctx.execHostPolicy`** | 0.4.0-alpha.1；插件 id `exec-host-policy`，投影 `execHostPolicy`，`ExecHostSelectionError` |
| `workspace.path` / `workspace.status()` | **`defaultEnvironmentId` + `environments.mainDirectory(id)`** | 0.4.0-alpha.1；`workspace` 存储升 v3 |
| `workspace.rename` action / `renameWorkspace` | **`workspace.edit` / `editProject`** | 0.4.0-alpha.1；重命名对话框 → 编辑工作区 |
| CUA `relative: true` | **`normalized: true`** | 0.4.0-alpha.1；0–999 千分比 |
| `newFilePreview` | **（失效）** | 0.4.0-alpha.1；右侧栏固定只读 CodeMirror（`dsh-client-ui-code-viewer`） |
| `ctx.workflowEngine` / `workflow` / `ralph` 工具 | **（删除）** | 0.4.0-alpha.1；改用 subagent（`delivery: 'caller'`） |
| `SessionPersistence` 旧抽象面 | **+ `capabilities()` / `reserveDeletion()`** | 0.4.0-alpha.1；`JobRegistry` + `detach()`，`JobEvent` + `'detached'` |
