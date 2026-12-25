# 03c · 工具流水线：作用域、根注册表与 PTC mode

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本文件是工具参考的第 3/3 部分，覆盖作用域与根注册表、PTC mode 自动触达、官方文档链接。
> 第 1 部分见 `03-tools.md`，第 2 部分见 `03b-tools-advanced.md`。

## 7. 作用域与根注册表（0.2.3-alpha.3 起）

`@deepseek-ai/dsh-tools` 只负责**工具注册与根选择**；模型可见工具由被选中的**根注册表（ToolRegistry）**回答，执行流水线由 `ctx.tools.execute()` 统一驱动（根注册表没有 `execute()`）。注册面如下：

- `ctx.tools.register(tool)` — 全局或调用方 agent 作用域注册（作用域注册遮蔽全局；保留名 `run_code` 冲突失败）。**`register(tool, { when })` 已删除**（见下）。
- `ctx.tools.include(source)` — 把另一注册表条目纳入调用方作用域（后加入后续可见；自身限制不约束纳入项）。
- `ctx.tools.restrict({ allow?, deny? })` — 按 agent 作用域过滤继承的全局工具；限制取交集；作用域自身注册不受限制。`deny` 可命名未提供的工具名。
- `ctx.tools.get(name, scope?)` / `getAll(scope?)` — 从**当前根**按作用域解析；无根抛 `TOOL_REGISTRY_UNAVAILABLE`。PTC 根下只返回 `run_code`。`getRegistration(name, scope?)`（0.4.0-alpha.1 起）绕过根读注册项，PTC 根下也能读程序绑定。
- `ctx.tools.setRoot(registry)` — 选择根（由根插件调用，普通工具插件不碰）。根不得 include 或读 `ctx.tools`（`INVALID_TOOL_COMPOSITION`）。
- `ctx.tools.setHosts(registry)` — 按作用域选择**执行主机注册表**（0.3.0 起，见 `03e-execution-hosts.md`）。
- `ctx.tools.execute(input)` — 驱动一批模型直调（测试/协议桥用，含单次调用）；input 含 `calls`、必填 `signal`，可选 `agent`/`toolStep`/`log`/`maxParallelToolCalls`。
- 工具名重复：一层内重复、保留的 `run_code` 名会失败。

### 执行主机：`host` 取代 `environment`（0.3.0）

工具定义与执行上下文同步改名：`ToolDefinition.environment` → **`host`**（`'bound'` / `'explicit'` / `'independent'`）、`exec.environment` → **`exec.host`**、`ctx.tools.setEnvironments` → **`ctx.tools.setHosts`**、`ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` → **`HOST_UNSUPPORTED`** / **`HOST_UNAVAILABLE`**。未声明 `host` 的工具只在本地主机跑，**绝不回退**。完整契约见 **`03e-execution-hosts.md`**。

### per-Agent 工具：每-Agent 注册表

旧 `when` 条件与步骤准入集合（`resolve()` / `ResolvedToolSet` / `ToolActivation*`）已删除。**工具能否被某 Agent 调用**改由提供方包持有的 **`AgentToolRegistry`** 决定（值导出在 `@deepseek-ai/dsh-tools/pipeline`，主入口只导出类型）：

```ts
import { AgentToolRegistry, ToolStep } from '@deepseek-ai/dsh-tools/pipeline'

const perAgent = new AgentToolRegistry()
ctx.tools.include(perAgent)              // 在提供方作用域内纳入一次（effect 自动清理）
perAgent.register(defineTool({ /* ... */ }))
// Agent 状态变化时整套替换该 Agent 的可见集（其他 Agent 不受影响）：
perAgent.set(agent, ['my_tool'])
```

- 每步用 `ToolStep.capture(ctx.tools, agent)` 捕获本步声明；步内调用只执行已声明的条目，声明后被替换/撤回的条目以 `UNKNOWN_TOOL` 失败，下一步才生效。
- `set(agent, names)` 整套替换；名须已注册（否则抛错）。无作用域视图列全部已注册工具，故 restrict 可先命名它；无 Agent 调用走该视图，需 Agent 的工具应查 `exec.agent`。
- 触发点：`agent/created`、条件输入事件、`agent-preset/selected` 与装载时为已有 Agent 补 `set()`。

### 工具说明：`guidance`

工具被当前作用域解析到时才显示的提示词段落由定义上的 **`guidance`** 承担（`register()` 在同一 effect 注册，注销即撤）：

```ts
defineTool({
  name: 'exit_plan_mode', /* ... */
  guidance: { order: '…', text: '此工具仅在 … 时可用' },
})
```

- `ToolGuidance` = `{ section?, order, text, retirement? }`；`section` 默认 `tool:<name>`，同名须同 guidance。新工具优先把说明写进 schema 描述。
- **`system-prompt/assemble` 不携带工具数组**：想按上下文增删可见工具 → 用每-Agent 注册表；想描述工具 → 写 section 或用 `guidance`。
- `exit_plan_mode` 只在 Session **首次进入 plan mode 之后**才经每-Agent 注册表对该 Agent 可见。

### 程序化调用与流水线替换

```ts
const step = ToolStep.capture(ctx.tools, agent)
await ctx.tools.execute({ calls, toolStep: step, signal })
```

- `ctx.tools` 的 `schemas()` / `definitions()` / `executable()` / `resolve()` **已删除**（无替代）；需要定义列表时读自己注册的定义或 `getAll()`。
- 流水线层（`@deepseek-ai/dsh-tools/pipeline`）：`ToolExecutionSource.get(name, scope, toolStep)` **必填**，拒绝钩子为 `reject(exec)`；`executeToolBatch(input, pipeline)` 不再收 `maxParallel`（用 `input.maxParallelToolCalls` 或默认 `DEFAULT_MAX_PARALLEL_TOOL_CALLS`=10）；`ToolNotFoundError(toolName, callable?)` 第二参列直调条目名。
- 模型直调程序绑定（PTC 根下写非 `run_code` 名）以 ``unknown tool "<name>"; tools you can call directly: run_code`` 在 `tools/pre-execute`、审批与守卫之前失败（`UNKNOWN_TOOL`）。
- 自定义调度不再走 executor 接口：直接调流水线 `prepare` / `dispatch` / `complete`。

## 8. PTC mode（原 Code Mode）

PTC 模式细节**全部在 `03d-ptc-runtime.md`**；此处只留定位：**执行方式由选中的根注册表决定**（`dsh-tools` 的 `mode` / `maxParallelSubCalls` 配置字段**已删除**，`ctx.tools.presentAs()` **已移除**，`DSH_TOOLS_MODE` **不再读取**；随附 profile 默认 native 根，`ptc` preset 自带 `tool-registry-ptc`，未指定根的 preset 才继承最近的根）。根插件见 §9。

## 9. 根注册表插件（0.2.3-alpha.3 起）

旧 executor 包与接口已删除（`dsh-tool-executor-native` / `-ptc`、`setExecutor()`、`ToolExecutor`）。执行改由 `ctx.tools.execute()` 统一调度，根只负责回答条目：

| 包 | 插件名 / 行 id | 作用 |
|---|---|---|
| `@deepseek-ai/dsh-tool-registry-native` | `native-tool-registry` / `tool-registry-native` | 原生根：每 scope 可见的工具都可直调；**0.3.0-rc.3 起**可用 `config.allow` 按名限权 |
| `@deepseek-ai/dsh-tool-registry-ptc` | `ptc-tool-registry` / `tool-registry-ptc` | PTC 根：只暴露 `run_code` 程序入口，程序内以绑定调用其余工具（需挂 `ctx.ptcRuntime` 提供方） |

- **随附 profile 都挂了根；自定义组合必须自己挂。** 根行启动时必须启用，**配置无效直接让启动失败**（无根时调用抛 `TOOL_REGISTRY_UNAVAILABLE`）。
- 切换用 patch：

```yaml
- id: tool-registry-native
  disabled: true

- id: tool-registry-ptc
  disabled: false
```

- `@deepseek-ai/dsh-agent-tool-presentation` **已移除**（0.4.0-alpha.1）：自定义 profile / preset / 插件直接声明 `tool-registry-native` 或 `tool-registry-ptc`，删 `config.mode`；用基础组合包的宿主复用已有两行（翻转 `disabled`），其他宿主用对应行替换；preset 在 `plugins` 里替换并保留条目 id；`apply` 里的 `ctx.plugin(选择器)` 与 import 一并删除（preset loader 发现不了 PTC 的 `ptcRuntime` 依赖）。
- **原生根的名称白名单（0.3.0-rc.3 起）**：`config.allow` 限定该根**能声明、能调用**的工具名——省略 = 该 scope 全部可见工具，空数组 = 一个都不给。过滤器同时作用于**直接注册到 Agent 上**的工具（不只根自己的注册表），被排除的名字以 `UNKNOWN_TOOL` 失败；列出的工具仍要它的提供方真的提供给了该 Agent 才可调用。上游内置 `chat` preset 就是这么把工具收到 `web_search` / `web_fetch` 两个的。

  ```yaml
  - id: tool-registry-native
    config:
      allow: [web_search, web_fetch]
  ```

  自定义根不受 `allow` 影响——限权是**原生根插件**的配置，不是 `ToolRegistry` 接口的一部分。
- 自定义根实现 `ToolRegistry` 接口（`register()` / `include()` / `get(name, scope?)` / `getAll(scope?)`，四个方法都返回 disposer 或条目）：

```ts
ctx.tools.setRoot(new MyRegistry())   // 或 new PtcToolRegistry(ctx, { name: 'run_code' }).mountRoot()
```

  - `describe()` 改为 `get()` / `getAll()` 在 `include()` 注册上解析；`sections` 改在选中根的 effect 内调 `ctx.systemPrompt.section()`；`execute()` 删除，由 `ctx.tools.execute()` 调度记日志。
  - 根不得 include 或读 `ctx.tools`，否则 `INVALID_TOOL_COMPOSITION`。
- 配套导出：
  - `@deepseek-ai/dsh-tools/pipeline` —— `ToolExecutionPipeline`、`executeToolBatch` 与 `NativeToolRegistry`。自定义调度器可直接调 `prepare` / `dispatch` / `complete`。**这些符号不从工具注册表入口导出。**
  - `@deepseek-ai/dsh-tool-testkit` —— 工具 fixture（**开发依赖**）。
  - `@deepseek-ai/dsh-tool-registry-ptc` —— PTC SDK 渲染器与 `CodeRunFailedError`、`CodeResetFailedError`；`PtcToolRegistry.Config` 为配置类型，构造参数为 `{ name, description?, runtime?, host?, config? }`（`host` 即条目的 `ToolDefinition.host`；插件自带的 `run_code` 声明 `'bound'`）。
  - `@deepseek-ai/dsh-tool-registry-ptc/types` —— 共享 dispatch 事件与 `ptc-mode` message-source 声明；Host 侧策略扩展用 `import type { PtcDispatchLog } from '@deepseek-ai/dsh-tool-registry-ptc'`。
  - `/run-code` 子路径、`createRunCodeTool()`、`RunCodeConfig` 已删除（改 `new PtcToolRegistry(ctx, { name, description, runtime, config }).mountRoot()` 并 `include` 进 `ctx.tools`）。
- `maxParallelSubCalls` 现在在 PTC 根配置里；`agent-loop.maxParallelToolCalls`（默认 `10`）仍在原处，**实时编辑只影响下一批**。

### 嵌套调用的 `parent`

`ToolExecutionInput.parent`（即 `ToolExecution.parent`）不再是 token 本身，而是对象 **`ToolCallParent { token, host }`**：`token` 仍是外层执行的 `ToolExecutionToken`，`host` 是外层执行准备时的目标（嵌套调用继承它，本机为 `undefined`）。**字段名 0.3.0 由 `environment` 改为 `host`**。程序调用带 `parent`，模型直调不带。

```ts
exec.parent?.token === outerToken                 // 比较 token
map.get(exec.parent.token)                        // parent 已检查则非空
parent: { token: exec.token, host: exec.host }    // 构造嵌套调用
```

---

## 官方文档链接

> 本文为精简提炼，官方文档更新时请从以下 URL 获取新内容并修订本文：

- **开发一个 Tool（教程）**：https://deepseek-harness.github.io/deepseek-harness/develop/basic/tool
- **工具编写参考（cookbook）**：https://deepseek-harness.github.io/deepseek-harness/reference/cookbook/adding-a-tool
- **工具子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/tools
- **工具执行流水线**：https://deepseek-harness.github.io/deepseek-harness/reference/tool-execution-pipeline
- **PTC 运行时（PTC mode 的 `ctx.ptcRuntime`）**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/ptc-runtime
- **后台任务（`ctx.jobs`）**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/jobs
- **扩展模式（权限门禁等钩子插件）**：https://deepseek-harness.github.io/deepseek-harness/reference/cookbook/extension-cookbook
