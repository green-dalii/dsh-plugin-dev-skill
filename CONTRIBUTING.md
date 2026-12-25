# 贡献指南

感谢你愿意为 **Deepseek Harness Plugin Dev Skill** 做贡献！本仓库是文档型项目，欢迎各类改进。

## 目录

- [如何贡献](#如何贡献)
- [内容约定](#内容约定)
- [提交流程](#提交流程)
- [开发与验证](#开发与验证)
- [行为准则](#行为准则)

## 如何贡献

- **修正错误**：发现官方文档或本项目引用有误、链接失效、示例代码不工作，请提交 PR。
- **同步官方更新**：官方文档更新后，每个主题的官方文档 URL 收在该主题最后一篇的 `## 官方文档链接` 里，请对照更新并修订对应精炼内容，同时在 `CHANGELOG.md` 记录。
- **新增参考**：若某主题（如新的子系统、新扩展点）值得补充，请遵循下面的内容约定新增或扩展文档。
- **改善技能可用性**：`SKILL.md` 的任何改进——更清晰的模板、更准的铁律、更实用的自查表——都非常欢迎。

## 内容约定

1. **精简提炼，不照搬**：`References/` 是对官方文档的高信号浓缩，不要整段复制官方原文；保留指向官方的 URL。
2. **面向 Agent 与人类**：文档应同时可被 Agent 按步骤执行、可被人类快速阅读。
3. **示例代码须对照真实类型**：参考文档中的代码模板在撰写时须对照基线 SDK 的类型定义校验。CI **不做**类型检查（DSH SDK 不是公开 npm 包），所以新增模板请在本地确认。
4. **中文为主，保留英文术语**：与官方中文文档保持一致；术语首次出现可附英文。
5. **文件命名**：`References/` 使用 `NN-主题.md` / `NNb-主题.md`（两位数字序号 + 可选字母后缀 + kebab-case），并在 `00-INDEX.md` 与 `SKILL.md` 的路由表登记。
6. **单篇 ≤ 8192 字符**：超过 DSH `compaction-tool-result-pruner` 阈值的内容在上下文压缩时只保留首尾，等于读不到。**要加内容就拆篇，不要拉长单篇**；`bash scripts/verify.sh` 会强制这条。

## 提交流程

1. Fork 本仓库并克隆到本地。
2. 创建特性分支：`git checkout -b fix/xxx` 或 `docs/xxx`。
3. 提交变更，提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)（如 `docs: 同步官方文档更新`、`fix: 修正工具模板`）。
4. 推送分支并创建 Pull Request，描述改动内容与验证方式。

## 同步与发布清单（保持徽章与版本一致）

每次「同步官方更新」或发版时，请一次性更新下列位置，避免徽章、正文与实际不符：

| 位置 | 需要更新什么 |
|---|---|
| `VERSION`（单行，如 `0.16.1`） | 技能版本号。**必须与 `SKILL.md` frontmatter 的 `metadata.version`、`CHANGELOG.md` 最新条目标题、`package.json` 的 `version` 四处一致** |
| `package.json` | `name` 与 frontmatter 一致，`version` 与 `VERSION` 一致；改技能载荷时同步 `files`/`bin` |
| `SKILL.md` frontmatter `metadata` | 同步 `version` 与 `sdk-baseline` |
| `README.md` / `README.zh-CN.md` 徽章行 | `updated-YYYY--MM--DD`（更新日期，双连字符转义）；`DeepSeek Harness-<版本>`（本轮实测适配的 DSH 版本）；`skill-<版本>`；npm 版本与月下载量徽章（shields.io 自动取 npm 数据，只需保持包名正确）与文件树 |
| `SKILL.md` 顶部「SDK 基线」 | 实测所用的 `@deepseek-ai/*` 版本（含 cordis 版本） |
| `References/00-INDEX.md` | 「SDK 基线」说明与术语对照表（上游重命名备忘） |
| `CHANGELOG.md` | 新增版本条目（[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式） |
| Trusted Publishing | 推送 `vX.Y.Z` tag 即触发 `.github/workflows/publish.yml`：GitHub Actions 用 OIDC 换取短期发布凭据，运行 `npm test` 后执行 `npm publish --provenance`。仓库和 Actions secrets 里都不放 npm token。npm 只能给已存在的包配置 trusted publisher：**新包名的首个版本仍需维护者在终端交互式完成一次 2FA `npm publish`**；之后在包 Settings → Trusted Publisher 绑定 `green-dalii/dsh-plugin-dev-skill` → `publish.yml`（允许 `npm publish`），新配置需在 48 小时内完成首次成功发布 |
| git | 提交、打 tag（`vX.Y.Z`）并推送；新 tag 会触发上面的发布 workflow |

> `VERSION` 是 Agent 在载入技能时用于比对更新的依据（见 `SKILL.md` §1 与 `References/15-self-update.md`），所以**发版必须同步它**，否则更新检查会失效。

徽章是 shields.io 静态徽章，改完可用下面的命令确认能正常渲染：

```sh
# 把日期与 DSH 版本改成当前版本后跑；输出应是徽章文本本身
curl -sL "https://img.shields.io/badge/updated-2026--09--30-informational" | grep -o "<title>[^<]*</title>"
curl -sL "https://img.shields.io/badge/DeepSeek%20Harness-0.2.0--rc.2-blue" | grep -o "<title>[^<]*</title>"
```

## 开发与验证

本仓库以文档为主，另带一个零依赖 npm 安装器（`bin/install.mjs`）；没有构建步骤。任何改动先跑一键门禁与安装器测试：

```sh
bash scripts/verify.sh   # 版本/frontmatter/npm 元数据/URL 200/阅读预算/引用完整性
npm test                 # 安装器 8 项测试（Node ≥ 18）
npm pack --dry-run       # 确认 tarball 只带技能载荷、README、CHANGELOG、LICENSE 与安装器
```

涉及 `SKILL.md` 或参考文档中的代码模板变更时，请**实测**验证，不要只做纸面检查：

```sh
# 1. 类型检查：把模板写成 .ts，用真实 SDK 的类型定义跑 tsc --strict
#    （node_modules 指向 DSH 安装树，如 ~/.npm/_npx/<hash>/node_modules）
tsc -p /tmp/dsh-verify/tsconfig.json

# 2. 官方链接有效性：下列 URL 应全部返回 200
grep -rhoE "https://(deepseek-harness\.github\.io|github\.com/deepseek-ai)[^ )>\"]*" SKILL.md References/*.md \
  | sort -u | while read -r u; do printf '%s ' "$(curl -sL -o /dev/null -w '%{http_code}' "$u")"; echo "$u"; done

# 3. 作为技能加载：用真实 DSH skill 注册表挂载本目录，确认 list() / get() 正常
#    （@deepseek-ai/dsh-skill + @deepseek-ai/dsh-skill-filesystem，customSkillDirs 指向本目录父级）

# 4. 版本号四处一致性（不一致会让载入时的更新检查失效）
V=$(tr -d '[:space:]' < VERSION)
M=$(grep -m1 '^  version:' SKILL.md | sed 's/.*version: *//')
C=$(grep -m1 -oE '^## \[[0-9]+\.[0-9]+\.[0-9]+\]' CHANGELOG.md | tr -d '#[] ')
P=$(node -p 'require("./package.json").version')
[ "$V" = "$M" ] && [ "$V" = "$C" ] && [ "$V" = "$P" ] && echo "✓ version $V consistent" || echo "✗ mismatch: $V / $M / $C / $P"
```

注意：官方文档站发布 `develop/**`、`guide/**` 与 `reference/**`（`architecture` 已在 `/reference/` 发布、`lsp`/`slots`/`skills`/`scope`/`commands`/`ptc-runtime` 等子系统页也已发布）；仅 `glossary`、`defensive-patterns` 与 0.2.0 新增的多数 `subsystems/*`（`deliverables`、`mcp`、`ssh`、`browser-use`、`computer-use`、`otel`、`product-telemetry`、`boot`、`voice-input`、`office-kit` 等；`office-to-pdf` 已于 0.2.2-alpha.3 改名为 `office-kit`）**仅存在于仓库**，引用时应给出 GitHub 源码链接。**事件矩阵**不再有独立页面：上游 2026-12-13 退役了 `docs/event-producer-consumer*.md`，事件声明改为生成进各子系统页面的 `cordis-surface` 区块。

验证通过后，在 PR 描述中说明验证结果。

## 行为准则

- 友善、专业；评审意见针对代码与内容，不针对个人。
- 尊重原作者的提炼意图：改动应有明确理由，避免无谓的风格翻新。
