# 08d · Session 状态层与作用域：State Map、投影读取、`dsh-scope`

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本篇覆盖 0.3.0 起「注册状态搬到 `ctx.sessionData`」的契约。Session 三包分工见 `01-dsh-architecture.md`；Agent 创建见 `02b-agent-lifecycle.md`；工具作用域见 `03c-tools-pipeline.md`。

## 1. 状态注册从投影注册表搬进 `ctx.sessionData`

0.3.0 前，注册一个 Session 状态要走 `ctx.sessionProjections.register({ key, init, apply })`，读取走 `evaluateState` / `stateOf`。0.3.0 起：

- **注册**：`ctx.sessionData.register(definition)` —— 装在调用方 fiber 上，返回**注册的 effect disposer**；这个 disposer **同时可 await 成 `SessionStateHandle`**（`stateOf(subject)`、`readerFor(subject)`、`dispose()`）。`stateOf` 的 subject 可以是 `Session` 或 `ReadonlySessionData`。
- **读取**：`data.getState(key)` → `{ value, meta, error? } | undefined`；`data.getStates(keys?)` → `{ asOfSeq, states, meta, error? }`（`keys` 可以是数组或 `Set`；空日志的 `asOfSeq` 是 `-1`）。
- **`evaluateState` 删除**，无替代。
- `meta` 固定四个字段：`seq`（该状态折算到的水位）、`stateVersion`（持久化格式版本，无则 `undefined`）、`registered`（当前是否仍注册）、`error`（该键是否已停摆）。

`SessionStateDefinition<K, S>` = `{ key, init, apply }`；`SessionStateRegistration` 可另加 `stateVersion`（非负整数，否则 `register` 同步抛错）与 `stateSchema`（持久化形式，投影缓存存、读时还原）。`apply` 对不改变状态的事件应**原样返回 `state`**；返回值按引用共享且**不冻结**，不要就地改。

```ts
const countTurns: SessionStateDefinition<'turnCount', number> = {
  key: 'turnCount',
  init: () => 0,
  apply: (count, event) => event.type === 'turn/start' ? count + 1 : count,
}
const handle = await ctx.sessionData.register(countTurns)
const turns = handle.stateOf(session.readonlyView())
```

### 停摆的键

某键的 `apply` 抛错时，该键**停在已接受的前缀**（状态与水位冻结在最后一个成功事件），后续事件不再进入它；**其他键照常推进**。驱动侧对该键告警一次（`session "<id>" state "<key>" stopped at seq <n>: <error>`）。释放后的键仍可读，`registered: false`，直到有人从 `init` 重新注册。

### 内核状态

Session Store 在 `sessionData` 上注册三个内核状态定义：`requestHeaderStateDefinition`、`requestContextStateDefinition`、`toolHistoryStateDefinition`；`Session.requestHeader()` / `requestContext()` / `toolHistory()` 按键读它们。Store 卸载后创建的 Session，`requestHeader()` 与 `requestContext()` 返回 `undefined`，`toolHistory()` 抛 **`SESSION_STATE_UNREGISTERED`**。

> 投影注册表 `ctx.sessionProjections` 现在**注入 `sessionData`**，没有提供方就不激活。`register(definition)` 在同一 effect 内把状态注册到 `ctx.sessionData`。**必须先挂 `sessionData` 提供方，再挂 `dsh-session-projection`**（官方 bundle 已按此顺序挂）。

## 2. 投影读取的新形态

| 读法 | 语义 |
|---|---|
| `ctx.sessionProjections.getProjections(subject, keys?)` | 热读：折算日志得出视图。`snapshot` / `snapshotData` 已弃用，转发到它 |
| `ctx.sessionProjections.getProjectionsFromCache(header, keys?, options?)` | 零 I/O 读：从存储行解码。`options.acceptLowerFormatVersion: true` 才接受**低版本**格式记录，高版本永不提供 |

`ProjectionSnapshot` 多两个字段：`meta`（`Record<key, SessionStateMeta>`，含 host-only 键）与 `error?`（`values` 里第一个停摆键抛出的值；host-only 键的停摆只在 `meta` 里）。**需要「任一键失败就整体失败」的旧行为，要自己把 `error` 重抛**：

```ts
const snapshot = ctx.sessionProjections.getProjections(session)
if ('error' in snapshot) throw snapshot.error
```

只服务部分结果的读法看 `snapshot.meta[key].error`；**缓存读永远不报停摆**（存储行里没有停摆信息）。

### 投影帧

`ctx.sessionProjections` 对每个事件驱动两遍：`ctx.sessionData` 先折算全部注册状态，视图遍再比较并派生视图。三个可观察结果：

- 之前抢读（更早的 `session/event` 监听者先调 `stateOf`/`snapshot`/`getStates`）**不再抑制**该事件的帧——监听者可能收到过去会被丢掉的帧。
- `onChanged` / `onEventChanged` 的 `seq` 是**值所反映的水位**。`session.append([...])` 批量追加**只发布一条**帧（批次最后一条成员的 seq + 批次最终值），不是每成员一条。
- 客户端可见单元在视图遍首次比较时，会在下一个被驱动事件上**发布一次当前视图**，即使该事件没改变它。

`ctx.sessionProjectionCache` 的读门面删除（`cachedSnapshot`、`coldSnapshot`、`cachedPredecessorTitle` 等）；保留 `checkpointRowsFor(data)` 与 `checkpointRowsForHeader(header, options?)`。`registry.checkpoint` / `restore` / `restoreFloor` / `viewCheckpoint` / `hydrate` 与 `ProjectionCheckpoint` / `ProjectionCheckpointRow` 类型**全部删除**。

需要写检查点时：`ctx.sessionData.open(id, { mode: 'write' })` → `Session.fromData(data, { mode: 'restore' })` → `data.flush()` → `cache.write(session)` → `data.close()`。

## 3. data 的构造与服务绑定

`ctx.sessionData.create(id, meta?, options?)` 造新会话的 header 与 seed；`create(header, options?)` 接受完整 header，返回**尚未被任何 Session 构造过**的可写 data；`ctx.sessionData.open(id, { mode: 'write' | 'read' })` 打开存量会话（`'read'` 返回只读快照，`persistedEventCount` 只数已存事件）。

数组实现的构造签名 0.3.0 起多一个参数：

```ts
new ArraySessionData(log, service)          // service 是创建它、并被它终身绑定的 sessionData 服务
new ReadonlyArraySessionData(log, service)
```

`ReadonlyPersistedSessionData(log, service, options?)` 同理，且**不再有 protected `ctx` 字段**（改用继承来的 `service` getter）。

服务实例随插件卸载或 `fiber.restart()` **过期**。过期后 `create` / `open` 在触碰存储前先 `assertLive(id)`，抛 `HarnessError` 代码 **`SESSION_DATA_SERVICE_UNAVAILABLE`**；`fork` 走绑定服务的 `create`，所以服务重启后**旧 data 的 fork 一律被拒**（新服务不接管旧 data）。

| 代码 | 何时抛 |
|---|---|
| `SESSION_DATA_CORRUPT` | 读打开时存下来的日志未通过 Session 校验 |
| `SESSION_DATA_READONLY` | 对只读 data 调 `append` |
| `SESSION_DATA_SERVICE_UNAVAILABLE` | 服务实例已过期；或数组 data 的 `fork`（数组实现不支持 fork） |
| `SESSION_STATE_INVALID_PERSISTED_FORM` | `register` 拒绝了不合法的持久化形式 |
| `SESSION_STATE_VERSION_CONFLICT` | 同一状态键已以另一个 `stateVersion` 注册（同步抛错） |
| `SESSION_STATE_UNREGISTERED` | 内核读的状态键在 data 的服务上未注册 |

`Session.readonlyView()`（模块增强）、`SessionStore.prepare(data, options)`（同步构造、不接管、不 flush）与 `Session.fromData(data, options)`（静态构造）**只有 import `@deepseek-ai/dsh-session-data` 才可用**——只 import `dsh-session` 的类型拿不到。

**0.4.0-alpha.1 的 data / fork 变化**：`readonlyView().fork(childId, { at, meta, signal })` 的 `at` 必须是**已存储事件**（`at >= persistedEventCount` 抛 `SessionForkError` / `INVALID_BOUNDARY`，不再夹到已存储长度）；新增 `signal`。`create` / `fork` / `open(id, { mode: 'write', signal })` 等待写句柄时取消：服务停止等待并关闭之后才返回的写句柄（关闭前同一 id 可能仍被占用；已提交历史保留）。自研 `SessionDataService.open` 写模式应在访问存储前 `signal?.throwIfAborted()`，并用 `this.waitForWriter(id, pending, signal)` 回收迟到写句柄。

## 4. `dsh-scope`：作用域注册原语

`@deepseek-ai/dsh-scope` 是**无依赖的库**，不是 `ctx.*` 服务。核心组用它实现「每 Agent 一套注册」。

```ts
import { createScope, scopeOf, scopeTarget } from '@deepseek-ai/dsh-scope'

const scope = createScope(ctx, agent)          // scope.ctx 带作用域标记
scope.ctx.on('agent/status', ({ agent, status }) => track(agent, status))
await scope.dispose()                          // 解开经 scope.ctx 做的一切注册
```

- `scopeTarget(base, key)` 造**作用域过滤事件**的载体：未打标记的监听者是全局的；打上 `key` 标记的监听者收到该 key **及其后代**的事件。`Scoped<T>` 品牌让作用域过滤事件**必须**用该载体派发（拿裸 subject 派发是编译错误）。
- 注册视图**向下继承**（子 scope 看得见祖先的层），事件准入**向上延伸**（祖先标记的监听者收得到后代的事件）；反向都不成立。
- 注册表作者用 `ScopedLayers` / `NamedEntries` / `AnonymousEntries`：一个 eager 的全局层 + 按需创建的精确作用域层；读取**不创建**层，`merge()` 沿作用域链物化插入序的具名影子层。
- ⚠️ **只有作用域感知的 API 真正隔离**：注册表必须按 `scopeOf()` 归档、事件必须经 `scopeTarget()` 派发；普通 Cordis 服务即使经作用域上下文调用也仍是全局的。
### `0.2.3-alpha.3` 迁移行（Session 数据层）

| 旧 | 新 |
|---|---|
| `dsh-tool-executor-native` / `-ptc`、`setExecutor()`、`ToolExecutor`、`register(tool,{when})`、`resolve()` | 根注册表：`dsh-tool-registry-native` / `-ptc`、`ctx.tools.setRoot(ToolRegistry)`；per-Agent 可见集 `AgentToolRegistry.set(agent, names)`；说明走定义 `guidance`（`03c` §7/§9） |
| 组合行 `@deepseek-ai/dsh-session`；`Session.create` / `fromRestore`；`SessionStore.create/prepare/fork` 旧重载 | 行名 `@deepseek-ai/dsh-session-store`（id `session`）；先 `ctx.sessionData.create(header, {seed})` / `open(id,{mode})` 建 data，再 `ctx.sessions.prepare(data,{mode})` + `await data.flush()` + `enter`/`announce`；fork 用 `readonlyView().fork(childId,{at})`（`at` 必填）；类值从 `dsh-session-store` 导入 |
| 空 seed `[]` 写 `session/end-seed` 于 seq 0 | 不写（与省略 seed 相同）；日志 seq 左移一位，权限预设按新会话记 `defaultPreset`；fork 子会话（`isSeeded`）与恢复仍写标记 |
| `exec.parent` 为 token | `exec.parent?.token` 取 token，`exec.parent.host` 为外层目标（**0.3.0 起**字段由 `environment` 改名）；构造嵌套调用传 `{ token: exec.token, host: exec.host }` |

> 上表是 0.2.3-alpha.3 的历史迁移行；**0.3.0 的对应迁移行见 `12d-migration-errors.md`**（`evaluateState` 删除、检查点方法删除、data 构造多一个 service 参数、服务过期码等）。

---

## 官方文档链接

- **Session 子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/session
- **核心子系统（`ctx.agents` / 作用域）**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/core
