# 12h · 版本迁移错误（破坏性变更对照表：0.4.0-alpha.1 · 下）

> 本文件是错误自查清单的第 7 篇：**0.4.0-alpha.1** 的 Cordis、配置/模型/压缩、工作区与 UI 边界变化；同版本的 Agent / 子代理 / 工具 / 数据层见 `12g-migration-errors.md`。`0.3.0-rc.4` / `rc.5` 见 `12f`；更早见 `12b`–`12e`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> 指南目录与落地版本说明见 `12g` 开头；全部篇名见 `13-upgrade-guides.md`。


## 1. Cordis

| 错误 | 修正 |
|---|---|
| `ctx.on('e', h, true)` 仍当前置简写 | cordis **4.2.2-alpha.3** 起第三参只接受 `EventOptions` 对象（`{ prepend?, global? }`）；布尔值不再转 `{ prepend }`，按普通顺序注册 |
| `inject: ['remote.goals']` 等点号关联服务键 | 关联服务键名改用 `:`：`remote:<namespace>`、`connection:authentication`、`uiSession:<name>`。`inject`、`ctx.get/set/provide/isolate/intercept`、Loader 的 `isolate`/`intercept`、`Service.tracker.associate`（`<associate>:<prop>`）同改；属性访问仍是 `ctx.remote.goals`。旧 `.` 仍被静默规范化兼容，后续破坏性版本移除 |
| Loader / Include 版本 | **1.2.2-alpha.3** |

## 2. 配置、模型与压缩

| 错误 | 修正 |
|---|---|
| `compaction-basic` 仍写 `compactionRetries` | 该键已是未知键，**会让插件加载失败**（`BasicCompactionConfig: unknown key "compactionRetries"`）；从行与每个 `modelPolicies` 项删掉。`ResolvedRetention` 不再导出，`ResolvedConfig` 等类型字段随新键变化 |
| 以为检查点后面仍保留原始消息尾部 | 默认改为引用式：检查点 `</compacted-summary>` 后可带 `<recent-messages>`（截断中段；错误的工具调用与推理不引用）。`quoteRatio` 默认 **0.16**、`quoteTokens` 默认 **32768**（取小；`0` = 不引用）。要保留旧行为写 `retainTail: true`（此时才认 `retainRatio`/`retainTokens`） |
| 小窗口模型摘要总报输入超限 | 新增 `minSummaryTokens`（默认 **16384**，`maxTokens` 更小时取 `maxTokens`）：摘要输出上限 = `min(maxTokens, room − margin)`，`room = W − input`、`margin = min(32768, room ÷ 4)`；低于最小值时先截长工具结果中段、再丢最旧消息，仍不够才失败。`compaction/summary.maxTokens` 记实际发送上限，事件新增 `omittedSeqs` |
| 仍按 pi-ai 1.9.0 的目录 | **pi-ai 1.11.0**：1.10.0 删 39 个模型 ID，1.11.0 删 57 个，另有 26 个 `maxTokens`、8 个 `contextWindow` 下调；`gemini-flash-latest` 取消 `minimal`、`mistral-large-4` 取消 `off`；`gemini-pro-latest`、`gemini-robotics-er-2-preview` 改用思考等级（`thinkingBudgets` 失效）。`modelOverrides` 引用已删 ID 会报错；`compat.thinkingConfig`、`compat.requiresToolCallId` 新键（细节见 `05b` §8） |
| 标题/翻译配置仍写 `deepseek-account` / `deepseek-official` 或旧键 | 新增 `@deepseek-ai/dsh-auxiliary-model`（`ctx.auxiliaryModel`）：`auxiliary-model` 行设 `model`/`reasoningEffort`/`candidates`；任务行 `auxiliary-model-session-title`、`-timeline-report`、`-translation`、`-auto-review` 各设 `model`（`primary`/`auxiliary`/固定 `{provider,model}`）。`translator`、`cot-translation` 的提供方改为 `llm`；`deepseekTimeoutMs`/`deepseekMaxOutputTokens` → `llmTimeoutMs`/`llmMaxOutputTokens`；`PaidTranslationSpec` → `LlmTranslationSpec`；标题提供方用 `bindSessionTitleModel(ctx)` 的 slot 替换 `selectReasoningEffort` |
| profile 的 `credentials` 条目坏了也照常启动 | `credentials` 现在是**启动必需条目**：无法激活时 `startup failed` 并以退出码 1 结束。修文档/权限，或在该条目 `disabled: true` |

## 3. 工作区与日程

| 错误 | 修正 |
|---|---|
| 读 `workspace.path` 或调 `workspace.status()` | 已删。工作区拥有环境：`Workspace.defaultEnvironmentId` → `ctx.workspaceRegistry.environments.mainDirectory(id)`；`workspace.status()` 改用 `ctx.fs`；`registry.resolveByPath(path)` 仍按「默认环境主目录」找。`workspace` 存储升 **v3**（更早版本读它会 `version-mismatch`）；`attachSession` 不再比对 cwd，已被别的工作区记账的会话抛 `WorkspaceSessionOwnedError`；会话首轮写 `environment/change` 事件 |
| 定时任务用 `create.cwd` 归到工作区 | `schedule` 存储升 **v3**：`create.workspaceId`（`create.cwd` 只表示不属于任何工作区的会话，二者至多一个）；`workspace/name-conflict` 删除；webhook 的 `workspaceId` 与 `workspacePath` 恰好一个 |

## 4. 只进 `14-workflow-and-scope.md` 的 UI / CUA 摘要

worktree 拆包（`ctx.worktreeUi`、`sessionWorktree`、`worktree.namePrefix`）；CUA `relative`→`normalized`、默认允许 `useSystemInput`；`newFilePreview` 失效（改只读 CodeMirror）；`session/page`→`session/events`；`workspace.rename`→`workspace.edit`、`workspace/follow` 增 `environment`/`environmentRemoved`。
