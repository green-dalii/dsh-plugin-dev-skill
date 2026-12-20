# 13b · 与上游内置 skill `dsh-doc` 的分工

> SDK 基线：`@deepseek-ai/*` **0.3.0-rc.4**（cordis **4.2.1**）。
>
> 本文件原为 `13-upgrade-guides.md` 的一节（0.13.0 起独立成篇）：讲清「上游内置 `dsh-doc` 与本技能为什么并存、各管什么、怎么分流」。
> 上游升级指南的篇名索引与官方链接在 `13-upgrade-guides.md`。

## 1. `dsh-doc` 是什么

DSH 自 0.2.2-rc.2 起把四个创作类 skill（含 `cordis-plugin-development`）合并成单个 **`dsh-doc`**，随 `@deepseek-ai/dsh-agent-preset` 发行，位于 `skills/dsh-doc/`。

**它不是创作模式专属**：`skill-filesystem` 的 `customSkillDirs` 指向该目录，而 `standard` / `ptc` / `cordis` 三个 preset 都挂了 `skill-filesystem`。**创作模式**（preset id `cordis`）与标准模式的差别不只是 persona（多一句「You help the user customize DeepSeek Harness itself.」）与 `order`：它还对 `skill-filesystem` 设了 `excludedSkills: [official-plugins, personalized-pages]`、并调整了 `tool-document` 等行的 `disabled` 条件。**只读**运行时探针 **`cordis_inspect`** 由 `@deepseek-ai/dsh-tool-cordis` 提供——`standard` preset 同样挂载它（0.2.3-alpha.1 起由 `cordis_inspect_list` / `cordis_inspect_query` 合并而来）。

## 2. 为什么两者并存

**`dsh-doc` 是路由层，不是手册。** 它的 `SKILL.md` 只有 44 行、约 4.9 KB，知识来源优先级为：运行时探针 → 装机文档（`$DSH_INSTALL_DIR/docs/`）与包源码 → 两者都拿不到时明说「未验证」。**上游是有意不写 API 的**：技能正文超过 **8192 字符**会被 tool-result pruner 砍到只剩首尾，所以它把细节全放在 `references/`（单篇 `packages.md` 就有 54 KB）里按需读取。本技能的 SKILL.md 也遵守同一条预算。

两者解决的问题域不同，不是替代关系：

| | `dsh-doc` | 本技能 |
|---|---|---|
| 依赖 | 装机路径 + 活体探针 | 纯静态文档，可离线 |
| 权威性 | **运行中实例的现役签名** | 声明基线上的 API 契约 |
| 覆盖面 | Service / UI Slot / profile 运行态 | 打包、配置层顺序、代码模板、跨版本累积清单 |
| 宿主限制 | 必须在 DSH 里跑 | Claude Code / Codex / Cursor 等任意 CLI agent |

## 3. 分流表

| 你要做的事 | 用哪个 |
|---|---|
| 查一个正在运行的 DSH 里某个 Service 的**现役**方法/事件签名 | `dsh-doc`（`cordis_inspect`，活体权威） |
| 装一个 bundle 进 profile、看 `application`/`warnings`、在新会话里验证 | `dsh-doc`（`install_bundle` 全生命周期比我方详细） |
| 写 Web Client / UI 插件（slots、theme token、chat row、图标与详情页） | `dsh-doc`（本技能**明确不做 UI**） |
| 连 MCP server、写 agent preset | `dsh-doc` |
| 离线查 API 手册、要能直接照抄的 TS 模板 | **本技能** |
| 想知道「从哪个版本起改了什么」的累积清单 | **本技能**（`12b` ~ `12f`） |
| 在 Claude Code / Codex / Cursor 等**非 DSH 宿主**里改 DSH 插件 | **本技能**（`dsh-doc` 依赖装机路径与探针，换宿主不可用） |
| 需要一份 seam 全景图 / capability 分层设计模式 | **本技能**（`08*`） |

> 两者装在同一台机器上并不冲突，技能目录里会同时出现两个条目；按上表分流即可。

## 4. 边界模糊时的判定顺序

1. **能问活体就问活体**——`dsh-doc` 的探针读的是**当前运行实例**，比任何静态文档新。
2. **要写代码就查本技能**——模板、配置层顺序、打包语义，静态文档才写得全。
3. **两处冲突时以活体为准**，并回到上游源码/文档确认是不是本技能基线落后了（修订流程见 `15-self-update.md`）。
