# 06b · 事件系统与常用事件

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

本文覆盖 Cordis 事件系统（§6）与 Harness 常用事件速览、版本变动（§7）。服务与依赖见 06-services.md。

## 6. 事件系统

### 分发模式（5 种，模式是事件公开约定的一部分）

| 模式 | 调用 | 语义 |
|---|---|---|
| emit | `ctx.emit(name, ...args)` | 同步跑完所有监听器；同步抛错收成单个 `AggregateError`，返回的 promise 拒绝走该监听器 logger |
| parallel | `await ctx.parallel(name, ...args)` | 所有监听器并发运行并等待（返回 `Promise<void>`） |
| serial | `await ctx.serial(name, ...args)` | 按注册顺序 await；首个非 null/false/undefined 返回值胜出并终止后续 |
| bail | `ctx.bail(name, ...args)` | serial 的**同步**版，返回首个 bail 值（同步返回值，不是 promise） |
| waterfall | `ctx.waterfall(name, ...args, next)` | 环绕中间件；调用方把「最内层默认行为」放最后一个实参，分发器为每个监听器换成链式 `next` |

### 监听与触发

```ts
const off = ctx.on('event-name', (payload) => { /* ... */ })  // effect，卸载自动移除；off() 返回 boolean
ctx.once('event-name', handler)                                // 只触发一次后自注销
ctx.emit('event-name', payload)                                // 触发

ctx.on('e', h, { prepend: true })   // 排到现有监听器之前；第三参只接受 EventOptions 对象，布尔值简写已移除
ctx.on('e', h, { global: true })    // 跳过作用域过滤检查，始终接收（见下）
```

### waterfall（瀑布式事件）—— 拦截/网关模式

```ts
// 监听器必须调 next() 传给下游；不调用即短路
ctx.on('my-plugin/transform', async (_input, next) => {
  const downstream = await next()
  return downstream.trim()
})

// 调用方：最内层默认行为放最后一个实参（漏传会被当成 next 而 TypeError）
await ctx.waterfall('my-plugin/transform', input, async () => input)
```

**纪律：只观察/标注的 waterfall 监听器必须调用 `next()`**；不调用直接返回 = 有意短路（否决）。忘记 `next()` 会静默吞掉下游默认行为。

**调用方契约**：最后一个实参就是 continuation——分发器 `args.pop()` 取出它，再逐个监听器替换成链式 `next`；所以监听器**也**始终收到 `next`。

### 作用域过滤分发（scoped dispatch）

Harness 中「关于某个 agent 的活动」的事件（`agent/*`、`tools/*`、`session/*`、`system-prompt/assemble`）以该 agent 的 **scope carrier** 作为 `thisArg` 分发，监听器按注册上下文的作用域标签过滤：

- 事件签名写作 `(this: Scoped<Agent>, payload)`；分发方传 carrier：`ctx.emit(scopeTarget(agent, agent), 'agent/status', payload)`。
- 无标签监听器收到全部事件；带标签监听器（在 `agent.ctx` 上注册）只收到本 scope 及其祖先链的事件——**事件向上流动，绝不向下**。
- `ctx.on(name, listener, { global: true })` 跳过过滤检查。
- **注册表主体事件有意不过滤**（如 `tools/change`）：全局变化对所有 agent 的下一次装配都成立。
- 在 `agent.ctx` 上注册只决定 **effect 的作用域归属**；是否过滤取决于分发方是否传 carrier。

scope API 见 `@deepseek-ai/dsh-scope`：`createScope`、`scopeOf`、`scopeTarget`、`isScopeCarrier`。

### 类型安全事件

```ts
declare module '@deepseek-ai/cordis' {
  interface Events {
    'my-plugin/ready': (payload: { id: string }) => void
    'my-plugin/check': (input: string) => boolean | undefined
    'my-plugin/transform': (input: string, next: () => Promise<string>) => Promise<string>
  }
}
```

事件命名约定 `namespace/action`。Harness 事件在 `interface Events` 的 JSDoc 里用 `@mode` 标签声明模式，生成的目录会把声明与分发调用点做交叉校验。

事件类型注册：从包引入声明合并即可（`import type {} from '@deepseek-ai/dsh-tools'` 让 `'tools/result'` 及其 payload 有类型，无运行时导入）。

### 事件生产方契约（自己发事件时）

- 新增事件用 `namespace/action` 命名（如 `agent/step`、`tools/result`、`session/event`），并在声明处标 `@mode`；只按声明的模式分发（类型系统强制方法名）。
- **错误隔离（cordis 4.2.0-alpha.2 起）**：`ctx.emit()` 跑完所有监听器，同步抛错按序收成单个 `AggregateError`（`.errors` 为抛出值）；监听器返回的 promise 拒绝只记 logger，不抛分发。`parallel` 同语义。
- **中途注销不运行**：轮到前已注销（或 fiber 已卸）的监听器跳过，五种模式与 `dispatch()` 一致；`waterfall` 跳下一监听器、已移除者调 `next`。
- payload 视为只读：观察型事件不要交出可变内部状态；需持久化/跨进程的 payload 必须可无损 JSON 序列化。`emit` / `bail` 同步，别在其中做异步工作。

## 7. Harness 常用事件速览

| 事件 | 模式 | 用途 |
|---|---|---|
| `tools/pre-execute` / `tools/execute` / `tools/post-execute` | waterfall | 工具执行策略：前置决策 / 环绕分派 / 后置决策（见 `03b` §5） |
| `tools/result` | emit | 观测不可变、可无损 JSON 表示的最终结果 |
| `tools/change` | emit | **0.3.0 起**：根注册表被选择/卸载或 `setHosts` 选择/移除时触发；监听者抛错会**回滚选择**并再触发 |
| `exec-hosts/change` | emit | **0.3.0 起**：执行主机注册/注销（**无载荷**），在 `list()` / `get(handle)` 已反映变化**之后**触发；监听器失败只记日志、不回滚 |
| `tools/ptc-dispatch-log` | waterfall | PTC mode 桥接子调用的持久化内容副本 |
| `agent/created` | serial | agent 创建：按序 await 后才 resolve，抛错则创建失败并跳过后续监听器；payload 含 `source`（`SessionStartSource` 四值）与 `signal` |
| `agent/disposed` / `agent/status` / `agent/paused` / `agent/resumed` | emit | agent 生命周期、状态与暂停/恢复观测 |
| `agent/pre-step` | waterfall | 每步前拦截或替换进入该步的消息 |
| `agent/request-finish` | waterfall | 每次模型请求尝试结束后（不论成败）决定是否重试；返回 `{ kind: 'retry', beforeResend? }` 或委托 `next()`。**先判 `reason.kind`**（失败为 `error`/`aborted`，带 `reason.failure`） |
| `agent/error` | emit | 某轮某步失败：`{ agent, turn, step, error }`（`error` 原样透传） |
| `agent/assistant-stream` | emit | 进程内 assistant 流分片（payload `{ agent, frame }`，frame 为 start/chunk/end） |
| `agent/turn-stopping` | serial | 轮次停止边界；异议者用 `agent.steer()` 继续跑（数据决定结果，顺序无关） |
| `approval/request` | waterfall | 审批决策（策略可代替用户作答） |
| `llm/stream` | waterfall | 模型流分发 |
| `llm/models-updated` | emit | 0.2.1-rc.4 起：模型列表后台刷新完成 |
| `system-prompt/assemble` | waterfall | 系统提示词整体装配（作用域过滤；返回值权威）。**不携带工具数组**——输入是 sections / contexts / variables，返回的 `tools` 被忽略 |
| `plugin-manager/operation` / `-update-state` | parallel / emit | 0.2.1-rc.4 起：插件管理操作、更新状态 |
| `agent-preset/selected` | emit | preset 被记入 Session（payload 是 Session id 与 preset 名） |
| `schedule/resolve-agent` | waterfall | 0.2.2-alpha.2 起：定时任务解析执行 Agent |
| `forge/providers-changed` | parallel | 0.2.2-alpha.2 起：Forge 提供方集合变化 |
| `session/created` / `session/disposed` | emit | 会话创建 / 销毁 |
| `session/event` | emit | 持久化会话事件流：`turn/*`、`step/*`、`tool/call`、`tool/result`、`assistant/message`、`assistant/attempt`、`environment/change` 都是它的 `event.type` |
| `session/flush` | parallel | 落盘与遥测的并发刷新 |
| `agent/inbox/{inserted,claimed,discarded}` | emit | Agent 收件箱逐消息通知（插入 / 认领 / 丢弃） |
| `ptc-runtime/state-lost` | emit | 保留状态的 PTC 环境**永久不可用**；payload `{ runtime, owner }` |
| `auxiliary-model/changed` | emit | 辅助模型设置变化（无载荷） |

> **区分与会查**：`turn/*`、`step/*`、`tool/call`、`tool/result`、`compaction/*` 是**持久化的会话事件类型**，不是同名 Cordis 事件——观察它们要监听 `session/event` 并检查 `event.type`。完整签名以各子系统页面的 `cordis-surface` 区块为准（上游已退役事件清单）。

> **0.2.2-rc.5 起 `system/message` 为「段更新」**：后续事件携带 section 更新而非完整提示词，消费方须保留全部存活 system 消息；细则见 `11-cookbook.md` §8。
> **compaction marker 视图**去掉 Markdown `summary` 字段；摘要正文读 `compaction/summary` Session 事件。

### 0.2.0（对照官方矩阵）

- 移除 `agent/session-start`（并入 `agent/created`）、`settings/updated`；`agent/created` 改 **serial** 并加可选 `signal`。
- 新增 `app-boot/config-reload`、`compaction/summary-error`、`connection/request`、`deepseek-account/*`、`permission-presets/catalog-changed`、`plugin-manager/*`、`schedule/changed`、`workspace/session-*`；分发方包改名 `agent-preset-registry`。

### 0.2.1-rc.1 ~ 0.2.2-alpha.2（对照官方矩阵）

- `agent/request` 不再是公开事件（rc.1 起，仅 `agent-loop` 派发）；新增 `llm/models-updated`、`plugin-manager/*`、`schedule/resolve-agent`、`forge/providers-changed`。`session/attachment` 是 Remote 方法（非 Cordis 事件；rc.3 起载荷 `{ sessionId, attachment }`）。
- `session/event` 新增类型 `team/mode`（alpha.3）。`Session.append()` 增数组重载 `append([[type, data], ...])`（rc.3）：先提交整批再按序发布，**包装或替换它必须实现两个重载**。
- `internal/update` 监听器签名收窄（cordis 4.1.0）：`(config, noSave, next)` → **`(config, next)`**。
- Session 写入时序收紧（rc.2）：`Session.append()` / `appendPluginRecord()` 在实例进入 `SessionStore` 且 `session/created` 同步派发完成前、以及离开后**拒绝写入**；该派发期间 `ctx.agents.get(session.id)` 返回 `undefined`——写操作与 Agent 工作移到 setup 或 `agent/created`。自建 Session 走 `ctx.sessionData.create/open` + `ctx.sessions.prepare` + `flush`/`enter`/`announce`。

### 0.3.0 事件变动

- **删除**：`agent-loop/config-start-failed`（声明式 `agents:` 配置一并退役，见 `02b` §1）。
- **弃用**：`agent/request` 不再建议新增监听者——provider / model / effort 在步骤准备期即固定，监听者必须原样保留三者。替代是 `agent/request-finish`（重试）与 `agent/pre-step`（准入）。见 `02b` §3。
- **新增**：`tools/change`（根注册表选择/卸载）、`exec-hosts/change`（执行主机注册/注销，无载荷）。
- **投影帧语义变化**：批量 `session.append` **只发一帧**（末成员 seq），客户端可见单元首次多发一帧；更早的抢读不再抑制帧。详见 `08d` §2。
- **`agent/created` 的 `source`** 取 `'startup'`（新建）/ `'resume'`（恢复）/ `'clear'` / `'compact'`。

### 0.4.0-alpha.1 事件变动

- **删除 `agent/request-error`** → 改听 **`agent/request-finish`**（每次尝试结束都派发；payload `provider`→`config`、`failure`→`reason`；动作 `RequestFinishAction`）。
- **新增**：`agent/paused` / `agent/resumed`（emit，payload 带 `AgentPauseId`）、`auxiliary-model/changed`（emit，无载荷）；`session/event` 新增 `environment/change`。
- **`ctx.on`/`ctx.once` 的第三参只接受 `EventOptions` 对象**：布尔 `prepend` 简写已移除（cordis 4.2.2-alpha.3）。
- `agent/assistant-stream` 的监听器只收一个 payload `{ agent, frame }`（`this` 才是 scope carrier）。

> 本主题的官方文档链接见 `06-services.md` 末尾。
