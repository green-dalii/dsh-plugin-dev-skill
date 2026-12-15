# 13 · 升级指南索引、官方链接与 dsh-doc 分工

> SDK 基线：`@deepseek-ai/*` **0.3.0-rc.2**（cordis **4.2.0**）。

> 本文件收录三类「本技能之外」的信息：① 上游升级指南原文在哪、哪些篇与本技能相关；② 官方文档入口；
> ③ 上游内置 skill **`dsh-doc`** 与本技能的分工（**重要：两者并存，不是替代关系**）。
> 哪些版本改了什么，见 `12b-migration-errors.md` / `12c-migration-errors.md` / `12d-migration-errors.md` 与各篇 References；本文件只负责「去哪读原文」。

## 0. 官方文档入口

- 开发者第一步：https://deepseek-harness.github.io/deepseek-harness/develop/basic/ （中文）/ `/en/develop/basic/`（英文）
- 服务与 seam 全局视图：https://deepseek-harness.github.io/deepseek-harness/reference/capability-seams
- 文档站只发布 `develop/**`、`guide/**`、`reference/**` 与部分 `reference/subsystems/*`；`glossary`、`defensive-patterns` 以及多数 `subsystems/**` 页面**只在 GitHub 仓库里**，本目录各篇已在相应位置给出仓库链接。**事件矩阵**原在 `docs/event-producer-consumer*.md`，上游已于 2026-12-13 退役该生成清单，改为把事件声明**生成进各子系统页面的 `cordis-surface` 区块**（查 `reference/cordis-api/events` 与各子系统页）。

## 1. 上游升级指南

> **不要依赖篇数**：`docs/upgrade-guide/v<T>/` 的篇数在补丁版本之间会变（目录按「离开的版本」命名，`vT/` 描述的是从 vT 升到下一个版本）。**以遍历目录得到的实际篇目为准**，本文件只给稳定的篇名线索。

### 0.2.0-rc.2 ~ 0.2.1-alpha.4

`docs/upgrade-guide/v0.2.0-rc.2/`（含 `remove-runtime-invariants`、`subpath-plugin-display-manifest`、`schedule-bundle-retired`、`account-sign-in-errors`）与 `v0.2.1-alpha.{2,3,4}/`（插件相关：`plugin-engines-dsh` / `plugin-install-over-installed` / `sdk-minimal-image-compaction` / `stored-credentials-precedence` / `pi-ai-model-discovery`）：https://github.com/deepseek-ai/deepseek-harness/tree/master/docs/upgrade-guide 。其余如 Azure route、DeepSeek 账户、Desktop 快捷键不影响插件开发。

### 0.2.1-rc.1 ~ 0.2.2-alpha.2

同在 `docs/upgrade-guide/` 下（`v0.2.1-rc.{1,2,3,4}/` 与 `v0.2.2-alpha.2/`）。插件相关篇名（以目录为准）：`conditional-tools` / `tool-executor-plugins` / `session-projection-handles` / `session-store-writes` / `attachment-read-access` / `llm-request-purpose-declarations` / `ptc-script-format` / `ptc-caller-cancellation` / `web-fetch-private-destinations` / `independent-session-forks` 等，已并入 `12b` 与 `03c`/`05b`/`06b`/`07*`。

### 0.2.2-alpha.3 ~ 0.2.2-rc.3（0.9.x 旧基线）

按 `docs/upgrade-guide/v0.2.2-alpha.3/` 与 `v0.2.2-rc.1/` 打开。插件相关 9 篇：`office-kit-package` / `subagent-names` / `attachment-error-codes` / `plugin-update-method` / `session-append-overloads` / `terminal-backend-cleanup-error` / `runtime-context-reminders` / `web-search-billing` / `dsh-doc-skill`。其余（`cua-*`、`forge-*`、`account-*`）属 UI/CUA/账户宿主侧，未进正文。

### 0.2.2-rc.4 ~ 0.2.3-alpha.3

- **rc.3 目录（22 篇，16 篇相关）**：`cordis-inspect-tool` / `cordis-loader-entry-validation` / `action-card-blocks` / `create-worktree-tool-merged` / `working-directory-tool-removed` / `deepseek-request-auth` / `deepseek-file-policy` / `deepseek-refusal-code` / `profile-context-overlay-paths` / `ptc-mcp-image-values` / `ptc-output-limit` / `ptc-tool-result-inspection` / `session-fork-source` / `subagent-initial-task-source` / `subagent-model-selection-live-setting` / `upstream-skills-base-row`。
- **rc.4（3 篇，全相关）**：`web-search-deepseek-model-default` / `workspace-write-boundary-follows-root` / `forge-rate-limited-failure`（仅边界摘要）。
- **rc.5（14 篇，11 篇相关）**：`compaction-summary-preview` / `independent-action-cards` / `list-agents-capacity` / `office-single-skill` / `personalized-recommendations-bundle-retired` / `pi-image-resize-defaults` / `ptc-default-scoped-repl` / `sdk-prompt-time-zone` / `session-query-inspect-session-removed` / `system-prompt-integrations` / `archive-worktrees-without-sandbox-policy`。CUA 三篇属宿主内部。
- **0.2.3-alpha.1（1 篇）**：`node-24-22-3`。

Client/Web UI 的 `client-hmr-plugin-events-stream` / `session-panel-entries` / `session-retain-conversation-facet` / `settings-section-plugins-page` 按设计决策保持 SKIP。

### 0.2.3-alpha.2（30 篇）/ alpha.3（24 篇）/ alpha.4（22 篇，后补）

**alpha.2 目录在 `dsh-v0.2.3-alpha.4` 标签下才出现**，alpha.3 目录同理。**alpha.4 目录到 `dsh-v0.3.0-rc.2` 标签才出现**——目录名按「离开的版本」命名，所以它的内容其实是 **0.3.0-alpha.1 那一版发布的改动**。

- **alpha.2 补漏（已进正文）**：`tool-registry-roots` / `apply-patch-default-on` / `bundle-row-package-selection` / `cordis-inspect-providers-host-runner` / `sdk-cordis-inspect` / `invalid-tool-arguments-code` / `office-tools-renamed-document` / `sqlite-event-rows` / `time-context-reminder` / `workspace-changes-timeout` / `headless-session-preset`。
- **alpha.3 新增（已进正文）**：`session-store-package` / `session-data-package` / `session-construction-data` / `session-empty-seed` / `tool-call-parent` / `cordis-emit-error-isolation` / `cordis-listener-removal-snapshot` / `ptc-state-loss` / `pi-ai-model-catalog` / `pi-ai-request-defaults` / `message-feedback-live-sessions`。
- **alpha.4 新增（22 篇，已进正文 16 篇）**：`agent-creation-registry` / `declarative-agent-config` / `session-data-service-binding` / `session-state-map` / `session-projection-publication` / `session-projection-stopped-units` / `projection-cache-cached-snapshot-options` / `unrecorded-session-preset` / `subagent-continuable-provider` / `ptc-bootstrap-protocol` / `pi-ai-1-9-model-catalog` / `working-directory-context-plugin` / `exec-host-rename` / `exec-host-ssh-bootstrap-settings` / `exec-host-ssh-node-runtime` / `deepseek-chat-import-bundle-retired`。
- **SKIP（只进 `14` 边界摘要）**：`app-cast-frame-rate` / `cua-macos-window-watches` / `cua-windows-user-active` / `session-panel-activities-api` / `forge-viewer-list-queries` / `forge-tool-missing-failure`。

### 0.3.0-alpha.1 / rc.1 / rc.2（当前基线）

| 目录 | 篇数 | 篇名 |
|---|---|---|
| `v0.3.0-alpha.1/` | 1 | `client-ui-rewind-removed`（**SKIP**，只进 `14`） |
| `v0.3.0-rc.1/` | 1 | `cua-bundle-retired`（bundle 退役，**已进正文** `07`/`07b`） |
| `v0.3.0-rc.2/` | 1 | `cua-native-cleanup`（原生构建残留清理，**SKIP**） |

对应 release notes：v0.3.0-alpha.1（移除 `agent-loop` 工厂方法与声明式 `agents` 配置、Session 投影状态拆入 SessionData、PTC 可禁用 Node API、pi-ai 升 1.9.0、SDK 新增 `sdk-preset` profile）、v0.3.0-rc.1（**汇总 rc.5 以来的主要变更**：MCP/CLI 连接器、插件市场支持 Git 仓库、会话状态面板、`/office` 技能统一、工作树体验、pi-ai 图片缩放）、v0.3.0-rc.2（Computer Use 改为内置插件设置、`cua-mcp` 官方模板）。

## 2. ⚠️ 陷阱：`master` 分支的指南超前于发布标签（历史教训）

`master` 上后补的篇目在**当时的**发布标签里并不存在、内容也未落到该标签的代码（逐条用源码验证过）。**所以 0.9.x 基线没有提前跟进它们。** 本次升基线到 `dsh-v0.3.0-rc.2` 后，PTC 相关已落地：`PtcProgramFormat` 含 `scoped-repl`、bootstrap 协议升 **6**、Node API 可禁用。

> 判断方法：拿不准某篇指南是否已落地时，**去 tag 对应的源码里 grep 该 API 是否存在**，而不是看 `master` 上有没有这篇 guide。例：0.3.0-alpha.1 的指南说声明式 `agents:` 会让配置校验失败，但 rc.2 源码里该键是 `z.any()` 的 deprecated 忽略项——**以 rc.2 源码为准**。

## 3. 与上游内置 skill `dsh-doc` 的分工

DSH 自 0.2.2-rc.1 起把四个创作类 skill（含 `cordis-plugin-development`）合并成单个 **`dsh-doc`**，随 `@deepseek-ai/dsh-agent-preset` 发行，位于 `skills/dsh-doc/`。

**它不是创作模式专属**：`skill-filesystem` 的 `customSkillDirs` 指向该目录，而 `standard` / `ptc` / `cordis` 三个 preset 都挂了 `skill-filesystem`。**创作模式**（preset id `cordis`）比标准模式多出来的只有两样：改写过的 persona，以及 `@deepseek-ai/dsh-tool-cordis` 提供的**只读**运行时探针 **`cordis_inspect`**（0.2.2-rc.4 起由原 `cordis_inspect_list` / `cordis_inspect_query` 合并而来）。

**`dsh-doc` 是路由层，不是手册。** 它的 `SKILL.md` 只有 41 行、约 4.6 KB，知识来源优先级为：运行时探针 → 装机文档（`$DSH_INSTALL_DIR/docs/`）与包源码 → 两者都拿不到时明说「未验证」。**上游是有意不写 API 的**：技能正文超过 **8192 字符**会被 tool-result pruner 砍到只剩首尾，所以它把细节全放在 `references/`（单篇 `packages.md` 就有 44 KB）里按需读取。本技能的 SKILL.md 也遵守同一条预算。

| 你要做的事 | 用哪个 |
|---|---|
| 查一个正在运行的 DSH 里某个 Service 的**现役**方法/事件签名 | `dsh-doc`（`cordis_inspect`，活体权威） |
| 装一个 bundle 进 profile、看 `application`/`warnings`、在新会话里验证 | `dsh-doc`（`install_bundle` 全生命周期比我方详细） |
| 写 Web Client / UI 插件（slots、theme token、chat row、图标与详情页） | `dsh-doc`（本技能**明确不做 UI**） |
| 连 MCP server、写 agent preset | `dsh-doc` |
| 离线查 API 手册、要能直接照抄的 TS 模板 | **本技能** |
| 想知道「从哪个版本起改了什么」的累积清单 | **本技能**（`12b`/`12c`/`12d`） |
| 在 Claude Code / Codex / Cursor 等**非 DSH 宿主**里改 DSH 插件 | **本技能**（`dsh-doc` 依赖装机路径与探针，换宿主不可用） |
| 需要一份 seam 全景图 / capability 分层设计模式 | **本技能**（`08*`） |

> 两者装在同一台机器上并不冲突，技能目录里会同时出现两个条目；按上表分流即可。

## 4. 其它入口

PTC 运行时子系统（自 0.2.1-alpha.1 起从 `code-runtime` 改名）与 Claude Code Mods 兼容层（0.2.1-alpha.1 新增的实验性 bridge，**仅仓库**）：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/ptc-runtime 与 https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/claude-code-mods.md 。

- 源码仓库：https://github.com/deepseek-ai/deepseek-harness
- 本技能自身：https://github.com/green-dalii/dsh-plugin-dev-skill （版本见仓库根 `VERSION`；载入后自查流程见 `15-self-update.md`）

> 索引与**术语对照表**（上游重命名备忘，如 Code Mode → PTC mode、`CallId` → `ToolCallId`、`ctx.codeRuntime` → `ctx.ptcRuntime`）见 `00-INDEX.md`。
