# 08b · 能力 Seam 目录（一）：核心服务

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本篇承接 `08-capability-layering.md` 的 `## 5.` 能力 Seam 目录，是其中的前半张表（核心服务部分）。
> 平台、UI 与演进部分见 `08c-seams-platform.md`；分层设计概念与设计要点见 `08-capability-layering.md`。

harness 的核心服务（`ctx.<key>` → 角色 → 说明）：

| ctx 键 | 角色 | 说明 |
|---|---|---|
| `ctx.llm` | seam | LLM 流服务；适配器（`llm-deepseek`/`llm-pi-ai`，测试用 `llm-replay`）注册提供方实现 |
| `ctx.deepseekLlmApiExtensions` | seam | 插件准备彼此独立的顶层请求字段，官方适配器合并后再提交交付状态 |
| `ctx.tools` | core | 工具注册表 + 根选择 + 批量执行。**alpha.3 起**只负责注册/纳入/限制与 `setRoot` 选根，`execute()` 统一调度，条目回答由根（`ToolRegistry`）承担；**0.3.0 起**另有 `setHosts` 选执行主机注册表（旧 executor 包/接口与 `when` 准入已删；见 `03c` §7/§9、`03e` §2）。**0.4.0-alpha.1 起** `getRegistration(name, scope?)` 绕过根读注册项 |
| `ctx.agents` | core | 实时 Agent 注册表 + **创建/恢复的唯一入口**（`@deepseek-ai/dsh-agent` 提供，驱动包 `dsh-agent-loop` 注册工厂）。**0.3.0 起** `ctx.agentLoop.createAgent/resume/createFromData` 私有化、声明式 `agents:` 配置退役。**0.4.0-alpha.1 起**工厂只实现 `AgentFactory.start(ownerCtx, request)`；`create()` 只造空 Session（可省 `sessionId`）、`createFromData` 去 `mode`、恢复只走 `resume()`。见 `02b` |
| `ctx.sessions` | core | 仅追加 Session 实例，发出持久会话事件流。**0.2.3-alpha.3 起**由 `@deepseek-ai/dsh-session-store` 提供（`dsh-session` 仅接口/类型，无插件）；构造先经 `ctx.sessionData` 建可写 data，再 `prepare`+`flush`+`enter`/`announce`（见迁移行） |
| `ctx.sessionData` | seam | Session 数据层抽象（`@deepseek-ai/dsh-session-data`）；`create`/`open`/`fork` 产可写 data，`readonlyView` 读。**0.3.0 起**兼作**状态注册表**：`register(def)` 注册状态，`getState(key)`/`getStates(keys?)` 读（`evaluateState` 已删）。无提供方时 AgentLoop 不加载、创建失败；持久提供方 `@deepseek-ai/dsh-session-data-persisted` 挂在 store 与持久后端旁。见 `08d` |
| `ctx.systemPrompt` | core | 每步收集提示词段落与模型可见工具 schema |
| `ctx.sessionTitle` | seam | 会话标题：确定性回退 + 唯一可选异步提供方（`session-title-*-llm`） |
| `ctx.sessionProjections` | core | 各领域注册状态驱动的折叠单元。**0.2.1-rc.2 起**：`register(def)` 返回 **`Promise<ProjectionHandle<S>>`**（thenable，`instanceof Promise` 为 `false`），须 await 并持有 handle；**0.3.0 起**状态注册搬到 `ctx.sessionData`，本服务只负责**读视图**（`getProjections` / `getProjectionsFromCache`，`snapshot`/`snapshotData` 已弃用），`checkpoint`/`restore`/`viewCheckpoint`/`hydrate` 已删。见 `08d` §2 |
| `ctx.shell` | seam | Bash 执行能力；`bash-local`/`bash-sandbox`/`pwsh-local` 提供 |
| `ctx.shellEnv` | core | 插件声明 effect 作用域的 `DSH_*` 事实；每个 shell 工具执行时收集可信快照 |
| `ctx.subprocess` | seam | 进程 spawn 坐标与生命周期；`subprocess-local`/`subprocess-ssh` 等 |
| `ctx.ssh` | core | 一条已认证 OpenSSH 连接；`fs-ssh`/`subprocess-ssh`/`sandbox-ssh` 据此把 fs、进程与沙箱整体搬到远端 |
| `ctx.fs` | seam | 文件系统；`fs-local`/`fs-sandbox`/`fs-ssh`；`fs-observation-policy` 经 `fs/*` 事件门禁 |
| `ctx.web` | seam | 搜索与抓取提供方注册。**0.2.2-rc.1 起**默认用 DeepSeek Search API（`web-search-deepseek`）与 `web-fetch-http`；旧的 `web-search-exa` / `web-search-perplexity` 包**已删除**，搜索与抓取可**分别**选计费账号或 API Key，旧的 provider 认证字段被「有序凭据来源」取代 |
| `ctx.mcpResources` | seam | 连接所有者在调用 agent 的作用域内提供共享 MCP 资源工具；`mcp-client` 侧提供 |
| `ctx.jobs` | seam | 后台任务注册表；`jobs-local` 提供，`tool-jobs` 面向模型控制。**0.4.0-alpha.1 起** `JobRegistry.detach(id, caller?)` 是抽象方法，`JobEvent` 增 `'detached'`；`attached: true` 的前台任务在 detach 前不进 `job.list` |
| `ctx.subagents` | seam | 子代理传输；`subagent-spawn-in-process`/`-fork-in-process`/`-acp`/`-codex`/`-claude-code`/`-dsh-sdk`。**0.2.2-rc.4 起**：Host 用 `ctx.subagents.startActivation({ cwd, … })` 传起始目录，子代理工具不再收 `cwd`（迁移见下）。**0.4.0-alpha.1 起** `outputSchema` / `structured_output` 已删，读 `result.stopReason` 后再读 `result.output` |
| `ctx.subagentModelSelection` | core | 0.2.3-alpha.2 起：子代理模型路由 seam，`allowedRoutes()` 每次调用现算，禁用时返回 `undefined`；不再注入 `sessions` / `sessionProjections`（迁移见下） |
| `ctx.approval` | seam | 一次性权限决策（`approval/request` waterfall）；Definition 与实现同包在 `dsh-user-approval` |
| `ctx.permissionPresets` | core | 面向用户的预设表：把沙箱模式与审批选项组合成 `workspace-write`/`danger-full-access` |
| `ctx.sandbox` / `ctx.sandboxPolicy` | seam/core | 沙箱执行后端 / 统一部署默认模式与工作区根；`sandbox-local`/`sandbox-ssh` 提供。**0.2.3-alpha.2 起**：`resolve({ session }).workspaceRoot` = 会话工作目录（不再是 Session 头里的原项目），随 SDK `setWorkingDirectory` / Python `set_working_directory` / `ctx.subagents.startActivation({ cwd, … })` 移动（迁移见下） |
| `ctx.credentials` | seam | 凭据引用与解析；`credentials-local` 提供 |
| `ctx.authorization` | seam | 取得某份凭据的 flow 注册；seam 拥有「每个键同时只跑一次尝试」的生命周期 |
| `ctx.settings` | core | 分层设置；由活跃 profile 条目生成各插件的 Config 表单（插件以 `.volatile()` 声明字段），校验后的编辑交给 `boot/config-editor` 落成 profile patch 并对账 Loader 条目 |
| `ctx.sessionPersistence` | seam | 会话持久化；`session-persistence-jsonl` 等。**0.4.0-alpha.1 起**新增抽象 `capabilities()` 与 `reserveDeletion(id, options?)`（见 `12g`） |
| `ctx.sessionQuery` | seam | 会话查询；`session-query-sqlite`。**0.2.3-alpha.2 起**：`inspectSession` 已删除，改用 `observeSession` 读 `projections`（迁移见下；该移除已登记到 `12c-migration-errors.md` 迁移表） |
| `ctx.sessionTelemetry` | seam | 捕获会话记录、脱敏后交给单一后端（`session-telemetry-otel`） |
| `ctx.storage` / `ctx.storageDomain` | seam/core | KV 存储后端 / 领域化类型化持久状态；`storage-json`/`storage-sqlite` |
| `ctx.skills` | seam | 分层（宿主 + scope）合并 provider 的 skill 目录；`skill-filesystem`/`skill-badge`/`skill-office`/`sandbox-windows-acl` 提供，`tool-skill` 消费。发现根按 rank：`<project>/.dsh/skills`(100)、`<project>/.agents/skills`(200)、`customSkillDirs`(300)、`$DSH_HOME/skills`(400)、`$DSH_AGENTS_HOME/skills`(500)、bundled(600)；名称须为 kebab-case，接受 `<name>/SKILL.md` 或 `<name>.md`（不递归），frontmatter 必填 `name`/`description`，可选 `whenToUse`/`disable-model-invocation`/`user-invocable` |
| `ctx.fileReferences` | seam | 返回 Agent cwd 内仅含路径的补全候选（不读内容）；`file-reference-local` 提供 |
| `ctx.spillStore` | seam | 过大工具文本溢出存储；`spill-local` 提供，`spill-policy` 决定何时 spill |
| `ctx.compaction` | seam | 上下文压缩；`compaction-basic` 提供 |
| `ctx.tokenMeter` | core | token 计量 |
| `ctx.auxiliaryModel` | core | **0.4.0-alpha.1 新增**（`@deepseek-ai/dsh-auxiliary-model`）：按任务从 profile 设置选辅助模型与推理等级（标题、翻译、时间线、自动审查） |

### `0.2.3-alpha.2` 迁移行（核心服务，历史）

| 旧 | 新 |
|---|---|
| 子代理工具参数 `cwd` | 工具不再接受 `cwd`；Host `ctx.subagents.startActivation({ cwd, … })` 指定起始目录 |
| `create_worktree` 模型工具 | `enter_worktree({ name?, from? })`：有 `name` 进已注册 worktree，否则按 `from`（默认 HEAD）新建；同名占用 → `WORKTREE_ALREADY_EXISTS`；结果加 `created: boolean`。新 Host 方法 `ctx.worktrees.enter(agent, { name })` |
| `working_directory` 模型工具 / `@deepseek-ai/dsh-tool-working-directory` | 两者已删除，`dsh-base` / `dsh-sdk-minimal` 不再挂载该条目；读 cwd 改用上下文行 `Current working directory:`；会话目录只经 Host 操作（`enter_worktree` / `exit_worktree`、forge 面板、SDK `setWorkingDirectory` / Python `set_working_directory`、消失恢复）变更，每次记 `workspace-root/change` |
| 沙箱 `resolve(...).workspaceRoot` = 原项目 | = 会话工作目录；`WorkspaceChangesSummary.cwd` 报**回合开始**目录，原项目从 Session 头的 `cwd` 读。扩权用 `@deepseek-ai/dsh-sandbox-policy` 的 `additionalWritableRoots` 或 `ctx.sandboxPolicy.registerWritableRoot(session, directory)` |
| `ctx.sessionQuery.inspectSession(sessionId, read, signal?)` | 已删除；改用 `using observation = await ctx.sessionQuery.observeSession(sessionId, { signal })` → `observation.projections?.values[key]`（live 与冷会话都算到日志末尾） |

### `0.3.0` 迁移行（核心服务）

| 旧 | 新 |
|---|---|
| `ctx.agentLoop.createAgent` / `resume` / `createFromData`；`agent-loop` 配置的声明式 `agents:` | 三个方法私有化、声明式配置退役（保留为 deprecated 忽略项）；统一走 **`ctx.agents.create()` / `resume()` / `createFromData()`**（`ctx.agentLoop.create(id, options?, meta?)` 保留）。见 `02b` |
| `ctx.sessionProjections.evaluateState(def)`；`ctx.sessionProjections.register(def)` | 状态注册搬进 **`ctx.sessionData.register(def)`**（返回值兼 effect disposer 与 `SessionStateHandle`），读取用 `data.getState(key)` / `getStates(keys?)`。见 `08d` §1 |
| `ctx.sessionProjections.checkpoint` / `restore` / `restoreFloor` / `viewCheckpoint` / `hydrate`；`ctx.sessionProjectionCache.cachedSnapshot` / `coldSnapshot` / `cachedPredecessorTitle` | 全部删除；改 `session.readonlyView().getStates()` 与 **`ctx.sessionProjections.getProjectionsFromCache(header, keys?, options?)`**。见 `08d` §2 |
| `ToolDefinition.environment` / `exec.environment` / `ctx.tools.setEnvironments`；`@deepseek-ai/dsh-environment*` | 改 **`host`** / **`exec.host`** / **`ctx.tools.setHosts`**；包族改 **`dsh-exec-host*`**（服务 `ctx.execHosts`；选主机的策略服务 0.4.0-alpha.1 起为 `ctx.execHostPolicy`，旧 `ctx.toolExecHosts`）。见 `03e` |

> 本主题的官方文档链接见 `08-capability-layering.md` 末尾。
