# 12f · 版本迁移错误（破坏性变更对照表：0.3.0-rc.4 / rc.5 补丁轮）

上游 0.4.0-alpha.1 已发布，本文件记录 **0.3.0-rc.4 / rc.5** 两个补丁轮的变化（两者已不是当前基线；新基线见 `12g`/`12h`）。rc.3 那一轮见 `12e-migration-errors.md`；0.3.0 大版本本身见 `12d-migration-errors.md`；rc.4 ~ 0.2.3-alpha.4 见 `12c`；0.2.0 ~ 0.2.2-rc.3 见 `12b`；通用设计错误见 `12-mistakes.md`。
> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。
> 源指南目录：**rc.4 / rc.5 发布当时没有新增升级指南**（rc.4 的 `docs/` diff 为空、`v0.3.0-rc.5/` 至今无目录）。alpha.1 标签**后来回填**了 `v0.3.0-rc.3/`(5 篇) 与 `v0.3.0-rc.4/`(13 篇)——那些写的是 0.4.0-alpha.1 才落地的变化，不在本轮，见 `12g`/`13-upgrade-guides.md`。

rc.4 基本是**版本号发布**：450 个 `package.json` 只改 `version` 字段（`0.3.0-rc.3 → 0.3.0-rc.4`），**没有依赖或配置变更**——cordis 仍 **4.2.1**（`vendor/` 逐文件 diff 为空）、pi-ai 仍 1.9.0；唯一的接口面改动是下面这条 `bash` 工具参数 schema。rc.5 同样只改版本号与 `pwsh` 的同一处参数 schema（外加前台命令转后台的状态显示）。两版之间 `ctx.*` 服务、`defineTool` 契约、事件与错误码事实**继续有效**。

## rc.4 / rc.5 的实质改动：`bash` 与 `pwsh` 的 `description` 参数

| 错误 | 修正 |
|---|---|
| 以为 `bash` 工具的 `description` 参数**执行时必填**，模型漏传就报 `invalid description: expected a non-empty string` | **0.3.0-rc.4 起**执行侧允许省略：只在「传了空串」时才抛 `ToolArgsError`；工具 schema 里的 `description` 也不再标 `required` |
| 以为模型侧也不再要求 `description` | 模型侧**仍然必填**：`defineTool` 返回后上游把 `parameters.required` 覆写成 `['description', 'command']`，并注明「模型必填字段要与 `defineTool` 用于执行与回放的 schema 分开」。所以模型请求里 `description` 仍是 required，执行校验用的却是**未覆写**的那份 schema |
| 自己的工具也想「模型必填、执行可省」 | `defineTool` 返回的是**普通对象**，覆写即可：`{ ...tool, parameters: { ...tool.parameters, required: [...] } }`。`defineTool` 闭包内的校验仍用原始编译 schema，所以覆写**不会**把它变成执行必填。见 `03-tools.md` §3 |

## 没变的部分（别重复排查）

`ctx.agents` / `ctx.sessionData` / 执行主机（`host`）/ PTC bootstrap 协议 6 / `ctx.userQuestions` 阻塞超时 / `ctx.appCastOverlays` / 根注册表 `config.allow` / `working-directory-context` 的 `config.required` / `ui-cua.enabled` 与 CUA `offerSkill` 默认值——与 rc.3 完全一致。

---

> rc.4 对 Client 侧终端卡片的影响（`description` 缺失时如何区分一次性 bash 与持久 shell）属宿主 UI 面，只进 `14-workflow-and-scope.md` 的边界摘要，正文不展开。

## rc.5：同一手法用于 `pwsh`

| 错误 | 修正 |
|---|---|
| `pwsh` 的 `description` 执行时必填 | **0.3.0-rc.5 起**与 `bash` 相同：`PwshToolArgs.description?: string`，只在传空串时报 `invalid description: expected a non-empty string`；返回的工具仍把 `parameters.required` 覆写为 `['description', 'command']`（模型侧必填），终端卡片在省略时不再写 `content` / `description` |

rc.5 其余变更只有「前台命令超时转入后台时的状态显示」（UI 面）。
