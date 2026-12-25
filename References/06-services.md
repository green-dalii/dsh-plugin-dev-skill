# 06 · 服务与依赖

> 精简提炼自 develop/framework/service、develop/framework/events、reference/cordis-primer、reference/defensive-patterns。API 与分发模式以本地 SDK 类型（cordis **4.2.2-alpha.3** + `@deepseek-ai/*` **0.4.0-alpha.1**）为准。**0.3.0 起创建 Agent 的服务是 `ctx.agents`（`@deepseek-ai/dsh-agent`），驱动包 `dsh-agent-loop` 只注册工厂**——见 `02b-agent-lifecycle.md`。逐版本变化见 `References/00-INDEX.md`。

本文覆盖服务与依赖模型（§1-§5）、实践规则（§8）与 0.3.0-rc.3 的两处服务面变化（§9）。事件系统与 Harness 常用事件速览见 06b-events.md。

> 本文件保留拆分前的章节编号：§6「事件系统」与 §7「Harness 常用事件速览」在 `06b-events.md`，故本文件从 §5 直接跳到 §8「实践规则」。

## 1. 服务是什么

服务是插件向其他插件公开的**具名能力**，挂在 `ctx` 上：`ctx.tools`、`ctx.llm`、`ctx.agents` 都是服务。任何插件都可以提供服务，供其他插件使用。消费方只指定能力名（如 `'tools'`），不导入提供方 → 配置可以替换提供方而不改消费方。

> 服务名、公开方法和源码位置由仓库自动生成到各子系统页面的 `cordis-surface` 区块；不要另维护一份静态清单。

## 2. 使用服务（消费方）

```ts
export const inject = ['tools']          // 必需依赖；也支持 { tools: 拦截配置 } 对象形式

export function apply(ctx: Context) {
  ctx.tools.register(/* ... */)          // apply 时保证就绪
}
```

框架保证：`apply` 执行时，`inject` 声明的服务全部就绪；否则插件等待（PENDING，合法状态）。

**可选依赖**：不写 `inject`，使用时 `ctx.get('service')` 探测：

```ts
export function apply(ctx: Context) {
  const metrics = ctx.get('metrics')     // strict 默认 true：只返回提供方 fiber ACTIVE 的实现
  metrics?.record('plugin_loaded', 1)    // undefined 时插件仍运行
}
```

**关联服务键名（cordis 4.2.2-alpha.3 起）**：`inject`、`ctx.get/set/provide/isolate/intercept` 里写 `remote:goals`、`connection:authentication`、`uiSession:sessionStatus` 这类带 `:` 的键（旧 `.` 仍被静默规范化兼容）；**属性访问保持点号**（`ctx.remote.goals`）。`Service.tracker.associate` 自定义关联子服务的键是 `<associate>:<prop>`。细节见 `09b`。

## 3. 提供服务（提供方）

### 用 Service 基类

```ts
import { Service, type Context } from '@deepseek-ai/cordis'

export default class MetricsService extends Service {
  static inject = ['llm']                // 服务也可以依赖其他服务

  constructor(ctx: Context) {
    super(ctx, 'metrics')                // 'metrics' 即服务名；构造即注册
  }

  record(event: string, value: number) { /* ... */ }
}
```

### 轻量替代：`ctx.provide`

不需要类时可直接注册（`ctx.provide` 的 public 重载只有 `(name, value?)`，第三个参数 `check` 只在运行时存在）：

```ts
// 可用性谓词是「已注册但暂时不可用」的中间态；它不在 ctx.provide 的类型重载里，走 ctx.reflect.provide
ctx.reflect.provide('metrics', { record: (e: string, v: number) => { /* ... */ } }, () => ready)
```

### 类型声明（声明合并）

```ts
declare module '@deepseek-ai/cordis' {
  interface Context {
    metrics: MetricsService
  }
}
```

运行时：`super(ctx, 'metrics')` 以名称注册实例（`ctx.reflect.provide()` 的 effect，卸载提供方即移除服务）；编译时：声明合并让 `ctx.metrics` 有类型（不生成代码，仅类型安全）。

### 加载服务

`Service` 子类本身就是插件（类形态，`Plugin.Constructor`），用 `ctx.plugin(MyService)` 挂载。可选的 `static provide` 声明服务名，供 loader 与工具链读取。

## 4. 依赖的行为语义

1. **必需 vs 可选**：`inject` = 硬依赖；缺失时插件保持 PENDING（合法状态，不崩溃、不半运行）。
2. **依赖跟踪是持续性的**：运行期间必需服务消失 → 依赖插件自动 dispose；服务恢复 → 自动重载。防止消费方持有对不可用服务的引用。
3. **命名空间**：服务名共用扁平空间；`tools`、`llm` 已被占用，自有服务名加辨识度前缀（如 `metrics`、`myCap`）。服务隔离（§5）后同名服务按 scope 分别解析。

## 5. 服务隔离

同一服务名可有多个实例，不同插件组看到不同实例：

```yaml
- id: group-a
  name: '@deepseek-ai/cordis-plugin-group'
  group: true
  isolate:
    shell: true
  config:
    - name: '@deepseek-ai/dsh-bash-local'
      config: { timeoutMs: 5000 }
    - name: './src/plugin-a.ts'
- id: group-b
  name: '@deepseek-ai/cordis-plugin-group'
  group: true
  isolate:
    shell: true
  config:
    - name: '@deepseek-ai/dsh-bash-local'
      config: { timeoutMs: 60000 }
    - name: './src/plugin-b.ts'
```

代码中对应 `ctx.isolate(name, label?)`：`label` 是不透明 symbol，同 label 两次调用加入同一 scope；不传则新建独立 scope。

## 8. 实践规则

- 拦截和策略优先用事件；直接能力调用优先用服务方法。
- 每个注册都应有对应 disposer：`ctx.effect()` 返回一个，或使用 Cordis 自动处理的 API。
- 事件监听器也是 effect：`ctx.on()` 注册的监听器随插件卸载自动移除。
- 清理只发信号不等待会留下孤儿进程：dispose 必须**达到完全停稳**（await 到工作真正结束），而不是只请求停止。
- **0.2.3-alpha.2 seam 迁移**：`ctx.sessionQuery.inspectSession(sessionId, read, signal?)` 已移除（类型调用编译失败、无类型运行时 reject）；改用 `using observation = await ctx.sessionQuery.observeSession(sessionId, { signal })`，再读 `observation.projections?.values[key]`——live 与冷会话都算到日志末尾，无需 attach/resume；非 wire 状态一律经其属主服务读取（应同时登记 `12b-migration-errors.md` 迁移表）。同理 `ctx.subagentModelSelection.allowedRoutes()` 每次调用现算，服务不再注入 `sessions` / `sessionProjections`。

## 9. 服务 API 的新面（0.3.0-rc.3）

### 人工提问：Host 侧阻塞超时

`ctx.userQuestions`（`@deepseek-ai/dsh-user-questions`）的 `ask()` 在 0.3.0-rc.3 起支持**阻塞超时**——不是「等多久」，是「到点就自己判负」：

```ts
const answer = await ctx.userQuestions.ask({
  questions: [{ id: 'q1', question: '…' }],
  agent,                 // 可选：必须是注册表里的**活实例**，否则 CALLER_NOT_LIVE
  signal: exec.signal,
  timeoutMs: 60_000,     // Host 侧阻塞超时；不传 = 无限等待
})
```

- `timeoutMs` 与 `wait`（前台等待窗）**互斥**：请求类型 `AskUserQuestionRequest` 由 interface 改成 **union**（`wait` 与 `timeoutMs` 二选一），`AskUserQuestionRequestEvent` 同样改成 union。
- 超时抛 `UserQuestionError` code **`ASK_TIMED_OUT`**（即使应答方无视取消，Host 侧竞速仍生效）；`timeoutMs` 不是 1 ~ 2_147_483_647 的安全整数则抛 **`BAD_TIMEOUT`**；无应答方仍是 **`NO_PROVIDER`**。
- 倒计时由 **Host** 持有，**观察它不会暂停计时**：`watchTimeout(agent, id, signal)` 是流式远端方法，产出 `QuestionTimeoutEvent`（`{ remainingMs }` 或 `{ held: true }`）；`holdTimeout(agent, id)` **永久停用**该次超时但保留问题可答，返回布尔。
- `id` 是 Host 发的 `QuestionTimeoutId`（品牌化字符串），随转发给应答方的问题一起到达；只有**属主 Agent** 能观察或停用它。
- 超时关闭的问题**不进 Session 投影**。

### 应用预览：覆盖层来源注册表

`ctx.appCastOverlays`（0.3.0-rc.3 新增，由 `@deepseek-ai/dsh-app-cast` 提供）登记「谁在预览画面上画什么」：

```ts
const dispose = ctx.appCastOverlays.register({
  key: 'my-overlay',                       // 每个 key 只有一个属主
  watch(target, changed) {                 // target = { sessionId, windowId, documentId }
    changed({ data: { label: 'x' }, rect: { x: 0, y: 0, width: 10, height: 10 } })
    return () => { /* 取消订阅 */ }
  },
})
```

`changed(overlay | undefined)` 上报当前覆盖层与变化（含纯几何更新）；返回的 disposer **只撤自己**这一份来源与它的订阅。客户端侧对应 `app-cast.overlay` Slot。

---

## 官方文档链接

> 本文为精简提炼，官方文档更新时请从以下 URL 获取新内容并修订本文：

- **服务与依赖**：https://deepseek-harness.github.io/deepseek-harness/develop/framework/service
- **事件系统**：https://deepseek-harness.github.io/deepseek-harness/develop/framework/events
- **事件词表与分发语义**（文档站）：https://deepseek-harness.github.io/deepseek-harness/reference/cordis-api/events （上游已于 2026-12-13 退役 `docs/event-producer-consumer*.md` 生成清单，改由 `docs/cordis-api/events.md` 与各子系统页面的 `cordis-surface` 区块承担）
- **Cordis API：Events**：https://deepseek-harness.github.io/deepseek-harness/reference/cordis-api/events
- **Cordis API：Service**：https://deepseek-harness.github.io/deepseek-harness/reference/cordis-api/service
- **防御性模式**（仓库文档目录，未发布到文档站）：https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/defensive-patterns
- **Cordis 教程 3：服务**：https://deepseek-harness.github.io/deepseek-harness/develop/cordis-tutorial/03-services
- **Cordis 教程 4：事件**：https://deepseek-harness.github.io/deepseek-harness/develop/cordis-tutorial/04-events
