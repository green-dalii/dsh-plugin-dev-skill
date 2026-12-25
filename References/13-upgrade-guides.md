# 13 · 升级指南索引与官方链接

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 本文件收录两类「本技能之外」的信息：① 上游升级指南原文在哪、哪些篇与本技能相关；② 官方文档入口。
> 与上游内置 skill **`dsh-doc`** 的分工（**重要：两者并存，不是替代关系**）独立成篇 `13b-dsh-doc-division.md`。
> 哪些版本改了什么，见 `12b-migration-errors.md` / `12c-migration-errors.md` / `12d-migration-errors.md` / `12e` / `12f` / `12g` / `12h` 与各篇 References；本文件只负责「去哪读原文」。

## 0. 官方文档入口

- 开发者第一步：https://deepseek-harness.github.io/deepseek-harness/develop/basic/ （中文）/ `/en/develop/basic/`（英文）
- 服务与 seam 全局视图：https://deepseek-harness.github.io/deepseek-harness/reference/capability-seams
- 文档站只发布 `develop/**`、`guide/**`、`reference/**` 与部分 `reference/subsystems/*`；`glossary`、`defensive-patterns` 以及多数 `subsystems/**` 页面**只在 GitHub 仓库里**，本目录各篇已在相应位置给出仓库链接。**事件矩阵**原在 `docs/event-producer-consumer*.md`，上游已于 2026-12-13 退役该生成清单，改为把事件声明**生成进各子系统页面的 `cordis-surface` 区块**（查 `reference/cordis-api/events` 与各子系统页）。

## 1. 上游升级指南

> **以标签实际树 + 源码为准**：`docs/upgrade-guide/v<T>/` 是「作者写 guide 时的 root 版本」，不等于落地版本。**0.4.0-alpha.1 的标签补齐了之前看似没有的目录**：`v0.3.0-rc.2/` 4→**11**、`v0.3.0-rc.3/` 0→**5**、`v0.3.0-rc.4/` 0→**13**，并新增 `v0.4.0-alpha.1/` **11** 篇；`v0.2.3-alpha.4/` 22→**21**（删 `exec-host-ssh-node-runtime`）。这些 guide 描述的代码**逐条按 tag 源码核实全部在 alpha.1 落地**（rc.4 / rc.5 都没有）；`v0.3.0-rc.5/` 无目录。现存 **27 个目录 / 318 篇**。
>
> 更早的例外：`v0.1.7-rc.2/`(2)、`v0.2.1-alpha.1/`(22)、`v0.2.2-rc.2/`(13) 都在；`0.2.1-alpha.5` 与 `0.2.1-rc.5` 没有目录。目录名≠落地版本（`working_directory` 删除延后多个版本）——**以源码为准**（见 §2）。

### 0.2.0-rc.2 ~ 0.2.2-rc.3（0.9.x 旧基线）

目录：`v0.2.0-rc.2/`、`v0.2.1-alpha.{1,2,3,4}/`、`v0.2.1-rc.{1,2,3,4}/`、`v0.2.2-alpha.2/`、`v0.2.2-alpha.3/`、`v0.2.2-rc.1/`、`v0.2.2-rc.2/`。插件相关：`plugin-engines-dsh` / `plugin-install-over-installed` / `conditional-tools` / `tool-executor-plugins` / `session-projection-handles` / `session-store-writes` / `attachment-read-access` / `ptc-script-format` / `web-fetch-private-destinations` / `independent-session-forks`（并入 `12b`）；`office-kit-package` / `subagent-names` / `attachment-error-codes` / `plugin-update-method` / `session-append-overloads` / `terminal-backend-cleanup-error` / `runtime-context-reminders` / `web-search-billing` / `dsh-doc-skill`（`dsh-doc` 见 `13b`）。其余 `cua-*` / `forge-*` / `account-*` 属宿主侧。

### 0.2.2-rc.4 ~ 0.2.3-alpha.4

- **rc.3（22 篇，16 相关）**：`cordis-inspect-tool` / `cordis-loader-entry-validation` / `action-card-blocks` / `create-worktree-tool-merged` / `working-directory-tool-removed` / `deepseek-request-auth` / `deepseek-file-policy` / `deepseek-refusal-code` / `profile-context-overlay-paths` / `ptc-mcp-image-values` / `ptc-output-limit` / `ptc-tool-result-inspection` / `session-fork-source` / `subagent-initial-task-source` / `subagent-model-selection-live-setting` / `upstream-skills-base-row`。
- **rc.4（3 篇）**：`web-search-deepseek-model-default` / `workspace-write-boundary-follows-root` / `forge-rate-limited-failure`（仅边界摘要）。**rc.5（14 篇，11 相关）**：`compaction-summary-preview` / `independent-action-cards` / `list-agents-capacity` / `office-single-skill` / `personalized-recommendations-bundle-retired` / `pi-image-resize-defaults` / `ptc-default-scoped-repl` / `sdk-prompt-time-zone` / `session-query-inspect-session-removed` / `system-prompt-integrations` / `archive-worktrees-without-sandbox-policy`（CUA 三篇属宿主内部）。**0.2.3-alpha.1（1 篇）**：`node-24-22-3`。Client/Web UI 的 `client-hmr-plugin-events-stream` / `session-panel-entries` / `session-retain-conversation-facet` / `settings-section-plugins-page` 保持 SKIP。
- **alpha.2（30 篇）/ alpha.3（24 篇）/ alpha.4（21 篇）**——**目录是后补的**（alpha.2 到 alpha.3 才齐、alpha.3 到 alpha.4、alpha.4 到 0.3.0-alpha.1）。相关篇名：alpha.2 补漏 `tool-registry-roots` / `apply-patch-default-on` / `bundle-row-package-selection` / `cordis-inspect-providers-host-runner` / `sdk-cordis-inspect` / `invalid-tool-arguments-code` / `office-tools-renamed-document` / `sqlite-event-rows` / `time-context-reminder` / `workspace-changes-timeout` / `headless-session-preset`；alpha.3 `session-store-package` / `session-data-package` / `session-construction-data` / `session-empty-seed` / `tool-call-parent` / `cordis-emit-error-isolation` / `cordis-listener-removal-snapshot` / `ptc-state-loss` / `pi-ai-model-catalog` / `pi-ai-request-defaults` / `message-feedback-live-sessions`；alpha.4 `agent-creation-registry` / `declarative-agent-config` / `session-data-service-binding` / `session-state-map` / `session-projection-publication` / `session-projection-stopped-units` / `projection-cache-cached-snapshot-options` / `unrecorded-session-preset` / `subagent-continuable-provider` / `ptc-bootstrap-protocol` / `pi-ai-1-9-model-catalog` / `working-directory-context-plugin` / `exec-host-rename` / `exec-host-ssh-bootstrap-settings` / `deepseek-chat-import-bundle-retired`。SKIP（只进 `14`）：`app-cast-frame-rate` / `cua-macos-window-watches` / `cua-windows-user-active` / `session-panel-activities-api` / `forge-viewer-list-queries` / `forge-tool-missing-failure`。

### 0.3.0-alpha.1 ~ 0.4.0-alpha.1（当前基线）

| 目录 | 篇数 | 篇名 |
|---|---|---|
| `v0.3.0-alpha.1/` | 1 | `client-ui-rewind-removed`（SKIP） |
| `v0.3.0-rc.1/` | 1 | `cua-bundle-retired`（进 `07`/`07b`） |
| `v0.3.0-rc.2/` | 11 | **rc.3 前后 4 篇**：`cua-native-cleanup`（SKIP）、`chat-tools`、`computer-use-skill`、`cua-default-enabled`（后 3 篇进 `12e`）；**alpha.1 回填 7 篇**：`agent-testing-register`、`chat-session-stats`(SKIP)、`pi-ai-1-10-model-catalog`、`pi-image-dimensions`、`session-fork-origin-removed`、`session-fork-stored-cut`、`session-persistence-fork-continuation`——全部进 `12g`/`12h`（或 `05b`） |
| `v0.3.0-rc.3/` | 5 | **alpha.1 回填**：`exec-host-allowed-hosts`、`exec-host-policy-rename`、`exec-host-workspaces`(SKIP)、`session-history-events`、`workflow-ralph-removal` — 前 2 与后 1 进 `12g`/`12h` |
| `v0.3.0-rc.4/` | 13 | **alpha.1 回填**：`agent-factory-start`、`agent-request-finish-event`、`compaction-basic-retain-keys`、`compaction-summary-output-room`、`credentials-required-at-startup`、`cua-normalized-coordinates`(SKIP)、`cua-system-input-requests`(SKIP)、`forge-worktree-split`(SKIP)、`session-directory-readers`(SKIP)、`session-persistence-deletion-members`、`ssh-connect-timeout`、`subagent-results`、`tool-registry-selector` —— 全部进 `12g`/`12h` |
| `v0.3.0-rc.5/` | 0 | **无目录**（只发布 pwsh `description` 可省，见 `12f`） |
| `v0.4.0-alpha.1/` | 11 | `agent-carrier`、`auxiliary-models`、`cordis-associate-colon`、`cordis-event-options`、`job-registry-detach`、`new-file-preview-removal`(SKIP)、`pi-ai-1-11-model-catalog`、`subagent-parent-options`、`workspace-client-environments`、`workspace-environment`、`workspace-identity-by-id` —— 全部进 `12g`/`12h` |

对应 release notes：v0.3.0-alpha.1（移除 agent-loop 工厂方法、声明式 agents，pi-ai 1.9.0、sdk-preset）、rc.1（汇总 rc.5 以来变更）、rc.2（CUA 内置插件设置、cua-mcp 模板）、rc.3（CUA 默认启用、Chat preset 白名单、阻塞提问超时）、rc.4（纯版本号 + bash description）、rc.5（pwsh description）、**v0.4.0-alpha.1**（辅助模型、工作区多目录、Cordis `:`/EventOptions、pi-ai 1.11、workflow/Ralph 移除、`agent/request-finish`、移除 agent-tool-presentation、SessionPersistence 删除接口、worktree 拆包、CUA normalized / 系统输入默认、凭据必需项）。

## 2. ⚠️ 陷阱：`master` 分支的指南超前于发布标签（历史教训）

`master` 上后补的篇目在**当时的**发布标签里并不存在、内容也未落到该标签的代码（逐条用源码验证过）。**所以 0.9.x 基线没有提前跟进它们。** 本次基线 `dsh-v0.4.0-alpha.1` 又印证一次：alpha.1 标签回填的 36 篇 guide 的代码全在 alpha.1（比目录名晚）。PTC 相关已落地：`PtcProgramFormat` 含 `scoped-repl`、bootstrap 协议升 **6**、Node API 可禁用。

> 判断方法：拿不准某篇指南是否已落地时，**去 tag 对应的源码里 grep 该 API 是否存在**，而不是看 `master` 上有没有这篇 guide。例：0.3.0-alpha.1 的指南说声明式 `agents:` 会让配置校验失败，但 rc.2 源码里该键是 `z.any()` 的 deprecated 忽略项——**以源码为准**。rc.3 同样如此：`chat-tools` 说被排除的工具名返回 `UNKNOWN_TOOL`，rc.3 源码里 `tool-registry-native` 确实新增了 `Config.allow`。

## 3. 其它入口

PTC 运行时子系统（0.2.0 起从 `code-runtime` 改名为 `ptc-runtime`）与 Claude Code Mods 兼容层（0.2.1-alpha.1 新增的实验性 bridge，**仅仓库**）：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/ptc-runtime 与 https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/claude-code-mods.md 。

- 源码仓库：https://github.com/deepseek-ai/deepseek-harness
- 本技能自身：https://github.com/green-dalii/dsh-plugin-dev-skill （版本见仓库根 `VERSION`；载入后自查流程见 `15-self-update.md`）

> 索引与**术语对照表**（上游重命名备忘，如 Code Mode → PTC mode、`CallId` → `ToolCallId`、`ctx.codeRuntime` → `ctx.ptcRuntime`）见 `00-INDEX.md`；与上游内置 skill **`dsh-doc`** 的分工见 `13b-dsh-doc-division.md`。
