# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 与 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.16.1] - 2026-12-25

首个经 npm Trusted Publishing（OIDC）发布的版本。0.16.0 是 npm 要求的首包引导（新包名必须完成一次交互式 2FA 发布，之后才能配置 trusted publisher）；从 0.16.1 起，发布不再需要任何长期 npm token。

### 新增

- **`.github/workflows/publish.yml`**：推送 `v*` tag 时由 GitHub Actions 以 OIDC 发布。`permissions` 仅 `contents: read` + `id-token: write`；Node 24；先校验 tag 与 `package.json` 版本一致并跑 `npm test`，再执行 `npm publish --access public --provenance`。无 `NPM_TOKEN` secret。

### 变更

- **`VERSION`**、`SKILL.md` `metadata.version`、`package.json`、双语 README 的 `skill-` 徽章：`0.16.0 → 0.16.1`。
- **双语 README**：Verification 段增加发布链路说明（0.16.1 起 OIDC + provenance，仓库无长期 npm token；0.16.0 为首包 2FA 引导）；结构树补 `publish.yml`。
- **`CONTRIBUTING.md`**：发版清单改为 Trusted Publishing 流程（`v*` tag 触发 OIDC；首次新包名需一次交互式 2FA；不再本地 `npm publish`）。
- **`AGENTS.md`**：`.github/workflows/` 纳入允许改动范围；记录 Trusted Publishing 的设计取舍与首包限制。

## [0.16.0] - 2026-12-25

首次发布到 npm（`dsh-plugin-dev-skill`）。技能事实与 SDK 基线（`0.4.0-alpha.1`）不变，本轮增加分发层并重写 README。

### 新增

- **`package.json`**：npm 元数据、`files` 白名单、`bin`、`engines`（Node ≥ 18）与 `publishConfig`（public、registry.npmjs.org）；`prepublishOnly` 跑 `npm test`。
- **`bin/install.mjs`**：零依赖安装器。默认把 `SKILL.md`、`VERSION`、`References/` 装到 `$DSH_HOME/skills/dsh-plugin-dev-skill`（默认 `~/.dsh/skills`）；支持 `--project`、`--dir <skills-dir>`、`--force`、`--version`、`--help`。`--project` 从 cwd 向上找到最近含 `.git` 的目录（无 `.git` 则退回 cwd），对齐 DSH 的项目根定义。已有副本以暂存目录换入，换入失败就回滚；符号链接（git 检出）原样保留；同名但非本技能的目录默认拒绝。
- **`test/install.test.mjs`**：8 项 `node:test` 测试，覆盖默认/自定义/项目路径（含 git 根解析）、就地更新、非技能目录拒绝与 `--force`、符号链接保护、CLI 参数。
- 中英 README 加入 **npm 版本徽章**与 **npm 月下载量徽章**；宿主兼容徽章收束为「DSH 实测基线」与「Agent Skills 标准」两枚。

### 变更

- **`README.md` / `README.zh-CN.md` 重写**：从按文件罗列的长文改成一条主线——一句话定位、`npx` 快速开始、五个插件面与 11 条铁律、与创作模式的分工、npm/git 两种安装、可执行的自检、精简结构树、6 条 FAQ。修正旧稿中残留的 `0.3.0-rc.4` / cordis `4.2.1` 基线与过时上游 tag 链接；正文链接改为绝对 GitHub URL，确保 npm 包页上同样可点。
- **`SKILL.md` frontmatter 合标准**：删去 DSH 专有的 `whenToUse` 键，把「何时加载」并入 `description`（371 字符，标准上限 1024），补 `license: MIT`；只保留 `name` / `license` / `description` / `metadata` 四个标准字段，官方 `skills-ref validate` 可过。DSH 仍从 description 得到同一触发提示。
- **`scripts/verify.sh`**：frontmatter 检查新增「仅允许 Agent Skills 标准字段」与 description 1..1024 字符上限；新增第 6 项 npm 包元数据检查（`package.json` 的 name/version 对齐 `SKILL.md`/`VERSION`、`files` 覆盖技能载荷、`bin` 存在、双语 README 带 npm 徽章与链接），可用 `SKIP_NPM=1` 跳过。
- **CI**：`verify` 任务增加 `npm test` 与 `npm pack --dry-run`。
- **`AGENTS.md`**：仓库不再描述为「没有运行时代码」；允许改动清单加入 `package.json`、`bin/`、`test/`；记录 npm 分发与安装器的设计取舍。
- **`CONTRIBUTING.md`**：验证命令加入 `npm test` 与 `npm pack --dry-run`；发版清单加入 `package.json` 版本与 `npm publish`。
- **`VERSION`**、`SKILL.md` `metadata.version`、README `skill-` 徽章：`0.15.0 → 0.16.0`。

### 修正

- 按上游 `docs/subsystems/skills.md` 与 `13b` 核对 README：`cordis_inspect` 与 Plugin Manager 并非创作模式专属（标准 preset 同样提供），创作模式的差异在 persona、顺序与技能排除；DSH 项目根取最近的含 `.git` 祖先；发现根补全 `$DSH_AGENTS_HOME/skills`；`verify.sh` 不再被描述为能判断语义对错。
- 把安装器的「原子替换」表述改为「暂存换入 + 失败回滚」：两次 `rename` 之间崩溃并非不可分割的事务。

## [0.15.0] - 2026-12-25

SDK 基线由 `dsh-v0.3.0-rc.4` 升到 **`dsh-v0.4.0-alpha.1`**（经 rc.5）。alpha.1 含 851 个提交、5,497 个文件；cordis `4.2.1 → 4.2.2-alpha.3`、pi-ai `1.9.0 → 1.11.0`（跨 1.10.0）、Loader/Include `1.2.1 → 1.2.2-alpha.3`。上游在 alpha.1 标签补齐了此前未见的指南目录（`v0.3.0-rc.2/` +7 → 11、`v0.3.0-rc.3/` +5、`v0.3.0-rc.4/` +13、`v0.4.0-alpha.1/` 11；`rc.5` 无目录），**逐条按 tag 源码核实这些变化全部在 alpha.1 落地**。

### 新增

- **`References/12g-migration-errors.md`**（0.4.0-alpha.1 · 上）：Agent 工厂与事件、子代理、工具注册表与执行主机、数据层与作业。**`12h-migration-errors.md`**（下）：Cordis、配置/模型/压缩、工作区与日程、UI 边界。References 35 → **37** 篇。
- `SKILL.md` §3 版本表新增 rc.5 与 0.4.0-alpha.1 两行；§4 路由补 `12g`/`12h`；铁律 11 补 `AgentFactory.start` 与 `createFromData` 的 `mode` 变化。

### 变更

- 全库基线声明、`metadata.sdk-baseline`、README 双语徽章与基线句、`AGENTS.md` 的 cordis 事实改为 `0.4.0-alpha.1` / cordis `4.2.2-alpha.3`；文档数 35 → 37。
- **`12f`**：标题与正文扩为 rc.4 / rc.5 两个补丁轮，补 `pwsh` 的「模型必填、执行可省」一行；注明 alpha.1 标签回填的 rc.3/rc.4 目录指南写的是 alpha.1 才落地的变化。
- **`13-upgrade-guides.md` §1 重写**：改为「以标签实际树 + 源码为准」；补上 rc.2(+7)、rc.3(5)、rc.4(13)、0.4.0-alpha.1(11) 的全部篇名与落地说明；`alpha.4` 22 → 21（删 `exec-host-ssh-node-runtime`）；现存 27 目录 / 318 篇。
- **`07b`**：新增 §10.3（agent-tool-presentation 移除、ralph-bundle 退役、exec-host-policy、存储 v3）；SSH 的 Node 解析改为「先用目标机 PATH 上兼容 Node，缺失才装受管版」。
- **`14`**：新增 0.4.0-alpha.1 边界摘要（workspace environments、worktree 拆出、CUA normalized/系统输入默认、newFilePreview/session.page）；并压缩 0.2.x 的旧边界条目。
- **`00b`**：更新 `dsh-tool-exec-host`、`agent-tool-presentation`、pi-ai、`cordis_inspect` 等行；新增 16 条 alpha.1 改名/删除条目；删去 16 条旧的非改名条目（其内容在 `12b`–`12f`）。
- **`00-INDEX`** / **`12-mistakes`** / **`12b`** / **`13b`**：补 12g/12h 指针，版本带范围到 `12h`。

### 修正（对照 alpha.1 源码逐条核实）

- **`02b`**：`createFromData` 无 `mode`（`mode:'restore'` 会先关 data 再抛 `AGENT_INVALID_OPTIONS`，始终 `startup`）；`create()` 只造空 Session、传 `seed`/`parentSource`/`inheritedEventCount`/`meta.isSeeded` 抛 `AGENT_INVALID_OPTIONS`、可省 `sessionId`；补 `AgentFactory.start`；`agent/request-error` → `agent/request-finish`；`agent/created.source` 补齐四值（旧错）。
- **`06b`**：`ctx.on`/`once` 第三参只收 `EventOptions`；`agent/request-finish` 取代 `agent/request-error`；`agent/assistant-stream` 单 payload；`tools/change` 还随 `setHosts`；新增 `agent/paused`/`agent/resumed`、`auxiliary-model/changed`、`environment/change`。
- **`03c`**：`dsh-agent-tool-presentation` **已移除**（不是 deprecated）→ 直挂 native/ptc 根；`ptc` preset 自带 `tool-registry-ptc`；补 `ctx.tools.getRegistration()`。
- **`03d`**：删 `workflow-ptc`；补 `tools:sdk` 逐工具分节、`run_code` 沙箱提权继承与内层 schema 省略。
- **`03e`**：`dsh-tool-exec-host` → **`dsh-exec-host-policy`**、`ctx.toolExecHosts` → `ctx.execHostPolicy`；`hosts()`/`selectionOf()`/`set()`/`allowHostSwitch` 删除，改 `allowedHosts`/`setAllowedHosts`/`currentHost`/`setCurrentHost`/`canSwitchHosts`；默认仅本机、`HOST_NOT_ALLOWED`；SSH `connectTimeoutMs` 默认 10000、Node 解析先 PATH；`capabilities` 的 `progress` 上报。
- **`03b`**：jobs 的 `JobSpec.attached`、`JobRegistry.detach`、`JobEvent` `'detached'`。
- **`03-tools`**：受约束 PTC 运行时 `exec.schema` 省略 `sandbox_permissions`/`justification`。
- **`04`**：Loader/Include 1.2.2-alpha.3、`isolate`/`intercept` 键规范化；删去不存在的 `Volatile.check()`（旧错）。
- **`05`**：`finish` 的 `requestId`/`traceId`、`max-tokens.maxTokens`、`LlmRuntime.stream()` 自动收窄输出上限。
- **`05b`**：`LlmError`/`LlmFailure` 的 `traceId`；pi-ai 段重写为 1.11.0 / 1.10.0 / 1.9.0 / 1.8.0 分版本（1.10.0 删 39 个、1.11.0 删 57 个等）。
- **`08b`**：`ctx.agents`/`ctx.tools`/`ctx.jobs`/`ctx.subagents`/`ctx.sessionPersistence` 行补 alpha.1 事实；新增 `ctx.auxiliaryModel` 行；`ctx.toolExecHosts` → `ctx.execHostPolicy`；删两条已在 `12c` 概括的旧迁移行。
- **`08c`**：删 `ctx.workflowEngine` 行与 workflow 提供方；`ctx.toolExecHosts` 行换为 `ctx.execHostPolicy`；新增 `ctx.worktreeUi` 行；表规模改 141 行 / 140 键 / 本目录 75 键；修正 `ctx.translator` 描述（旧错）；旧迁移表改成指向 `12c`。
- **`08d`**：fork 只截已存储事件（`INVALID_BOUNDARY`）、新增 `signal`、取消时关闭迟到写句柄；补 `SESSION_STATE_VERSION_CONFLICT`；修正 `stopped` 告警原文（旧错）。
- **`09` / `09b` / `06-services`**：cordis 4.2.2-alpha.3 两项公开变化（EventOptions、关联服务键 `:`）、`Service.tracker.associate`、Loader 1.2.2-alpha.3、`credentials` 为必需条目；`loader/patch-context` 实为 `Awaitable<void>`（旧错）。
- **`02-plugin-basics`**：`fiber.update` 返回 `Awaitable<void>`（旧错）；**`10`**：删去不存在的 `INACTIVE_ACCESS`/`UNDECLARED_ACCESS`（旧错）；**`11`**：两处 `request-finish`、workflow 行改「已删，用 subagent」、结构化输出协议句、`agent/assistant-stream` 监听签名（旧错）；**`01`**：webhook 包路径与组合包清单（旧错）。
- **`07`**：删重复的 `sessionData` 排序行。
- **`13b`**：`excludedSkills` 在 `tool-skill` 而非 `skill-filesystem`；删 cordis preset 不存在的 `tool-document` 句；`cordis_inspect` 合并版本经源码复核为 **0.2.3-alpha.1**（`SKILL.md` 同步改正）。
- **`12b`** 的「12c ~ 12h」指针、**`README` 双语**的 12g/12h 链接与文件树。


## [0.14.1] - 2026-12-20

第二轮审计（对照 rc.4 源码逐条核对）后的勘误。无新上游版本，无基线变化。

### 修正

- **`04-config.md` §7 重写**：`ctx.settings.installSection()` **在 0.3.0-rc.4 已不存在**（全仓无此符号）。改为当前模型：`Config` 字段标 `Volatile<T>`（`.volatile()`）→ 表单由 profile 条目自动投影 → 编辑走 `form.mutate(operations, expectedRevision)` → ConfigEditor + volatile HMR；列出 `ctx.settings` 现在的公开面（`configure/prepareDocument/describe/update/replace/mutate`）。
- **`11-cookbook.md` 两处失效代码**：UI 例子监听的 `assistant/chunk` 已是死事件（现为持久的 `assistant/message` + 瞬态 `agent/assistant-stream`）；定时器一行改为 `createUserMessage({ …, source: { kind: 'schedule' } })` + `agent.followup(msg)`（`followup` 只收一个参数）。
- **`09-cordis-primer.md` / `09b`**：`Service.config` / `Service.resolveConfig` 不存在 → `Service.metadata` / `Service.mergeIntercept` / `Service.resolveIntercept`；`internal/update` 监听器签名改为 `next: () => Awaitable<void>`、事件返回 `Awaitable<void>`；Loader / Include 版本 → **1.2.1**；「对照 cordis 4.1.0 类型定义」→ 4.2.1。
- **`06b-events.md`**：`session/attachment` 是 **Remote 方法**，不是 Cordis 事件；`assistant/chunk` 从 `session/event` 类型列表移除（→ `assistant/message` / `assistant/attempt`）；`agent/created.source` 是四值（`startup` / `resume` / `clear` / `compact`）；补回被空行截断的第二张表表头。
- **`05b-llm-errors.md`**：`LLM_FAILURE_CODES` **54** 个（原写 50）、未列出 21 个；`BuiltinLlmFailureCode` 自 **0.2.2-alpha.2** 起（原写 rc.3）；`HarnessError` 迁包时间改为「0.2.2-rc.1 前已存在」。
- **`05-llm-adapter.md`**：`block-end` 没有 `blockType`（是 `block.block.type`）。
- **`07-publish.md`**：`--from-default-profile` 是**替换**同名 profile（staging 后删除旧目录），不是「目标目录必须不存在」；随附模板补 `sdk-preset`、`cua-mcp`。
- **版本号再校正**（按源码落地）：`12b` 的 `presentAs` 移除 / `ProjectionHandle` thenable / `BuiltinLlmFailureCode` → **0.2.2-alpha.2**；`12c` 的 `cordis_inspect` 合并、`ctx.deepseekAuth`、`parentSource` → **0.2.3-alpha.1**，pi-ai 1.8.0 → **alpha.4**；`00b` 的 `cordis_inspect_list` 合并 → **0.2.3-alpha.1**、`cua-bundle` 退役 → **0.3.0-rc.2**；`13b` 的 `dsh-doc` 合并 → **0.2.2-rc.2**；`13` 的目录后补标签（alpha.2 到 alpha.3 才齐、alpha.3 到 alpha.4、alpha.4 到 0.3.0-alpha.1）与 PTC 改名版本（0.2.0）。
- **`13b-dsh-doc-division.md`**：「创作模式比标准模式多两样」不成立（标准模式同样挂 `tool-cordis`；差别还有 `order`、`excludedSkills`、`disabled`）；`dsh-doc/SKILL.md` 41 行 4.6 KB → **44 行 4.9 KB**，`packages.md` 44 KB → **54 KB**；过期 §3 指针改为「0.13.0 起独立成篇」。
- **元数据与文档**：README 双语「四件事」→ 五件事并补第 5 条与 `SKIP_BASELINE=1`；中文版「10 条铁律」→ 11 条、迁移表清单补 `12f`；`13` / `12-mistakes` / `15-self-update` 的 verify 描述补新检查；`AGENTS.md` 的「每轮约 12 篇指南」→ 20–33 篇、参考文档数 25 → 35。
- **`12f-migration-errors.md`**：改掉「没有任何依赖、配置或接口变更」的自相矛盾（唯一接口面改动就是下面那条 `bash` 参数 schema）。

## [0.14.0] - 2026-12-20

SDK 基线由 `dsh-v0.3.0-rc.3` 升到 `dsh-v0.3.0-rc.4`。rc.4 是**纯版本号发布**：450 个 `package.json` 只改 `version`（`0.3.0-rc.3 → 0.3.0-rc.4`），**没有任何依赖、配置或接口变更**——cordis 仍 **4.2.1**（`vendor/` 逐文件 diff 为空）、pi-ai 仍 1.9.0；`docs/` 零 diff，**上游这一轮没有新增升级指南**（不存在 `docs/upgrade-guide/v0.3.0-rc.3/` 目录）。全 `ctx.*` 服务、`defineTool` 契约、事件与错误码事实继续有效，本轮没有为它改写任何既有规则。

### 变更

- **新增 `12f-migration-errors.md`**：rc.4 补丁轮迁移表。rc.4 唯一的实质源码改动——`bash` 工具在定义返回后把 `parameters.required` 覆写为 `['description', 'command']`，而 `defineTool` 闭包内的校验仍用未覆写的那份 schema：**`description` 模型侧必填、执行侧可省**（传空串才抛 `ToolArgsError`）。`03-tools.md` §3 补「模型必填、执行可省」手法一条。
- `13-upgrade-guides.md` 补 rc.4 目录行（0 篇）与 release notes 一句；`13` 的目录索引补齐此前遗漏的 `v0.1.7-rc.2/`、`v0.2.1-alpha.1/`、`v0.2.2-rc.2/` 三处（均真实存在），并注明 `0.2.1-alpha.5`、`0.2.1-rc.5` 两次发布**没有**指南目录。
- `References/` 由 34 篇增至 **35 篇**；`SKILL.md` §3 版本表新增 rc.4 行、§4 路由补 `12f`。

### 修正（对照 rc.4 源码复核）

- **Seam 角色 13 处错标**：按上游生成表 `docs/capability-seams.md` 改正——`ctx.subagentModelSelection`→core；`ctx.execHosts`→seam；`ctx.toolExecHosts`、`ctx.translator`、`ctx.cotTranslation`、`ctx.actionCards`、`ctx.forgePanel`、`ctx.forgeSession`、`ctx.liveshareShares`、`ctx.pluginRecommendations`→service；`ctx.workingDirectory`、`ctx.worktrees`、`ctx.forge`→seam。补表规模说明：上游 **140 行 / 139 个顶层 `ctx.*` 键**，本目录只收常用 74 个（原「110 项」已过时）。
- **`ctx.subagents.start` → `ctx.subagents.startActivation({ cwd, … })`**：`start` 早在 0.2.1-alpha.1 就被 `startActivation` 取代，4 处陈旧方法名一并更正。
- **`ctx.ptcRuntime` 的唯一随附实现是 `ptc-runtime-node`**：删去「实验性 Python 提供方」的旧说法（与 `03d` 自相矛盾）。
- **版本号标注改为「实际落地版本」**：`12c` 全表 29 行按源码复核重标（例如 `session-store` 拆分、`ToolCallParent`、`reportStateLoss`、`feedback/committed` 是 **0.2.3-alpha.4** 而非 alpha.3；root 注册表与 `INVALID_TOOL_ARGUMENTS` 是 **alpha.3** 而非 alpha.2；`scoped-repl`、`imageTargetBytes` 是 **0.2.3-alpha.1** 而非 rc.5；Node pin 是 **alpha.2** 而非 alpha.1；`workspace-write` 边界与 `web.searchProvider` 是 **rc.5** 而非 rc.4；`create_worktree` / `working_directory` 删除实际落地 **alpha.1**）；`12b` 的 `officeKit` 改名改为 **0.2.2-rc.2**；`12d` 与 `14` 的 `cua-bundle` 退役改为 **0.3.0-rc.2**；`14` 的 Schedule 重构改为 **0.2.2-alpha.3**、UI 改名区间改为 0.2.1-rc.3 ~ 0.2.2-alpha.3。`12c` 顶部补「版本号怎么读」一条。
- **Cordis 继承事件订正**：删去不存在的 `exit(signal)` 与 `hmr/config-update-failed`，补 `internal/commit`、`loader/volatile-update`（均见 `vendor/cordis` 源头）。
- `11-cookbook.md` 工作流引擎改为 `workflow-ptc`（`workflow-worker-thread` 已不存在）；`01-dsh-architecture.md` 的 `ctx.agentTeams` 角色表述改为 core 服务。
- **README 硬错误清理**：参考文档数（32/25/34 混用 → 35）、铁律条数（10 → 11）、`cordis_inspect_*` 旧工具名（→ `cordis_inspect`）、「110-service seam 目录」、`12b` 版本带标注（「至 rc.3」→「0.2.0 ~ 0.2.2-rc.3」）与 0.2.2-rc.4 ~ 0.2.3-alpha.4 的版本带写法。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.14.0**；`metadata.sdk-baseline` → **0.3.0-rc.4**；README 双语徽章、文件树与基线链接同步。
- `scripts/verify.sh` 新增 **[5] 基线声明 + 跨文件引用** 检查（每篇 References 开头必须声明与 `metadata.sdk-baseline` 相同的基线；活文档里提到的每个 `References/*.md` 都必须存在），可用 `SKIP_BASELINE=1` 关闭。`AGENTS.md` 的检查清单与「11 条铁律」同步。


## [0.13.0] - 2026-12-17

SDK 基线由 `dsh-v0.3.0-rc.2` 升到 `dsh-v0.3.0-rc.3`（cordis **4.2.0 → 4.2.1**），逐篇消化上游 `docs/upgrade-guide/v0.3.0-rc.2/` 目录在 rc.3 标签下新增的 3 篇（`chat-tools` / `computer-use-skill` / `cua-default-enabled`）与源码 diff。cordis `4.2.0 → 4.2.1` **只动版本号**（`vendor/cordis/src` 无改动），cordis 4.1.0 / 4.2.0-alpha.1 / 4.2.0 的 API 事实继续有效。rc.3 不是 API 大改：`ctx.agents`、`ctx.sessionData`、执行主机、PTC bootstrap 协议 6 全部保持 rc.2 形态（逐包 diff 核对）。

### 变更

- **根注册表新增名称白名单（0.3.0-rc.3）**：`@deepseek-ai/dsh-tool-registry-native` 新增 **`config.allow?: string[]`**——省略 = 该 scope 全部可见工具，空数组 = 一个都不给；过滤器同时作用于**直接注册到 Agent 上**的工具，被排除的名字以 `UNKNOWN_TOOL` 失败。内置 `chat` preset 靠它把工具收成 `web_search` / `web_fetch` 两个。写入 `03c-tools-pipeline.md` §9 与 `04-config.md` §10。
- **运行时上下文可见性可控（0.3.0-rc.3）**：`@deepseek-ai/dsh-working-directory-context` 新增 **`config.required?: boolean`**（默认 `true`）；设 `false` 后 `Current working directory:` 上下文行归为**可选**运行时上下文，在作用域抑制可选上下文时被剔除——抑制由 `@deepseek-ai/dsh-persona` 的 `includeRuntimeContext: false` 触发；在作用域内挂该行且 `required: false` 时不再装另一个请求前校验监听器（Host 行仍在）。写入 `04-config.md` §10。
- **人工提问支持阻塞超时（0.3.0-rc.3）**：`ctx.userQuestions.ask()` 新增 `timeoutMs`（Host 侧超时，与 `wait` 互斥），到期抛 `ASK_TIMED_OUT`、非法时长抛 `BAD_TIMEOUT`；新增 `watchTimeout()`（流式观察倒计时，不暂停）与 `holdTimeout()`（永久停用超时但保留问题可答）、`QuestionTimeoutId` / `QuestionTimeoutEvent` 类型；`AskUserQuestionRequest` 与 `AskUserQuestionRequestEvent` 由 interface 改成 **union**。写入 `06-services.md` §9。
- **新服务 `ctx.appCastOverlays`（0.3.0-rc.3）**：由 `@deepseek-ai/dsh-app-cast` 提供的应用预览覆盖层来源注册表，`register(source)` 每个 `key` 一个属主，disposer 只撤自己；配套类型 `AppCastOverlaySource` / `AppCastOverlayData` / `AppCastTarget`。写入 `06-services.md` §9 与 `08c-seams-platform.md`。
- **默认值翻转（0.3.0-rc.3）**：内置插件设置 **`ui-cua.enabled` 默认 `false → true`**（插件在 macOS / Windows 默认加载）；CUA 提供方 **`offerSkill` 默认 `false → true`**（内置 `computer-use` skill 盖住同层同名自定义 skill，项目级仍优先）；CUA 新增 `approvalTimeoutMs`（默认 30000 ms，`false` 不过期）。
- **结构**：新增 `12e-migration-errors.md`（0.3.0-rc.3 补丁轮迁移表）；`13-upgrade-guides.md` 的「与 `dsh-doc` 的分工」独立成篇 **`13b-dsh-doc-division.md`**（原 §3）；`13-upgrade-guides.md` 补 rc.3 目录与「以源码为准」纪律的 rc.3 例证；`08c-seams-platform.md` 合并重复的服务清单说明；`References/` 由 32 篇增至 **34 篇**。
- **Host/UI（0.3.0-rc.3，细节仅边界摘要）**：内置 `chat` preset 只提供 `web_search` / `web_fetch` 并省略工作目录上下文行；CUA 首次使用提示与审批倒计时（`approvalTimeoutMs`）。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.13.0**；`metadata.sdk-baseline` → **0.3.0-rc.3**；README 徽章与基线链接同步；`AGENTS.md` 的 cordis 基线句更新为 4.2.1。

## [0.12.0] - 2026-12-15

SDK 基线由 `dsh-v0.2.3-alpha.4` 升到 `dsh-v0.3.0-rc.2`（cordis 4.2.0-alpha.3 → **4.2.0 稳定版**），逐篇消化上游 `v0.2.3-alpha.4/` 目录 22 篇、`v0.3.0-alpha.1/` 1 篇、`v0.3.0-rc.1/` 1 篇与 `v0.3.0-rc.2/` 1 篇升级指南中与插件开发相关者。cordis `4.2.0-alpha.3 → 4.2.0` 只动版本号：`vendor/cordis/src` 九个文件与 alpha.4 标签逐字节相同，cordis 4.1.0 / 4.2.0-alpha.1 的 API 事实（`Fiber.update()` 返回 `Awaitable<void>`、`LoggerLevel` 数值、`internal/update` 签名、`emit` 错误隔离）继续有效。

### 变更

- **Agent 创建统一走 `ctx.agents`（0.3.0）**：`ctx.agentLoop.createAgent` / `resume` / `createFromData` **私有化**（`ctx.agentLoop.create(id, options?, meta?)` 保留）；`agent-loop` 配置的**声明式 `agents:` 数组退役**（保留为 deprecated 忽略项，非空数组每次加载告警一次）；`agent-loop/config-start-failed` 事件与 `CONFIGURED_AGENT_IDENTITIES_KEY` / `ctx.configuredAgentIdentities` 删除。`ctx.agents` 由 `@deepseek-ai/dsh-agent` 提供，驱动包 `dsh-agent-loop` 只注册工厂；新增 `ctx.agents.create/resume/createFromData`、`AgentHandle`、`agent.ctx` 每 Agent 作用域、`ctx.agents.withInitiator` 发起者作用域、`agent/*` 事件词表与 `agent/request` 弃用说明。详见新增 `02b-agent-lifecycle.md`。
- **Session 状态层重整（0.3.0）**：注册状态从投影注册表搬进 **`ctx.sessionData`**——`register(def)` 返回兼 effect disposer 与 `SessionStateHandle` 的值，`getState(key)` / `getStates(keys?)` 读取，`meta` 固定带 `seq` / `stateVersion` / `registered` / `error`；`evaluateState` 删除。`ProjectionSnapshot` 新增 `meta` 与 `error`，**停摆单元不再抛错**；`ctx.sessionProjections.checkpoint` / `restore` / `restoreFloor` / `viewCheckpoint` / `hydrate` 与 `ProjectionCheckpoint*` 类型删除，缓存读改 `getProjectionsFromCache(header, keys?, options?)`；`cachedPredecessorTitle` 删除。`ArraySessionData(log, service)` / `ReadonlyArraySessionData(log, service)` 构造多一个绑定 service，服务过期抛 `SESSION_DATA_SERVICE_UNAVAILABLE`；内核读在 Store 卸载后抛 `SESSION_STATE_UNREGISTERED`。详见新增 `08d-session-state-and-scopes.md`。
- **执行环境改名执行主机（0.3.0）**：`ToolDefinition.environment` → **`host`**（`'bound'` / `'explicit'` / `'independent'`）、`exec.environment` → **`exec.host`**、`ctx.tools.setEnvironments` → **`ctx.tools.setHosts`**、`ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` → **`HOST_UNSUPPORTED`** / **`HOST_UNAVAILABLE`**（`HostUnsupportedError` / `HostUnavailableError`）；`ToolCallParent.environment` → **`host`**。包族 `@deepseek-ai/dsh-environment*` → **`dsh-exec-host*`**（旧包已不存在），服务 `ctx.execHosts` / `ctx.toolExecHosts` / `ctx.execHostOption`，事件 `exec-hosts/change`，错误码前缀 `EXEC_HOST_*`；`workspace-root/change` 的 `data.environment` → **`data.host`**。新增 `03e-execution-hosts.md`。
- **PTC（0.3.0）**：bootstrap 协议 **5 → 6**（`ProgramBootData.disableNodeApi?: boolean`；宣告协议 3/4/5 的 bootstrap 在派发前被拒，独立分发的 `launch.bootstrapPath` 与 `dsh-ssh` 辅助须换同版本产物）；新增配置 **`disableNodeApi`**（默认 false，限制程序可见 API 面，是表层限制不是安全隔离）；PTC mode 章节从 `03c` 迁到 `03d`。
- **子代理（0.3.0）**：`SubagentProvider.prepareContinuable()` / `ContinuableCreateRequest` / `ContinuableCreateSpec` 删除，改 `readonly continuable = true` + `inheritsParentContext: true`；`childSessionMeta(parent, depth, isSeeded, preset)` 去掉 `isSeeded`。
- **LLM（0.3.0）**：pi-ai 升 **1.9.0**——删 **22** 个 chat 模型 ID、增 55 个、8 个 OpenRouter 模型容量下调；`qwen-token-plan` 两端点各删 `glm-5` / `kimi-k2.5` / `MiniMax-M2.5`；pi-ai 适配器按尺寸与字节上限缩图并正确估算图片 token。
- **配置与打包（0.3.0）**：`@deepseek-ai/dsh-cua-bundle` **退役**（改内置插件设置 `ui-cua.enabled`，默认 false）；`@deepseek-ai/dsh-deepseek-chat-import` 失去 bundle 角色（包保留、不再导出 `./cordis.patch.yml`，`dsh-web-app` 挂行，`archive` → `archiveFd`，新增 `stagingDirectory`，上限 5 GiB）；`@deepseek-ai/dsh-client-ui-rewind` **整包删除**；新增行 `@deepseek-ai/dsh-working-directory-context`（接管 `Current working directory:` 上下文行与请求前目录校验）与必需的 `sessionData` 提供方；SSH 执行主机的 ripgrep 下载设置移进 `bootstrap` 对象、旧字段加载即报错，默认部署受管 Node 运行时，守护进程路径改为 `~/.cache/dsh/daemon/daemon-1.js`；`dsh-agent-tool-presentation` 标注 Deprecated。
- **事件（0.3.0）**：新增 `tools/change`（根注册表选择/卸载）与 `exec-hosts/change`（无载荷）；`agent/created` 的 `source` 取 `'startup'` / `'resume'`；`agent/request` 明确弃用；投影帧语义变化（批量 append 只发一帧、客户端可见单元首次多发一帧、抢读不再抑制帧）。
- **Host/UI（0.3.0，细节仅边界摘要）**：`ctx.sessionActivities` → `ctx.sessionPanelActivities`；`ForgeFailure.code` / `ForgeReadiness.state` 新增 `'tool-missing'`；`ForgeViewerQuery` 新增必填 `state` / `order` / `author`；`app-cast` 帧率默认 30 → 15；Windows CUA 新增 `USER_ACTIVE`。
- **结构**：新增 `02b-agent-lifecycle.md`、`03e-execution-hosts.md`、`08d-session-state-and-scopes.md`、`12d-migration-errors.md`（0.3.0 大版本迁移表）、`00b-rename-glossary.md`（重命名术语对照独立成篇）；`12c-migration-errors.md` 恢复为 rc.4 ~ 0.2.3-alpha.4；`13-upgrade-guides.md` 补 0.3.0 三个目录与「以 rc.2 源码为准」的判断纪律。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.12.0**；`metadata.sdk-baseline` → **0.3.0-rc.2**；README 徽章与基线链接同步。

## [0.11.0] - 2026-12-09

SDK 基线由 `dsh-v0.2.3-alpha.2` 升到 `dsh-v0.2.3-alpha.4`（cordis 4.2.0-alpha.1 → 4.2.0-alpha.3），逐篇消化上游 alpha.2 目录 30 篇补漏与 alpha.3 目录 24 篇新增变更中与插件开发相关者。cordis 4.1.0 / 4.2.0-alpha.1 的 API 事实（`Fiber.update()` 返回 `Awaitable<void>`、`LoggerLevel` 数值、`internal/update` 签名）已在 alpha.4 源码复核，继续有效。

### 变更

- **工具根注册表（alpha.3）**：`dsh-tool-executor-*` / `setExecutor` / `ToolExecutor` 删除，改 `ctx.tools.setRoot(ToolRegistry)`；`NativeToolRegistry` / `PtcToolRegistry`（`mountRoot()`）为随附根；行 `tool-registry-native` / `tool-registry-ptc`。删除 `register(tool,{when})` / `resolve()` / `executable()` / `definitions()` / `schemas()` / `ResolvedToolSet` / `ToolActivation*` / `/run-code` / `createRunCodeTool()` / `RunCodeConfig` / `TOOL_ACTIVATION_FAILED`；错误码 `TOOL_EXECUTOR_UNAVAILABLE` → `TOOL_REGISTRY_UNAVAILABLE`。工具说明由每-Agent 注册表（`AgentToolRegistry.set(agent, names)`）与工具 `guidance` 承担。`ToolExecutionInput.parent` 改对象形 `ToolCallParent { token, environment }`。详见 `03c-tools-pipeline.md` §7/§9。
- **Session 数据层拆分（alpha.3）**：`dsh-session` 不再是插件（仅接口与类型），`dsh-session-store` 提供 `ctx.sessions`，新增 `dsh-session-data`（抽象 `ctx.sessionData`）与 `dsh-session-data-persisted` 提供方。`Session.create` / `fromRestore` / `SessionStore.create/prepare/fork` 旧重载删除；改先建可写 Session data（`ctx.sessionData.create/open`、`readonlyView().fork`、`ctx.sessions.prepare(data, …)` + `flush` + `enter`/`announce`）。空 seed 不再写 `session/end-seed`。
- **Cordis 事件语义（cordis 4.2.0-alpha.2）**：`ctx.emit()` 跑完所有监听器再抛单个 `AggregateError`（同步错误收集），返回的 promise 拒绝改走该监听器 logger 的 error 级记录；任一分发模式跳过分发中途已注销的监听器，`waterfall` 对已移除监听器调 `next`。详见 `06b-events.md` §6。
- **LLM（alpha.2/alpha.3）**：无效工具参数改报 `INVALID_TOOL_ARGUMENTS`（默认重试）；pi-ai 升 1.8.0（删 310 模型 ID、部分容量下调、Qwen Token Plan 端点迁移）；请求默认：非 OpenAI `system` 角色、无工具时省略 `tools`、Anthropic message threads 机器人、HTTP 413 → `CONTEXT_WINDOW_EXCEEDED`，新增 `compat` 开关。详见 `05b-llm-errors.md` §6/§8。
- **PTC 状态丢失（alpha.3）**：保留状态的自定义 provider 须在环境永久不可用时调基类 `reportStateLoss(owner)` 发 `ptc-runtime/state-lost`，注册表据此向模型补提醒；`release()` 成功不再自动补。详见 `03d-ptc-runtime.md` §1。
- **配置与打包（alpha.2）**：`tool-fs.applyPatch` 未设置时跟随 `edit`；bundle 插入行按 bundle 自身依赖解析包（profile 安装副本不再顶替）；`dsh-tool-office` 改名 `dsh-tool-document`（`document_*` 工具）；`workspace-changes.timeoutMs` 默认 30000 → 3000；SQLite 一行一事件（删 `frameEvents`，schema 升 3，`recovery`，30 天冷归档）。
- **inspect 提供方（alpha.2）**：`@deepseek-ai/dsh-tool-cordis/host` 入口删除，Host 提供方改由 `@deepseek-ai/dsh-cordis-host-runner` 注册；SDK profile 随之新增 `cordis_inspect`（删 `tool-cordis` 行可关工具，删 `cordis-host-runner` 行才关注册表）。
- **会话与时序（alpha.2）**：time-context 记录加 `<system-reminder>` 帧（读 `source.sections[0].text`）；自定义 headless profile 按 ID 续会话需挂 agent preset registry；`feedback/committed` 与冷读写删除，feedback 操作须解析到活 Session（alpha.3）。
- **Host/环境（alpha.3，细节仅边界摘要）**：`models` / `desktopFiles` Remote 命名空间迁移、`nativeOpen` 归属迁移；environment 协议改 `{major:1, minor:0}` 与 `daemon-1.js` 路径。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.11.0**；`metadata.sdk-baseline` → **0.2.3-alpha.4**；README 徽章与基线链接同步。

## [0.10.0] - 2026-11-26

SDK 基线由 `dsh-v0.2.2-rc.3` 升到 `dsh-v0.2.3-alpha.2`（cordis 4.1.0 → 4.2.0-alpha.1），逐篇消化上游 rc.3 → rc.4 → rc.5 → 0.2.3-alpha.1 → alpha.2 的 40 篇升级指南中 31 篇插件开发相关变更。cordis 4.1.0 的三项 API 事实（`Fiber.update()` 返回 `Awaitable<void>`、`LoggerLevel` 数值、`internal/update` 签名）已在新版源码复核，继续有效。

### 新增

- `References/03d-ptc-runtime.md`：PTC 运行时专篇——`scoped-repl` 程序格式与 `executionMode` 默认值翻转、`maxOutputBytes` / `outputTruncated`、bootstrap 协议 5、`PtcInspectableValue`、MCP 图片值改 `Image`。`03c-tools-pipeline.md` 的 PTC 细节迁入本篇并改指路。
- `References/12c-migration-errors.md`：0.2.2-rc.4 ~ 0.2.3-alpha.2 的破坏性变更对照表；`12b` 收敛为「至 rc.3」，错误自查清单改为 1/3 三部分。
- `References/13-upgrade-guides.md` 新增 rc.3 → alpha.2 四段指南索引；§2 的 master 陷阱注释更正（部分「下一版变更」已落地）。

### 变更

- **工具探针**：`cordis_inspect_list` / `cordis_inspect_query` 合并为 `cordis_inspect({ query })`，SKILL.md / `07*` / `13` 同步。
- **PTC**：默认 `executionMode` 改为 `persistent-in-memory` + `replScoped`（格式 `scoped-repl`），顶层 `return` 被拒；显式配置不受影响。
- **LLM / 凭据**：新增 `ctx.deepseekAuth`（`authorize` / `candidates`），一批 `resolveApiKey` / `resolveAccountToken` / `normalizeApiKey` 导出删除；`DeepSeekFilePolicy` 新增四个必填上传字段；`refusal` 停止原因改报 `CONTENT_REFUSED`；`imageMaxBytes` → `imageTargetBytes`。
- **系统提示词**：后续 `system/message` 改增量 section 更新，新增 `contentIndex` / `noticeIndex`，自定义循环须用 `PromptAssembly.systemUpdates(retry)`，组合须先挂 `session-projection`。
- **工具与服务**：`working_directory` / `create_worktree` 工具删除，新增 `ctx.worktrees.enter` 与 `enter_worktree`；`ctx.profileContext.overlays` → `overlayPaths`；子代理初始任务来源改 `agent-message`，模型选择改读 `ctx.subagentModelSelection.allowedRoutes()`；`CreateAgentOptions.parentSource`；`ctx.sessionQuery.inspectSession` 删除，改 `observeSession`。
- **Action Cards**：`callId` → `cardId`（`ActionCardId`）、`ActionCardKind` 去掉 `skill` / `invitation`、`queuedMessageLimit` 删除、不再有共享 `replaced` 阶段。
- **打包 / 配置**：base bundle 新增 `upstream-skills` 行（须与 `skill` 一起禁用）；`dsh-personalized-recommendations` 退役，六行改由 web app 默认挂载；Office 三技能合并为 `office`；`engines.node` 提到 `^24.22.3 || >=26.13.1`；loader 用 YAML 1.2 core schema + 条目选项校验，`applyEntryPatches` 返回 `{ data, index }`。
- **运行时边界**：`workspace-write` 边界随 Session 工作目录移动；DeepSeek 搜索默认按模型路由到 `deepseek-official` provider；SDK prompt 新增 `timeZone` 参数。
- 术语对照表（`00-INDEX.md`）补入上述重命名。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.10.0**；`metadata.sdk-baseline` → **0.2.3-alpha.2**；README 徽章与基线链接同步。

## [0.9.1] - 2026-11-15

README 重写（双语），从「维护者视角的功能清单」改为「用户 / Agent 视角的接入说明」。技能正文未变，SDK 基线不变。

### 变更

- **首屏改为 `Quick Start` / `快速开始`**：位置在目录之前，说明不再要求用户手动安装或自己读 `SKILL.md`，而是一条可直接粘进 Agent 的指令——粘完即装即用，之后由 Agent 按 `whenToUse` 自行加载。原「三步上手」（实际列了 5 步，名不副实）整节删除。
- **新增「与 DSH 创作模式叠加使用」章节**：说明本技能与 DSH 内置创作模式（preset `cordis`，随附 `dsh-doc` 与 `cordis_inspect_*` 探针）是**互补而非替代**关系；给出能力对照表（各自知道什么 / 能做什么 / 盲区），以及一条完整的配合流程（探针确认签名 → 本技能出骨架与铁律 → `install_bundle` 装进 profile → 按版本表追溯 API 变更）。
- **章节重排**：`Quick Start` → `与创作模式叠加` → `目录` → 其余；「安装」明确降级为手动参考，其下的宿主路径表与符号链接方案原样保留。
- **徽章墙新增编码 Agent 兼容性徽章**：DSH（标注 `official compatible`，版本与 release tag 链接保留供 `verify.sh` 交叉核对）、Claude Code、Codex CLI、Pi、Cursor、Google Antigravity、GitHub Copilot、OpenCode、Amp、Cline、Goose、Kiro、Kimi Code、ZCode、Minimax Code，以及 `Agent Skills` 标准徽章。
- **目录精简**：只保留二级标题，移除 FAQ 下 9 条子项，修正 `快速开始` 重命名后的锚点。
- FAQ 新增「它会取代 DSH 的创作模式吗？」。
- 「你能得到什么」补充**跨版本记忆**一条。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.9.1**；README 徽章同步。

## [0.9.0] - 2026-11-15

架构性重构：`SKILL.md` 从 56,012 字符的手册瘦身为 **5,199 字符**的索引与铁律，正文全部迁入 `References/`；`References/` 由 12 篇重排为 **25 篇，每篇 ≤ 8192 字符**。起因是核对 DSH 自身 `compaction-tool-result-pruner`（`thresholdChars: 8192` / `headChars: 4096` / `tailChars: 1024`，`standard` / `ptc` / `cordis` 三 preset 相同）：技能正文经 tool result 送达模型，超过阈值的部分在压缩时只保留首尾——旧 `SKILL.md` 是阈值的 6.8 倍，长会话里中间约 91% 会被砍掉。SDK 基线不变（`0.2.2-rc.3` / cordis `4.1.0`）。

### 破坏性变更（文件结构）

- **`SKILL.md` 改为索引层**：只保留分流规则、10 条铁律、版本演进摘要、任务→文件路由表、交付前自查。正文按主题迁入 `References/`。
- **`References/03-tools.md` 拆为三篇**：`03-tools.md`（最小形态 / execute 契约 / schema 词汇）、`03b-tools-advanced.md`（后台任务 / 执行策略 / UI 卡片）、`03c-tools-pipeline.md`（步骤准入 / PTC / executor）。
- **`References/06-framework-services-events.md` 删除**，拆为 `06-services.md`（服务与依赖）与 `06b-events.md`（事件系统与常用事件）。
- **`References/05-llm-adapter.md` 拆出 `05b-llm-errors.md`**（错误处理、实现结构、pi-ai 版本与模型目录变动）。
- **`References/08-capability-layering.md` 拆出 seam 目录**：`08b-seams-core.md`（32 条核心 seam）与 `08c-seams-platform.md`（34 条平台/UI seam）。
- **`References/09-cordis-primer.md` 拆出 `09b-cordis-ctx-api.md`**（ctx API 速查）。
- **`References/07-publish.md` 拆出 `07b-publish-advanced.md`**（git 安装坑、表层组合包、组合包作者六件事、重装已安装包）。
- `References/05-llm-adapter.md` 与 `07-publish.md` 的章节编号保留原值，不做重排（跨篇引用不受影响）。

### 新增

- **`References/12-mistakes.md` / `12b-migration-errors.md`**：原 `SKILL.md §12` 的 55 行错误表按「与版本无关的通用错误」/「带版本标记的破坏性变更」拆为两篇。
- **`References/13-upgrade-guides.md`**：原 `SKILL.md §13` 的升级指南索引、官方链接、⚠️ `master` 陷阱；新增 **§3 与上游内置 skill `dsh-doc` 的分工表**（说明 `dsh-doc` 并非创作模式专属、它是路由层而非手册、两者如何分流）。
- **`References/14-workflow-and-scope.md`**：原 `SKILL.md §11` 的开发流程四阶段 + 覆盖范围边界。
- **`References/15-self-update.md`**：原 `SKILL.md §0.1` 的自我更新完整流程（`SKILL.md` 只留压缩版）。
- **`scripts/verify.sh` 新增第 4 项检查**：`SKILL.md` 与每个 `References/*.md` ≤ 8192 字符（阅读预算），且 `SKILL.md` 必须路由到 `References/` 中实际存在的每一个文件、不得路由到不存在的文件。CI 同步生效。
- **`scripts/verify.sh` 第 2 项检查加固**：README 徽章从「只打印」改为**交叉核对**——`skill-<ver>` 必须等于 `VERSION`，SDK 徽章里的 release tag 必须等于 `metadata.sdk-baseline`。同时删除了一段从未触发的 `www.npmjs.com` 403 豁免死代码。

### 修复

- **`ctx.provide` 的第三参数是类型错误**（`References/02-plugin-basics.md` §3、`References/09b-cordis-ctx-api.md`）：`Context` 的类型重载只有 `(name, value)` / `(name, value?)`；可用性谓词 `check` 只存在于运行时实现，须走 **`ctx.reflect.provide(name, value, check)`**（`Context` 声明了 `reflect: ReflectService`）。旧文写成 `ctx.provide(name, value, check?)` 会导致类型检查不过。
- **HMR 包名过期**（`References/02-plugin-basics.md` §7）：`@deepseek-ai/cordis-plugin-hmr` → **`@deepseek-ai/dsh-hmr`**（0.2.0 改名）。
- **`ctx.web` 仍列已删除的搜索提供方**（`References/08b-seams-core.md`）：`web-search-exa` / `web-search-perplexity` 已于 0.2.2-rc.1 删除，现为 `web-search-deepseek` + `web-fetch-http`。
- **`References/07-publish.md` 基线行过期**：`0.2.2-alpha.2` → `0.2.2-rc.3`（cordis `4.1.0`）。
- **升级指南篇数自相矛盾**（原 `SKILL.md` 同一区间一处写 43 篇、另一处写 45 篇，与 `00-INDEX.md` 又冲突）：改为「篇数随补丁版本变化，以遍历目录为准」，只保留稳定的篇名线索。
- **`claude-code-mods` 发布状态口径不一**：`00-INDEX.md` 暗示已发布、`SKILL.md` 说仅仓库；统一为「仅仓库」。
- **`Schema.array(String)`**：`Schema.array` 的元素参数要求 Schema 实例，改为 `Schema.array(Schema.string())`。

### 文档

- `References/00-INDEX.md` 重写为「文件总览 + 术语对照」，补充 13 个新文件的说明，并说明 8192 字符预算的由来。
- `README.md` / `README.zh-CN.md` 更新徽章与文件树。

### 元数据

- `VERSION` / `metadata.version` / `CHANGELOG` 同步到 **0.9.0**；`metadata.sdk-baseline` 保持 **0.2.2-rc.3**。

## [0.8.0] - 2026-11-15

DSH 上游发布 `dsh-v0.2.2-rc.3`（中间经过 `0.2.2-alpha.3` / `rc.1` / `rc.2`）：cordis 升到 **4.1.0**，错误契约重构，工具守卫与审批获得结构化错误身份，Session 支持批量写入，子代理全面具名。本版本把 SDK 基线升到 `0.2.2-rc.3`，并按**源码级 diff**（浅克隆两个 tag 对比 526 个包内源文件）逐条修订。

### 破坏性变更（tool / LLM / service 三面）

- **`dsh-llm` 错误码不再自由**：构造函数 `code` 从 `string` 收紧为 **`BuiltinLlmFailureCode`**（`keyof LLM_FAILURE_CODES | \`HTTP_${number}\``，共 **50** 个内置码）；新增 `RETRY_CODE_CHOICES`（8 个可重试候选）与静态方法 **`LlmError.fromFailure(failure, options?)`** 用于提供方自有码。**`HarnessError` 迁到新包 `@deepseek-ai/dsh-error`**（`dsh-llm` 再导出同一个类）。`UNSUPPORTED_OPTION` 由"适配器自有约定"变为内置码。
- **`dsh-tools` 守卫可返回结构化拒绝**：`ToolGuard` 由 `string | undefined` 放宽为 **`string | ToolGuardDenial | undefined`**（`{ reason, info? }`），`checkGuards()` 相应返回 `ToolGuardDenial | undefined`；`tools/pre-execute` 的 `block` 决策新增 `info?: ToolErrorInfo`。
- **审批拒绝带身份**：一律记录 `{ name: 'ApprovalError', code: 'APPROVAL_REJECTED' | 'APPROVAL_CANCELLED' | 'APPROVAL_UNAVAILABLE' }`。取消语义调整为：signal 已 abort 且抛出物不是 `HarnessError` 时记 `{ name: 'AbortError', code: 'ABORTED' }`。新增 **`ToolContextUnavailableError`**（`TOOL_CONTEXT_UNAVAILABLE`）。
- **`Session.append` 双重重载**：新增数组形式 `append([[type, data], ...])` 与类型 `SessionEventInput`；批量提交先提交整批再按序发布（`session.seq` / `session.surface` 已含整批，`session.currentBatchPublication` 标识当前成员）。包装或测试替身须实现两个重载。
- **子代理全面具名**：`send_message` / `interrupt_agent` 的 `agent_id` → **`agent`**（名字或 Session id）；`list_agents` 行由 `{ kind, id, label, parent, depth, reason }` 改为 **`{ name, status, description? }`**；Team 任务 `ownerId` → **`owner`**（无主用 `unowned: true`）；**`AgentCreateOptions.parentAgent` 移除**、`ctx.agents.enter(agent)` 不再收父 Agent；`SubagentActivation.name` 必填；`subagent/catalog` 写 **payload version 3**（旧版 DSH 打不开此类 Session）。
- **`ctx.officeToPdf` → `ctx.officeKit`**：包 `dsh-office-to-pdf` → **`dsh-office-kit`**，行 id `office-kit`，Remote `officeKit/*`，类型 `OfficeKit*`；LibreOffice Kit 缺失不再加载失败，转换时报 `OfficeKitError` code `unavailable`。
- **cordis 4.1.0**：`Fiber.update()` 返回 **`Awaitable<void>`**（可直接 `await`）；**`LoggerLevel` 数值重排为 `WARN=1` / `INFO=2`**（旧 `INFO=1` / `WARN=2`）；`internal/update` 监听器签名收窄为 **`(config, next)`**。

### 新增

- **`maxSubCallsPerMinute`**（`tool-executor-ptc`，默认 `1024`）：按解析后超时折算的每分钟子调用额度，含失败调用；超限抛 `ToolCallLimitExceededError`。
- **新 seam**：`ctx.mcpManager`（`mcp/mcp-manager`）、`ctx.deepseekChatImport`、`ctx.sessionLogDeepSeek`；seam 表由 107 → **110** 项。
- **`session/event` 新增 `team/mode`** 事件类型。
- **Plugin Manager**：`BundleInfo.updatable: boolean` → **`update?: 'registry' | 'git'`**；`ManagementError['code']` 新增 `unexpected-package`；`InstallBundleOptions.expected`。
- **`ptc-runtime-node`**：新增 program import 拦截（`ProgramImportRequest` / `ProgramImportResult`）与 `stopGraceMs`（默认 `3000`）。
- **Web 搜索/抓取**：默认改用 DeepSeek Search API，搜索与抓取可分别选计费账号或 API Key；旧 `dsh-web-search-exa` / `dsh-web-search-perplexity` 包已删除。
- 新增包：`@deepseek-ai/dsh-error`、`dsh-fs-patch`（`apply_patch` 工具，默认关闭）、`dsh-mcp-manager`、`dsh-office-kit`、`dsh-tool-office`、`dsh-terminal-panel`、`dsh-ripgrep`。
- SKILL.md §13 增补 **0.2.2-alpha.3 ~ rc.3 的 24 篇指南**入口与 9 篇相关篇目清单；并说明上游 Creator mode 四技能已合并为单个 **`dsh-doc`** skill。

### 修复

- **SKILL.md §1 与 `References/02` / `09`**：`Fiber.update()` "返回 `void`，必须 `await fiber.await()`" 的说法在 cordis 4.1.0 已过时——改为"返回 `Awaitable<void>`，直接 await"。
- **SKILL.md §8 与 `References/05`**：删除"`code` 是自由字符串、SDK 不提供错误码联合类型"与"`UNSUPPORTED_OPTION` 核心不导出"两处**事实性错误**。
- **`References/08`**：`ctx.officeToPdf` 行改为 `ctx.officeKit`。
- 逐条验证并**明确挡掉** master 分支上存在、但 rc.3 未落地的 13 篇指南（`cordis-root-and-intercept-metadata`、`python-ptc-removal`、`ptc-bootstrap-protocol`、`ptc-scoped-repl-default`、`ptc-inspect-output`、`shell-fs-tool-error-codes`、`experimental-tool-error-codes`、`package-export-cleanup` 等）——用源码证据记录在 SKILL.md §13，避免下次误跟。

### 元数据

- **`VERSION` / SKILL.md frontmatter**：0.7.0 → **0.8.0**；`metadata.sdk-baseline`：`0.2.2-alpha.2` → **`0.2.2-rc.3`**。
- **README 徽章**：DSH `0.2.2-rc.3`（链接指向 `dsh-v0.2.2-rc.3` release）、skill `0.8.0`、updated `2026-11-15`。
- **`References/00-INDEX.md`**：基线声明重写，术语对照表新增 11 行。

## [0.7.0] - 2026-11-01

DSH 上游发布 `dsh-v0.2.2-alpha.2`（中间经过 `0.2.1-alpha.5` 与 `0.2.1-rc.1` ~ `rc.5`）：**这是一次大重构**——跨越 43 篇上游升级指南，其中 **25 篇对插件开发有实质影响**，**对 tool / LLM / service 插件的公共 API 破坏**。本版本把 SDK 基线升到 `0.2.2-alpha.2`（cordis `4.0.6-alpha.1`），并按破坏性变更的实际影响面逐条修订 SKILL.md / References。

### 三处最需要注意的破坏性变更

1. **工具执行模式拆成独立 executor 插件**：`@deepseek-ai/dsh-tools` 只负责注册与 executor 选择；`mode` / `maxParallelSubCalls` 配置字段**已删除**，`ctx.tools.presentAs()` **已移除**，`DSH_TOOLS_MODE` **不再读取**。执行由 `@deepseek-ai/dsh-tool-executor-native` / `@deepseek-ai/dsh-tool-executor-ptc` 承担；**自定义组合漏挂 executor 会启动失败**。
2. **工具声明改由「步骤准入」决定**：`ctx.tools.register(def, { when })` 新增条件注册；**`system-prompt/assemble` 不再携带工具数组**（返回的 `tools` 被忽略，读 `assembly.tools` 得到 `undefined`）；新增 `ctx.tools.resolve()` / `executable()` 与 `ResolvedToolSet`。
3. **`agent/request` 事件不再公开**（降级为未声明事件）。

### 同步（Sync with upstream 0.2.1-rc.1 ~ 0.2.2-alpha.2）

- **SDK 基线**：`@deepseek-ai/*` **0.2.1-alpha.4 → 0.2.2-alpha.2**；cordis **4.0.5-alpha.1 → 4.0.6-alpha.1**（`src/*.ts` 中只有 `fiber.ts` 变动）。
- **SKILL.md §0**：基线声明改写，说明本轮是大重构并点出三处关键变更。
- **SKILL.md §4**：新增「条件注册与步骤准入」小节（`when` 契约、`ToolActivationContext`、`ResolvedToolSet` 的 `resolve`/`dispose` 流程、`exit_plan_mode` 的延迟声明）；新增「工具执行：executor 插件」小节（旧 `mode`/`presentAs`/`DSH_TOOLS_MODE` 对照表 + 新执行器契约 + 四个新导出入口）。
- **SKILL.md §5**：新增两条**配置层顺序硬要求**（approval 必须排在 session-projection 之后；executor 行必须启用），并提示 `dsh-tools` 行的执行配置字段已删。
- **SKILL.md §7**：事件表删除 `agent/request`；`system-prompt/assemble` 标注不再携带工具数组；新增「0.2.1-rc.1 ~ 0.2.2-alpha.2 事件变动」段（5 个新事件 + `session/attachment` 载荷变更）。
- **SKILL.md §8**：`purpose` 改声明式（`LlmRequestPurposeMap`）+ pi-ai 升到 1.3.0（端点与模型 ID 变更）。
- **SKILL.md §10**：组合包作者注意事项由三条扩到**五条**（新增 official-bundles 迁包、executor 必挂）。
- **SKILL.md §11**：覆盖范围边界里汇总 UI 层批量改名（右键菜单 / Slot / fileDrag / 下载 / reasoning `rawText`）、schedule 工具与 API 重构、子代理控制工具改名。
- **SKILL.md §12**：新增 **16 行**错误表条目（mode/maxParallelSubCalls、presentAs、assemble.tools、条件工具的 toolSet、`when` 抛错、`agent/request`、session 投影 handle、Session 写入时序、`purpose` 未声明、`programFormat` 手写联合类型、`retainsState`、PTC `ABORTED`、`HttpFetchProvider` 构造签名、`webServer.renderIndex` 少参、subagent `modelSelectionSettings`、official-bundles 导入源、executor 未挂、approval 排序）。
- **SKILL.md §13**：补 0.2.1-rc.1 ~ 0.2.2-alpha.2 的 45 篇指南入口与 25 篇相关篇目清单。
- **`References/00-INDEX.md`**：基线声明重写；术语对照表新增 4 行（`mode`/`presentAs` → executor 插件、assemble 工具数组 → `when`、投影 register 返回值、bundle 清单迁包、subagent 配置改名）。
- **`References/01-dsh-architecture.md`**：`agent/request` 从 waterfall 事件清单移除并注明已不公开。
- **`References/03-tools.md`**：§7 重写为「作用域与步骤准入」（新增 `executable` / `resolve` / `definitions` / `setExecutor` 与 `when` 契约）；§8 PTC 段补 `script` 格式 / `retainsState` / `ABORTED` 取消码；**新增 §9「工具执行器插件」**。
- **`References/05-llm-adapter.md`**：§4 补 `purpose` 声明式契约（含 `declare module` 示例）。
- **`References/06-framework-services-events.md`**：事件表删 `agent/request`、补 5 个新事件、标注 assemble 不带工具；新增「0.2.1-rc.1 ~ 0.2.2-alpha.2 事件变动」段（含 `session/attachment` 与 Session 写入时序）。
- **`References/07-publish.md`**：修正「`engines.dsh` 只是声明性的」这一 0.6.3 遗留的过时表述（0.2.1-alpha.3 起它优先于 peer）；新增 official-bundles 迁包与 executor / approval 排序要求。
- **`References/08-capability-layering.md`**：`ctx.tools` 与 `ctx.sessionProjections` 两行改写；seam 表新增 **8 项**（`actionCards` / `cuaAccess` / `forge` / `forgePanel` / `forgeSession` / `headlessStartup` / `liveshareShares` / `pluginRecommendations`）。
- **`References/09-cordis-primer.md`**：cordis 版本升到 4.0.6-alpha.1；顶部说明改为「只有 `fiber.ts` 变动」；§7 新增配置读写三入口（`effectiveConfig` / `rawConfig` / `resolveConfig`）。
- **`References/11-cookbook.md`**：功能映射表删 `agent/request`、新增「按上下文条件提供工具」行；§8 标注 assemble 不再携带工具数组。

### 元数据

- **`VERSION` / SKILL.md frontmatter `metadata.version`**：0.6.3 → 0.7.0（破坏性同步，minor bump）。
- **`README.md` / `README.zh-CN.md`**：DSH badge 由 `0.2.1--alpha.4` 改为 `0.2.2--alpha.2`；skill 版本徽章 `0.6.3` → `0.7.0`。
- **`AGENTS.md`**：§Design decisions 新增一条，记录「UI 层破坏性改名只进 SKILL.md §11 覆盖边界、不进主体」的取舍。

## [0.6.3] - 2026-10-18

DSH 上游进入 `dsh-v0.2.1-alpha.2` ~ `alpha.4` 这一脉稳定小步：12 篇升级指南已在 master 合入（rc.1 / rc.2 暂未合并），其中**只有 5 篇对插件开发有实质影响**。本版本把 SDK 基线声明升到 `0.2.1-alpha.4`，把这些影响面落到 SKILL.md / References。同时把项目里两类对项目形态无益的产物（`llms.txt` 与上游升级指南本地镜像）清掉，补一份 CLI Agent 会实际读取的 `AGENTS.md`，并做了一次结构性精简。

### 同步（Sync with upstream dsh-v0.2.1-alpha.2 ~ alpha.4）

- **SDK 基线**：SKILL.md frontmatter `metadata.sdk-baseline` 与 `References/00-INDEX.md` 顶部基线行从 `@deepseek-ai/*` **0.2.1-alpha.1** 升到 **0.2.1-alpha.4**。cordis 仍是 **4.0.5-alpha.1**；这一脉对 tool / LLM / service 插件的公共 API **0 破坏**。
- **SKILL.md §0 基线声明**：新增一句说明 alpha.2 ~ alpha.4 的稳定小步性质与三个关键变更点（`engines.dsh` 优先 / HMR 重装失败 / `plugin_market` 新工具）。
- **SKILL.md §10 第 4 点（HMR profile 重装）**：把"组合包作者要注意的三件事"改为"0.2.0+，截至 0.2.1-alpha.4"，并新增一条 **`HMR profile 下重装已装包返回 already-installed`** 的行为说明（0.2.1-alpha.2 起，agent 端 `plugin_manager.install_bundle` 与 Host API 同受影响，升级/换路径须先 `remove`）。
- **SKILL.md §10 第 1 点（版本契约）**：删除"`engines.dsh` 只是声明性的，不是被强制检查的字段"；改为"0.2.1-alpha.3 起 `engines.dsh` 优先于 DSH peerDependencies"，并说明 `workspace:` 不再被 `engines.dsh` 接受、`IncompatiblePlugin` / `PluginCompatibility` 字段从 `peers` 改名为 `requirements`。
- **SKILL.md §10 第 3 点（Plugin Manager）**：扩充为 "Plugin Manager + Plugin Market" 段，新增 `plugin_market` 工具说明（`list_indexes` / `list_plugins` / `list_versions`，版本条目携带 `install_bundle` 所需的 `target` 与 `registry`）。
- **SKILL.md §12 错误表**：新增 4 条 ——「`engines.dsh` 范围太窄想跟 peer 走」「`engines.dsh` 里写 `workspace:`」「读 `IncompatiblePlugin.peers`」「HMR 下想用 `add` 升级已装包」。
- **SKILL.md §13 文档链接**：补 0.2.1-alpha.2 ~ alpha.4 升级指南入口（GitHub URL 指针），不再做本地镜像；与插件开发相关的 5 篇关键改动已直接落到 SKILL.md §10/§12 或子章节中。
- **`References/02-plugin-basics.md` / `03-tools.md` / `05-llm-adapter.md` / `06-framework-services-events.md`** 顶部基线行升到 `0.2.1-alpha.4`；后又在 0.6.3 末尾精简一轮（详见下"精简"段）。
- **`References/08-capability-layering.md`**：seam 目录表**删除 `ctx.invariants` 行**（0.2.1-alpha.1 已删除该包与子路径），并在表末新增 7 项 alpha.4 新增 seam（`pluginMarket` / `translator` / `remoteAccess` / `webApp` / `workingDirectory` / `worktrees` / `cotTranslation`），每项给出角色与 owner 包路径；0.2.0-rc.2 → 0.2.1-alpha.4 的变化段落补一句"alpha.4 又新增 7 项"；总服务行数由 92 改为 99+。

### 精简（structural slim-down）

- **删除 `References/_upstream-upgrade-notes/` 12 篇**（约 20 KB）：这些是上游 `docs/upgrade-guide/` 原文镜像，未被任何 `SKILL.md` / `References/` 文件按路径引用；保留它们违反"References 是精简提炼不是照搬"原则，且 12 篇原文的内容已并入 SKILL.md §10/§12 与 03/05 各对应位置——无信息丢失。
- **删除 `llms.txt`**：见 `AGENTS.md` §Design decisions；本仓库不是被爬虫索引的公开文档站，14 处 tag-pinned raw URL 每次发版手工跳是无意义成本。
- **新增 `AGENTS.md`**：CLI Agent 会真正读取的约定文件，与 `CONTRIBUTING.md`（人类向）形成两条独立通道。
- **`References/{02,03,05,06}` 顶部重述段精简**：原本各自重复 "alpha.2~alpha.4 是稳定小步、改了什么" 等内容；改为只保留基线编号 + 指回 `References/00-INDEX.md` / SKILL.md §X。约 -2.4 KB。
- **`AGENTS.md` 新增 "Design decisions" 小节**：把 CHANGELOG 中"为什么"的叙述迁到这里——CHANGELOG 只记"改了什么"。
- **README 文件树里 `AGENTS.md` 的注释从列举改成"CLI Agent 约定文件"四字**（细节已在 AGENTS.md 顶部）。

### 元数据

- **`VERSION` / SKILL.md frontmatter `metadata.version`**：0.6.2 → 0.6.3。
- **`README.md` / `README.zh-CN.md`**：badge `0.6.2` → `0.6.3`；DSH badge 与 FAQ 中的 `dsh-v0.2.1-alpha.1` 提到 `dsh-v0.2.1-alpha.4`（最新可引用的稳定 tag）；文件树把 `llms.txt` 改成 `AGENTS.md`。
- **`examples/hello-tool/package.json`**：`peerDependencies` `@deepseek-ai/dsh-tools` 从 `0.2.0-rc.2` 升到 `^0.2.1-alpha.4`，与本轮 SDK 基线一致。

### 质量优化（quality pass after sync）

- **`SKILL.md §13`**：把 PTC 运行时 + Claude Code Mods 两条合并为一行（都是 0.2.1-alpha.1 起的事件命名变更背景），URL 不重复。
- **`References/02/03/05/06` 顶部重述**第二轮精简：去掉 "alpha.2 ~ alpha.4 是稳定小步、改了什么、签名细节" 的重复叙述，统一指回 `References/00-INDEX.md` 与 SKILL.md §X。约 -2.4 KB。
- **`References/10-spatiotemporal.md`**：顶部加 "扩展阅读，Agent 写 DSH 插件不需要读这篇" 的明示，避免 Agent 误把 84 行论文解读拉进上下文。
- **`examples/hello-tool/README.md`**：顶部加 "本 example 不通过 `tsc --strict` 校验" 的明示；消除与 SKILL.md 中 "代码样例通过 tsc --strict" 表述的潜在冲突（README 中是「模板」，不是 example 本身）。
- **`AGENTS.md` §What you modify**：`examples/` 行的描述从 "small self-contained runnable plugins. They must typecheck under the SDK baseline" 改为 "small illustrative skeletons"——准确反映 examples 在 CI 上不跑（DSH SDK 不是公开 npm 包）的现实。
- **`README.md` / `README.zh-CN.md` "What you get" 段**：去掉 emoji 前缀（保留语义、减少视觉噪音），把 "Tag-pinned update check" 一行的长展开描述指回 `SKILL.md §0.1` + `AGENTS.md`；段末加一行"Agent 介入约定见 `AGENTS.md`"指针，避免 README 顶部重复 AGENTS.md "What this repository is"。
- **删除 `examples/hello-tool/` 整个目录**：4 文件约 3.3 KB。"复制-改-跑"的最小骨架，对一个内容已对齐 SDK 基线、模型能力足够的 skill 而言是**冗余中间层**——`SKILL.md §4`（`defineTool` 模板）与 `§10`（组合包打包模板）已经给出文件树、`package.json` 字段、`cordis.patch.yml` 形态与 `src/index.ts` 全部信息，不需要再看第二遍。同时去掉：`README.md` / `README.zh-CN.md` TOC、文件树、Quick Start 第 4 步、Examples 段四处引用；`AGENTS.md` §What you may modify 表里的 examples 行改为 `examples/ (deleted in 0.6.3)`，并在 §Design decisions 加一条说明（包含未来如要再加 `examples/` 应先论证 "为什么 SKILL.md 装不下" 的护栏）。设计理由详见 `AGENTS.md` §Design decisions。

## [0.6.2] - 2026-10-04

DSH 上游发布 `dsh-v0.2.1-alpha.1`：主要是 Web 体验、bug 修复与若干破坏性清理。**对 tool / LLM / service 插件公共 API 0 破坏**——本版本让 SKILL.md 与上游对齐，README 按"全面修订"要求重写。

### 同步（Sync with upstream dsh-v0.2.1-alpha.1）

- **SDK 基线**：从 `@deepseek-ai/*` **0.2.0-rc.2**（cordis **4.0.4**）升到 **0.2.1-alpha.1**（cordis **4.0.5-alpha.1**）。cordis 4.0.5-alpha.1 仅版本号 bump，`src/*.ts` 与 4.0.4 逐字节相同；`dsh-tools` / `dsh-llm` / `dsh-session` / `dsh-agent` / `dsh-agent-loop` 公共导出未变（仅 `invariant.ts` 删除）。
- **SKILL.md §0 基线声明**：反映 0.2.1-alpha.1。
- **§5 HMR 段落**：补一句"开启 dev directory 监听后，0.2.1 起 HMR 还能在源码变更时刷新包入口与依赖映射"（对应 release note `HMR 可刷新包入口和依赖映射配置`）。
- **§10 第 2 项 subpath 展示元数据**：明确写出 0.2.0-rc.2 起子路径不再读独立 `package.json`（标题/描述走子路径 `locale/*.json`，图标走子路径 `icon` 导出），并链接到上游 0.2.0-rc.2 升级指南 `subpath-plugin-display-manifest`。
- **§12 错误表加一行**：0.2.1-alpha.1 起 `@deepseek-ai/dsh-invariants` 与 `<pkg>/invariant` 子路径已删除（`InvariantRegistry` / `InvariantInstaller` / `InvariantFailure` / `InvariantError` 不再导出；`sdk-minimal` 中五个 `*-invariant` id 已清理）。
- **§13 文档入口**：补 `claude-code-mods` 链接（0.2.1 新增的实验性 bridge）；`ptc-runtime` 链接从 `code-runtime` 改名为 0.2.1-alpha.1 起对外的官方路径。
- **`References/00-INDEX.md`、`02-plugin-basics.md`、`03-tools.md`、`05-llm-adapter.md`、`06-framework-services-events.md`、`09-cordis-primer.md`** 顶部基线行统一升到 0.2.1-alpha.1 / 4.0.5-alpha.1；8/08 仍保留对历史变更的叙述（`0.2.0-rc.2 的服务结构变化` 是历史回顾，不应被覆盖）。

### 文档（README 全面修订）

- **`README.md` / `README.zh-CN.md` 重写**：调整 Features 列表（突出"自检脚本 + CI + hello-tool 示例 + tag-pinned 更新"四项工程化能力）；Quick Start 给出三步上手；新增 Self-Verification 一节说明 `scripts/verify.sh`；Examples 一节指向 `examples/hello-tool/`；上游基线与 README 内的 SDK 版本号保持一致。
- **README badge URL**：从 `dsh-v0.2.0-rc.2` 改为 `dsh-v0.2.1-alpha.1`；版本徽章从 `0.6.1` 改为 `0.6.2`；发布日期更新。

### 元数据

- **`VERSION` / SKILL.md frontmatter `metadata.version`**：0.6.1 → 0.6.2。
- **`llms.txt`** `## Latest tag (pinned, CDN-safe)` 段：14 处 raw URL 全部从 `v0.6.1` 切到 `v0.6.2`。

## [0.6.1] - 2026-10-04

不发版基线变更；只是把项目自身从「我能跟上的 AI Agent 技能」变成「**任何 Agent 都能自行复核**的技能」。

### 新增

- **`scripts/verify.sh`** —— 一行命令跑完基线复核：版本三处一致、SKILL.md frontmatter 合法、官方/上游/仓库 raw URL 全部 200。macOS bash 3 兼容；CDN 临时 000 自动重试。
- **`.github/workflows/ci.yml`** —— 在 PR + 每次 push 上跑 `verify.sh` + 上游 `dsh-v*` release 信号（不上失败，作为信号源）。可选 `shellcheck`。
- **`examples/hello-tool/`** —— 最小可抄的 DSH tool 模板（`package.json` + `cordis.patch.yml` + `src/index.ts` + `README.md`）。让 Agent 在「读完 SKILL.md 后能立刻有一份能跑的样本照着改」。
- **SKILL.md §0.1 升级为 `tag-pinned` 兜底**：`git ls-remote --tags` 取最新 tag → 用 `${TAG}/VERSION`（tag 不会被新提交覆盖），并与 `main` 分支 raw URL 比对，若不一致以 tag 为准。修复了 raw.githubusercontent.com 在发版后 5+ 分钟内仍返回旧版本的 CDN 缓存窗口。
- **`llms.txt` 加 `## Latest tag (pinned, CDN-safe)` 段**：把全套文件按最新 tag 钉出 raw URL 副本，给爬虫/答案引擎用；HEAD 段说明当前 tag 是 `v0.6.0`，每次发版替换一次。

### 修复

- **`SKILL.md` §1 核心概念表**：Fiber 状态机显式列出 `FAILED`，并标 4.0.4 的 `Fiber.update()` 返回 `void`（不是简单注释）。
- **`CONTRIBUTING.md`**：徽章字面值示例从 `2026--09--19` / `0.1.5--rc.2` 更新到 `2026--09--30` / `0.2.0--rc.2`；文档站发布范围描述更正（`architecture` 实为已发布页）。
- **`SKILL.md` §12 常见错误表**：新增一行「怀疑基线漂移 → 跑 `bash scripts/verify.sh`」；§0.1 末尾加一条指向 `verify.sh` 的提示。

### 元数据

- 仓库结构中英 README 同步新增 `scripts/`、`examples/`、`.github/workflows/`。
- SKILL.md 末尾的「官方文档入口」改为双行（开发者第一步 + 服务全局视图）。

## [0.6.0] - 2026-09-30

对齐上游 **DSH 0.2.0-rc.2**（`@deepseek-ai/*` 0.2.0-rc.2 + cordis **4.0.4**）。相对 0.5.0 的 0.1.5-rc.2 基线，中间跨过 9 个 release（0.1.5-rc.3 → 0.2.0-rc.2）。

### 修复（重要：更正上一轮的错误结论）

- **waterfall 调用签名改回正确形式**：0.5.0 之前把 `ctx.waterfall(name, ...args, next)` 改为 `ctx.waterfall(name, ...args)`，并声称「`next` 由分发器注入、只有监听器收到」——**这是错的**。正确契约是：**调用方必须把「最内层延续（默认行为）」作为最后一个实参传入**，分发器 `args.pop()` 取出后为每个监听器替换成链式 `next`（所以监听器也确实收到 `next`，两种说法只在「调用方是否要传」上不同）；调用方漏传会让最后一个真实参数被当作默认行为而抛 `TypeError`。已在 `SKILL.md` §7 与 §12（常见错误表）、`References/06` 中改正并显式说明原因。
- **论文链接修复**：`cordiverse/paper` 仓库已删除 PDF（原链接全站 404），全部改为 **arXiv:2608.25512**（`SKILL.md`、`References/00-INDEX.md`、`References/10`、两份 README、`llms.txt` 共 7 处）。
- **失效链接修复**：`/reference/subsystems/code-runtime`（实测 404）→ `/reference/subsystems/ptc-runtime`（200）。
- **文档站发布范围描述更正**：`architecture` 其实**已发布**在 `/reference/`；站点发布 `develop/**`、`guide/**`、`reference/**`。同步更正「仅存在于仓库」的页面清单，补入 0.2.0 新增的 `deliverables`、`mcp`、`ssh`、`browser-use`、`computer-use`、`otel`、`product-telemetry`、`boot`、`voice-input`、`office-to-pdf` 等（`ptc-runtime` 已发布）。

### 变更（破坏性）

- **PTC 运行时 seam 正式改名**：`ctx.codeRuntime` → **`ctx.ptcRuntime`**；包 `dsh-code-runtime` → `dsh-ptc-runtime`、`dsh-code-runtime-worker-thread` → `dsh-ptc-runtime-node`（实验性 Python 运行时为 `dsh-experimental-ptc-runtime-python`）。0.5.0 中「上游文档领先于本地 SDK」的标注已作废——0.2.0 已落地。
- **事件变更**：`agent/session-start` **删除**，并入 `agent/created`；且 `agent/created` 由 `emit` 改为 **`serial`**（创建 resolve 前被 await，抛错会失败创建）。另移除 `settings/updated`，新增 `app-boot/config-reload`、`hmr/change|reload`、`plugin-manager/*`、`workspace/session-activity|stop`、`deepseek-account/*`、`schedule/changed`、`permission-presets/catalog-changed`、`compaction/summary-error`、`connection/request`、`loader/volatile-update`。
- **cordis 4.0.4**：`Fiber.update()` 返回 `void`（不再返回/等待重启结果，要 `await fiber.await()`；只有 `ValidationError` 传播）；`internal/update` 监听器签名收窄为 `next: () => void`（同步）。
- **profile manifest 的 `patchReload` 字段删除**（残留无效）。HMR 改为 **YAML 组合的属性**：`dsh-base` 默认挂 `@deepseek-ai/dsh-hmr` 且 `root: []`，故 base 系 profile（含 `web`）**配置热重载默认开、源码模块热替换仍需 opt-in**（把 `root` 改为 `["."]`）；`headless`/`sdk`/`acp` 显式 `disabled: true`，`sdk-minimal` 无该行；插件包名 `cordis-plugin-hmr` → `dsh-hmr`。
- **后台任务 producer 契约**：`owner` 现为 `SessionId`（写 `exec.agent.id`）；`JobHooks` 移除 `readOutput`，改为 `{ cancel, done }`；流式输出改用 spec 的 `output?: JobOutputSource[]` 和/或 `JobHandle.append()` / `updateProgress()`；`run` 接收 `JobHandle`；`JobOutcome.output` → `result`。
- **能力删减**：E2B 系提供方（`e2b` / `fs-e2b` / `subprocess-e2b` / `ctx.e2b`）移除，远程能力改由 **SSH 家族**接管（`ssh` / `fs-ssh` / `subprocess-ssh` / `sandbox-ssh`）；`settings-file` 移除，`ctx.settings` 由 seam 降为 **core**；`preset/agent-presets` 拆为 `agent-preset` + `agent-preset-registry`；`tool-present` 迁至 `packages/deliverables/`。

### 新增

- **工具契约**：`projectContent`（在 `tools/post-execute` **之前**装执行期内容，与 post-execute 之后的 `finalizeContent` 分工明确）、`deferLoading?: true`（延迟加载，模型按需激活，且是新增的模型可见 schema 字段）、`exec.schema`（PTC 内层调用的绑定期 schema）、`PreToolDecision` 增加 `{kind:'cancel'}` 与 `deny.info` / `ask.displayReason`。执行流水线顺序更新为 `pre-execute → guard → execute → projectContent → post-execute → finalizeContent → result`。
- **打包与安装**：DSH **peer 依赖兼容契约**（`peerDependencies` 中 `@deepseek-ai/dsh*` 的范围必须匹配运行时版本，可按精确 `name@version` 豁免；`engines.dsh` 不是强制字段）、`dsh.bundle.patch` 支持**文件数组**、`--dump-config-schema` 第三种 dump 模式、`dsh <name>` 简写、插件**展示元数据**（`locale/*.json` 的 `meta.title`/`meta.description` + 顶层 `icon`）、`dsh plugin` 自有子命令（`version-exemptions` / `allow-version` / `revoke-version`）、bundle 加载失败**跳过而非致命**（`skippedBundles`）、launcher 追加的 telemetry opt-out patch。
- **Plugin Manager 已随 0.2.0 交付**：`plugin_manager` 工具（`install_bundle` / `set_bundle` / `set_plugin` / `remove_bundle` / 版本豁免）与 Web「插件」页，改动跨会话持久；`dsh-tool-cordis` 变为**只读**（`cordis_inspect_list` / `cordis_inspect_query`），`cordis_define` / `cordis_run` 已移除。
- **LLM 适配器**：`prepareCall()` 覆写点、`resolveModel()` 新增 `inputModalities` / `toolUpdate` / `systemPromptUpdate`、`GenerateOptions` 的 `messages` 扩为 `RequestMessage[]` 并新增 `toolHistory`、`LlmFailure` 新增 `offloadImages`（配合 `IMAGE_OFFLOAD_REQUIRED`）、错误码说明改为「自由字符串 + 核心导出常量」（`CONTEXT_WINDOW_EXCEEDED` / `QUOTA` / `ACCOUNT_QUOTA` / `EMPTY_RESPONSE` / `INVALID_CREDENTIAL` / `IMAGE_OFFLOAD_REQUIRED`）、`blockType` 词汇变更（`tool-result` 不再是内容块）、品牌类型构造器要求。
- **Cordis**：volatile config（`Schema.x().volatile()` + `.get()`，提交不重挂载、发 `loader/volatile-update`）。
- **`References/08`** 新增「0.2.0-rc.2 的服务结构变化」小节：E2B 移除与 SSH 接管、新增 `service` 角色类别（`ctx.otel` / `ctx.productAnalytics` / `ctx.productTelemetry`）、插件作者相关新服务清单、`ctx.workflowEngine` 实现由 `workflow-worker-thread` 改为 `workflow-ptc`（服务表 72 → 92 行）。

### 元数据

- 版本三处同步提升：`VERSION`、`SKILL.md` frontmatter `metadata.version`、本 CHANGELOG 标题。
- `SKILL.md` 的 `metadata.sdk-baseline` 与正文 SDK 基线段：`0.1.5-rc.2` / cordis `4.0.2` → **`0.2.0-rc.2` / cordis `4.0.4`**；`References/00-INDEX.md` 基线同步，术语对照表补入 `agent/session-start`→`agent/created`、`patchReload` 删除、E2B→SSH 家族、`cordis-plugin-hmr`→`dsh-hmr`、preset 拆包等条目。
- README（中英）徽章：Updated → **2026-09-30**，适配版本徽章 → **0.2.0-rc.2**；正文「它对齐哪个版本」段落重写。

## [0.5.0] - 2026-09-19

### 新增

- **`llms.txt`**：面向 LLM 爬虫与答案引擎（GEO）的机器可读索引，用绝对 raw URL 指向 `SKILL.md`、`VERSION`、11 篇 `References/`、CHANGELOG 与上游资料，便于生成式引擎直接抓取与引用。
- **README 增加 FAQ（中英双语，9 问 9 答）**：DSH 是什么、不装技能能否写插件、能做出什么、哪些 Agent 能加载、内容是英文吗、适配哪个 DSH 版本、如何保持最新、能否让 Agent 自己安装、如何反馈错误。问题式小标题与具体答案（含版本号、目录名、命令）是 GEO 提取与引用的高价值结构。
- **README 增加「这是什么（以及不是什么）」**：明确实体边界（纯文档技能包、不是插件/库/分支、不增加运行时依赖），并声明适用的宿主与 SDK 基线——利于答案引擎准确归类。
- **README 增加目录（TOC）与「别称/检索关键词」**：补齐检索同义词（DSH 插件开发技能、DeepSeek Harness 插件开发、`dsh-plugin-dev-skill`）与站内锚点导航。

### 变更

- **README 标题与开篇重写（中英同步）**：H1 由 `Deepseek Harness Plugin Dev Skill` 改为 `DeepSeek Harness (DSH) Plugin Development Skill`（修正大小写、补齐「插件开发」关键词）；开篇首句改为「一个让任何 AI 编码 Agent 都能正确开发 DeepSeek Harness（DSH）插件的 Agent Skill」这一定义式陈述；「其他 Agent」章节更名为「在其他 Agent 宿主中使用（Claude Code、Codex）」并加锚点。
- **仓库元数据（GitHub）**：补充 description 与 topics，覆盖 `cordis`、`claude-code`、`codex`、`agent-skills-standard` 等检索词。

### 修复

- **`SKILL.md` §0.1 补健壮性**：本地缺少 `VERSION` 文件时（例如只拷贝了 `SKILL.md` 的残缺安装），不再无从判断——明确按「旧版本」处理并直接执行更新。

## [0.4.0] - 2026-09-19

### 新增

- **`VERSION` 文件**（单行版本号）与 `SKILL.md` frontmatter 的 `metadata`（`version` / `upstream` / `sdk-baseline`），作为更新检查的机器可读依据。
- **`SKILL.md` §0.1「载入后第一件事：检查 skill 是否最新」强制流程**：要求 Agent 每次载入本技能后先比对本机 `VERSION` 与远端 `VERSION`（`curl` 单个小文件、短超时，失败则回退 `git ls-remote --tags`），远端更高则**先更新再使用**：
  - 符号链接 / git 检出安装 → `git pull --ff-only`
  - 普通拷贝安装 → `git clone` + `rsync -a --delete`
  - 更新后**重新读取** `SKILL.md` 与相关 `References/`（API 与术语可能已变）
  - 无法联网时明确说明「未能检查更新」后继续，不阻塞、也不假装检查过；同一会话内可跳过重复检查
  - 顶部前言加了醒目提示，避免被略读跳过
- README（中英）新增「保持最新 / Keeping it up to date」小节：把**符号链接**列为推荐安装形态，并说明自动更新流程与降级保护（远端低于本地时不降级）。

### 变更

- **README 徽章列补充**（中英双语同步）：
  - 「更新日期」徽章（`updated-2026--09--19`，链接到本 CHANGELOG）
  - 「适配的 DeepSeek Harness 版本」徽章（`DeepSeek Harness-0.1.5--rc.2`，链接到官方仓库）
  - 「deepseek-harness」GitHub 仓库徽章（带 star 计数，链接到官方仓库）
  - 正文中的 **DeepSeek Harness（DSH）** 现链接到官方仓库 https://github.com/deepseek-ai/deepseek-harness
- **`CONTRIBUTING.md` 新增「同步与发布清单」**：列出每次同步官方更新/发版时需要一并更新的位置（`VERSION`、`SKILL.md` 的 `metadata` 与 SDK 基线、README 徽章日期与版本、`00-INDEX.md`、`CHANGELOG.md`、git tag），并强调三处版本号必须一致，否则更新检查失效；同时补充可直接复制的实测验证命令（`tsc --strict`、全量链接 200 检查、真实 skill 注册表加载）。

## [0.3.0] - 2026-09-19

对官方 DSH 文档与真实 SDK 做了全量复核（官方仓库自 0.1.0 起有大量更新），并据此修订全部内容。**SDK 基线：`@deepseek-ai/*` 0.1.5-rc.2（cordis 4.0.2）**。

### 修复

- **破坏性重命名同步**：
  - `Code Mode` / `code-mode` → **PTC mode** / `ptc`（SKILL.md、References/03、08、11）
  - `CallId` → **`ToolCallId`**（SKILL.md §2/§8、References/05）；旧名已从 `@deepseek-ai/dsh-llm` 删除，原示例代码在现行 SDK 下**无法编译**
  - `LlmError(..., 'UNSUPPORTED')` → `'UNSUPPORTED_OPTION'`（SKILL.md、References/05）
- **API 形状错误修正**：`ctx.waterfall(name, ...args, next)` → `ctx.waterfall(name, ...args)`（`next` 由分发器注入、只有监听器收到）；`bail` 补为同步方法且返回首个 bail 值；补 `waterfall` 有返回值、五种分发均有 `(thisArg, name, ...)` 重载。
- **删除不存在的 API**：`ctx.scope`（References/09）——作用域由 `@deepseek-ai/dsh-scope` 的 `createScope`/`scopeOf`/`scopeTarget` 承担。
- **卡片词汇收窄**：`presentCall` 仅 `'generic' | 'terminal' | 'diff'`；`'search' | 'web' | 'read'` 只属 `presentResult`（SKILL.md §4）。
- **嵌套 schema DSL 精确化**：参数属性 `required` 只能写 `true` 或省略（写 `false` 会类型报错）；object 节点必须显式声明 `additionalProperties` 且**没有 `required: [...]` 数组**（必填靠每个属性自己的 `required: true`）；补 `type: 'json'` 节点与 `oneOf` 至少 2 个分支。
- **失效链接修复**：`adding-a-conversation-node` 页已被上游移除（改指 `reference/subsystems/conversation`）；`defensive-patterns`、`event-producer-consumer`、`architecture`、`glossary` 等**未发布到文档站**（改指 GitHub 源码链接）；移除 404 的 `turtle-ui` 链接。
- 示例包引用修正：上游已退役 `dsh-acp-demo` / `dsh-sdk-jsonrpc-demo` / `dsh-agent-spine-demo`，改为现行 `dsh-acp-app`、`dsh-sdk-app` 等（References/11）。
- UI 插件模式更新：持久 `session/event` record + 瞬态 `agent/assistant-stream` frame；keyed renderer 注册键为 `conversation.chat.node`。

### 新增

- **PTC mode 完整语义**（References/03 §8）：`mode: native | ptc | both`；`ptc` 下 model-direct 调用只能写 `run_code`，程序内子分派才能调用全部可见工具；需要带 SDK 渲染器的 code runtime；`maxParallelSubCalls` 默认 10。
- **作用域过滤分发（scoped dispatch）与事件生产方契约**（References/06、References/09、SKILL.md §7）：`Scoped<Agent>` + `scopeTarget` carrier、祖先链向上流动、`{ global: true }` 逃生舱、注册表主体事件有意不过滤；生产方的 `@mode` 声明、监听器异常隔离、payload 只读且可无损 JSON、`emit`/`bail` 同步限制。
- **工具新增机制**：定义级运行时元数据 `timeoutMs` / `isConcurrencySafe`（只有精确 `true` 才并行）/ `finalizeContent`；`exec.deferContext()` / `exec.concludeTurn()`；`ctx.tools.presentAs()` 按作用域切换呈现；事件 `tools/ptc-dispatch-log`、`tools/change`。
- **配置**：校验是**同步**的（schema 返回 Promise 会抛 `TypeError: Async config validation is not supported`）；`Config` 可整体省略；校验失败以 `ValidationError` 停在 `FAILED`、`apply` 不执行；`ctx.settings.installSection()` 上 Web 设置页；HMR 的真实前提（`patchReload: live` + base 的 `hmr` 行默认 `disabled: true`、模块热替换需显式开启）。
- **打包发布**：`dsh --from-default-profile <template>` 与随附 profile 模板（`web`/`headless`/`sdk`/`sdk-minimal`/`acp`，保留名 `desktop`）；`dsh.profile.patchReload`；`--dump-default-config`；profile 目录第三个文件 `pnpm-workspace.yaml`；相对 spec 按调用目录锚定；组合包成员变化需重启；内置组合包**两级解析**与运行时依赖归属；已构建 tarball / 本地 checkout 不需要 `allowBuilds`。
- **LLM 适配器**：`StreamChunk` 分片全集（补 `reasoning-delta` 与 `finish` 的 `max-tokens`/`error`/`aborted`）、`TokenUsage` 计数互不重叠规则、`AdapterRegistrationHandle.replace()`、`registerConfigurableProviders()`/`registerModelDiscovery()`、`providerInfo()`/`listModels()`/`imageRequestPricing()`、`LlmFailure` 与规范错误码（`CONTEXT_WINDOW_EXCEEDED`/`QUOTA`/`EMPTY_RESPONSE`）、`@deepseek-ai/dsh-llm-retry` 策略、`streamIdleTimeoutMs`、`ReplayEnvelope`、提供方扩展注册表。
- 能力 seam 目录大幅扩充（覆盖约 82 个 `ctx.*` 服务），并区分**本地 0.1.5-rc.2 尚未出现**的上游 seam（References/08）。
- `ctx.skills` 补全发现根与 rank、kebab-case 命名、`<name>/SKILL.md` / `<name>.md`（不递归）、frontmatter 必填/可选键（References/08）。
- `References/00-INDEX.md` 新增**术语对照表**（上游重命名备忘）与「站点文档 vs 仓库文档」说明。
- 心智模型补「没有特权内核」（含 agent loop 可替换）、随附 profile 名录、三个事件域、步骤/轮次定义；能力分层补硬约束「Definition 必须是 Cordis `Service`，绝不能是 TS `interface`」。

### 变更

- **SKILL.md 顶部声明 SDK 基线**（0.1.5-rc.2 / cordis 4.0.2），并在相关位置标注上游文档领先于已发布 SDK 的差异（如 `ctx.codeRuntime` → `ctx.ptcRuntime`）。
- **README 新增「相关项目 / Related projects」章节**：`dsh-shift-router`、`pi-shift-router`、`GD4AI/obsidian-llm-wiki`、`obsidian-llm-wiki-cli` 的极简介绍（中英双语）。
- README 补全 skill 发现根（rank 300 `customSkillDirs`、500 `~/.agents/skills`、600 内置）与「发现不递归」说明。
- `References/11-cookbook.md` 的「可运行的组装示例」改写为当前上游口径（`packages/bundle/*/cordis.patch.yml` + 具名 profile）。

### 验证

- 全部模板对真实 `@deepseek-ai/*` 0.1.5-rc.2 通过 `tsc --strict` 类型检查（tool 基础/复杂/oneOf、config、service+consumer、typed events、LLM adapter）。
- 项目中 **44 个**官方文档站 / GitHub 源码 URL 全部实测 HTTP 200。
- 关键破坏性结论均以 SDK 类型定义与实现源码为证据（如 `CallId` 已不导出、`ctx.scope` 不存在、`bail` 为同步）。

## [0.2.0] - 2026-08-15

### 新增

- **README 新增“在其他 Agent 中使用”章节**：给出 Claude Code、Codex 等主流 Agent 的 skill 安装位置与用法，并推荐“直接把仓库地址告诉 Agent、由 Agent 自动克隆安装”的方式：
  - Claude Code：个人级 `~/.claude/skills/`、项目级 `.claude/skills/`，用 `/dsh-plugin-dev-skill` 调用或按描述自动加载
  - Codex CLI：用户级 `~/.agents/skills/`、仓库级 `.agents/skills/`，用 `/skills` 浏览、`$dsh-plugin-dev-skill` 提及
  - 说明本项目遵循开放 [Agent Skills 标准](https://agentskills.io)（`SKILL.md` + YAML frontmatter），任何兼容宿主均可直接加载；DSH 与 Codex 共用 `.agents/skills` 约定，一份拷贝两个宿主可用
  - 支持 git clone 直装与符号链接（两个宿主均支持 symlink，便于 git pull 更新）

### 修复

- **`SKILL.md` 补上 DSH 要求的 YAML frontmatter**：缺失 frontmatter 的 skill 会被 DSH 本地提供方忽略（`missing YAML frontmatter`）。现已添加 `name` / `description` / `whenToUse`（均为必填/受支持字段），并用真实 `dsh-skill` + `dsh-skill-filesystem` 注册表验证：`ctx.skills.list()` 能发现该技能、frontmatter 字段解析正确、`ctx.skills.get()` 能加载正文。
- **技能名与安装目录名一致**：frontmatter `name` 与文件夹名统一为 `dsh-plugin-dev-skill`（kebab-case），README 安装示例同步更新。

### 变更

- **README 双语化**：默认 README 改为英文（`README.md`），原中文说明移至 `README.zh-CN.md`；两个文件互相提供语言导航链接。

## [0.1.0] - 2026-08-14

### 新增

- **`SKILL.md`**：DeepSeek Harness 插件开发技能主文件（操作手册）：
  - 心智模型与 6 条铁律（可逆效应 / 反应式余效应 / fiber 生命周期）
  - 可直接照抄的代码模板：最小插件、Tool（`defineTool`）、配置（Schemastery）、服务与依赖、事件系统、LLM 适配器、后台任务、打包发布
  - Agent 分步开发流程（侦察 → 实现 → 验证 → 交付）与常见错误自查表
- **`References/`**：11 篇精简提炼参考文档 + 索引：
  - 架构总览、插件基础、工具开发参考、配置、LLM 适配器、服务与事件、打包发布、能力分层与 seam 目录、Cordis API 速查、时空可组合性论文解读、扩展模式 cookbook
  - 每篇均附官方文档 URL，便于官方更新后修订
- **`README.md`**：项目说明、结构、使用方式、作为 DSH 技能安装的步骤
- **`LICENSE`**：MIT
- **`CONTRIBUTING.md`**：贡献指南
- **`SECURITY.md`**：安全政策
- **`.gitignore`**：macOS / Node.js / 编辑器 / DSH 运行时产物忽略规则

### 验证

- 技能内所有 TypeScript 模板通过 `tsc --strict` 对真实 `@deepseek-ai/*` 类型定义的类型检查
- 端到端运行验证通过（真实 Cordis loader + `dsh-tools`）：
  - 工具注册/执行、参数运行时校验（`isError`）、`tools/result` 事件
  - 服务提供方/消费方注入、缺失依赖时 PENDING 不崩溃
  - 配置 schema 校验失败时给出明确 `ValidationError`
