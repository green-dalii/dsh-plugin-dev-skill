# 01 · DSH 架构总览

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 精简提炼自官方文档（guide + develop/basic/publish + CLI 参考 + architecture）。目标：建立“DSH 是什么、插件如何被加载与组合”的整体地图。

## 1. DeepSeek Harness 是什么

DeepSeek Harness 是**用于构建 Agent Harness 的插件化 SDK**。它不是单体应用，而是一套 Cordis 插件组合：模型适配、工具执行、文件访问、会话持久化、Web UI……每一项能力都是一个插件，通过 `cordis.yml` 组合成可启动的“profile”。

- 官方文档站：https://deepseek-harness.github.io/deepseek-harness/
- 源码仓库：https://github.com/deepseek-ai/deepseek-harness （monorepo，`packages/<group>/<pkg>` 布局）
- 底层框架：**Cordis**（v4，vendor 引入）—— 一个“时空可组合性”的元框架（见 `10-spatiotemporal.md`）

**没有特权内核**：不存在需要打补丁的核心。扩展 dsh 的方式是把插件挂载到其他插件旁边；所有注册都是副作用，随所属插件卸载而撤销。连 agent loop 本身也是插件，因此可以被替换。

## 2. CLI 入口（dsh）

| 命令 | 用途 |
|---|---|
| `dsh --profile <name>` | 启动指定 profile（`$DSH_HOME/profiles/<name>`）；也可简写为 `dsh <name>` |
| `dsh --profile <name> --from-default-profile <template>` | 基于随附模板创建一个新 profile，然后启动它 |
| `dsh web` | `--profile web` 的别名（Web UI） |
| `dsh --profile headless "job"` | 无界面一次性执行：新建持久化会话、打印最终答案并退出 |
| `dsh --profile sdk` / `sdk-minimal` | 以 JSON-RPC stdio 服务 SDK client（`sdk-minimal` 用独立极简配置树） |
| `dsh --profile acp` | 通过 ACP stdio 服务自动化 client，直至断开 |
| `dsh plugin --profile <name> <pnpm args...>` | 在 profile 目录里转发给 pnpm 管理插件依赖与 bundle |
| `dsh --profile <name> --dump-config` | 不启动，打印叠加后的完整配置树（验证配置层用） |
| `dsh --profile <name> --dump-default-config` | 打印默认配置树 |
| `dsh --profile <name> --dump-config-schema` | 打印组合条目与 patch 层的 JSON Schema（2020-12；0.2.0 新增） |

- `web`/`headless`/`sdk`/`sdk-minimal`/`acp` 在首次使用时从随附模板自动初始化；`desktop` 名称保留给 Electron 持有的 profile，CLI 会拒绝针对它的启动、配置 dump 与插件管理请求。
- 启动器只解析自身 flag；**第一个无法识别的 token 标志应用参数的开始**，其后的 token 交给 profile 中的应用插件（`dsh-cmdline` 提供 `cmdlineArgs` 服务解析共享的不可变参数快照）。
- 运行命令的目录作为默认 workspace 根目录。
- 从源码运行时，先 `pnpm run build`，再把 `dsh` 换成 `pnpm dsh`。

## 3. Profile 与 Bundle：两个概念、两种 manifest

安装机制基于两个概念，都由 `package.json` 描述，但携带的 manifest 种类不同：

| | 组合包（bundle） | profile |
|---|---|---|
| 回答的问题 | “这个包贡献什么？” | “这套配置由哪些组合包按什么顺序组成？” |
| manifest | `dsh.bundle.patch`（指向一个 patch 文件，或按序应用的文件数组） | `dsh.profile.bundles`（有序列表） |
| 角色 | 你编写并分发的东西 | 用户用 `dsh --profile <name>` 启动的东西 |
| 位置 | npm 包 | `$DSH_HOME/profiles/<name>/` |

profile 目录含：`package.json`（树外插件依赖 + `dsh.profile` manifest）、`cordis.yml`（**空的条目列表 `[]`，不要编辑**）、`cordis.patch.yml`（用户自己的 patch 层），以及初始化出来的 `pnpm-workspace.yaml`（`allowBuilds` 就写在这里）。profile manifest 由 `dsh plugin` 自动创建维护，无需手写。

> **0.2.0 变更**：manifest 的 `patchReload` 字段已删除（残留无效）。HMR 现在由 YAML 组合决定——`dsh-base` 默认挂 `@deepseek-ai/dsh-hmr` 且 `root: []`，故 base 系 profile 配置热重载默认开、源码模块热替换仍需把 `root` 改为 `["."]`；`headless`/`sdk`/`acp` 显式 `disabled: true`，`sdk-minimal` 没有 hmr 行。组合包加载失败（无法解析、没声明 `dsh.bundle`、DSH peer 不兼容且未豁免）会被**跳过**并记入 `skippedBundles`，不再让启动失败。

随发行版交付的组合包：`dsh-base`（`web`/`headless`/`sdk`/`acp` 的共享第一层）、`dsh-web-app`、`dsh-headless`、`dsh-sdk-app`、`dsh-acp-app`，以及刻意不应用 base 的独立配置树 `dsh-sdk-minimal`、`dsh-sdk-preset`、`dsh-cua-mcp`。它们先从 dsh 安装目录解析，再从 profile 自身的 `node_modules` 解析；pnpm 只管理树外包。

## 4. 配置层顺序（决定生效配置）

生效配置在空根之上按顺序叠加（**后应用者按行胜出**）：

1. `dsh.profile.bundles` 中各组合包的 patch（按列表顺序）
2. profile 自身的 `cordis.patch.yml`
3. `$DSH_HOME/cordis.patch.yml`（机器级偏好，跨 profile 共享）
4. 每个 `--patch <path>` overlay（按 argv 顺序）

关键语义：

- **patch 按 `id` 定位某一行，替换该行的整个 `config` 值，不是深度合并**。
- 推论 1：覆盖别层某行时，必须重述该行需要的**每一个键**；被省略的键回落到插件 **schema 默认值**，而不是保留上一层写入的值。
- 推论 2：用户可以在自己 profile 的 patch 里覆盖你的行而不改你的包 → 优先给出用户大概率保留的默认值，其余交给 schema。

## 5. 插件加载机制

- 配置是一组 **entry**（条目），每项含：`id`（稳定标识，对账键）、`name`（模块说明符：相对路径或 npm 包名）、`config`、`group`（嵌套组）、`disabled`、`inject`（条目级依赖）。
- Loader 读 `cordis.yml`，把每个 entry 挂载为一个子插件（fiber）。**各 entry 并发启动**，加载先后由服务依赖（inject）决定，不由文件行序决定。
- `!!js` 表达式在 `config` 与 `disabled` 字段内求值（基于 loader 上下文），可用于按平台/环境门控一行。
- 修改配置触发**对账**：loader 按 `id` 比较条目，只挂载/卸载/重配变化的部分（未写 `id` 的条目每次读取都会得到新生成的 id，任何文件编辑都会被视为删除+新增并重挂载）。

## 6. 开发环境速览

- 推荐路径：克隆仓库 → `pnpm install` → 在 `tmp/`（git 忽略）里写示例 → `pnpm dsh web --patch ./你的cordis.yml` 加载本地插件；或 `node --import tsx ../../vendor/cordis/bin.js` 跑纯 Cordis 教程（无需 API key）。
- 本地插件 patch 示例：

```yaml
- insert:
    - id: hello
      name: '/absolute/path/to/deepseek-harness/scratch-plugin/src/my-plugin.ts'
```

> 插件路径必须是绝对路径；patch 只贡献配置，不改变 loader 解析模块路径时使用的 profile 目录。

## 7. 内核主干与核心包

一个轮次（turn）沿同一条循环流经以下核心包（向 Cordis 树贡献内容的部分核心包）：

1. `packages/core/session`（接口/类型）+ `session-store`（插件，`ctx.sessions`）+ `session-data`（数据层，`ctx.sessionData`；0.2.3-alpha.3 起三包拆分）— 仅追加 `SessionEvent` 日志与内存 store（唯一真源）。**0.3.0 起 `ctx.sessionData` 兼作状态注册表**（State Map）：`register(def)` 注册、`getState`/`getStates` 读，见 `08d`
2. `packages/core/system-prompt` — 提示词段落与工具 schema 组装（`ctx.systemPrompt`）
3. `packages/core/tools` — 带作用域的工具注册表与受保护执行流水线（`ctx.tools`）
4. `packages/core/agent` — `Agent` 接口、实时注册表、发起者作用域、`agent/*` 事件（`ctx.agents`）。**0.3.0 起它是创建/恢复 Agent 的唯一入口**
5. `packages/core/agent-loop` — 实现公开 `Agent` 约定的具体 driver（`ctx.agentLoop`）；**0.3.0 起工厂方法私有化**，只把工厂注册到 `ctx.agents`
6. `packages/core/scope` — 按 agent 作用域注册的库原语（非服务，无 ctx 键）
7. `packages/llm/llm` — 消息与流式词汇表 + 适配器 seam（`ctx.llm`）
8. `packages/experimental/webhook` — 已认证 delivery 分派与 Workspace Session 创建（`ctx.webhookRuntime`）

> 扩展插件依赖 `agent` 而**绝不直接依赖 `agent-loop`**，循环因此可替换。

## 8. 事件域、轮次与步骤

- **三类事件域**：**会话事件**（追加到日志并经 `session/event` 广播的持久事实——事实需要跨 reload 存活时用它）；**Agent 事件**（`agent/*`，携带活跃 `Agent`：inbox、步骤、状态、请求、验证、续跑）；**能力事件**（`fs/*`、`tools/*`、`telemetry/*` 等，向某个 seam 附加策略与适配器，无需导入循环）。
- **步骤**是一次模型请求加上它调用的工具；**轮次**包含零个或多个步骤，在领取首条输入之前打开、在不再欠下任何工作时关闭。
- `agent/pre-step`、`llm/stream` 与三个 `tools/*` 事件是 **waterfall**（监听器必须调用 `next()` 才委托下去）；`agent/turn-stopping` 是 **serial**（无 `next()`，会停止轮次）。**`agent/request` 自 0.2.1-rc.1 起不再公开**（降级为未声明事件），**0.3.0 起明确弃用、不要新增监听者**。
- 模型可见即已记录：抵达模型请求的一切都必须能从会话日志重建。新增模型可见输入需要一个会话事件，或用 `agent.inject()` 落到下一次获准请求。
- 新行为的归属位置以官方 architecture 的映射表为准；实验性 `ctx.agentTeams` 是显式启用的协作 core 服务（持久 roster、peer mailbox、任务 DAG）。

---

## 官方文档链接

> 本文为精简提炼，官方文档更新时请从以下 URL 获取新内容并修订本文：

- **架构总览（已发布页，中文）**：https://deepseek-harness.github.io/deepseek-harness/reference/ （源码：https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.zh.md ）
- **入门（Web UI / 模型配置）**：https://deepseek-harness.github.io/deepseek-harness/guide/quickstart
- **打包与安装插件（profile/bundle/配置层）**：https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish
- **能力 Seams 与核心服务（服务总表）**：https://deepseek-harness.github.io/deepseek-harness/reference/capability-seams
- **CLI 行为参考（源码仓库）**：https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/cli/reference/README.md
