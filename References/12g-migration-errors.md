# 12g · 版本迁移错误（破坏性变更对照表：0.4.0-alpha.1 · 上）

> 本文件是错误自查清单的第 6 篇：**0.4.0-alpha.1** 的 Agent / 子代理 / 工具 / 数据层 变化；同版本的 Cordis、配置/模型/压缩、工作区与 UI 摘要见 `12h-migration-errors.md`。`0.3.0-rc.4` / `rc.5` 见 `12f`；更早见 `12b`–`12e`。篇名索引见 `13-upgrade-guides.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> 上游把本轮指南补录在 `v0.3.0-rc.2/`（+7 → 11）、`v0.3.0-rc.3/`（+5）、`v0.3.0-rc.4/`（+13）、`v0.4.0-alpha.1/`（11）四个目录；**按标签源码逐条核实，这些变化全在 alpha.1 落地**（rc.4 / rc.5 都没有）。目录名只表示作者写 guide 时所在版本。

alpha.1 是大版本：851 个提交、5,497 个文件；cordis `4.2.2-alpha.3`；pi-ai `1.9.0 → 1.11.0`（跨 1.10.0）。

## 1. Agent 工厂与事件

| 错误 | 修正 |
|---|---|
| 实现 `AgentFactory.createAgent` / `createFromData` / `resume` | 工厂只实现 **`start(ownerCtx, request: AgentStartRequest)`**，按 `request.kind` 分支：`'create'`（`sessionId` + 可选 `meta`）、`'data'`（接管 `request.data`）、`'resume'`（`sessionId`）。见 `02b` |
| 给 `ctx.agents.create()` 传 `seed` / `parentSource` / `inheritedEventCount` / `meta.isSeeded` | `create()` 只造空 Session：传非空 `seed`、大于零的 `inheritedEventCount`、`parentSource` 或 `meta.isSeeded: true` 在调用工厂前抛 `AGENT_INVALID_OPTIONS`。导入/fork 历史：先 `ctx.sessionData.create(id, meta, { seed, signal })` 或 `parent.session.readonlyView().fork(childId, { at, meta, signal })`，再 `ctx.agents.createFromData(data, { agentOptions, setup, signal })` |
| `createFromData(data, { mode })` | `mode` 已从类型删除；`createFromData` 始终宣告 `startup`，只有 `ctx.agents.resume({ resumeSessionId, … })` 宣告 `resume`；传 `mode: 'restore'` 会先关闭 data 再抛 `AGENT_INVALID_OPTIONS`。`create()` 可省略 `sessionId`（注册表生成 UUID） |
| `ctx.agents.register(agent)`（测试 / 夹具） | **`ctx.agents` 不再提供 `register`**（0.4.0-alpha.1）：测试改用 `@deepseek-ai/dsh-agent-loop-testkit` 的 `registerTestAgent(ctx, agent)`（保留 `startup` 公告与调用方作用域的释放，返回 disposer；要等串行 `agent/created` 就 `await`）。生产代码只用 `create` / `resume` / `createFromData` |
| 监听 `agent/request-error` 做重试 | **已删**；改听 `agent/request-finish`（**每次**尝试结束都派发，不论成败）。payload：`failure` → `reason: FinishReason`（失败时 `reason.kind` 为 `error`/`aborted` 且带 `reason.failure`）、`provider` → `config: LlmCallConfig`。动作 `RequestFinishAction = { kind: 'retry'; beforeResend?: () => Promise<void> } \| undefined`。**必须先判 `reason.kind`**，否则会重发成功的请求 |
| 给 `agentEvents(ctx, agent)` 传 `agentCarrier(agent)` | `agentCarrier` 不再导出；省略第三参；直接派发用 `@deepseek-ai/dsh-scope` 的 `scopeTarget(agent, agent)` |
| 导入 `parentAgentOptionsForDelegation` | 已删。改读 `parent.model.current()`、`parent.options.maxTokens`；准备子 Agent 用 `resolveChildAgentOptions(parent, requested, childDepth)` + `resolveChildDepth(parent, maxDepth)` |


## 2. 子代理

| 错误 | 修正 |
|---|---|
| 用 `outputSchema` / `structured_output` 取子代理结构化结果 | `SubagentStartRequest.outputSchema`、`SubagentCapabilities.outputSchema`、`SubagentResult.structured`、`STRUCTURED_OUTPUT_TOOL` 全删，子代理不再获得 `structured_output` 工具；读 `result.output` 前先看 `result.stopReason`。删除 `INPUT_CLOSED` / `STRUCTURED_OUTPUT_PENDING_INPUT` 的处理与 `STRUCTURED_OUTPUT` 提示词段引用 |
| 子代理在父执行主机上启动但 `cwd` 不同 | `EXEC_HOST_CWD_UNSUPPORTED`；子级上下文缺 `execHosts` 时 `EXEC_HOSTS_UNAVAILABLE` |

## 3. 工具注册表与执行主机

| 错误 | 修正 |
|---|---|
| 仍用 `@deepseek-ai/dsh-agent-tool-presentation` 选择器 | **已移除**。直接声明注册表：`native` → `tool-registry-native`；`ptc` → `tool-registry-ptc`。删 `config.mode`；用基础组合包的宿主复用已有两行（翻转 `disabled`，勿插第二个根），其他宿主用对应注册表行替换；preset 在 `plugins` 里替换并保留条目 id；删 `apply` 里的 `ctx.plugin(选择器)` 与 import——preset loader 发现不了它的 `ptcRuntime` 依赖 |
| 用 `workflow` / `ralph` 工具或 `ctx.workflowEngine` | **整族已删**：`dsh-workflow`、`dsh-workflow-ptc`、`dsh-tool-workflow`、`dsh-tool-ralph`、`dsh-client-ui-workflow-run`、`dsh-experimental-ralph-bundle`、`ctx.workflowEngine`。清 `toolOrder` 的 `workflow`/`ralph` 与 `getSectionOrder('TOOL_WORKFLOW'/'TOOL_RALPH')`；委派改用 subagent（`delivery: 'caller'`） |
| 包 `@deepseek-ai/dsh-tool-exec-host` / 服务 `ctx.toolExecHosts` | 改名 `@deepseek-ai/dsh-exec-host-policy` / 插件 id `exec-host-policy` / `ctx.execHostPolicy`；投影 `toolExecHost` → `execHostPolicy`；上下文条目 `exec-host-policy:current`；`ExecHostSelectionError` / `EXEC_HOST_SELECTION_INVALID` |
| 调 `hosts()` / `selectionOf()` / `set()` 或读 `allowHostSwitch` | 全删。`ctx.execHosts.list()`；`currentHost(session)` 返回 `{ kind: 'local' }`（不再是 `undefined`）；`setAllowedHosts(session, hosts)` 后 `await setCurrentHost(agent, host)`（`host` 为 `{ kind: 'local' }` 或 `{ kind: 'exec-host', id, cwd }`）；`canSwitchHosts(session)`、`localAlias`。Session 默认只允许本机；列表外的调用以 `HOST_NOT_ALLOWED` 拒绝；列表多于一台才提供 `list_host`/`change_host` |
| SSH 连接慢却先超时 | `exec-host-ssh.connectTimeoutMs` 默认 **10000**（OpenSSH `ConnectTimeout`，优先于 ssh 配置）；注册表 `connectTimeoutMs` 仍 60000。未设 `node` 时先用目标机 PATH 上兼容的 Node，缺失才装受管版 |

## 4. 数据层与作业

| 错误 | 修正 |
|---|---|
| 自定义 `SessionPersistence` 只实现 create/open/stat/list/flush | 新增两个抽象成员：`capabilities(): { delete: boolean }` 与 `reserveDeletion(id, options?): SessionDeletionReservation`（`delete()` / `release()`）。不支持删除的后端报 `{ delete: false }`，并在 `reserveDeletion` 抛 `SESSION_DELETE_UNSUPPORTED`；随附 JSONL 后端可删、SQLite 后端 `delete: false` |
| 继承 `JobRegistry` 或对 `JobEvent['type']` 做穷尽 switch | 补抽象 `detach(id: JobId, caller?: SessionId): void` 与 `'detached'` 分支；`JobSpec.attached: true` 的前台 shell 在 detach 前不出现在 `job.list` / `job_list` |
| `readonlyView().fork(childId, { at })` 超过日志末尾会被夹到已存储长度 | `at` 必须是已存储事件：`at >= persistedEventCount` 抛 `SessionForkError` `INVALID_BOUNDARY`；新增 `signal`；`create`/`fork`/`open(mode: 'write')` 等待写句柄时取消会关闭迟到的写句柄 |
| 给 `session.fork` 传 `origin: 'side'` | `SessionForkRequest` 与 Client 的 `ctx.sessions.fork(opts)` **已无 `origin`**（0.4.0-alpha.1）：普通 fork 删掉该字段（wire 上多余的字段被忽略）；侧边对话用 `@deepseek-ai/dsh-client-ui-sidechat` 的 `sidechat.fork({ sessionId, titlePrefix? })`，或在 Host 内调 `ctx.sessionController.forkSession(sessionId, plan)` 并在 `meta` 写 `{ origin: 'side', parentSession }` |
| 不恢复崩溃轮次的 Session 就 fork | 只从**已存储**事件选截点：`atSeq` 指向读取时在内存补出的 `interrupted` `turn/end`，或没有已存储的已结束轮次 → `session.fork` 报 `session/fork-unavailable`；要含崩溃轮次先恢复会话。进程内 `ReadonlySessionData.fork` 同规则 |
| 自定义 `SessionPersistence` 写 fork | `create(header, { parentSource })` 的 `parentSource` 改为 **`{ sessionId, endSeq, continuation }`**（`continuation` 是 seq `endSeq` 起的自有事件，不再传继承前缀）；用 `dsh-session-persistence` 的 `checkForkSource`；父不存在 → `SessionPersistenceNotFoundError`，父过短 → `SESSION_FORK_PREFIX_NOT_PERSISTED`，`inheritedEventCount !== endSeq` → `SESSION_FORK_INHERITED_COUNT_MISMATCH` |
