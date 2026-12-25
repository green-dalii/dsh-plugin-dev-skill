# DeepSeek Harness (DSH) 插件开发技能

[English](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/README.md) | **简体中文**

[![npm version](https://img.shields.io/npm/v/dsh-plugin-dev-skill?label=npm&logo=npm&color=cb3837)](https://www.npmjs.com/package/dsh-plugin-dev-skill)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-dev-skill?label=downloads%2Fmonth&logo=npm&color=cb3837)](https://www.npmjs.com/package/dsh-plugin-dev-skill)
[![Skill version](https://img.shields.io/badge/skill-0.16.1-brightgreen)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/VERSION)
[![Updated](https://img.shields.io/badge/updated-2026--12--25-informational)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CONTRIBUTING.md)

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--alpha.1%20%C2%B7%20verified-blue)](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-standard-brightgreen)](https://agentskills.io)
[![Docs](https://img.shields.io/badge/Docs-DeepSeek%20Harness-blue)](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)

**给编码 Agent 一张地图、一套铁律、一份跨版本记忆。**

这是一份教 Agent 把 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 插件写对的技能：能过 demo，也能扛住真实使用。心智模型、11 条铁律、可直接照抄的模板，以及一份按版本累积的迁移账本，全收在一个路由索引（[`SKILL.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SKILL.md)）和 37 篇参考里；每篇不超过 8,192 字符。

它是给 Agent 加载的，不是让人从头读到尾的。它还能和 DSH 自带的创作模式叠着用，见[与 DSH 创作模式叠加](#与-dsh-创作模式叠加)。别名：DSH 插件技能、`dsh-plugin-dev-skill`。

## 快速开始

**用 DSH（Desktop、Web 或 CLI）：** 先把技能装进用户级技能目录，再开一个新会话。

```sh
npx -y dsh-plugin-dev-skill
```

命令会把 `SKILL.md`、`VERSION` 和 `References/` 复制到 `~/.dsh/skills/dsh-plugin-dev-skill`（或 `$DSH_HOME/skills/dsh-plugin-dev-skill`）。不用记命令名：任务只要碰到 DSH 插件，Agent 自己就会加载它。

**要定制 DSH 本身，就把会话切到创作模式**（preset `cordis`）。`cordis_inspect` 和 Plugin Manager 在标准模式里也有；创作模式多出来的，是一句冲着 DSH 定制去的 persona。

**用别的 Agent Skills 宿主**（Claude Code、Codex CLI、Cursor 等）：把下面这句粘进 Agent：

> 请从 npm 安装 DeepSeek Harness 插件开发技能：运行 `npx -y dsh-plugin-dev-skill --dir <你的技能目录>`，之后凡任务涉及 DSH 插件开发就加载它。先执行它 §1 的更新检查。

这句话刻意不写目录：Agent 本来就知道自己的宿主从哪里加载技能。

## 它给你什么

- **五个插件面，一条闭环。** 工具（`defineTool`）、LLM 适配器、服务（definition + provider + consumer）、事件、组合包，每一面都有能一口气读完、顺手用上的模板。
- **11 条铁律。** 所有注册走 `ctx`；不受管理的资源放进 `ctx.effect`；依赖用 `inject` 声明；可调值全进 `Config`；配置错了就响亮地失败。破一条，插件就是错的。
- **跨版本记忆。** 七张迁移表（`12b`–`12h`）加一份改名对照，记着某个 API 在哪个版本挪过窝。Agent 不用猜，翻到答案就行。
- **天生小巧。** 每篇都便宜好加载，长会话里也安全；[`00-INDEX.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/00-INDEX.md) 是 37 篇的总地图。
- **会咬人的质量门。** [`scripts/verify.sh`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/scripts/verify.sh) 核对版本、npm 元数据、徽章、URL 存活、基线漂移和字符预算；CI 还会并排跑 `npm test`。

## 与 DSH 创作模式叠加

创作模式知道**正在运行的**安装暴露了什么；本技能知道 API 面长什么样、版本之间改了什么。**创作模式是手，本技能是地图加记忆。**

| | DSH 创作模式（`dsh-doc` + `cordis_inspect`） | 本技能 |
|---|---|---|
| **知道什么** | 现役 Service 方法、事件分发模式、Client Slot、某个插件装在哪儿 | 37 篇里的 API 面、逐版本变化、插件必须守的规矩 |
| **能做什么** | 把 bundle 装进 profile、启停插件行、读 `application` / `warnings` | 给出模板、铁律、seam 目录、迁移表 |
| **盲区** | 没有跨版本记忆：只读当前安装的版本 | 看不见运行时：读不到、也装不了你机器上的 DSH |

把话说直：`dsh-doc` 和 `cordis_inspect` 在标准模式里也有。创作模式的不同在于 persona、顺序和技能排除；要定制 DSH 本身，坐这儿仍然最合适。

**在创作模式的会话里试一句：** *「给我的 profile 加一个插件，把某个会话导出成 Markdown。」*

1. 创作模式调 `cordis_inspect`，确认 `ctx.sessions` / `ctx.storage` 的现役签名。
2. 本技能给出 service 骨架、`defineTool` 契约和铁律——第一版草稿就已在轨道上。
3. Plugin Manager 把 bundle 装进 profile，创作模式读回 `application: applied`。
4. 遇到不认识的 API，迁移表告诉你它何时变的，[`00b-rename-glossary.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/00b-rename-glossary.md) 给旧名到现名的对照，[`13-upgrade-guides.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/13-upgrade-guides.md) 给出上游指南链接。

这张分工表就写在 `SKILL.md` §0 里：两个技能都加载的 Agent 会按任务选，不靠猜。

## 安装

npm 是条近路。重复运行会在原路径替换已有副本；符号链接的 git 检出不被碰。

```sh
npx -y dsh-plugin-dev-skill                     # DSH 用户级技能：$DSH_HOME/skills
npx -y dsh-plugin-dev-skill --project           # 项目级：<git 根>/.dsh/skills
npx -y dsh-plugin-dev-skill --dir <skills-dir>  # 任意宿主的技能根目录
npx -y dsh-plugin-dev-skill --force             # 覆盖同名但不是本技能的目录
```

`npx` 取当前 npm 版本。包里是数据加一个零依赖安装器（`bin/install.mjs`，Node ≥ 18）：没有构建步骤，也没有要配的东西。`--help` 列全所有参数。技能根默认是 `$DSH_HOME/skills`（`DSH_HOME` 默认 `~/.dsh`）；`--project` 向上找到最近的 `.git` 所在目录，与 DSH 的项目根规则一致。更新会先在目标旁备好新副本，换入失败就还原旧副本。

**DSH 的发现顺序**（优先级从高到低）：`<项目>/.dsh/skills`、`<项目>/.agents/skills`、配置的 `customSkillDirs`、`$DSH_HOME/skills`、`$DSH_AGENTS_HOME/skills`（通常即 `~/.agents/skills`），最后是 DSH 的内置目录。发现不递归，目录名必须与 frontmatter 的 `name` 一致（`dsh-plugin-dev-skill`）；项目根是最近的含 `.git` 的上级目录（没有就用 cwd）。

**更想要 git 检出？** 链一次，之后 `git pull --ff-only` 就地把已加载的技能更新掉。

```sh
git clone https://github.com/green-dalii/dsh-plugin-dev-skill.git ~/src/dsh-plugin-dev-skill
ln -s ~/src/dsh-plugin-dev-skill ~/.dsh/skills/dsh-plugin-dev-skill
```

技能每次载入都会查 GitHub 上有没有更新的 tag（[`SKILL.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SKILL.md) §1）。离线时它会明说「检查失败」，然后用本地副本继续，不装样子。

**其它宿主**通过开放的 [Agent Skills 标准](https://agentskills.io) 加载同一个文件夹：Claude Code、Codex CLI、Cursor、GitHub Copilot、OpenCode 等都行。`SKILL.md` 只用标准 frontmatter 字段，严格的校验器也能直接放行。把宿主的技能目录交给 `--dir`，或者把[快速开始](#快速开始)那句话交给 Agent。DSH 是实测目标——本技能里每条 API 陈述都对照它核过。

## 自检：一条命令，六件事

仓库小是故意的，护栏本身就是产品的一部分。

- **单文件最多 8,192 字符。** DSH 的 `compaction-tool-result-pruner` 对超阈值的工具结果只保留头尾。技能是作为工具结果送达模型的，一篇写胖了，下次压缩就丢掉中间。每篇都压在线下，`verify.sh` 负责让它一直在线下。
- **一条命令审计整包。**

```sh
bash scripts/verify.sh
```

它检查 `VERSION`、`SKILL.md`、`CHANGELOG.md`、`package.json` 四处版本是否一致；阅读预算与路由索引是否完整；每篇参考是否声明同一个 SDK 基线；每条官方 URL 是否返回 200；有没有跨引用指向已不存在的文件。想快跑一部分，就设 `SKIP_URLS=1`、`SKIP_BUDGET=1` 等开关。

- **CI 每次 push 都跑同一道门**，外加 shellcheck 和 `npm test`（安装器的 8 项测试）。它不判一句话对不对——那要人对着源码读；但过期的版本、死掉的链接、超重的文件，别想混过去。
- **带 provenance，不带 token。** 0.16.1 起的版本由 GitHub Actions 通过 npm Trusted Publishing（OIDC）发布并附 provenance；仓库里没有 `NPM_TOKEN`。0.16.0 是 npm 对新包名要求的一次性交互式 2FA 引导。

## 项目结构

```text
dsh-plugin-dev-skill/
├── SKILL.md              # 索引层：路由、11 条铁律、载入时更新检查
├── References/           # 37 篇操作参考，每篇 ≤ 8192 字符（从 00-INDEX.md 开始）
├── bin/install.mjs       # 零依赖 npm 安装器
├── test/                 # 安装器的 node:test 测试
├── scripts/verify.sh     # 发布质量门，本地与 CI 都跑
├── package.json          # npm 元数据与 tarball 内容
├── VERSION / CHANGELOG.md / LICENSE
├── AGENTS.md             # 在本仓库干活的 CLI Agent 约定
├── CONTRIBUTING.md / SECURITY.md
├── README.md / README.zh-CN.md
└── .github/workflows/      # ci.yml（质量门）+ publish.yml（OIDC 发布）
```

## 常见问题（FAQ）

### DeepSeek Harness（DSH）是什么？

DSH 是一个 Agent Harness SDK：工具、LLM 适配器、文件访问、沙箱、持久化，连 agent loop 本身都是挂在共享上下文上的插件。没有「特权内核」可打补丁，扩展方式就是挂插件。从 [deepseek-harness.github.io](https://deepseek-harness.github.io/deepseek-harness/develop/basic/) 开始看。

### 这是一个 DSH 插件吗？

不是。它是教 Agent 写 DSH 插件的技能包；npm 包是带安装器的分发载体，不是往 profile 里挂的东西。在 DSH 里，装东西归创作模式和 Plugin Manager 管，懂行归本技能管。

### 不装它就不能写 DSH 插件吗？

能写。最小插件只是一个导出 `apply(ctx)` 的模块，官方文档讲过。本技能最值钱的地方，是帮你「一次写对」：输出契约、可逆清理、`inject` 语义、schema 校验的配置、事件分发模式，以及真能装上车的打包。

### 它适配哪个 DSH 版本？

`@deepseek-ai/*` **0.4.0-alpha.1**、cordis **4.2.2-alpha.3**——每条 API 陈述都是对照这组版本核实的。模板在撰写时对照过 SDK 类型，但不在 CI 里做类型检查，因为 DSH SDK 不是公开 npm 包。基线变动记在 [`CHANGELOG.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CHANGELOG.md) 和 [`12g`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/12g-migration-errors.md) / [`12h`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/12h-migration-errors.md) 迁移表里。

### 哪些 Agent 能加载它？

任何实现了 Agent Skills 的宿主。DSH 是实测目标，其余宿主通过同一标准加载同一个文件夹。每个宿主取自己的目录，所以那句话不写死路径。

### 技能内容是英文的吗？

技能正文与参考以中文撰写，与官方 DSH 文档的中文优先保持一致；代码、API 名和命令与语言无关。README 有中英两个版本。

## 资料来源

- 官方文档：[deepseek-harness.github.io](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)
- 源码：[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
- 本轮对齐的上游发布：[dsh-v0.4.0-alpha.1](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1)
- Cordis 的学术基础：[A Programming Paradigm for Spatiotemporal Composability](https://arxiv.org/abs/2608.25512)

所有参考都是精简提炼，不是官方文案的照搬；每个主题末尾都留着回到源头的 URL。

## 相关项目

| 项目 | 简介 |
|---|---|
| [`green-dalii/dsh-shift-router`](https://github.com/green-dalii/dsh-shift-router) | DSH 的双层模型路由器：LLM Judge 路由、多模型回退、指数退避故障转移。也是按本技能规范构建的真实插件。 |
| [`green-dalii/pi-shift-router`](https://github.com/green-dalii/pi-shift-router) | 它所改编的原版 Pi coding-agent 扩展。[主页](https://shiftrouter.greenerai.top) |
| [`GD4AI/obsidian-llm-wiki`](https://github.com/GD4AI/obsidian-llm-wiki) | 把笔记与 PDF 变成相互链接、LLM 驱动的 Obsidian 插件 wiki。[主页](https://llmwiki.greenerai.top) |
| [`green-dalii/obsidian-llm-wiki-cli`](https://github.com/green-dalii/obsidian-llm-wiki-cli) | 无头摄取 CLI，已发布为 npm [`karpathywiki-cli`](https://www.npmjs.com/package/karpathywiki-cli)。 |

## 贡献

欢迎 Issue 与 PR。动手前先读 [`CONTRIBUTING.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CONTRIBUTING.md)；安全问题走 [`SECURITY.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SECURITY.md)。提 PR 前跑 `bash scripts/verify.sh` 和 `npm test`。

## 许可

[MIT](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/LICENSE) © 2026 green-dalii
