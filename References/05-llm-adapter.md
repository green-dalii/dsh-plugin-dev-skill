# 05 · LLM 适配器开发指南

> 精简提炼自 develop/practice/llm-adapter、reference/cookbook/adding-an-llm-adapter、reference/subsystems/llm-streaming。
> 参考实现：`packages/llm/llm-deepseek`（直接 HTTP + SSE，`eventsource-parser` 分帧）、`packages/llm/llm-pi-ai`（封装 LLM 库）。
> 术语以 `@deepseek-ai/dsh-llm` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）的类型为准：工具调用 id 是 `ToolCallId`，旧名 `CallId` 已删除、SDK 不再导出。**0.2.2-alpha.2 起 `GenerateOptions.purpose` 改为声明式**（`LlmRequestPurposeMap`），见 §4。逐版本变化见 `References/00-INDEX.md`。

## 1. 概述

LLM 适配器 = 继承 `LlmAdapter` 并实现 `stream()` 的类：把 Harness 的提供方无关请求（`GenerateOptions`）转成具体提供方 API 调用，把响应转回 Harness 分片（`StreamChunk`）。`stream()` 是唯一必须实现的方法，其余方法都有基类默认实现。

若「能力解析」与「实际派发」之间配置可能变化（用户在设置里改端点、凭据轮换、目录刷新），覆写 `prepareCall(provider, model, signal?)` 把连接事实绑定到**本次生成**，而不是在 `stream()` 里现拼——否则两次生成可能混用不同代的配置。两个官方适配器都这么做。

## 2. 最小实现

```ts
import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { LlmAdapter, type GenerateOptions, type StreamChunk } from '@deepseek-ai/dsh-llm'

class MyAdapter extends LlmAdapter {
  constructor(private apiKey: string) { super() }

  async *stream(options: GenerateOptions): AsyncIterable<StreamChunk> {
    // 1. options.messages → 提供方格式
    // 2. 调流式 API（必须传 options.signal）
    // 3. 响应 → StreamChunk 序列
  }
}

export interface Config {
  apiKey: string
  providers: string[]
}

export const Config: Schema<Config> = Schema.object({
  apiKey: Schema.string().required(),
  providers: Schema.array(Schema.string()).required(),
})

export const name = 'my-llm-adapter'
export const inject = ['llm']

export function apply(ctx: Context, config: Config) {
  ctx.llm.registerAdapter(config.providers, new MyAdapter(config.apiKey))
}
```

## 3. StreamChunk 协议（严格遵守）

```ts
import { ToolCallId, type StreamChunk } from '@deepseek-ai/dsh-llm'

async function* exampleChunks(): AsyncIterable<StreamChunk> {
  // 1. 每个内容块以 block-start 开始
  yield { type: 'block-start', index: 0, blockType: 'text' }
  // 2. 文本增量
  yield { type: 'text-delta', index: 0, text: 'Hello' }
  yield { type: 'text-delta', index: 0, text: ' world' }
  // 3. 每个内容块以 block-end + 完整块结束
  yield { type: 'block-end', index: 0, block: { type: 'text', text: 'Hello world' } }
  // 4. 工具调用块
  yield { type: 'block-start', index: 1, blockType: 'tool-call' }
  yield {
    type: 'tool-call-delta', index: 1,
    id: ToolCallId('call-123'), name: 'bash',
    argumentsDelta: '{"command":"ls"}',       // 原始 JSON 文本增量
  }
  yield {
    type: 'block-end', index: 1,
    block: { type: 'tool-call', id: ToolCallId('call-123'), name: 'bash', arguments: '{"command":"ls"}' },
  }
  // 5. 用量：必须在 finish 之前
  yield { type: 'usage', usage: { inputTokens: 100, outputTokens: 50 } }
  // 6. finish 必须是最后一块
  yield { type: 'finish', reason: { kind: 'stop' } }          // 或 { kind: 'tool-calls' } 请求执行工具
}
```

分片全集（封闭联合类型，新增变体会在每个消费方触发编译错误）：`block-start`、`text-delta`、`reasoning-delta`（`{ index, text }`，推理/思考内容，与可见文本分开）、`tool-call-delta`、`block-end`、`usage`、`finish`。`finish.reason` 还可为 `{ kind: 'max-tokens', maxTokens? }` 或带 `failure` 的 `{ kind: 'error' | 'aborted' }`；**0.4.0-alpha.1 起** `finish` 可带成功响应的 `requestId`/`traceId`，失败的 `LlmFailure` 也带 `traceId`。`maxTokens` 是运行时为放进上下文窗口把上限调低后实际用的值。

关键规则：

- 每个 `block-start` 必有对应 `block-end`；块重组由 assembler 负责，适配器只需发出格式正确的分片。
- `index` 按块首次出现的流顺序从 0 递增；同一块的每次 delta 复用该 index。
- `tool-call` 的 `arguments` 全程是**原始 JSON 字符串**（流式片段用 `argumentsDelta`）；提供方返回已解析对象时，`block-end` 要重新 stringify。
- `block-start` 的 `blockType` 与 `block-end` 的 `block.type` 取 `ContentBlockType`，适配器只产出模型输出角色（`text`、`reasoning`、`tool-call` 等）。注意 `tool-result` **已不再是内容块**（工具结果现在是一等消息），`tool-addition` / `tool-removal` 只用于 developer 消息，都不是适配器的输出角色。
- 品牌类型（branded）字段必须用导出的构造器，不能直接传普通字符串：`ToolCallId('...')`、`ReasoningEffortId(...)` 或 `brandString<T>()`。
- `usage` 必须在 `finish` 前；`finish` 后不再发出任何内容。稳健做法：缓冲 finish/usage 直到提供方流结束标记再统一 flush（应对结尾仅含 usage 的分片）。
- **输出上限会自动收窄（0.4.0-alpha.1 起）**：`LlmRuntime.stream()` 按模型 `contextWindow` 计算 `room = contextWindow − input`、余量 `min(32768, room ÷ 4)`，上限取 `min(maxTokens, room − margin)`（不低于 `min(1024, maxTokens)`）；适配器只需声明正确的 `contextWindow`/`maxTokens`。
- `usage` 各计数互不重叠：`inputTokens` 只含未缓存输入，缓存命中单列 `cacheReadTokens`/`cacheWriteTokens`（计费输入为三者之和）；`reasoningTokens` 已含在 `outputTokens` 内，汇总时不得重复相加。提供方把缓存折进 `prompt_tokens`（DeepSeek）时要自行扣除。

## 4. GenerateOptions 与模型元数据

- `stream()` 接收仓库导出的 `GenerateOptions`：`provider`/`model`、适配器拥有的 `reasoningEffort`、对话历史（`messages: RequestMessage[]`，即 `Message | RequestUserInput`，后者用于无身份的临时输入）、系统提示词、工具 schema、生成参数、停止序列、`signal`、`sessionId`、`purpose`；另新增可选 `toolHistory`（把工具历史交回拥有该 provider 路由的适配器）。完整字段以 `@deepseek-ai/dsh-llm` 的类型为准。
- **`purpose` 是声明式的**（0.2.2-alpha.2 起）：它的取值类型从 `@deepseek-ai/dsh-llm/types` 导出的可声明合并接口 `LlmRequestPurposeMap` 派生——**共享包不再预先声明固定用途**（`compaction`、`session-title` 等由各自生产方包声明）。构造辅助请求（摘要、标题等）时：加载生产方声明（`@deepseek-ai/dsh-compaction-basic`、`@deepseek-ai/dsh-session-title-llm`），或在自己的类型入口扩充：

```ts
declare module '@deepseek-ai/dsh-llm/types' {
  interface LlmRequestPurposeMap {
    'my-purpose': true
  }
}
```

**未声明的 purpose 无法通过类型检查**——这是刻意的：让「这个辅助请求属于哪种用途」在类型层可见、可被检索。
- 不支持的字段：`throw new LlmError(..., 'UNSUPPORTED_OPTION')`（**该码是内置码**，见下），绝不静默丢弃。
- 覆写 `resolveModel(provider, model, signal?)`：一次查询返回确切的提供方/模型身份 + 可选 `context`（`contextWindow`）、适配器配置的 `defaultMaxTokens`、`reasoning` 元数据（有序不透明 ID、展示名、可选 `defaultEffort`）、`systemPromptUpdate`（`'in-history'`，中途系统提示词的读法）、`toolUpdate`（`'in-history' | 'addition-only'`，中途工具声明增删的读法）与 `inputModalities`（该路由接受的输入模态；未声明图片能力时，运行时会把图片从消息里投影掉——这正是适配器需要如实声明的理由）。推理元数据保留适配器给出的权威可选列表（含能力 API 返回的 `off`），不提升为核心枚举、不自动改写不支持的值。异步查询必须响应可选 signal。
- 覆写 `providerInfo(provider)`（返回 `{ id, name }`，`id` 必须等于该路由）与 `listModels(provider)`，向选择器公布展示元数据；目录仅供参考、不是请求白名单，适配器仍可接受未列出的模型 id。
- 仅当提供方对请求图片计视觉 token 时才覆写 `imageRequestPricing(provider, model)`：必须同步、无 I/O 地返回 `priceImages(...)`。

## 5. 注册与使用

```ts
ctx.llm.registerAdapter(['my-provider'], adapter)
```

- 第一个参数是该适配器处理的提供方路由列表；`GenerateOptions.provider` 选择适配器，`GenerateOptions.model` 是适配器拥有的模型 id（无需在生命周期启动时注册）。
- 注册基于副作用（HMR 安全）；每个提供方路由一个适配器，重复注册抛 `DUPLICATE_ADAPTER`；多路由注册要么全成功要么全失败。
- 返回值是 `AdapterRegistrationHandle`：调用即释放全部路由；`handle.replace(providers)` 原子替换同一适配器实例的路由（候选集先整体校验，失败时保持原路由不变）。
- 适配器插件可额外声明哪些路由**可以**运行：`ctx.llm.registerConfigurableProviders(entries)`（每条含 `provider`、`displayName`、`settingsNs`、`settingsPath`），让配置界面在路由注册前就呈现休眠的提供方；`registerModelDiscovery(settingsNs, discover)` 让设置界面能探测用户正在编辑的草稿端点。
- 密钥管理走 Cordis 原生方式：schemastery Config + 环境变量回退，`cordis.yml` 里 `!!js process.env.MY_KEY` 注入；**不要在代码里读自定义密钥文件**。

cordis.yml 中使用：

```yaml
- id: my-llm
  name: './src/my-llm-adapter.ts'
  config:
    apiKey: !!js process.env.MY_API_KEY
    providers: [my-provider]

- id: agent-loop
  name: '@deepseek-ai/dsh-agent-loop'
  config:
    agents:
      - id: main
        provider: my-provider
        model: my-model-v1
```

### 5.1 `ctx.deepseekAuth`：统一鉴权（0.2.3-alpha.2 起）

- 新服务来自 `@deepseek-ai/dsh-deepseek-auth`，由 `base` 与 `sdk-minimal` 挂载。配套 peer 包：`@deepseek-ai/dsh-llm-deepseek-api-key`、`@deepseek-ai/dsh-llm-deepseek-account`、`@deepseek-ai/dsh-web-deepseek-api`、`@deepseek-ai/dsh-web-search-deepseek`。
- 调用范式：`ctx.deepseekAuth.authorize({ consumer, accepts, destination })` → 把返回的 `headers` 附上请求；HTTP 401 调 `reject()`；`revoked` signal abort 时结束请求；`candidates()` 用于存在性检查。
- 移除的导出：`@deepseek-ai/dsh-llm-deepseek` 不再导出 `resolveDeepSeekApiKey`、`deepSeekApiKeyConfigured`、`resolveDeepSeekAccountToken`、`rejectDeepSeekAccountToken`；`@deepseek-ai/dsh-llm` 不再导出 `normalizeApiKey`、`assertUsableApiKey`。替代入口在 `@deepseek-ai/dsh-credentials`：`normalizeApiKey(raw)`、`resolveCredentialRef(ctx, ref)`、`credentialRefConfigured(ctx, ref)`。
- `DeepSeekAdapterOptions.resolveAuth(connection, endpoint)` → `DeepSeekRequestAuth | undefined`（可带 `revoked`），新增 `missingCredential` 选项。
- `DeepSeekSearchProviderOptions` 的 `resolveAccountToken`/`rejectAccountToken`/`resolveApiKey` 统一为 `authorize(endpoint, signal)`。账户错误码：`ACCOUNT_SIGN_IN_REQUIRED`（model 侧）、`WEB_PROVIDER_ERROR`（Search/Fetch 侧）。
- api-key/account provider 包移除 `plainOptions`/`resolveAdapterOptions` 等，改用各自的 `Config`。

> 本主题的官方文档链接见 `05b-llm-errors.md` 末尾。
