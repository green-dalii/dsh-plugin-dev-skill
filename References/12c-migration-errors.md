# 12c · 版本迁移错误（破坏性变更对照表：rc.4 ~ 0.2.3-alpha.4）

> 本文件是错误自查清单的第 3 篇：**带版本标记的破坏性变更**——每条都写着「从哪个版本起变了」，细则见对应 References 篇目。
> 0.2.0 ~ 0.2.2-rc.3 见 `12b-migration-errors.md`；**0.3.0 大版本**见 `12d-migration-errors.md`；通用设计错误见 `12-mistakes.md`；升级指南原文索引见 `13-upgrade-guides.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> **版本号的读法**：每行的「X 起」= 该变更**实际随哪个发行版发布**（按 rc.4 标签源码复核过），不是指南目录名——目录按「离开的版本」命名，通常比落地早一个补丁；少数（如 `working_directory` 删除）延后好几个版本。这个约定 0.14.0 起全表统一。

| 错误 | 修正 |
|---|---|
| 调 `cordis_inspect_list` / `cordis_inspect_query` | 0.2.3-alpha.1 起合并为 **`cordis_inspect`**：列目录 `cordis_inspect({})`，查方法 `cordis_inspect({ query: { platform, provider, method, input } })`；Client 查询要求页面已连接 |
| Loader / Include 仍按 js-yaml JSON schema 解析 | Loader `1.0.0-rc.9` / Include `1.2.0` 起用 **YAML 1.2 core**。见 `09-cordis-primer.md` §8 |
| 把 `applyEntryPatches` 返回值当条目列表 | 改返回 **`{ data, index }`**；保入参传 `structuredClone(patches)`；`parseEntryYaml` 抛 `YAMLError` |
| 调 `create_worktree` | 0.2.3-alpha.1 起删除；改 **`enter_worktree({ name?, from? })`**，结果加 `created: boolean`；Host 新增 `ctx.worktrees.enter(agent, { name })` |
| 调 `working_directory` / 给子代理传 `cwd` | 0.2.3-alpha.1 起工具与包 `@deepseek-ai/dsh-tool-working-directory` 删除；Host 用 `ctx.subagents.startActivation({ cwd, … })`；目录变更记为 `workspace-root/change`，读目录用 `Current working directory:` 上下文行 |
| 读 `ctx.profileContext.overlays` | rc.4 起改为 **`overlayPaths: readonly string[]`**（`--patch` 绝对路径）；`readProfilePatches()` 每次重读文件 |
| 仍导旧的 DeepSeek 凭据函数 | 0.2.3-alpha.1 起用 **`ctx.deepseekAuth.authorize(...)`**；旧导出删除，部分移至 `@deepseek-ai/dsh-credentials`。见 `05` §5.1 |
| 自定义 `DeepSeekFilePolicy` 缺字段 | rc.4 起必填四个上传字段；用 `resolveAdapterOptions(options).filePolicy` |
| 把 `refusal` 当 `MALFORMED_RESPONSE` | rc.4 起 LLM 错误 finish 与失败轮 `turn/end` 改报 **`CONTENT_REFUSED`** |
| DeepSeek `models` 仍写 `imageMaxBytes` | 0.2.3-alpha.1 起改 **`imageTargetBytes`**（旧键被拒）；`maxBytes` → `maxImageBytes`。见 `05b` §9 |
| 手写 `PtcProgramFormat` / 默认按 function-body 写 PTC | 0.2.3-alpha.1 起默认 `persistent-in-memory` + `replScoped` → **`scoped-repl`**；顶层 `return` 被拒。见 `03d` |
| PTC 输出 / 协议仍按旧版 | `maxOutputBytes` 只截断展示；bootstrap **5**；`inspect()` 识别 `PtcInspectableValue`。见 `03d` |
| PTC 里把 MCP 图片按 base64 JSON 读 | PTC 中变成 **`Image`**，读字节用 **`image.path`** |
| 自定义循环仍消费 `systemMessages` | 0.2.3-alpha.1 起只消费增量 section 更新，改调 **`PromptAssembly.systemUpdates(retry)`**。见 `11` §8 |
| 调 `ctx.sessionQuery.inspectSession` | 0.2.3-alpha.1 起该 API **删除**；改 `await ctx.sessionQuery.observeSession(sessionId, { signal })` 再读 `observation.projections?.values[key]` |
| 按数组解析 `list_agents` | 0.2.3-alpha.1 起结构化结果改为 **`{ running, limit, agents }`**，遍历 `result.agents` |
| Action Card 按 `callId` 寻址 / 处理共享 `replaced` 阶段 | 改 fenced `action-card` 块与 **`cardId`** 索引；`propose_action` 与共享 `replaced` 阶段删除 |
| 只禁用 `skill` 行、留下 `upstream-skills` | base 新增 **`upstream-skills`** 行（`@deepseek-ai/dsh-upstream-skills`），须一起禁用，否则 pending + `1 entry did not activate` |
| 仍在 profile bundles 配 `dsh-personalized-recommendations` | 0.2.3-alpha.1 起该 bundle **退役**，六行改由 `dsh-web-app` 默认挂载；覆盖用 `disabled: true` / `config.enabled: false` |
| 仍调用 `office-docx` / `office-pptx` / `office-xlsx` | 0.2.3-alpha.1 起 `@deepseek-ai/dsh-skill-office` **只注册 `office`**；`dsh-tool-office` 默认 `activationSkills` 收窄为 `[office]` |
| Node pin 旧版本 | 0.2.3-alpha.2 起 `engines.node` 提到 **`^24.22.3 || >=26.13.1`**；同步 dev / 容器 / CI |
| 以为 `workspace-write` 边界固定原项目 | rc.5 起是 **Session 当前工作目录**（随 `setWorkingDirectory` 移动）；扩权用 `additionalWritableRoots` |
| 写死 `web.searchProvider: deepseek-search-api` | rc.5 起 base 不固定该键；DeepSeek 路由走 `deepseek-official` provider |
| SDK prompt 仍报 `timeZone: unavailable` | 0.2.3-alpha.1 起用传入的 `timeZone`。见 `10` §8 |
| 从 compaction marker 视图数据读 `summary` | 0.2.3-alpha.1 起字段移除；读 **`compaction/summary`** 事件 |
| 用 `seed` 之外的字段表达 fork 来源 | 0.2.3-alpha.1 起新增 **`CreateAgentOptions.parentSource: { sessionId, endSeq }`**；短父历史报 `SESSION_FORK_PREFIX_NOT_PERSISTED` |
| 进程内子代理初始任务按 `user` 来源处理 | rc.4 起 source 为 `agent-message` relay；模型选择读 `allowedRoutes()` |

| 仍调已删注册面 `register(tool,{when})` / `resolve()` / `executable()` / `definitions()` / `schemas()` | alpha.3 起**删除**；per-Agent 可见集用 `AgentToolRegistry.set(agent, names)`，整步捕获用 `ToolStep.capture(ctx.tools, agent)`；说明走 `guidance`。见 `03c` §7 |
| 仍挂 `@deepseek-ai/dsh-tool-executor-*` / 调 `setExecutor()` / 实现 `ToolExecutor` | alpha.3 起删除；改根注册表 `dsh-tool-registry-native` / `-ptc`（行 `tool-registry-*`，字段不变），经 `ctx.tools.setRoot()` 选中，`execute()` 由 `ctx.tools.execute()` 调度。见 `03c` §9 |
| 用 `exec.parent` 当 token 比较 / 作 map key / 传给嵌套调用 | alpha.4 起 `parent` 为对象 **`ToolCallParent { token, environment }`**（0.3.0 起字段改名 `host`）；读 token 用 `exec.parent?.token`，构造嵌套调用传 `{ token: exec.token, environment: exec.environment }` |
| 组合行仍写 `@deepseek-ai/dsh-session` 或从其导入类值/已迁导出 | alpha.4 起 `dsh-session` 仅接口/类型（无插件、无默认导出）：行改名 `@deepseek-ai/dsh-session-store`（id `session` 保留）；类值（`Session.fromData` / `instanceof` / `ctx.plugin(SessionStore)`）与 `SessionPreparation*` / `appendPluginRecord` / `foldSurface` / `canonicalHeader` / `validateSessionLog` 等从 `dsh-session-store` 导入，类型留 `dsh-session` |
| 直接 `Session.create` / `fromRestore` / `SessionStore.create/prepare/fork` 建会话 | alpha.4 起删除；先经 **`ctx.sessionData.create/open`** 建 data，再 `prepare`+`flush`+`enter`/`announce`；fork 用 `readonlyView().fork(childId, {at})`（`at` 必填）。见 `08b` 迁移行 |
| 空 seed `[]` 期望 seq 0 有 `session/end-seed` | alpha.4 起空 seed 与省略 seed 相同（日志空、后续 seq 左移一位），权限预设按新会话记 `defaultPreset`；非空 seed / 恢复 / fork（`isSeeded`）仍写标记 |
| custom headless 直接挂 runner 按 `--session-id` 续会话 | alpha.3 起须挂 agent preset registry：随附模板已有 `agent-preset-registry` 行（`disabled: false`）；自带 base 的组合加包 `@deepseek-ai/dsh-agent-preset-registry` 并插入行 |
| `persistence-sqlite` 仍写 `frameEvents` | alpha.3 起一行一事件，删该键；schema v1→v3 首次打开升级（约 4s/100MB，升级后约 2.5×）；`recovery` 默认 `replace`。先备份 `sessions.sqlite*` |
| 按 `Time sampled…` 前缀匹配 time-context 正文 | alpha.3 起正文包在 `<system-reminder>` 帧内；按 `source.kind` 识别，读 `source.sections[0].text`（无帧）。详见 `11-cookbook.md` §8 邻域 |
| 监听/发 `feedback/committed` 或冷读写 | alpha.4 起删除；`messageFeedback/*` 必解析到活 Session（`sessionId` 不变，list 会 resume）；须挂 session-controller + `sessionProjections` |
| 把工具参数坏 JSON 当 `MALFORMED_RESPONSE` | alpha.3 起改报 **`INVALID_TOOL_ARGUMENTS`**（LLM 错误 finish 与失败轮 `turn/end`），默认重试策略会重试；`MALFORMED_RESPONSE` 只剩流/协议违规。详见 `05b` §6 |
| pi-ai 仍用已删模型 ID / 期望 413 为 `INVALID_REQUEST` | alpha.4 起 pi-ai 1.8.0：删 310 ID、容量下调、端点迁移；413 改报 `CONTEXT_WINDOW_EXCEEDED`。见 `05b` §8 |
| `tool-fs` 行靠 `applyPatch: false` 默认关 `apply_patch` | alpha.3 起未设置 `applyPatch` 时跟随解析后的 `edit`；关它须显式 `applyPatch: false`，`edit:false` 时要保留它须写 `true` |
| profile 副本顶替 bundle 插入行 | alpha.3 起 bundle 以 `dependencies` 声明的包加载 bundle 那份；换实现须禁用行 `id` 并按路径插入。见 `07` §5 |
| 组合里单挂 `@deepseek-ai/dsh-tool-cordis/host` 行 | alpha.3 起 `/host` 入口删除；Host 提供方由 `@deepseek-ai/dsh-cordis-host-runner` 注册，删旧行即可。SDK 组合关工具禁 `tool-cordis` 行、关注册表再禁 runner 行 |
| 仍写 `workspace-changes.timeoutMs` 默认 30000 或等变更卡必出 | alpha.3 起默认 3000：超时即本回合无变更记录/卡。explicit 值保留 |
| 按监听器错误类型 catch `ctx.emit()` / 指望首错饿死后续 | cordis 4.2.0-alpha.2 起跑完所有再抛单个 `AggregateError`（遍历 `.errors`）；分发中已注销者跳过。见 `06b` §6 |
| 自定义保留状态 PTC provider 靠 `release()` 成功自动补重置提醒 | alpha.4 起须在环境永久不可用时调基类 **`reportStateLoss(owner)`**（传 `run` 的确切 `stateOwner`）发 `ptc-runtime/state-lost`，注册表据此补提醒。详见 `03d` §1 |
| 仍调 `office_render` / `office_convert` / `office_recalculate` 或 patch 行 `tool-office` | alpha.3 起包改名 `@deepseek-ai/dsh-tool-document`（行 `tool-document`），工具改名 `document_*`；allowlist/guard/hook 同步改名，旧行不再解析 |

> UI / CUA / Client-only 的变更按设计决策只进 `13-upgrade-guides.md` 与 `14-workflow-and-scope.md` 的边界摘要。
