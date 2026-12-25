> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

# 03d · PTC 模式与运行时细节（`ctx.ptcRuntime` / `run_code`）

> 工具注册、根注册表与执行主机见 `03c-tools-pipeline.md`、`03e-execution-hosts.md`；本文件收录 PTC 模式的切换方式与运行时的精确 API 事实，精简提炼而非原文转录。

## 1. PTC 模式怎么切

> ⚠️ **执行方式由选中的根注册表决定**：`dsh-tools` 的 `mode` / `maxParallelSubCalls` 配置字段**已删除**，`ctx.tools.presentAs()` **已移除**，`DSH_TOOLS_MODE` **不再读取**；随附 profile 默认 native 根，`ptc` preset 自带 `tool-registry-ptc`。

切到 PTC 执行的完整 CLI 形态（native 执行**不需要** overlay）：

```sh
dsh --profile headless --patch ./ptc.yml "task"
```

`ptc` 根下只向模型暴露 `run_code` 加生成的 SDK 提示词：**model-direct 只能写 `run_code`**，别的名字在策略流水线前以 `UNKNOWN_TOOL` 拒绝；程序内子分派（带 `parent` 对象）才能调用全部可见工具。要求带 SDK 渲染器的 `ctx.ptcRuntime`（`@deepseek-ai/dsh-ptc-runtime` 定义，Node 提供方 `@deepseek-ai/dsh-ptc-runtime-node`；实验性 Python 提供方不被 PTC 根采用）。

程序内每个可见工具都可 `await tools.<name>(args)`：成功解析为策略后的**最终规范 JSON 值**，失败以生成的 `ToolCallError` reject（只能读 `name`/`toolName`/`message`）。因此**把 `output.schema` 设计为程序化 API**：返回句柄与字段；人的解释放 `output.render`。

程序内中间值不被持久化，不受提示词上限与 spill 流水线约束，只有外层 `run_code` 的日志/结果受限。

**取消语义（0.2.1-rc.3 起）**：调用方取消正在运行的 `run_code` 时，`tool/result` 错误由 `CodeRunFailedError` / `CODE_RUN_FAILED` 改为 **`AbortError` / `ABORTED`**，内容变为 `Error: tool call aborted`；取消原因记在 `turn/end`（`data.reason.kind === 'aborted'` 时读 `data.reason.reason`）。运行时自身失败与本地取消仍是 `CODE_RUN_FAILED`，读历史结果时保留该分支。

## 2. 程序格式与跨调用状态

- `PtcRuntime.programFormat` 取值含 `'function-body' | 'repl' | 'script' | 'scoped-repl'`。**不要手写该联合类型**——从 `@deepseek-ai/dsh-ptc-runtime` 导入 `PtcProgramFormat`。
- 是否跨调用保留记忆由 `runtime.retainsState` 决定（基类返回 `false`），不要再以 `programFormat === 'repl'` 推断。保留状态的自定义 provider 必须覆写 `retainsState`，并继续实现 `release(owner)`。
- **状态丢失上报（0.2.3-alpha.3 起）**：保留状态的自定义 `PtcRuntime` 在某 owner 曾可用的环境**永久不可用**时，调基类的 `this.reportStateLoss(owner)` 一次（传 `run` 拿到的确切 `stateOwner`），发 `ptc-runtime/state-lost`（`{ runtime, owner }`）。注册表据此向该 Agent 的下一次模型请求补「环境已重置」提醒；`PtcToolRegistry.release()` 成功**不再**自动补提醒。内置 Node provider 已按此上报。重复上报同一 owner 不应重复提醒。

## 3. Node PTC：默认执行模式翻转

- `@deepseek-ai/dsh-ptc-runtime-node` 的默认 `executionMode` 由 `per-call` 改为 **`persistent-in-memory`**；配合默认 `replScoped`，实际跑的是 scoped REPL，上报格式为 `scoped-repl`。
- 每个存活 Agent 持有一个 Node 进程；顶层绑定带入后续调用；顶层 `return` 被拒绝；最后一个顶层表达式语句作为完成值；模块加载用 `await import(...)`，不要用 `require`。
- **只有省略 `executionMode` 的条目受影响**（默认 profile 的 PTC mode、直接使用 runtime 的消费者）。要保留旧行为，用 patch：`- id: ptc-runtime` / `config: { executionMode: per-call }`；**patch 会整体替换 config**，务必复制已有字段。
- ⚠️ 另一篇指南 `v0.2.2-rc.1/ptc-scoped-repl-default` 是更早的**不同**改动（对已用 `persistent-in-memory` 的条目翻转 `replScoped`），不要与本条混淆。

### 3.1 禁用 Node API（0.3.0 起）

`@deepseek-ai/dsh-ptc-runtime-node` 新增配置项 **`disableNodeApi`**（默认 `false`）。置 `true` 时，**程序可见的 API 面被限制为** ECMAScript 内建、标准定时器、`console`、`inspect`、`Image` 与宿主绑定；`import` / `require` 被拒绝，`scoped-repl` 与 `vm-script` 下禁止字符串 / Wasm 代码生成。

> ⚠️ 这是**表层限制，不是安全隔离**——OS 层收敛仍由 `sandbox` 负责。`disableNodeApi: true` 配 `executionMode: per-call` 会在**加载时**直接拒绝。

### 3.2 提权继承与 `tools:sdk`（0.4.0-alpha.1 起）

- **`run_code` 获得沙箱提权后，程序内的嵌套工具调用沿用该权限**：子调用带 `parent: { token: exec.token, host: exec.host }`，同一执行树无需二次审批（提权提示改为「approves this complete program and its nested tool calls」）；远端主机的提权只批准该主机上的绑定工具。受约束的 PTC 运行时还会从内层工具 schema 中省略规范的 `sandbox_permissions` / `justification`（`definition.parameters` 仍含、仍校验）。
- **`tools:sdk` 改为逐工具分节**：每个工具给说明、入参与 `tools.<name>: (args: …) => Promise<…>` 签名，不再是单个 `declare const tools` 接口 / `ToolArgsMap`。

## 4. Bootstrap 协议 6（0.3.0 起）

`@deepseek-ai/dsh-ptc-runtime-node` 的 `PROGRAM_PROTOCOL_VERSION` 由 `5` 升到 **`6`**，用来携带 `ProgramBootData` 新增的可选字段 **`disableNodeApi?: boolean`**。

- `ProgramWorker` 在派发程序代码**之前**拒绝宣告协议 `5` 及更早的 bootstrap，报 `bootstrap protocol mismatch; upgrade launch.bootstrapPath with the host`。
- **随宿主分发的 bootstrap 会自动更新**；**独立分发的不会**——自定义 `launch.bootstrapPath` 脚本、单独安装的 SSH 辅助可执行文件（`dsh-ssh`）必须换成同版本产物。
- 自研协议实现要在 `ProgramBootData` 上接受 `disableNodeApi?: boolean`，并在 `ready(version)` 里宣告协议 **`6`**。
- `launch.bootstrapPath` 要部署 `@deepseek-ai/dsh-ptc-runtime-node` 的 `lib/process.js` 或 `lib/persistent-process.js`。

## 5. 输出截断

- `maxOutputBytes` 只截断**展示输出**，**不中断执行**（环境初始化阶段同样适用）。`PtcRunResult.outputTruncated` 与 `error` **独立设置**；作为完成值必需的 JSON 值保持无损；溢出结果为 `output-limit`。
- `run_code` 在输出被截断时**仍返回成功**，并带 `outputTruncated: true`（`createRunCodeTool()` 已删，见 `03c` §9）。

## 6. 检查与 Host 桥接

- `inspect(result)` 对未改写的对象/数组结果展示工具的**最终渲染文本**（经输出策略之后），由 `@deepseek-ai/dsh-ptc-runtime` 的 `PtcInspectableValue` 承载。第三方 `PtcRuntime` 必须让 `.value` 就是该对象/数组、`.text` 与该未改写值对应，且**不要暴露包装器**。
- `HostMethods.invoke` 回复 `{ value: flatWire, inspection?: string }`（直接检查的引导结果就在回复里）。

## 7. MCP 图片值

- 准入的 MCP 图片块在 `type`/`mimeType`/`data` 之外新增 `attachment`。PTC 中 `{ type: 'image', attachment }` 若其 attachment 出现在最终完成值里，会变成 `Image`（与 `read_image` / CUA 截图一致）；用 `image.path` 读字节，不是 base64 `data`。被策略移除的图片块仍保留 `attachment`，但保持为 JSON。

## 8. 根注册表侧约束

- `tool-registry-ptc` 行的 `maxSubCallsPerMinute` 默认 **1024**（0.2.2-rc.3 起）：按解析后的 runtime 超时折算的每分钟子调用额度，含失败调用，用于兜住死循环；超限抛 `ToolCallLimitExceededError`；`maxParallelSubCalls` 默认 `10`。
- PTC 根只接受**声明 TypeScript 语言**的 PTC provider；用其它语言建程序入口或组装提示词会以 `ToolContextUnavailableError` / `TOOL_CONTEXT_UNAVAILABLE` 失败。
- 自定义根要带程序入口时用 `new PtcToolRegistry(ctx, { name, description?, runtime?, host?, config? })`，`mountRoot()` 选它为根；条目数只有程序工具一个，程序只能调它纳入的绑定。

---

> 精简提炼，原文入口：https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/upgrade-guide
