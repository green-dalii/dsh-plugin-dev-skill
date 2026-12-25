# 04 · 插件配置与 Schemastery

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 精简提炼自 develop/basic/config、cordis-tutorial 第 5 章。

## 1. 导出 Config（接口 + schema）

插件导出同名的 TS 接口与 Schemastery schema；默认值直接写在 schema 中。消费方拿到类型，Cordis 拿到验证器。Cordis 在运行 `apply` 前校验配置并填充默认值。

```ts
import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'

export const name = 'my-plugin'

export interface Config {
  greeting: string
  maxRetries: number
  verbose?: boolean
}

export const Config: Schema<Config> = Schema.object({
  greeting: Schema.string().default('Hello'),
  maxRetries: Schema.number().default(3),
  verbose: Schema.boolean().default(false),
})

export function apply(ctx: Context, config: Config) {
  console.log(config.greeting)  // 用户值或 schema 默认值
}
```

- `Schema` 是显式默认导出；`Schema<Config>` 是类型用法（写成 `import z from '@deepseek-ai/schemastery'` + `z<Config>` 等价）。
- **不要导出普通对象作为 `Config`** —— Cordis 只接受 Standard Schema 验证器（`Plugin.Config?: StandardSchemaV1`）。普通对象会在加载时直接失败。
- 校验是**同步**的：schema 返回 Promise 时 Cordis 抛 `TypeError: Async config validation is not supported`。
- `Config` 是可选的：不导出 schema 时 `apply` 会原样收到用户写的 config（没有校验与默认值）。

## 2. 在 cordis.yml 中传配置

```yaml
- insert:
    - id: hello
      name: './src/my-plugin.ts'
      config:
        greeting: 'Hi there'
        maxRetries: 5
```

插件加载时：schema 校验 → 填充未提供字段的默认值 → 传入 `apply`。**`apply` 始终收到完整且经过校验的配置。** 校验失败会让该插件的 fiber 进入 FAILED，CLI 打印错误并以非零状态退出。

## 3. 严格校验示例

```ts
export const Config = Schema.object({
  apiKey: Schema.string().required(),                              // 必填
  timeout: Schema.number().default(30000),                         // 数字 + 默认
  mode: Schema.union(['fast', 'accurate']).default('fast'),        // 字面量联合
})
```

无效配置导致加载失败并给出明确错误，例如（实测输出，路径由 Cordis 追加）：

```
ValidationError: invalid config:
  - $.targets expected array but got not-an-array (at targets)
```

## 4. 设计原则

1. **无硬编码可调参数**：凡是不同部署取值可能不同的参数，都必须定义为配置字段。检验标准：能否在 `cordis.yml` 中改变这个值而不改代码？
2. **配置错误要响亮**：在 schema 中表达自身完备的约束，使无效配置在加载时失败。
3. **引用即校验**：配置通过 schema 但指定的服务/资源不可用时，应在能解析该引用时立即拒绝（错误配置绝不带病启动）。

## 5. `!!js` 计算值

Loader 支持 `!!js` 标签，用于必须在加载时计算的配置值：

```yaml
- name: './config-demo.ts'
  config:
    greeting: !!js process.env.DEMO_GREETING ?? 'Hello'
```

- `!!js` 仅在 `config` 与条目 `disabled` 字段内有效（`config` 递归生效）。
- `disabled: !!js ...` 在每次挂载决策时基于 loader 上下文求值（可按平台/环境门控一行）。
- 其余元数据（`name`、`id`、`inject` 等）保持静态字面值。
- `dsh --profile <name> --dump-config` 会**原样打印** `!!js` 表达式而不求值，适合自查。

## 6. 配合 HMR

配置变更触发插件热替换：卸载旧实例 → 加载新实例。由于注册都是 effect 自动清理，替换后不残留旧实例的注册。

前提是最终组合允许 HMR（`patchReload` 字段已删除，热重载现在是 YAML 组合的属性）：base 的 `hmr` 行现在是 `@deepseek-ai/dsh-hmr`，在 base 系 profile（含 `web`）**默认启用**（`disabled: !!js "!ctx.get('profileContext')"`、`config.root: []`），只监视 profile manifest 与 profile/home 两处 patch 文件，所以改 `cordis.yml`/`cordis.patch.yml` 的 `config` 就能热重载；**launcher 不再挂任何 watcher**。**源码模块**热替换是另一回事——默认 `root: []` 只保留显式配置监视，要在 profile patch 里把该行的 `config.root` 改成 `["."]` 才监听模块；`headless`/`sdk`/`acp` bundle 显式禁用该行。

- **0.2.1 起**：开启 dev directory 监听后，HMR 还能在源码变更时刷新**包入口与依赖映射**，并正确重载仍在运行的原入口——配置层以外的二次重启通常不再需要。

## 7. 实时配置表单（Volatile + settings）

`ctx.settings` 是 `SettingsForms`（公开面：`configure` / `prepareDocument` / `describe` / `update` / `replace` / `mutate`），**没有** `installSection`。当前模型：在 `Config` 里把可热改字段标成 `Volatile<T>`（`.volatile()`），表单由活跃 profile 条目自动投影；编辑经 `form.mutate(operations, expectedRevision)` 落到 ConfigEditor 并触发 volatile HMR。

```ts
import type { Volatile } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'

export interface Config { retries: Volatile<number> }
export const Config = z.object({ retries: z.number().step(1).min(0).default(3).volatile() })

export function apply(ctx: Context, config: Config): void {
  ctx.on('loader/volatile-update', () => ctx.logger.info('Retry limit: %d', config.retries.get()))
}
```

- 读 `.get()`；需要一致快照时在操作开始时读一次（`Volatile<T>` 只有 `.get()`，没有 `.check()`）。
- 每个实例要唯一 profile 条目 id。base bundle 已挂 `settings` 与 `config-editor`；自定义 profile 先读这两包 README。
- `role('secret')` 让值不出现在表单响应里；凭据走 credentials 域。
- 改一个字段 → 存 → 检查 profile patch、下一次消费、插件实例 identity 不变、重启后仍在；非法值被拒且文件与活值都不变。
- 自定义设置页从 Plugins 页 owner 拿 `form.state` 与 `form.mutate(ops, expectedRevision)`；Host 校验完整 Config 并经 ConfigEditor + volatile HMR 落盘。页面注册见 `packages/client/ui-plugin-manager/README.md#configuration-pages`；原文 `docs/cookbook/adding-a-settings-card.md`。

## 8. Loader / Include 1.2.2-alpha.3：YAML 与条目解析（0.2.3-alpha.2 起）

`@deepseek-ai/cordis-plugin-loader`（Loader **1.2.2-alpha.3**）与 `@deepseek-ai/cordis-plugin-include`（Include **1.2.2-alpha.3**）在 `Include` 与 `parseEntryYaml` 中均按 **YAML 1.2 core schema** 解析（不再是 js-yaml 的 JSON schema）：`0b101` 现在读成字符串 `'0b101'`（不再是数字 5）；空的 `!!js` 标量变成空表达式 → `undefined`。

**条目选项校验**（不合规即整条拒绝）：`name` 必须是字符串，`group` 必须是布尔，`disabled` 必须是布尔或 `!!js` 表达式，`group: true` **必须带 `config` 列表**（可为空），`inject` 是字符串列表或映射，`isolate` 是映射且值只能为 `true` 或字符串。被拒条目**不阻断兄弟条目**；required 条目（如 `webserver`）被拒会**终止启动**，其余只告警。Include 文件里某条目不是映射 → **整个文件被拒**。含 `:` 的 id 仍被接受。错误位置写成 `file:line:column`。模块找不到 → `ModuleNotFoundError`（不再带 `imported from`），但 `code` 仍是 `ERR_MODULE_NOT_FOUND`。

**`applyEntryPatches(data, patches, warn)`** 现在返回 **`{ data, index }`**（不再是条目列表），并把生成的 id 写回 `patches` 中被替换 group 的匿名 `config` 条目；要保持入参不变就传 `structuredClone(patches)`。`parseEntryYaml` 改为抛 `yaml` 包的 **`YAMLError`**（原 js-yaml `YAMLException`）；`entryYamlErrorPosition(error)` 不变。1.2.2-alpha.3 起 `isolate`/`intercept` 的键把关联服务名 `.` 规范化为 `:`（旧写法仍兼容）；cordis 的 `ctx.on`/`once` 第三参只接受 `EventOptions` 对象（见 `09b`）。

## 9. DeepSeek 网页搜索默认（0.2.3-alpha.2）

base 组合不再固定 `web.searchProvider: deepseek-search-api`；`dsh-web` 按路由选 provider：`deepseek-official` / `deepseek-account` → `deepseek-official` provider（发一次辅助 Messages 请求，并向 Session 日志追加 `web/deepseek-search-llm-request`）。端点链：`web-search-deepseek.baseURL` → `$DEEPSEEK_SEARCH_BASE_URL` → `https://api.deepseek.com/anthropic/v1`；key 走 `web-search-deepseek.apiKeyEnv`（默认 `DEEPSEEK_API_KEY`）。环境变量 `DSH_WEB_SEARCH_PROVIDER` 可覆盖；UI 菜单新增 **Automatic**，未存任何选择时为默认。显式在组合/profile 里设 `web.searchProvider` 的行为不变。

## 10. 两个新的「可见性」配置面（0.3.0-rc.3）

| 插件 | 字段 | 默认 | 作用 |
|---|---|---|---|
| `@deepseek-ai/dsh-tool-registry-native` | `allow: string[]` | 省略 = 全部可见 | 根注册表按**名**限权，被排除的名字以 `UNKNOWN_TOOL` 失败（见 `03c` §9） |
| `@deepseek-ai/dsh-working-directory-context` | `required: boolean` | `true` | `false` 时 `Current working directory:` 上下文行归为**可选**运行时上下文 |

`required` 的确切语义：上下文条目注册时带 `required` 标记，**可选**条目在「作用域抑制可选运行时上下文」时被剔除，**必需**条目保留。抑制由 **`@deepseek-ai/dsh-persona` 的 `includeRuntimeContext: false`** 触发（它调 `ctx.systemPrompt.suppressRuntimeContext()`）；`@deepseek-ai/dsh-system-prompt` 自己的同名配置是全局版本。

另外：**在作用域内**挂 `working-directory-context` 且 `required: false` 时，该行**不再装另一个请求前目录校验监听器**（Host 行的校验仍在），并以 `required: false` 覆盖同名上下文条目；卸载这行即恢复 Host 条目。上游内置 Chat preset 用的正是「Host 行保留 + preset 内 `required: false` + persona `includeRuntimeContext: false`」这一组合。

---

## 官方文档链接

> 本文为精简提炼，官方文档更新时请从以下 URL 获取新内容并修订本文：

- **插件配置（教程）**：https://deepseek-harness.github.io/deepseek-harness/develop/basic/config
- **Cordis 教程 5：配置**：https://deepseek-harness.github.io/deepseek-harness/develop/cordis-tutorial/05-config
- **插件配置目录（生成参考）**：https://deepseek-harness.github.io/deepseek-harness/reference/config-catalog
- **Cookbook：新增设置卡片**：https://deepseek-harness.github.io/deepseek-harness/reference/cookbook/adding-a-settings-card
- **settings 子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/settings
