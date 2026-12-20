# 03e · 执行主机（exec host）：`host` 取代 `environment`

> SDK 基线：`@deepseek-ai/*` **0.3.0-rc.4**（cordis **4.2.1**）。

> 0.3.0 把「工具执行环境」整族改名为**执行主机**。本篇覆盖工具侧契约、服务侧 seam 与 SSH 提供方的配置迁移。工具注册与根注册表见 `03c-tools-pipeline.md`；平台侧 seam 清单见 `08c-seams-platform.md`；迁移对照见 `12c-migration-errors.md`。

## 1. 改名总表

| 旧（≤0.2.3） | 新（0.3.0+） |
|---|---|
| `@deepseek-ai/dsh-environment` | `@deepseek-ai/dsh-exec-host`（服务 `ctx.execHosts`，事件 `exec-hosts/change`，错误码 `EXEC_HOST_*`） |
| `@deepseek-ai/dsh-environment-local` | `@deepseek-ai/dsh-exec-host-local`（插件 `exec-host-local`） |
| `@deepseek-ai/dsh-environment-ssh` | `@deepseek-ai/dsh-exec-host-ssh`（插件 `exec-host-ssh`，错误码 `EXEC_HOST_SSH_*`） |
| `@deepseek-ai/dsh-environment-ssh-config` | `@deepseek-ai/dsh-exec-host-ssh-config`（插件 `exec-host-ssh-config`） |
| `@deepseek-ai/dsh-tool-environment` | `@deepseek-ai/dsh-tool-exec-host`（插件 `tool-exec-host`，服务 `ctx.toolExecHosts`） |
| `@deepseek-ai/dsh-client-ui-environment` | `@deepseek-ai/dsh-client-ui-exec-host`（Remote `ctx.execHostOption`） |
| `@deepseek-ai/dsh-fs-env` | `@deepseek-ai/dsh-fs-exec-host`（`ExecHostFiles`） |
| `ToolDefinition.environment` | `ToolDefinition.host`（`ToolHostMode`） |
| `exec.environment` | `exec.host`（`ToolHostTarget \| undefined`） |
| `ctx.tools.setEnvironments(registry)` | `ctx.tools.setHosts(registry)` |
| `ENVIRONMENT_UNSUPPORTED` / `EnvironmentUnsupportedError` | `HOST_UNSUPPORTED` / `HostUnsupportedError` |
| `ENVIRONMENT_UNAVAILABLE` / `EnvironmentUnavailableError` | `HOST_UNAVAILABLE` / `HostUnavailableError` |
| `workspace-root/change` 的 `data.environment` | `data.host`（`{ id, cwd }`；选本机时只报 `{ cwd }`） |
| 投影 `workingDirectoryEnvironment` / `toolEnvironment` | `workingDirectoryHost` / `toolExecHost` |

> 旧的 `dsh-environment*` 包在 0.3.0 **已不存在**（raw URL 直接 404）。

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

`ctx.tools.setHosts(registry)` 按**作用域**选择执行主机注册表（该作用域及其下层未自选者）。`@deepseek-ai/dsh-tool-exec-host` 提供 `ExecHostToolRegistry`——它自己没有工具，只把当前根的条目视图**按 `ExecHostStyle` 改写**后提供：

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
| `capabilities(handle, { signal })` | 报守护进程的 `platform` / `cwd` / `home` 与沙箱能力（`runners` 列表、`enforcement` 是否 `full`） |
| `copy(handle, { direction, localPath, remotePath }, opts)` | Host 进程内插件与主机之间传文件（上传 / 下载） |
| `limits.maxMessageBytes` | 单条编码消息上限；超过的调用以 `EXEC_HOST_REQUEST_REFUSED` / `EXEC_HOST_RUN_FAILED` 失败 |

事件 `exec-hosts/change` **无载荷**，每次注册与每次有效注销各触发一次，且在 `list()` / `get(handle)` 已反映变化**之后**触发；监听器同步执行，失败只记日志、不回滚。

错误码族：`EXEC_HOST_UNREACHABLE`（不可达）、`EXEC_HOST_OUTCOME_UNKNOWN`（断连后结果未知）、`EXEC_HOST_RUN_STOPPED`（取消后已停止）、`EXEC_HOST_REQUEST_REFUSED`、`EXEC_HOST_RUN_FAILED`、`EXEC_HOST_PROTOCOL_UNSUPPORTED`、`SANDBOX_UNAVAILABLE`（该主机无法按策略收敛）。

### `ctx.toolExecHosts`（`@deepseek-ai/dsh-tool-exec-host`）

Host 插件用它选主机：`hosts()` 列可选主机、`selectionOf(session)` 读选择、`set(session, { host, cwd } | undefined)` 记录选择（会先在远端跑一次函数校验目录）、`allowHostSwitch` 与 `localAlias` 报告模型上下文如何描述主机。

两条路径都会追加 `workspace-root/change`：`{ cwd, host: { id, cwd } }`（`cwd` 是本地当前目录，`host` 指执行主机及其目录）；选本机时只追加 `{ cwd }`。

## 5. SSH 提供方的配置迁移

`@deepseek-ai/dsh-exec-host-ssh` 的 **ripgrep 下载设置从顶层字段移进 `bootstrap` 对象**，旧字段在加载时**直接报错**：

| 旧字段 | 新字段 |
|---|---|
| `npmRegistry` | `bootstrap.ripgrep.sources`（**普通 registry 基址列表**；不得含凭据、查询串或片段） |
| `downloadTimeoutMs` | `bootstrap.ripgrep.downloadTimeoutMs` |
| `ripgrepInstallTimeoutMs` | `bootstrap.ripgrep.setupTimeoutMs`（约束每次下载、校验、上传与安装） |
| `downloadStallTimeoutMs` | `bootstrap.downloadStallTimeoutMs`（也约束 Node 源与校验和探测） |

- `bootstrap.ripgrep.file` 可指向本地 ripgrep 可执行文件，绕开下载。
- **托管 Node**：未配 `node` 时不再从远端 `PATH` 解析，改为**部署受管 Node 运行时**；要沿用远端 `PATH` 就显式写 `node: node`（发现式主机写 `ssh.node: node`）。
- 远端守护进程默认装到 `~/.cache/dsh/daemon/daemon-1.js`（旧路径 `~/.cache/dsh/environment/daemon-1.js` 不再使用）；新信任的主机密钥写入 `$DSH_HOME/state/exec-host-ssh/known_hosts`。
- 迁移后旧会话选过远端主机的，需**新建会话或重选执行主机**才会生效。

---

## 官方文档链接

- **工具子系统**：https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/tools
- **执行主机子系统（仅仓库，文档站尚未发布）**：https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/exec-host.md
