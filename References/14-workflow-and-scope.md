# 14 · 开发流程与覆盖范围边界

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本文件给两件事：① 一个 Agent 从侦察到交付的**四阶段流程**（照着走即可）；② 本技能**做什么 / 不做什么**的边界，
> 以及边界外那些变化最快的宿主侧改名（UI、Schedule、子代理、Web 搜索）。
> 边界外的完整细则不在本技能维护范围内——请按文末链接读上游原文。

## 1. 开发流程（Agent 照着走）

### 阶段 A：侦察（动手前必做）
1. 读目标仓库/项目结构：`cordis.yml`（或 profile 的 `cordis.patch.yml`）、`packages/*/package.json`、现有插件源码。
2. 确认要用的服务存在且知道其 API：查 `ctx.<name>` 类型定义或子系统文档（`References/08-capability-layering.md`）。
3. 确认要监听的事件名与分发模式（`tools/*`、`agent/*`、`session/event` 等）。

### 阶段 B：实现
1. 按 `02`~`05` 各篇的模板写插件：`name` / `inject` / `Config` / `apply(ctx, config)`。
2. 所有副作用走 `ctx.*` API 或 `ctx.effect()`。
3. 所有可调参数进 `Config`（带默认值），无硬编码。
4. 定义完整的 `Config` schema，使错误配置在加载时响亮失败。
5. 工具：定义清晰 `description` 与参数说明、规范的 `output.schema`、纯函数 `output.render`（和可选展示器）。
6. 处理 `exec.signal` 取消；长任务用 `ctx.jobs` 后台化。

### 阶段 C：验证
1. 类型检查与构建通过（如 `pnpm run typecheck && pnpm run build`，在 DSH 仓库内）。
2. 用 `--patch` 或 `dsh plugin add` 加载，用 `--dump-config` 确认配置层。
3. 启动运行，确认：插件日志出现、工具/服务/事件按预期工作。
4. 测试卸载/重载：改**配置**确认注册被清理、无泄漏、无残留监听（base 系 profile 默认热重载配置）；**源码模块热替换默认关闭**，要用 profile patch 打开 `hmr` 的 `root`，否则重启进程验证。
5. 测试依赖缺失场景：去掉提供方 → 插件 PENDING 不崩溃；恢复 → 自动加载。
6. 测试错误配置：传非法 config → 明确报错。

### 阶段 D：交付
1. 按 `07-publish.md` 打包（`dsh.bundle` + patch + 自包含 prepare 脚本，或发布 npm/tarball）。
2. 写包 README：服务 API / 配置 / 事件 / 扩展点 / 设计说明。
3. 遵循仓库测试策略补测试与组装覆盖。

## 2. 覆盖范围边界

本技能**专注于**：plugin 模型心智模型、`tool` / `llm` / `service`（含 provider + consumer）/ `event` / `bundle`（含 profile + manifest + Plugin Manager）——这五类能力足以覆盖绝大多数 Agent 插件需求。

本技能**不覆盖**（需要直接查官方仓库的子系统页面）：

- **Host plugin / UI 扩展**（Web 客户端组件、composer 输入区、统计面板装饰器等）：0.2.1 把 `composer-stats` 拆成 `activity` / `usage` 两个 ID。**0.2.1-rc.2 ~ 0.2.2-alpha.2 的 UI 改名**：`ctx.menus` → `ctx.contextMenus`（类型 `MenuTargetMap` → `ContextMenuTargetMap`，无兼容别名），Slot `sidebar.*.menu.item` → `contextMenu.content`，`symbol` → `icon?: ReactNode`，`MenuTarget` → `ContextMenuTarget`，`menuTarget` / `useMenuTarget` → `contextMenuTarget` / `useContextMenuTarget`；`fileDrag` 成为必需的注入成员（新包 `dsh-client-ui-file-drag`）；Web 保存改 `save(source, 'download')`（`canSaveAs` 恒 false，`savedFile`/`reveal` 删）；推理 Slot `conversation.chat.reasoning.body` 增 `rawText`（原 `text` 现为展示文本）。自定义 Client composition 还须补挂 `dsh-client-ui-context-menu` 与 `dsh-client-ui-file-actions`。详见 `docs/subsystems/`（仅仓库）。
- **Schedule / 自动化任务扩展**：0.2.1 起为 Web 内置能力，`schedule_*` 工具按模式提供（标准/创造/PTC 可用；极简与子代理不可用），新增 `subagent_session` 错误码。**0.2.2-alpha.2 起**工具改为 `schedule_create`/`schedule_list`/`schedule_view`/`schedule_edit`（`create` 收 `title`/`prompt`/`rrule`/`target`；`edit` 的 `action: "update" | "delete"`）；原生 `create({title,prompt,timing,target?})` / `edit(request)`；定时类型 `{kind:"cron",cron}` / `{kind:"rrule",rrule}`；状态 `paused`/`ended` 取代 `inactive`。页面：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/schedule 。
- **MCP / SSH / browser-use / computer-use / otel / product-telemetry / boot / voice-input / office-kit** 等 0.2.0+ 新增的子系统，文档均只存在于上游仓库 `docs/subsystems/`，相关文件内已给链接。注意 **`dsh-office-to-pdf` 已改名为 `dsh-office-kit`**、服务 `ctx.officeToPdf` → **`ctx.officeKit`**（详见 `12b-migration-errors.md`）。
- **Claude Code Mods 兼容层**（0.2.1-alpha.1 引入的实验性 bridge）：仅仓库 `docs/subsystems/claude-code-mods.md`，文档站尚未发布。
- **子代理编排细节（0.2.2-alpha.3 起全面具名）**：`dsh-tool-subagent` 的 `modelSelectionSettings` → `modelSelection`、新增 `modelDiscovery`（每域默认 `false`），`/list-models` 导出移除；`dsh-tool-subagent-control` 合并注册 `send_message`/`interrupt_agent`/`list_agents`（`/list-agents` 导出移除，禁用该行三个工具一起禁用）。0.2.3-alpha.2 起模型选择每次读 `ctx.subagentModelSelection.allowedRoutes()`。具名化细则见 `12b`（`agent_id` → `agent`、`list_agents` 改形、`parentAgent` 移除、catalog payload v3）。
- **Web 搜索 / 抓取（0.2.2-rc.1 起）**：默认改用 **DeepSeek Search API**，搜索与抓取可**分别**选择计费账号或 API Key；旧的 `@deepseek-ai/dsh-web-search-exa` / `dsh-web-search-perplexity` 包**已删除**，旧的 provider 认证字段被"有序凭据来源"取代——自定义 provider 或显式配置要按上游 `web-search-billing` 指南调整。

### `0.3.0` 边界变化摘要（Host / UI / internal）

0.3.0 周期里插件作者侧的破坏性变更已全部进正文（见 `12d-migration-errors.md`）；下面只登记**本技能不覆盖**的宿主侧影响面：

- **Session 面板活动 API 改名**：`ctx.sessionActivities` → **`ctx.sessionPanelActivities`**（`register` 取代 `SessionActivities.registerSource`）；类型 `SessionActivitySource` → `SessionPanelActivity`、`SessionActivityStatus` → `SessionPanelActivityItemStatus`、条目 `SessionPanelActivityItem`。`client-ui-session-panel/client` 删掉一批组件 prop 再导出（`SessionPanelProps`、`SessionPanelInjected`、`SessionIsland*` 等）；`ui-jobs` 的 `JobsSectionProps` 与 `ui-agent-team` 的 `TeamBoardProps`/`TeamProgressProps` 也删。
- **Forge seam**：`ForgeFailure['code']` 与 `ForgeReadiness['state']` 新增 `'tool-missing'`（机器上找不到 `gh` / `glab`），**穷举 switch 会编译不过**；`ForgeViewerQuery` 新增三个必填字段 `state` / `order` / `author`，`ChangeRequestSummary` 新增必填 `state` 与 `createdAt`，`forgePanel.reviewLists` 改收 `{ repository, states, order, author }`。
- **Computer Use 改为内置插件设置**（rc.2）：`@deepseek-ai/dsh-cua-bundle` 退役，包从 `packages/experimental/` 移到 `packages/computer-use/`（旧目录残留的原生构建产物会让 `make clean` 停住）。
- **CUA 行为变化**：`app-cast` 的 `frameRate` 默认 **30 → 15**；macOS `recentActivityWindowMs` 默认 60000 → 30000 ms；Windows 桌面动作可能返回 `USER_ACTIVE` / `DESKTOP_QUEUE_TIMEOUT` / `INPUT_GAP_TIMEOUT`；`inputGap.show` 默认 `"off"`。**rc.3 起**：`ui-cua.enabled` 默认 **true**；CUA `offerSkill` 默认 **true**（内置 `computer-use` skill 盖住同层同名自定义 skill）；新增 `approvalTimeoutMs`（默认 30000 ms，`false` 不过期）。
- **Client / Web UI 跳过（保持 SKIP）**：`client-ui-rewind` 整包删除（含 `ctx.rewind` 与 `rewind` Remote）；其余 Client-UI 篇目按原设计决策只登记篇名。

### `0.2.3-alpha.2` ~ `0.2.3-alpha.3` 边界变化摘要（Host / UI / internal）

只登记影响面（逐条读上游 `docs/upgrade-guide/`）：

- **Forge seam**：`ForgeFailure['code']` 增 `'rate-limited'`；`ForgeProvider` 增必需 `hosts`/`label`/`changeRequestNoun`；`ctx.forge.register` 对大小写重复 host 抛错；`ctx.forge.describe` → `ForgeDescription`；`ForgeReadiness.signIn: { command } | null`；`ForgeReviewData.reviewEvents`；`ctx.forgeSession.registerCommands(rule)` 只绑定已注册命令。
- **CUA 改名**：`useSystemPointer` → `useSystemInput`、`systemPointer` → `systemInput`、`requireSystemPointerApproval` → `requireSystemInputApproval`、`MOUSE_CONTROL_*`/`MOUSE_APPROVAL_*` → `SYSTEM_INPUT_*`/`SYSTEM_INPUT_APPROVAL_*`；自定义 helper 增 `getHeldInputs`/`releaseHeldInputs`。
- **Client / Web UI 跳过**：`client-hmr-plugin-events-stream`、`session-panel-entries`、`session-retain-conversation-facet`、`settings-section-plugins-page`；三 Client 包成 `immediately` 动态插件、React 19、Slot 标准 props、`className` 移除、General Settings 分组槽、Forge 行字段删减、Voice 云默认、Desktop 渠道收敛——细则读对应 guide。
- **alpha.3 Host/Remote**：`models/*` 与错误码前缀迁 `models/` 命名空间；桌面文件动作迁 `desktopFiles/*`、`nativeOpen` 归 `workspace-files`；目录选择器改自适应 Host 后端；LiveShare 等插件 manager 列表到达前不提供插件方法；environment 协议改 `{major:1,minor:0}`（`daemon-1.js`）。

### `0.4.0-alpha.1` 边界变化摘要（Host / UI / CUA）

Host 侧破坏性变更进 `12g`；这里只登记不展开的 UI / CUA / Remote：

- **工作区/环境（UI）**：`workspace/follow` 带 `environments`（新增 `environment` / `environmentRemoved` 增量）、`WorkspaceView.defaultEnvironmentId`、`WorkspaceBaseline.environments`；`IWorkspaces` 增 `environments`/`updateEnvironment`/`checkResources`/`unavailableDirectories`；Remote 增 `workspace/updateEnvironment`、`workspace/checkResources`。重命名对话框 → **编辑工作区**（第 4 个目录流 slot `workspace.dialogs.directoryFlow`）；action `workspace.rename` → `workspace.edit`（菜单项 id `edit`；`contextMenu.icon` 的 key 仍叫 `workspace.rename`）；`renameWorkspace` → `UiWorkspace.editProject(workspaceId)`；`environment` 行 id 被内置占用。
- **工作树从 Forge 拆出**：新包 `@deepseek-ai/dsh-client-ui-worktree`（服务 `ctx.worktreeUi`）；`forgePanel` 的 worktree 方法（`worktreeCleanup`/`worktreeBases`/`cancelWorktree`/`stopCreation`/`retryWorktree`/`continueInProject`/三参 `requestWorktree`）迁 `worktreeUi`；`forge-panel.worktreePrefix` → `worktree.namePrefix`；slot `forge-panel.worktree` → `worktree-ui.option`/`worktree-ui.progress`、新增 `worktree-ui.row`。
- **CUA**：`relative: true` → **`normalized: true`**（0–999 千分比）；新增 `moveBy`；未设 `blockSystemInput` 默认允许 `useSystemInput`（`requireSystemInputApproval: false` 跳过授权）；`DSH_CUA_CONSENT=allow` 自动批准应用与系统键鼠。
- **预览/历史**：`newFilePreview` 失效（固定只读 CodeMirror，自定义名册需 `dsh-client-ui-code-viewer`）；Remote `session/page` → `session/events`；`/client/directories` 入口删除 → `ISession.workingDirectory()`/`executionWorkingDirectory()`。
