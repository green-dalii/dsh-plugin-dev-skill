# 02b · Agent 生命周期：`ctx.agents` 创建、恢复与销毁

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本篇覆盖 0.3.0 起「Agent 创建统一走 `ctx.agents`」的全部契约。插件形态见 `02-plugin-basics.md`；会话与状态层见 `08d-session-state-and-scopes.md`；迁移对照见 `12c-migration-errors.md`。

## 1. 0.3.0 撤掉了什么

0.2.3-alpha.4 之前，创建 Agent 有两条路：直接调 `ctx.agentLoop` 的工厂方法，或在 `agent-loop` 配置里写**声明式 `agents:` 数组**。0.3.0 起两条都退役：

| 旧接口 / 旧配置 | 0.3.0 现状 |
|---|---|
| `ctx.agentLoop.createAgent(ownerCtx, options)` | 私有；改 `ownerCtx.agents.create(options)` |
| `ctx.agentLoop.resume(ownerCtx, options)` | 私有；改 `ownerCtx.agents.resume(options)` |
| `ctx.agentLoop.createFromData(ownerCtx, data, options)` | 私有；改 `ownerCtx.agents.createFromData(data, options)` |
| `ctx.agentLoop.create(id, options?, meta?)` | **保留**：返回 `ctx.agents.create()` 造出的 `Agent` |
| `agent-loop` 配置的 `agents:` 数组 | **不再生效**：保留为 deprecated 忽略项（非空数组每次加载告警一次，空数组/假值静默） |
| `agent-loop/config-start-failed` 事件 | **删除**；改处理 `ctx.agents.create()` / `resume()` 的 reject |
| `CONFIGURED_AGENT_IDENTITIES_KEY` / `LauncherAgentIdentity` / `ConfiguredAgentIdentities` / `ctx.configuredAgentIdentities` | **删除** |

声明式 `agents:` 的替代品是一个**应用插件**：自己 `ctx.provide` 出 `agents` 与 `agentLoop`，再显式调 `ctx.agents.create()` / `resume()`。

## 2. `ctx.agents` 服务

`ctx.agents` 由 **`@deepseek-ai/dsh-agent`** 提供（与 `dsh-session-projection` 一起挂）；真正造 Agent 的是驱动包 **`@deepseek-ai/dsh-agent-loop`**，它把工厂注册到 `ctx.agents` 上。**消费者只依赖 `dsh-agent`，不 import 驱动包**——驱动可换。

```ts
// 新建：sessionId 唯一确定身份；agentOptions 给 provider/model 路由
const handle = await ctx.agents.create({
  sessionId,
  agentOptions: { provider: 'deepseek', model: 'deepseek-chat' },
  meta: { cwd },            // 可选：工作目录等 Session 头元数据
  setup: (agentCtx, agent) => { /* 发布前组合该 Agent 的私有世界 */ },
})
```

- `ctx.agents.resume({ resumeSessionId, agentOptions, setup })` —— 恢复持久化会话并在其上重建 Agent。
- `ctx.agents.createFromData(data, { agentOptions, setup, signal })` —— 在调用方从 `ctx.sessionData` 拿到、且尚未被任何 Session 构造过的**可写 data** 上建 Agent；**注册表从调用那一刻起接管该 data**，失败与拆卸时由它关闭；始终宣告 `startup`。**0.4.0-alpha.1 起 `mode` 已从类型删除**：运行时仅兼容 `mode: 'create'`，传 `mode: 'restore'` 会先关闭 data 再抛 `AGENT_INVALID_OPTIONS`；恢复已存储 Session 只能用 `resume()`。
- `ctx.agents.get(id)` 返回**裸 `Agent`**；`ctx.agents.list()` 列活体 Agent。**`AgentHandle` 只发给创建者**——它是唯一能拆掉这个 Agent 的能力凭证（`handle.agent` 是裸 `Agent`，`handle.dispose()` 是拆除）。
- `handle.dispose()`：停循环、注销、移除会话、解开作用域。
- `seed` / `parentSource` / `inheritedEventCount` / `meta.isSeeded` 已不由 `ctx.agents.create()` 接收：`create()` 只造空 Session（传了会在调用工厂前抛 `AGENT_INVALID_OPTIONS`），`sessionId` 也可省略（注册表生成 UUID）。导入或 fork 历史：先 `ctx.sessionData.create(sessionId, meta, { seed, signal })`，或 `parent.session.readonlyView().fork(childId, { at, meta, signal })`，再把可写 data 交给 `createFromData()`。
- **`AgentFactory.start(ownerCtx, request: AgentStartRequest)`（0.4.0-alpha.1 起）**：驱动包实现 `start`，按 `request.kind` 处理 `'create'`（`sessionId` + 可选 `meta`）、`'data'`（接管 `request.data`）、`'resume'`（`sessionId`）；工厂不再有 `createAgent` / `createFromData` / `resume` 三个方法。

### 驱动 Agent

```ts
handle.agent.followup({ content: [{ type: 'text', text: '…' }], source: { kind: 'user' } })
handle.agent.steer({ content: [{ type: 'text', text: '…' }], source: { kind: 'my-plugin' } })
handle.agent.inject({ content: [{ type: 'text', text: '…' }] })   // 不唤醒，下一步生效
handle.agent.cancel(cause)                                        // 默认清空收件箱；cancel(cause, { keepInbox: true }) 保留
handle.agent.whenIdle()                                            // 整个 Agent 静默后 resolve
```

`agent.model` 提供 `current()`（脱离副本：待用选择 → 最近一次请求的选择 → 活体 `agent.options`；没有来源同时给出 provider 与 model 时返回 `undefined`）与 `select({ provider, model, reasoningEffort? })`（赋值**完整**选择；省略 effort 用适配器默认，不继承旧值）。

### 每 Agent 作用域

`agent.ctx` 是该 Agent 的**私有作用域上下文**：经它注册的工具、提示词 section、变量、事件监听、限制**只对该 Agent 生效**，随 Agent 一起解开。Agent preset 就是靠它给某个会话一套不同能力集。

进程内的**发起者归属**用 `ctx.agents.withInitiator(agent, fn)` / `withoutInitiator()`；它只是**进程内归属**，跨 worker / 进程 / 队列 / 重启必须显式携带身份。

## 3. 事件

`agent/*` 事件词表在 `dsh-agent`，不依赖驱动包：`agent/created`、`agent/disposed`、`agent/status`、`agent/paused`、`agent/resumed`、`agent/pre-step`（可拒绝一步或替换入站消息）、`agent/request-finish`（每次模型请求尝试结束后决定是否重试）、`agent/turn-stopping`、`agent/error`（`{ agent, turn, step, error }`）、`agent/assistant-stream`（进程内一次 Assistant 尝试的 start/chunk/end 帧）、`agent/inbox/{inserted,claimed,discarded}`。

**`agent/request-error` 已删除（0.4.0-alpha.1）**：改听 `agent/request-finish`——每次尝试结束都派发，先检查 `reason.kind`（`error`/`aborted` 时带 `reason.failure`）；payload 的 `provider` 改名 `config`，动作 `RequestFinishAction = { kind: 'retry'; beforeResend?: () => Promise<void> } | undefined`。

> ⚠️ **`agent/request` 已弃用**：保留给存量监听者，**不要新增监听**。provider / model / effort 在步骤准备期即固定；监听者必须原样保留三者（包括「没有 effort」这种情形）。其余按请求覆写的控制项**没有替代 API**。

`agent/created` 的 `source` 取 `startup` / `resume` / `clear` / `compact` 四值。创建期监听者**不得** `await agent.whenIdle()` 或等待自己的 owner 拆卸——那些操作要等创建结束。

## 4. 固定身份 Agent 的写法

声明式配置最常见的用途是「一个固定身份：首次用时创建，之后恢复」。0.3.0 下由应用插件显式做：

```ts
try {
  handle = await ctx.agents.resume({ resumeSessionId: FIXED_ID, agentOptions })
} catch (err) {
  if (!(err instanceof SessionPersistenceNotFoundError)) throw err
  handle = await ctx.agents.create({ sessionId: FIXED_ID, agentOptions, meta: { cwd } })
}
ctx.effect(() => handle.dispose())   // 拆卸绑到插件生命周期
```

`SessionPersistenceNotFoundError` 来自 `@deepseek-ai/dsh-session-persistence`。**只对该错误创建**，其他错误照抛。

## 5. Agent preset 会写进会话日志

一个**未记录 preset** 的 Session（来自 SDK / ACP / headless profile 或导入器）在 **Web / Desktop profile 里发第一条消息前**，日志会被追加一条 `agent-preset/selected`，此后该 Session 一直沿用这个 preset；在那之前，composer 显示 preset 选择器，`agentPresets/select` 接受该 Session 而不是回 `agent-preset/locked`。

因此：**headless 一次性运行器拒绝接管记录了 preset 的 Session**（报 `session "<id>" runs under agent preset "<preset>"`）。想让 `dsh --profile headless --session-id <id>` 继续接管，就不要在 GUI 里给这个会话发过消息（**打开**不写日志）。

> 每-Agent 工具提供方要注意：preset 变化把活体 Agent 移入新 preset 时，`agent-preset/selected` 是重算该 Agent 可见工具集的触发点之一——见 `03c-tools-pipeline.md` §7。

---

## 官方文档链接

- **Agent 子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/core
- **插件与生命周期**：https://deepseek-harness.github.io/deepseek-harness/develop/framework
