# 12e · 版本迁移错误（破坏性变更对照表：0.3.0-rc.3 补丁轮）

> 本文件是错误自查清单的第 5 篇：**0.3.0-rc.3** 这一补丁轮的变化。0.3.0 大版本本身见 `12d-migration-errors.md`；rc.4 ~ 0.2.3-alpha.4 见 `12c`；0.2.0 ~ 0.2.2-rc.3 见 `12b`；通用设计错误见 `12-mistakes.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> 源指南目录：`docs/upgrade-guide/v0.3.0-rc.2/`（rc.2 标签下 1 篇，rc.3 标签下 4 篇，新增 `chat-tools` / `computer-use-skill` / `cua-default-enabled`）——篇名索引见 `13-upgrade-guides.md`，原文总目录：https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/upgrade-guide 。

rc.3 不是 API 大改：**`ctx.agents`、`ctx.sessionData`、执行主机、PTC 协议 6 全部保持 rc.2 形态**（源码 diff 逐包核对过）。cordis `4.2.0 → 4.2.1` **只动了版本号**，`vendor/cordis/src` 无改动。

## 工具可见性

| 错误 | 修正 |
|---|---|
| 自带插件的工具在 Chat 模式下调不到，报 `UNKNOWN_TOOL` | 0.3.0-rc.3 起内置 `chat` preset 只提供 `web_search` / `web_fetch`；根注册表行新增 **`config.allow`**（`@deepseek-ai/dsh-tool-registry-native`）按名限权：省略 = 该 scope 全部可见工具，空数组 = 一个都不给，被排除的名字以 `UNKNOWN_TOOL` 失败。过滤器同时作用于**直接注册到 Agent 上**的工具。见 `03c` §9 |
| 以为 `config.allow` 是 `ToolRegistry` 接口的一部分 | 不是：限权是**原生根插件**的配置，自定义根实现 `ToolRegistry` 不受它影响 |

## 运行时上下文可见性

| 错误 | 修正 |
|---|---|
| 认定 `Current working directory:` 上下文行**一定**出现在模型请求里 | 0.3.0-rc.3 起 `@deepseek-ai/dsh-working-directory-context` 新增 **`config.required`**（默认 `true`）：设 `false` 后该行归为**可选**运行时上下文，在作用域抑制可选上下文时被剔除——抑制由 **`@deepseek-ai/dsh-persona` 的 `includeRuntimeContext: false`** 触发。上游 Chat preset 就是这么配的（见 `04` §10） |

## 人工提问

| 错误 | 修正 |
|---|---|
| 把 `AskUserQuestionRequest` 当 interface 用 | 0.3.0-rc.3 起它改成 **union 类型**（`wait` 与 `timeoutMs` 互斥），`AskUserQuestionRequestEvent` 同样改成 union |
| 想要「问不到人自己超时」 | 0.3.0-rc.3 起 `ctx.userQuestions.ask({ timeoutMs })` 由 **Host** 持超时：到期抛 **`ASK_TIMED_OUT`**（应答方无视取消也生效），`timeoutMs` 非法抛 **`BAD_TIMEOUT`**。`watchTimeout` 只**观察**倒计时（不暂停），`holdTimeout` 永久停用超时但保留问题可答。见 `06` §9 |

## 新服务与默认值

| 错误 | 修正 |
|---|---|
| 预览覆盖层无处注册 | 0.3.0-rc.3 新增 **`ctx.appCastOverlays`**（`@deepseek-ai/dsh-app-cast` 提供）：`register(source)` 每个 `key` 一个属主，disposer 只撤自己。见 `06` §9 |
| 认为 `ui-cua` 默认关闭 | **0.3.0-rc.3 起 `ui-cua.enabled` 默认 `true`**（此前 `false`）：插件在 macOS / Windows 默认加载，`cua` / `cua_run_code` 与窗口预览随之可用；要关就显式写 `enabled: false` |
| CUA 内置 `computer-use` skill 不出现 | 0.3.0-rc.3 起 CUA 提供方的 `offerSkill` 默认 **`true`**（此前 `false`）：内置 skill 盖住**同一层**的同名自定义 skill，**项目级** skill 仍优先；另新增 `approvalTimeoutMs`（默认 30000 ms，`false` 表示不过期，只有挂了 `ui-cua` 的组合才生效） |

---

> 本补丁轮的 CUA / Client 侧影响面（`offerSkill` 优先级、`approvalTimeoutMs` 倒计时、Chat preset 的界面差异）只进 `13-upgrade-guides.md` 与 `14-workflow-and-scope.md` 的边界摘要，正文不再展开。
