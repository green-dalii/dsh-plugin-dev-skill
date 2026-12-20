# 06b · 事件系统与常用事件

> SDK 基线：`@deepseek-ai/*` **0.3.0-rc.4**（cordis **4.2.1**）。

本文覆盖 Cordis 事件系统（§6）与 Harness 常用事件速览、版本变动（§7）。服务与依赖见 06-services.md。

## 6. 事件系统

### 分发模式（5 种，模式是事件公开约定的一部分）

| 模式 | 调用 | 语义 |
|---|---|---|
| emit | `ctx.emit(name, ...args)` | 同步跑完所有监听器；同步抛错收集后抛单个 `AggregateError`，返回的 promise 拒绝改走该监听器 logger（见下） |
| parallel | `await ctx.parallel(name, ...args)` | 所有监听器并发运行并等待（返回 `Promise<void>`） |
| serial | `await ctx.serial(name, ...args)` | 按注册顺序 await；首个非 null/false/undefined 返回值胜出并终止后续 |
| bail | `ctx.bail(name, ...args)` | serial 的**同步**版，返回首个 bail 值（同步返回值，不是 promise） |
| waterfall | `ctx.waterfall(name, ...args, next)` | 环绕中间件；**调用方**把「最内层默认行为」作为最后一个实参传入，分发器再为每个监听器换成链式 `next` |

### 监听与触发

```ts
const off = ctx.on('event-name', (payload) => { /* ... */ })  // effect，卸载自动移除；off() 返回 boolean
ctx.once('event-name', handler)                                // 只触发一次后自注销
ctx.emit('event-name', payload)                                // 触发

ctx.on('e', h, { prepend: true })   // 排到现有监听器之前（布尔值是该选项的简写）
ctx.on('e', h, { global: true })    // 跳过作用域过滤检查，始终接收（见下）
```

### waterfall（瀑布式事件）—— 拦截/网关模式

```ts
// 监听器必须调用 next() 传给下游；不调用即短路流水线
ctx.on('my-plugin/transform', async (_input, next) => {
  const downstream = await next()      // 调用下游
  return downstream.trim()             // 包装返回值
})

// 调用方：把「最内层默认行为」作为最后一个实参传入（不传会被当成 next 而 TypeError）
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
- 通过 `agent.ctx` 注册只决定 **effect 的作用域归属**；是否过滤取决于分发方是否传 carrier。

scope API 由 `@deepseek-ai/dsh-scope` 提供：`createScope(ctx, key)`、`scopeOf(ctx)`、`scopeTarget(base, key)`、`isScopeCarrier(value)`。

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

### 事件类型注册方式

- 从包引入声明合并即可获得事件类型：`import type {} from '@deepseek-ai/dsh-tools'` 让 `'tools/result'` 及其 payload 有类型（不产生运行时导入）。

### 事件生产方契约（自己发事件时）

- 新增事件用 `namespace/action` 命名（如 `agent/step`、`tools/result`、`session/event`），并在声明处标 `@mode`；只按声明的模式分发（类型系统强制方法名）。
- **错误隔离（cordis 4.2.0-alpha.2 起）**：`ctx.emit()` 跑完所有监听器，把同步抛错按序收成单个 `AggregateError`（`.errors` 为抛出值）；监听器返回的 promise 拒绝经其 logger 记录，不抛分发。`parallel` 同语义。
- **中途注销不运行**：轮到前已注销（或 fiber 已卸）的监听器跳过，五种模式与 `dispatch()` 一致；`waterfall` 跳下一监听器、已移除者调 `next`。
- payload 视为只读：观察型事件不要把可变内部状态直接交出去；需要持久化/跨进程的 payload 必须可无损 JSON 序列化。`emit` / `bail` 是同步的，不要在其中做异步工作。

## 7. Harness 常用事件速览

| 事件 | 模式 | 用途 |
|---|---|---|
| `tools/pre-execute` / `tools/execute` / `tools/post-execute` | waterfall | 工具执行策略：前置决策 / 环绕分派（如超时） / 后置决策（见 `03b-tools-advanced.md` §5） |
| `tools/result` | emit | 观测不可变、可无损 JSON 表示的最终结果 |
| `tools/change` | emit | **0.3.0 起**：根注册表被选择或卸载时触发；监听者抛错会**回滚选择**并再触发 |
| `exec-hosts/change` | emit | **0.3.0 起**：执行主机注册/注销（**无载荷**），在 `list()` / `get(handle)` 已反映变化**之后**触发；监听器失败只记日志、不回滚 |
| `tools/ptc-dispatch-log` | waterfall | PTC mode 桥接子调用的持久化内容副本 |
| `agent/created` | serial | agent 创建：按序 await 后才 resolve，抛错则创建失败并跳过后续监听器；payload 含 `source`（`SessionStartSource` 四值，见下）与 `signal` |
| `agent/disposed` / `agent/status` | emit | agent 生命周期与状态观测 |
| `agent/pre-step` | waterfall | 每步前拦截或替换进入该步的消息 |
| `agent/request-error` | waterfall | 单次请求失败的重试策略（返回 `{ kind: 'retry' }` 或委托 `next()`） |
| `agent/error` | emit | 某轮某步失败：`{ agent, turn, step, error }`（`error` 原样透传） |
| `agent/assistant-stream` | emit | 进程内 assistant 流分片（start/chunk/end） |
| `agent/turn-stopping` | serial | 轮次停止边界；异议者用 `agent.steer()` 继续跑（数据决定结果，顺序无关） |
| `approval/request` | waterfall | 审批决策（策略可代替用户作答） |
| `llm/stream` | waterfall | 模型流分发 |
| `llm/models-updated` | emit | 0.2.1-rc.4 起：模型列表后台刷新完成 |
| `system-prompt/assemble` | waterfall | 系统提示词整体装配（作用域过滤；返回值权威）。**不携带工具数组**——输入是 sections / contexts / variables，返回的 `tools` 被忽略 |
| `plugin-manager/operation` | parallel | 0.2.1-rc.4 起：插件管理操作进行中 |
| `plugin-manager/update-state` | emit | 0.2.1-rc.4 起：插件更新状态变化 |
| `agent-preset/selected` | emit | preset 被记入 Session（payload 是 Session id 与 preset 名） |
| `schedule/resolve-agent` | waterfall | 0.2.2-alpha.2 起：定时任务解析执行 Agent |
| `forge/providers-changed` | parallel | 0.2.2-alpha.2 起：Forge 提供方集合变化 |
| `session/created` / `session/disposed` | emit | 会话创建 / 销毁 |
| `session/event` | emit | 持久化会话事件流：`turn/*`、`step/*`、`tool/call`、`tool/result`、`assistant/message`、`assistant/attempt` 都是它的 `event.type` |
| `session/flush` | parallel | 落盘与遥测的并发刷新 |
| `agent/inbox/{inserted,claimed,discarded}` | emit | Agent 收件箱逐消息通知（插入 / 认领 / 丢弃） |
| `ptc-runtime/state-lost` | emit | 保留状态的 PTC 环境**永久不可用**；payload `{ runtime, owner }` |

> **区分与会查**：`turn/*`、`step/*`、`tool/call`、`tool/result`、`compaction/*` 是**持久化的会话事件类型**，不是同名 Cordis 事件——要观察它们时监听 `session/event` 并检查 `event.type`。完整签名与触发模式以**各子系统页面的 `cordis-surface` 区块**为准（上游已退役 `docs/event-producer-consumer*.md` 清单，事件声明改为生成进子系统页）。

> **0.2.2-rc.5 起 `system/message` 为「段更新」**：后续事件携带 section 更新而非完整提示词，消费方须保留全部存活 system 消息；细则见 `11-cookbook.md` §8。
> **compaction marker 视图**去掉 Markdown `summary` 字段；摘要正文读 `compaction/summary` Session 事件。

### 0.2.0 事件变动（对照官方矩阵）

- **移除**：`agent/session-start`（并入 `agent/created`）、`settings/updated`。
- **模式变更**：`agent/created` 由 `emit` 改为 **serial**，并新增可选 `signal`。
- **新增**：`app-boot/config-reload`、`compaction/summary-error`、`connection/request`、`deepseek-account/*`、`permission-presets/catalog-changed`、`plugin-manager/*`、`schedule/changed`、`workspace/session-activity`、`workspace/session-stop`。
- **改名**：分发方包 `agent-presets` → `agent-preset-registry`。

### 0.2.1-rc.1 ~ 0.2.2-alpha.2 事件变动（对照官方矩阵）

- **`agent/request` 不再是公开事件**（rc.1 起）：只剩 `agent-loop` 派发、`compaction-basic` 监听。**依赖它替换冻结模型调用配置的插件必须改造**——改用 `agent/request-error` 或 `llm/stream`。
- **新增**：`llm/models-updated`（emit）、`plugin-manager/operation`（parallel）、`plugin-manager/update-state`（emit）、`schedule/resolve-agent`（waterfall）、`forge/providers-changed`（parallel）。
- **`session/attachment` 是 Remote 方法（非 Cordis 事件）**（0.2.1-rc.3）：载荷由 `{ sessionId, attachmentId }` 改为 `{ sessionId, attachment }`（完整 `ImageAttachmentRef`）。
- **`session/event` 新增事件类型 `team/mode`**（alpha.3）：读 `event.type` 做穷尽分支的消费方要补上它。
- **Session 批量 append**（0.2.2-rc.3）：`Session.append()` 增加数组重载 `append([[type, data], ...])`。批量提交**先提交整批再按序发布**，观察者看到的 `session.seq` 已含完整批次。**包装或替换 `Session.append`（含测试替身）必须实现两个重载**。
- **`internal/update` 监听器签名收窄**（cordis 4.1.0）：由 `(config, noSave, next)` 改为 **`(config, next)`**。
- **Session 写入时序收紧**（rc.2）：`Session.append()` / `appendPluginRecord()` 在实例进入 `SessionStore` 且 `session/created` 同步派发完成**之前**、以及离开之后**拒绝写入**；`session/created` 派发期间 `ctx.agents.get(session.id)` 返回 `undefined`。**把写操作与 Agent 相关工作移出 `session/created` 监听器**，改到 setup 阶段或 `agent/created`。自建 Session 走 `ctx.sessionData.create/open` + `ctx.sessions.prepare(data, …)` + `flush`/`enter`/`announce`。

### 0.3.0 事件变动

- **删除**：`agent-loop/config-start-failed`（声明式 `agents:` 配置一并退役，见 `02b` §1）。
- **弃用**：`agent/request` 不再建议新增监听者——provider / model / effort 在步骤准备期即固定，监听者必须原样保留三者。替代是 `agent/request-error`（重试）与 `agent/pre-step`（准入）。见 `02b` §3。
- **新增**：`tools/change`（根注册表选择/卸载）、`exec-hosts/change`（执行主机注册/注销，无载荷）。
- **投影帧语义变化**：批量 `session.append` **只发一帧**（末成员 seq），客户端可见单元首次多发一帧；更早的抢读不再抑制帧。详见 `08d` §2。
- **`agent/created` 的 `source`** 取 `'startup'`（新建）/ `'resume'`（恢复）/ `'clear'` / `'compact'`。

> 本主题的官方文档链接见 `06-services.md` 末尾。
