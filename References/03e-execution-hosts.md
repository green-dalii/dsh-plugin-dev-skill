# 03e · 执行主机（exec host）：`host` 取代 `environment`

> SDK 基线：`@deepseek-ai/*` **0.4.0-alpha.1**（cordis **4.2.2-alpha.3**）。

> 0.3.0 把「工具执行环境」整族改名为**执行主机**。本篇覆盖工具侧契约、服务侧 seam 与 SSH 提供方的配置迁移。工具注册与根注册表见 `03c-tools-pipeline.md`；平台侧 seam 清单见 `08c-seams-platform.md`；迁移对照见 `12c-migration-errors.md`。

## 1. 改名总表

| 旧（≤0.2.3） | 新（0.3.0+） |
|---|---|
| `@deepseek-ai/dsh-environment` | `@deepseek-ai/dsh-exec-host`（服务 `ctx.execHosts`，事件 `exec-hosts/change`，错误码 `EXEC_HOST_*`） |
| `@deepseek-ai/dsh-environment-local` | `@deepseek-ai/dsh-exec-host-local`（插件 `exec-host-local`） |
| `@deepseek-ai/dsh-environment-ssh` | `@deepseek-ai/dsh-exec-host-ssh`（插件 `exec-host-ssh`，错误码 `EXEC_HOST_SSH_*`） |
| `@deepseek-ai/dsh-environment-ssh-config` | `@deepseek-ai/dsh-exec-host-ssh-config`（插件 `exec-host-ssh-config`） |
| `@deepseek-ai/dsh-tool-environment` | `@deepseek-ai/dsh-exec-host-policy`（插件 `exec-host-policy`，服务 `ctx.execHostPolicy`；0.4.0-alpha.1 前叫 `dsh-tool-exec-host`） |
| `@deepseek-ai/dsh-client-ui-environment` | `@deepseek-ai/dsh-client-ui-exec-host`（Remote `ctx.execHostOption`） |
| `@deepseek-ai/dsh-fs-env` | `@deepseek-ai/dsh-fs-exec-host`（`ExecHostFiles`） |
| `ToolDefinition.environment` | `ToolDefinition.host`（`ToolHostMode`） |
| `exec.environment` | `exec.host`（`ToolHostTarget \| undefined`） |
| `ctx.tools.setEnvironments(registry)` | `ctx.tools.setHosts(registry)` |
| `ENVIRONMENT_UNSUPPORTED` / `EnvironmentUnsupportedError` | `HOST_UNSUPPORTED` / `HostUnsupportedError` |
| `ENVIRONMENT_UNAVAILABLE` / `EnvironmentUnavailableError` | `HOST_UNAVAILABLE` / `HostUnavailableError` |
| `workspace-root/change` 的 `data.environment` | `data.host`（`{ id, cwd }`；选本机时只报 `{ cwd }`） |
| 投影 `workingDirectoryEnvironment` / `toolEnvironment` | `workingDirectoryHost` / `execHostPolicy`（0.4.0-alpha.1 前叫 `toolExecHost`） |

> 旧的 `dsh-environment*` 包在 0.3.0 **已不存在**（raw URL 直接 404）。0.4.0-alpha.1 还改：上下文条目 `exec-host-policy:current`（旧 `tool-exec-host:current`）；`ExecHostSelectionError` / `EXEC_HOST_SELECTION_INVALID`（旧 `ToolExecHostSelectionError` / `TOOL_EXEC_HOST_SELECTION_INVALID`）；`HOST_SWITCH_AFTER_WORKTREE` 删除，改 `WorktreeError` / `WORKTREE_HOST_UNSUPPORTED`。

## 2. 工具侧契约

`ToolDefinition.host` 是三值之一：

| 值 | 语义 |
|---|---|
| `'bound'` | 工具跑在**调用选中的那台主机**上，从 `exec.host` 读目标 |
| `'explicit'` | 主机由工具**自己的入参**决定（调用不绑定主机） |
| `'independent'` | 调用不涉及任何机器（效果与机器无关，或工具自己找机器） |

**未声明 `host` 的工具只在本地主机跑**：调用却指向别的主机时，在策略之前就以 `HOST_UNSUPPORTED` 失败，**绝不回退本地**。`'explicit'` 与 `'independent'` 的调用永不绑定主机。

- `ToolHostTarget` = `{ id, cwd }`：`id` 是主机标识（**本地主机没有 id**），`cwd` 是该主机上相对路径的基准目录（`undefined` 用主机默认目录）。
- `ToolDefinition.origin`：主机注册表派生出的条目用它指出**来源定义**。
- `ToolDefinition.resolveHost?(args, exec)`：准备阶段被调**一次**——在参数快照之后、`tools/pre-execute` 之前——返回 `ToolHostTarget | undefined`；**抛错即拒掉这次调用**。
- 程序调用不绑定主机，**继承其 `parent` 调用的目标**（`ToolCallParent.host`，0.3.0 起字段名由 `environment` 改为 `host`）。
- `exec.host` 把目标一路带到策略、审批、工具体与结果观察者。

## 3. 选择主机注册表

`ctx.tools.setHosts(registry)` 按**作用域**选择执行主机注册表（该作用域及其下层未自选者）。`@deepseek-ai/dsh-exec-host-policy` 的 `ExecHostToolRegistry`（内部实现，不在包根导出）只把当前根的条目视图**按 `ExecHostStyle` 改写**后提供：

| style | 行为 |
|---|---|
| `switch`（默认） | 复制每个未声明 `'explicit'` / `'independent'` 的条目，追加 `resolveHost` 返回该 Agent 会话选中的主机；每份副本在 `origin` 里记来源 |
| `parameter` | 给这些工具加一个可选的 host 参数 |
| `prefix` | 按主机生成带前缀的副本（如 `build_read`） |

其他工具在别的主机上失败；**不涉及机器的工具**照常。

## 4. 两个服务

### `ctx.execHosts`（`@deepseek-ai/dsh-exec-host`）

执行主机**注册表**，不是工具注册表：

| 成员 | 用途 |
|---|---|
| `register(info, transport)` | 提供方注册 `{ handle, displayName }` 与 `ExecHostTransport`；重复 handle 失败 |
| `handle(value)` | 把非空标识收成合法 handle（**不解释其格式**） |
| `list()` / `get(handle)` | 公开元数据快照 / 当前注册项的元数据 |
| `define(fn, options)` | 绑定一个函数 + 结果校验 + origin 处理器，返回 `ExecHostRunner`；**定义时不连主机**，对之后任何主机都生效 |
| `capabilities(handle, { signal, progress? })` | 报守护进程的 `platform` / `cwd` / `home` 与沙箱能力（`runners` 列表、`enforcement` 是否 `full`）；可选 `progress` 报连接阶段（`connect`/`platform`/`node`/`daemon`/`ripgrep`/`start`） |
| `copy(handle, { direction, localPath, remotePath }, opts)` | Host 进程内插件与主机之间传文件（上传 / 下载） |
| `limits.maxMessageBytes` | 单条编码消息上限；超过的调用以 `EXEC_HOST_REQUEST_REFUSED` / `EXEC_HOST_RUN_FAILED` 失败 |

事件 `exec-hosts/change` **无载荷**，每次注册与每次有效注销各触发一次，且在 `list()` / `get(handle)` 已反映变化**之后**触发；监听器同步执行，失败只记日志、不回滚。

错误码族：`EXEC_HOST_UNREACHABLE`（不可达）、`EXEC_HOST_OUTCOME_UNKNOWN`（断连后结果未知）、`EXEC_HOST_RUN_STOPPED`（取消后已停止）、`EXEC_HOST_REQUEST_REFUSED`、`EXEC_HOST_RUN_FAILED`、`EXEC_HOST_PROTOCOL_UNSUPPORTED`、`SANDBOX_UNAVAILABLE`（该主机无法按策略收敛）。

### `ctx.execHostPolicy`（`@deepseek-ai/dsh-exec-host-policy`）

**每个 Session 有一份允许的机器列表**，未记录前只有本机。Host 插件用它管理（都不联系主机）：

| 成员 | 用途 |
|---|---|
| `allowedHosts(session)` / `setAllowedHosts(session, hosts)` | 读 / 写该 Session 可用的机器列表（`AllowedHost`：`{ kind: 'local' }` 或 `{ kind: 'exec-host', id, cwd }`） |
| `currentHost(session)` / `await setCurrentHost(agent, host)` | 读 / 写工具调用所在的机器；未选时 `currentHost` 返回 `{ kind: 'local' }`（不再是 `undefined`） |
| `canSwitchHosts(session)`、`localAlias` | 列表是否多于一台；模型用它称呼本机 |

`hosts()` / `selectionOf()` / `set()`、`allowHostSwitch` 与 `ToolExecHost` 类型**已删除**（`hosts()` 换 `ctx.execHosts.list()`，`set()` 换 `setAllowedHosts` + `await setCurrentHost`）。列表外的调用在策略与审批前以 `HOST_NOT_ALLOWED` 拒绝；`switch` 风格只在列表多于一台时提供 `list_host` / `change_host`。`setCurrentHost` 经 `workingDirectory.setHost()` 追加 `workspace-root/change`：`{ cwd, host: { id, cwd } }`（选本机时只追加 `{ cwd }`）。

## 5. SSH 提供方的配置迁移

`@deepseek-ai/dsh-exec-host-ssh` 的 **ripgrep 下载设置从顶层字段移进 `bootstrap` 对象**，旧字段在加载时**直接报错**：

| 旧字段 | 新字段 |
|---|---|
| `npmRegistry` | `bootstrap.ripgrep.sources`（**普通 registry 基址列表**；不得含凭据、查询串或片段） |
| `downloadTimeoutMs` | `bootstrap.ripgrep.downloadTimeoutMs` |
| `ripgrepInstallTimeoutMs` | `bootstrap.ripgrep.setupTimeoutMs`（约束每次下载、校验、上传与安装） |
| `downloadStallTimeoutMs` | `bootstrap.downloadStallTimeoutMs`（也约束 Node 源与校验和探测） |

- `bootstrap.ripgrep.file` 可指向本地 ripgrep 可执行文件，绕开下载。
- **Node / ripgrep**：未配 `node` 时**先用目标机 `PATH` 上兼容的 Node（`^24.22.3 || >=26.13.1`）与 `rg`（≥14.0.0）**，缺失才装受管版；`node` 只用于指定 PATH 之外的 Node，`bootstrap.*` 只对受管副本生效。
- **连接超时**：`connectTimeoutMs` 默认 **10000**（传给 OpenSSH `ConnectTimeout`，优先于 ssh 配置；发现式主机写 `ssh.connectTimeoutMs`）；注册表 `connectTimeoutMs` 仍默认 60000，约束整个打开过程。
- 远端守护进程默认装到 `~/.cache/dsh/daemon/daemon-1.js`（旧路径 `~/.cache/dsh/environment/daemon-1.js` 不再使用）；新信任的主机密钥写入 `$DSH_HOME/state/exec-host-ssh/known_hosts`。
- 迁移后旧会话选过远端主机的，需**新建会话或重选执行主机**才会生效。

---

## 官方文档链接

- **工具子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/tools
- **执行主机子系统（仅仓库，文档站尚未发布）**：https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/exec-host.md
