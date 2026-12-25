# 12d · 版本迁移错误（破坏性变更对照表：0.3.0-alpha.1 ~ 0.3.0-rc.2）

> 本文件是错误自查清单的第 4 篇：**0.3.0 大版本**的破坏性变更。rc.4 ~ 0.2.3-alpha.4 见 `12c-migration-errors.md`；0.2.0 ~ 0.2.2-rc.3 见 `12b-migration-errors.md`；通用设计错误见 `12-mistakes.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> 源指南目录：`docs/upgrade-guide/v0.2.3-alpha.4/`（22 篇，对应 0.3.0-alpha.1 那次发布）、`v0.3.0-alpha.1/`、`v0.3.0-rc.1/`、`v0.3.0-rc.2/`——篇名索引见 `13-upgrade-guides.md`。

## Agent 创建与生命周期

| 错误 | 修正 |
|---|---|
| 调 `ctx.agentLoop.createAgent` / `resume` / `createFromData` | 0.3.0 起这三个方法**私有**；改 `ctx.agents.create()` / `resume()` / `createFromData()`。`ctx.agentLoop.create(id, options?, meta?)` 保留。见 `02b` §2 |
| 在 `agent-loop` 配置里写声明式 `agents:` 数组 | 0.3.0 起**不再生效**（保留为 deprecated 忽略项：非空数组每次加载告警一次，空数组/假值静默）；改由应用插件显式调 `ctx.agents.create()` / `resume()` |
| 监听 `agent-loop/config-start-failed` | 0.3.0 起事件**删除**；改处理 `ctx.agents.create()` / `resume()` 的 reject |
| 引用 `CONFIGURED_AGENT_IDENTITIES_KEY` / `LauncherAgentIdentity` / `ConfiguredAgentIdentities` / `ctx.configuredAgentIdentities` | 0.3.0 起**全部删除** |
| 未记录 preset 的 Session 用 `dsh --profile headless --session-id <id>` 续跑 | 0.3.0 起 Web/Desktop 的**首个回合前**会追加 `agent-preset/selected`，此后 headless 一次性运行器**拒绝接管**该会话（`session "<id>" runs under agent preset "<preset>"`）。GUI 里**打开**不写日志，**发消息**才写。见 `02b` §5 |
| 靠 `agent-preset/locked` 判断会话是否已开始 | 改读投影值 **`agentPresetSelectable`**；`agentPresets/select` 仍接受未记录 preset 的会话 |

## Session 状态层

| 错误 | 修正 |
|---|---|
| 调 `ctx.sessionProjections.evaluateState(def)` | 0.3.0 起**删除**；注册改 `await ctx.sessionData.register(def)`（返回值同时是 effect disposer 与 `SessionStateHandle`），读取用 `data.getState(key)` / `data.getStates(keys?)`。见 `08d` §1 |
| 用 `ctx.sessionProjections.checkpoint` / `restore` / `restoreFloor` / `viewCheckpoint` / `hydrate` / `cachedSnapshot`，或引用 `ProjectionCheckpoint` / `ProjectionCheckpointRow` | 0.3.0 起**全部删除**；改 `session.readonlyView().getStates()` 与 `ctx.sessionProjections.getProjectionsFromCache(header, keys?, options?)` |
| 用 `ctx.sessionProjectionCache.cachedSnapshot` / `coldSnapshot` / `cachedPredecessorTitle` | 0.3.0 起删除；缓存读改 `ctx.sessionProjections.getProjectionsFromCache(...)`（`acceptLowerFormatVersion: true` 才接受低版本记录） |
| 期望 `snapshot()` 在某投影单元失败时**抛出** | 0.3.0 起停摆单元不再抛出：读 `snapshot.error`（`values` 里第一个停摆键的异常）与 `snapshot.meta[key].error`，需要整体失败就自己重抛。缓存读**永不**报停摆。见 `08d` §2 |
| 按「每事件一帧」计数投影帧 | 0.3.0 起批量 `session.append([...])` **只发一帧**（末成员 seq + 批次最终值）；客户端可见单元在首次被驱动事件上多发一帧；更早的抢读**不再抑制**该事件的帧 |
| `new ArraySessionData(log)` / `new ReadonlyArraySessionData(log)` 单参构造 | 0.3.0 起必须传**绑定的 service**：`new ArraySessionData(log, service)`；子类把 `ctx` 字段换成继承来的 `service` getter |
| 服务重启后仍 fork 旧 Session 的 data | 0.3.0 起服务实例随插件卸载/`fiber.restart()` **过期**，`create`/`open`/`fork` 在触碰存储前抛 `SESSION_DATA_SERVICE_UNAVAILABLE`；新服务不接管旧 data，须用当前服务重新 `open` |
| Store 卸载后创建的 Session 上读 `requestHeader()` / `requestContext()` | 0.3.0 起返回 `undefined`；`toolHistory()` 抛 **`SESSION_STATE_UNREGISTERED`** |
| 只挂 `dsh-session-projection` 不挂 `sessionData` 提供方 | 0.3.0 起投影注册表**注入 `sessionData`**，没有提供方就不激活；必须先挂 `dsh-session-data-persisted`（或 testkit 的 `MemorySessionDataService`） |
| 读 `Session.readonlyView()` / `SessionStore.prepare(data, options)` / `Session.fromData(data, options)` 却只 import `dsh-session` | 这三个成员由 `@deepseek-ai/dsh-session-data` **模块增强**提供，必须 import 该包并声明依赖 |

## 工具与执行主机

| 错误 | 修正 |
|---|---|
| 用 `ToolDefinition.environment` / `exec.environment` / `ctx.tools.setEnvironments` | 0.3.0 起改 **`host`**（`'bound'` / `'explicit'` / `'independent'`）/ **`exec.host`** / **`ctx.tools.setHosts`**。未声明 `host` 的工具只在本地主机跑，调用指向别的主机时以 `HOST_UNSUPPORTED` 失败，**不回退**。见 `03e` §2 |
| catch `EnvironmentUnsupportedError` / `EnvironmentUnavailableError` 或比 `ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` | 0.3.0 起改 **`HostUnsupportedError`** / **`HostUnavailableError`**，代码 **`HOST_UNSUPPORTED`** / **`HOST_UNAVAILABLE`** |
| 用 `exec.parent.environment` 读外层目标 | 0.3.0 起 `ToolCallParent` 字段为 **`host`**：`exec.parent.host`；构造嵌套调用传 `{ token: exec.token, host: exec.host }` |
| 引用 `@deepseek-ai/dsh-environment` / `-local` / `-ssh` / `-ssh-config` / `dsh-tool-environment` / `dsh-client-ui-environment` / `dsh-fs-env` | 0.3.0 起整族改名 **`dsh-exec-host*`**（旧包已不存在）；服务 `ctx.execHosts` / `ctx.toolExecHosts` / `ctx.execHostOption`，事件 `exec-hosts/change`，错误码前缀 `EXEC_HOST_*` |
| 读 `workspace-root/change` 的 `data.environment` | 0.3.0 起改 **`data.host`**（`{ id, cwd }`；选本机时只报 `{ cwd }`）；投影 `workingDirectoryEnvironment` / `toolEnvironment` 改 `workingDirectoryHost` / `toolExecHost` |
| 在 SSH 执行主机上写顶层 `npmRegistry` / `downloadTimeoutMs` / `ripgrepInstallTimeoutMs` / `downloadStallTimeoutMs` | 0.3.0 起移进 **`bootstrap`** 对象：`bootstrap.ripgrep.sources`（普通基址**列表**）/ `bootstrap.ripgrep.downloadTimeoutMs` / `bootstrap.ripgrep.setupTimeoutMs` / `bootstrap.downloadStallTimeoutMs`；旧字段加载即报错 |
| 假定 SSH 执行主机用远端 `PATH` 的 node | 0.3.0 起**默认部署受管 Node 运行时**；要沿用 `PATH` 显式写 `node: node`（发现式主机写 `ssh.node: node`） |

## PTC 与子代理

| 错误 | 修正 |
|---|---|
| 自定义 `launch.bootstrapPath` 脚本按协议 **5** 部署 | 0.3.0 起协议升 **`6`**（携带 `disableNodeApi?: boolean`）；宣告协议 3/4/5 的 bootstrap 在派发程序代码**之前**被拒，报 `bootstrap protocol mismatch; upgrade launch.bootstrapPath with the host`。随宿主分发的 bootstrap 自动更新，独立分发的（自定义脚本、单独安装的 `dsh-ssh`）**必须**换成同版本产物 |
| 自研 PTC 协议实现不认 `disableNodeApi` | 0.3.0 起 `ProgramBootData` 接受可选 **`disableNodeApi?: boolean`**，并在 `ready(version)` 宣告协议 `6` |
| 想限制 PTC 程序可见的 Node API | 0.3.0 起配 **`disableNodeApi: true`**（默认 `false`）：只留 ECMAScript 内建、标准定时器、`console`、`inspect`、`Image` 与宿主绑定，拒绝 `import`/`require`。这是**表层限制不是安全隔离**；配 `executionMode: per-call` 加载即拒 |
| 用 `SubagentProvider.prepareContinuable()` / `ContinuableCreateRequest` / `ContinuableCreateSpec` | 0.3.0 起**删除**；改 `readonly continuable = true`，并用 `inheritsParentContext: true` 表达「继承父会话已完成轮次」；提供方**不能再返回自己的 seed** |
| 调 `childSessionMeta(parent, depth, isSeeded, preset)` | 0.3.0 起**去掉 `isSeeded`**；要种子的子会话在 `ctx.agents.create({ seed })` 时另给 `meta.isSeeded: true` |

## 打包、配置与依赖

| 错误 | 修正 |
|---|---|
| 仍选 `@deepseek-ai/dsh-cua-bundle` | 0.3.0-rc.2 起该 bundle **退役**；改用 `@deepseek-ai/dsh-web-app/cua.patch.yml` + 内置插件设置里的 `ui-cua.enabled`（**0.3.0-rc.3 起默认 `true`**，此前为 `false`）。已装过该 bundle 的 profile 会在下次启动时自动改写 `package.json` |
| 仍把 `@deepseek-ai/dsh-deepseek-chat-import` 当 bundle 选 | 0.3.0 起**bundle 角色移除**（包不再导出 `./cordis.patch.yml`）；`dsh-web-app` 默认挂该行，入口改到 Settings → General；要关掉就插 `- {id: deepseek-chat-import, disabled: true}` |
| 用 `DeepseekChatImportRequest.archive`（字节） | 0.3.0 起改 **`archiveFd`**（文件描述符）；导入归档上限默认从 512 MiB 提到 **5 GiB**，行上新增 **`stagingDirectory`** |
| 仍装 `@deepseek-ai/dsh-client-ui-rewind` | 0.3.0 起整包**删除**（含 `ctx.rewind`、`rewind` Remote 与撤回重做控件）；须从 `dsh.profile.bundles` / `dependencies`、`cordis.patch.yml`、`compatibility.json` 里清干净，否则启动失败 |
| 靠 `@deepseek-ai/dsh-working-directory` 注入 `Current working directory:` | 0.3.0 起该行与请求前目录校验归**新插件 `@deepseek-ai/dsh-working-directory-context`**（`dsh-base` / `dsh-sdk-minimal` 已挂）；自定义组合要**在 `dsh-working-directory` 之后**自己挂 |
| 用 `@deepseek-ai/dsh-agent-tool-presentation` 选择工具呈现 | 0.3.0 起上游明确标注 **Deprecated**，改用 `dsh-tool-registry-native` / `dsh-tool-registry-ptc` |
| pi-ai 仍用已删模型 ID | 0.3.0 起 pi-ai **1.9.0**：删 **22 个** chat 模型 ID（`qwen-token-plan`/`-cn` 各删 `glm-5`/`kimi-k2.5`/`MiniMax-M2.5`，OpenRouter 删 12 个等）、新增 55 个、8 个 OpenRouter 模型容量下调；被删 ID 的 `modelOverrides` 报缺失诊断，新 override 被拒。详见 `05b` §9 |
| 自定义图片配置按旧 pi-ai 写法 | 0.3.0 起 pi-ai 适配器会**按尺寸与字节上限缩图**并正确估算图片 token；自定义图片配置需按上游指南适配 |

> UI / CUA / Forge / Client-only 的破坏性变更（`sessionActivities` → `sessionPanelActivities`、`ForgeFailure.code` 新增 `'tool-missing'`、`ForgeViewerQuery` 新增必填字段、`app-cast` 帧率 30 → 15、Windows `USER_ACTIVE` 等）按设计决策**只进** `13-upgrade-guides.md` 与 `14-workflow-and-scope.md` 的边界摘要。
