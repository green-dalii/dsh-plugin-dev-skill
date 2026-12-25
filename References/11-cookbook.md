# 11 · 扩展模式（Extension Cookbook）

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 精简提炼自 reference/cookbook/extension-cookbook 与 reference/subsystems/conversation。
> 代码片段省略 import 与辅助实现，不可直接复制运行——它们是模式参考。

## 1. 工具插件

工具注册在 `ctx.tools` 上。`defineTool` 是第一方工具的类型化辅助函数（见 `03-tools.md`）；`ctx.tools.register()` 也直接接受原始 JSON Schema `ToolDefinition`（MCP 来源的工具就是这样到达的）。

## 2. 钩子插件（以权限门禁为例）

钩子插件 = 在拦截点上运行的普通 Cordis 插件，不需要外部协议。“原生钩子”模式：

```ts
import type { Context } from '@deepseek-ai/cordis'
import type { PreToolDecision, ToolExecution } from '@deepseek-ai/dsh-tools'

declare function isAllowed(exec: ToolExecution): Promise<boolean>

export const name = 'permission-gate'

export function apply(ctx: Context) {
  ctx.on('tools/pre-execute', async (exec, next): Promise<PreToolDecision> => {
    if (!(await isAllowed(exec))) {
      return { kind: 'deny', reason: 'Denied by policy.' }
    }
    return next()   // 委托默认（allow）
  })
}
```

扩展点选择规则：

- 可重排的策略层 → `tools/pre-execute`（waterfall）
- 需要单调最终拒绝的不变式 → `ctx.tools.guard()`
- 包裹实际分发生命周期（超时/重试/指标；仅 `exec.signal` 可替换）→ `tools/execute`
- 显式结果变换 → `tools/post-execute`
- 改写 `run_code` 子分派的持久日志副本 → `tools/ptc-dispatch-log`
- 对不可变最终结果的受限观察 → `tools/result`
- 工具集变化通知 → `tools/change`

## 3. UI 插件

UI 插件把**持久的** `session/event` record（Assistant settlement、轮次/步骤边界与工具活动）与**瞬态的** `agent/assistant-stream` frame（实时 token 呈现）组合起来渲染，并通过 `agent.followup()` / `agent.steer()` 把输入驱动回去：

```ts
export const name = 'my-ui'
export const inject = ['agents']

export function apply(ctx: Context) {
  ctx.on('session/event', (_session, event) => {          // 持久：assistant/message 才落盘
    if (event.type === 'assistant/message') render(event.data.stream)
  })
  ctx.on('agent/assistant-stream', ({ frame }) => {      // 瞬态：实时 token（单 payload `{ agent, frame }`）
    if (frame.type === 'chunk' && frame.chunk.type === 'text-delta') render(frame.chunk.text)
  })
  onUserInput(text => ctx.agents.get(SessionId('client-session'))?.followup(createUserMessage({
    content: [{ type: 'text', text }],
    source: { kind: 'user' },
  })))
}
```

浏览器插件要向内置 Web Client 贡献业务行：注册 `ConversationNodeDefinition` 与 keyed Chat renderer（见第 5 节）。

## 4. 外部协议驱动

*协议驱动*把协议对端接入 `ctx.agents`（服务 UI 或自动化客户端）：

- stdio 驱动拥有 stdout，通过工厂 `create()`/`resume()` agent，把协议请求映射为 `followup()` 或 `cancel()`。
- 底层提示词请求返回**持久入队回执**；它不通过关联 `MessageId` 与 `turn/end` 获得结果。
- 整个 agent 状态单独发布；自动化可从回执等到下一次 idle 并概括这一区间；UI 持续观察开放式事件流。
- 拆除：`AgentHandle.dispose()` 使 dispose 完全停稳。

参考实现：`packages/acp/acp`（ACP JSON-RPC stdio，全新文本会话，发出已提交助手文本，注册一次性机器权限应答器）。

## 5. Conversation Node（向内置 Web Client 添加业务行）

步骤（详见官方 Conversation 子系统参考）：

1. 声明 `ConversationNodeDefinition`：节点类型（`chat`）、keyed renderer、schema/元数据。
2. 在 `conversation.chat.node` keyed renderer 注册表中注册 renderer。
3. 插件注册为 client 侧包（`dsh.client` manifest + `./client` 导出 + tsdown client preset——见 `cookbook/adding-a-package`）。

## 6. 可运行的组装示例

交付应用通过 `packages/bundle/*/cordis.patch.yml` 提供 profile 层；产品 `dsh` 启动器用具名 profile 负责 Web、ACP、SDK 与一次性 headless 执行。可选用户 overlay 在 `apps/cli/config/examples/`；profile 集成测试在 `apps/cli/tests/profiles/`；包专属的 Loader 组合留在各包自己的测试目录里。

（注意：上游已退役早先的顶层示例包——不要再按旧名 `dsh-acp-demo` / `dsh-sdk-jsonrpc-demo` / `dsh-agent-spine-demo` 去找参考实现；现在看 `@deepseek-ai/dsh-acp-app`、`dsh-sdk-app`/`dsh-sdk-minimal`、`dsh-sdk-jsonrpc-server` 等已交付包。）

## 7. 功能 → 机制映射（微内核宣言）

**每个产品功能都映射到一个文档化扩展点上的监听器；没有任何一行修改循环本身。** 常用映射：

| 产品功能 | 插件机制 |
|---|---|
| 钩子系统（用户级+项目级） | `agent/created`、`agent/pre-step`、`agent/request-finish`、`tools/pre-execute`、`tools/post-execute`、`agent/turn-stopping` 上的监听器（**`agent/request` 自 0.2.1-rc.1 起不再公开**） |
| /goal | `ctx.goals` 管理持久状态 + round driver 调度 + 命令/工具生产方 |
| 多步编排 / 委派 | 0.4.0-alpha.1 起 workflow / Ralph 工具与 `ctx.workflowEngine` 已删；改用 subagent（`delivery: 'caller'`）逐项委派，或在插件里自行编排 |
| 排队消息 + steering | `Agent.followup()` / `Agent.steer()` |
| 上下文压缩 | `ctx.compaction` seam + `dsh-compaction-basic`（压力检查在 `agent/pre-step`，溢出恢复在 `agent/request-finish`） |
| 系统提示词可配置性 | `ctx.systemPrompt.section()`（排序 + 作用域局部覆盖） |
| 内置工具 | `ctx.tools.register()`；schema 自动流入组装 |
| 按上下文条件提供工具 | `AgentToolRegistry.set(agent, names)`（提供方包持有、经 `ctx.tools.include` 纳入）——0.2.3-alpha.3 起替代已删 `when`；触发点含 `agent/created`、`agent-preset/selected`、状态变化与装载时补设 |
| 创建 / 恢复 Agent | `ctx.agents.create()` / `resume()` / `createFromData()`（**0.3.0 起唯一入口**，`ctx.agentLoop` 工厂方法已私有化）——见 `02b` |
| 注册 Session 派生状态 | `ctx.sessionData.register(def)` + `data.getState(key)` / `getStates(keys?)`（0.3.0 起状态注册搬进数据层）——见 `08d` |
| 在另一台机器上跑工具 | `ctx.tools.setHosts(registry)` 选执行主机注册表；工具声明 `host: 'bound'`（0.3.0 起 `environment` 改名 `host`）——见 `03e` |
| ToolSearch/渐进式披露 | 可见集变化时替换作用域化的 `ctx.tools.restrict()` 注册 |
| 工具截止时间/重试/指标 | `tools/execute` 环绕分发 |
| 最终工具结果指标/审计 | `tools/result` 观测不可变权威结果 |
| 子进程沙箱 | `ctx.sandbox` 后端（landlock/sandbox-exec）；能力级拒绝用 `tools/pre-execute` |
| 权限系统/AskUserQuestion | `tools/pre-execute` 返回 `ask` + `ctx.approval` 应答 |
| Plan mode | `@deepseek-ai/dsh-plan-mode`：`plan/mode` 状态、`plan:policy` 段、`/plan`、`exit_plan_mode` |
| subagent 委派 | `ctx.subagents` 提供方注册表 + `dsh-tool-subagent` |
| MCP | 每服务器一个插件：发现工具 → `ctx.tools.register()` |
| skill | section + 工具注册；调用时 `inject()` 注入 skill 内容 |
| 定时任务 | 插件注册面向模型的调度工具；定时器触发 → `createUserMessage({…, source:{kind:'schedule'}})` 交给 `agent.followup(msg)`（忙碌时 `agent.inject()`） |
| UI（GUI/CLI） | 监听 `session/event`；输入 → `followup()` |
| 遥测/可回放 trace | `session/event` → JSONL；回放 = `ctx.sessionData.create(header, {seed})` + `ctx.sessions.prepare(data, {mode})` |
| 模型适配器 | `registerAdapter` 注册 `LlmAdapter` 子类 |
| 插件热重载 | 每个注册都是 `ctx.effect` → HMR 直接生效 |

## 8. `system-prompt/assemble` 的注意义务

`system-prompt/assemble` 是专家协作式的整体装配变换：**返回的装配结果具有权威性**，监听器作者有责任保留活跃的 PTC mode 的贡献（子代理结构化输出协议已在 0.4.0-alpha.1 移除）。需要展示/查找/执行对齐的工具过滤，优先用 `ctx.tools.restrict()`。

> ⚠️ **0.2.1-rc.2 起该 waterfall 不再携带工具数组**：输入是 sections / contexts / variables（`PromptPresentation`），返回的 `tools` 字段被**忽略**；读 `assembly.tools` 得到 `undefined` 并在运行时失败。**想在装配时增删工具声明，改用每-Agent 注册表**（`AgentToolRegistry.set(agent, names)`，见 `03c` §7）；想在提示词里描述本步可用的工具，用 section 回调 / 工具 `guidance`，并用 `ctx.tools.get(name, scope)` / `getAll(scope)` 查条目。

### 0.2.2-rc.5 起：system 消息改为「段更新」

装配不再把整段系统提示词交给下游：后续 `system/message` 事件携带的是 **section（段）更新**，消费方须保留全部存活的 system 消息（只留最后一条会丢掉未变更段）。装配校验按 **source 文本与顺序** 比对已记录状态：accepted 装配必须与日志一致；disposal 只对「曾提交过、且已无任何存活注册」的 source 产生 retirement；rejected 装配不提交任何东西。无 `source.sections` 的旧消息仍可读。

- **`section()` 解析**：名字可重复——最近可见 scope 优先，其次该 scope 内最新存活的注册；dispose 一个 override 会恢复下一个定义。Plan mode 保留条件指令，并追加 active/inactive 状态更新。
- **存储布局**：section 在插值**之后**裁剪、作为独立文本块存储，系统服务**不插入任何空白分隔符**。每条活跃记录带 `contentIndex` 指向其真实文本（含「空文本更新」）；retired 记录无 `contentIndex`。可选 `noticeIndex` 数组标注属于某 source 的 replacement / retirement 文本块；整提示词 supersession 通知无归属（unattributed）；retirement 通知必须非空。
- **插件作者义务**：保持 section 名稳定；独立指令用不同名字，仅在需要覆盖时复用同名；指令生效期间保持注册存活，撤回时 dispose。可选提供字面 `retirement` 文本与 `replacement` 通知，`replacement` 留空则抑制通知。
- **自定义消费方**（transcript / SDK / adapter / viewer）：必须累加各 section，并用 `contentIndex` / `noticeIndex` 区分真实文本与通知；保留 section 内有意义的空白；**不要用纯空白 section 当分隔符**（分隔符由 adapter 决定）。自定义 composition 必须先加载 `session-projection` 再加载 `system-prompt`。
- **自定义 agent loop**：停止消费 `systemMessages`，改为在**每次模型尝试前**（含溢出重试）调用 `PromptAssembly.systemUpdates(retry)`；按序 append 每个返回的 `{ message, intent }` 为 `system/message` 事件，**不得 yield**；首次尝试传 `false`、后续传 `true`（后续只收到重建压缩所需的更新）；重试复用同一 assembly。
- **自检**：未变更的段不发送任何内容；变更的段发送更新；最后一个可见注册离开后发送一条 retirement。

---

## 官方文档链接

> 本文为精简提炼，官方文档更新时请从以下 URL 获取新内容并修订本文：

- **扩展插件形态（cookbook）**：https://deepseek-harness.github.io/deepseek-harness/reference/cookbook/extension-cookbook
- **Conversation 子系统（含 Conversation Node / keyed renderer）**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/conversation
