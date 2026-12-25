# DeepSeek Harness (DSH) Plugin Development Skill

**English** | [简体中文](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/README.zh-CN.md)

[![npm version](https://img.shields.io/npm/v/dsh-plugin-dev-skill?label=npm&logo=npm&color=cb3837)](https://www.npmjs.com/package/dsh-plugin-dev-skill)
[![npm downloads](https://img.shields.io/npm/dm/dsh-plugin-dev-skill?label=downloads%2Fmonth&logo=npm&color=cb3837)](https://www.npmjs.com/package/dsh-plugin-dev-skill)
[![Skill version](https://img.shields.io/badge/skill-0.16.1-brightgreen)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/VERSION)
[![Updated](https://img.shields.io/badge/updated-2026--12--25-informational)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CONTRIBUTING.md)

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--alpha.1%20%C2%B7%20verified-blue)](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-standard-brightgreen)](https://agentskills.io)
[![Docs](https://img.shields.io/badge/Docs-DeepSeek%20Harness-blue)](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)

**Give your coding agent the map, the rules, and the memory.**

This is an agent skill for building [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) plugins that hold up after the demo. It packs the mental model, eleven invariants, copy-ready templates, and a release-by-release migration ledger into one routing index ([`SKILL.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SKILL.md)) plus 37 reference notes, each under 8,192 characters.

It is written for an agent to load, not for a human to read cover to cover. It also stacks neatly on DSH's own Creator mode — see [With DSH Creator mode](#with-dsh-creator-mode). Also known as: DSH plugin skill, `dsh-plugin-dev-skill`.

## Quick start

**On DSH (Desktop, Web, or CLI):** install the skill into your user-level skills directory, then start a fresh session.

```sh
npx -y dsh-plugin-dev-skill
```

That copies `SKILL.md`, `VERSION`, and `References/` into `~/.dsh/skills/dsh-plugin-dev-skill` (or `$DSH_HOME/skills/dsh-plugin-dev-skill`). No command to remember: the agent loads the skill on its own whenever a task touches DSH plugins.

**When you're customizing DSH itself, flip the session to Creator mode** (preset `cordis`). `cordis_inspect` and Plugin Manager also ship in the standard preset; Creator mode's extra is a persona aimed squarely at DSH customization.

**On any other Agent Skills host** (Claude Code, Codex CLI, Cursor, …), paste this into your agent:

> Install the DeepSeek Harness plugin development skill from npm: run `npx -y dsh-plugin-dev-skill --dir <your skills directory>`, then load it whenever a task involves DSH plugin development. Begin with the skill's §1 update check.

The prompt names no directory on purpose: your agent knows where its host loads skills from.

## What's inside

- **Five plugin surfaces, one loop.** Tools (`defineTool`), LLM adapters, services (definition + provider + consumer), events, and bundles. Each comes with templates you can read and use in one sitting.
- **Eleven invariants.** All registrations go through `ctx`; unmanaged resources live in `ctx.effect`; dependencies are declared with `inject`; every tunable is in `Config`; config errors fail loudly. Break one, and the plugin is wrong.
- **Cross-version memory.** Seven migration tables (`12b`–`12h`) and a rename glossary record which release moved an API. The agent stops guessing and finds the answer.
- **Compact by construction.** Each note is cheap to load and safe in long sessions; [`00-INDEX.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/00-INDEX.md) is the map of all 37.
- **A quality gate that bites.** [`scripts/verify.sh`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/scripts/verify.sh) checks versions, npm metadata, badges, URL liveness, baseline drift, and the character budget. CI runs it alongside `npm test`.

## With DSH Creator mode

Creator mode knows what your *running* installation exposes. This skill knows what the API surface is and what changed between releases. **Creator mode is the hands; this skill is the map and the memory.**

| | DSH Creator mode (`dsh-doc` + `cordis_inspect`) | This skill |
|---|---|---|
| **Knows** | Live Service methods, dispatch modes, Client slots, a plugin's installed path | The API surface in 37 notes, release-by-release changes, the rules a plugin must obey |
| **Can** | Install a bundle into the profile, toggle rows, read `application` / `warnings` | Supply templates, invariants, seam catalogs, migration tables |
| **Blind spot** | No memory across releases: it reads the installed version only | No live view: it cannot see or install anything in your DSH |

Worth stating plainly: `dsh-doc` and `cordis_inspect` also ship in the standard preset. Creator mode differs by persona, ordering, and skill exclusions — still the best seat for customizing DSH itself.

**Try it in a Creator-mode session:** *"Add a plugin to my profile that exports a session as Markdown."*

1. Creator mode calls `cordis_inspect` and confirms the live `ctx.sessions` / `ctx.storage` signatures.
2. This skill supplies the service skeleton, the `defineTool` contract, and the invariants — so the first draft is already conventional.
3. Plugin Manager installs the bundle; Creator mode reads back `application: applied`.
4. If an API looks unfamiliar, the migration tables say when it moved, [`00b-rename-glossary.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/00b-rename-glossary.md) maps old names to new ones, and [`13-upgrade-guides.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/13-upgrade-guides.md) links the upstream guide.

`SKILL.md` §0 carries this split, so an agent with both skills loaded picks per task instead of guessing.

## Install

npm is the short path. Re-running replaces an existing copy at the same path; symlinked git checkouts are left alone.

```sh
npx -y dsh-plugin-dev-skill                     # user-level DSH skill: $DSH_HOME/skills
npx -y dsh-plugin-dev-skill --project           # project scope: <git-root>/.dsh/skills
npx -y dsh-plugin-dev-skill --dir <skills-dir>  # any host's skills root
npx -y dsh-plugin-dev-skill --force             # replace a non-skill folder with this name
```

`npx` fetches the current npm release. The package is data plus a zero-dependency installer (`bin/install.mjs`, Node ≥ 18); there is no build step and nothing to configure. `--help` lists every flag. The default skills root is `$DSH_HOME/skills` (`DSH_HOME` defaults to `~/.dsh`); `--project` resolves the nearest ancestor containing `.git`, matching DSH's project-root rule. Updates build a fresh copy beside the target and restore the old one if the swap fails.

**Where DSH looks**, highest priority first: `<project>/.dsh/skills`, `<project>/.agents/skills`, configured `customSkillDirs`, `$DSH_HOME/skills`, `$DSH_AGENTS_HOME/skills` (usually `~/.agents/skills`), then DSH's bundled directory. Discovery is not recursive, the folder name must match the frontmatter `name` (`dsh-plugin-dev-skill`), and the project root is the nearest ancestor containing `.git` (or cwd).

**Prefer a git checkout?** Link it once; `git pull --ff-only` then keeps the loaded skill current in place.

```sh
git clone https://github.com/green-dalii/dsh-plugin-dev-skill.git ~/src/dsh-plugin-dev-skill
ln -s ~/src/dsh-plugin-dev-skill ~/.dsh/skills/dsh-plugin-dev-skill
```

The skill checks for a newer GitHub tag each time it loads ([`SKILL.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SKILL.md) §1). Offline, it says the check failed and carries on with the local copy instead of pretending.

**Other hosts** load the same folder through the open [Agent Skills standard](https://agentskills.io): Claude Code, Codex CLI, Cursor, GitHub Copilot, OpenCode and friends. `SKILL.md` uses only standard frontmatter fields, so strict validators accept the folder as-is. Pass that host's skills directory to `--dir`, or hand your agent the [Quick Start](#quick-start) prompt. DSH is the verified target; every API statement here is checked against it.

## Verification you can run

The repo is small on purpose, and the guardrails are part of the product.

- **8,192 characters per file, max.** DSH's `compaction-tool-result-pruner` keeps only the head and tail of a tool result beyond that threshold. A skill arrives as a tool result, so an oversized note would lose its middle on the next compaction. Every note stays under the line, and `verify.sh` keeps it there.
- **One command audits the whole pack.**

```sh
bash scripts/verify.sh
```

It checks that `VERSION`, `SKILL.md`, `CHANGELOG.md` and `package.json` agree; that the reading budget and routing index are intact; that every reference declares the same SDK baseline; that every official URL returns 200; and that no cross-reference points at a missing file. Set `SKIP_URLS=1`, `SKIP_BUDGET=1`, and their siblings for a quick partial run.

- **CI runs the same gate on every push**, plus shellcheck and `npm test` (eight tests for the installer). The gate does not judge whether a sentence is true — that takes reading the source. It does make stale versions, dead links, and over-budget files impossible to slip through.
- **Provenance, not a token.** Releases from 0.16.1 onward are published by GitHub Actions through npm Trusted Publishing (OIDC) with provenance; there is no `NPM_TOKEN` in this repo. 0.16.0 was the one-time interactive 2FA bootstrap npm requires for a brand-new package.

## Repository map

```text
dsh-plugin-dev-skill/
├── SKILL.md              # index layer: routing, 11 invariants, load-time update check
├── References/           # 37 operating notes, each ≤ 8192 characters (start at 00-INDEX.md)
├── bin/install.mjs       # zero-dependency npm installer
├── test/                 # node:test suite for the installer
├── scripts/verify.sh     # release gate, run locally and by CI
├── package.json          # npm metadata and tarball contents
├── VERSION / CHANGELOG.md / LICENSE
├── AGENTS.md             # conventions for CLI agents working in this repo
├── CONTRIBUTING.md / SECURITY.md
├── README.md / README.zh-CN.md
└── .github/workflows/      # ci.yml (gate) + publish.yml (OIDC release)
```

## FAQ

### What is DeepSeek Harness (DSH)?

DSH is an agent harness SDK where every capability — tools, LLM adapters, filesystem access, sandboxing, persistence, and the agent loop itself — is a plugin on a shared context. There is no privileged kernel to patch; you extend it by mounting plugins. Start at [deepseek-harness.github.io](https://deepseek-harness.github.io/deepseek-harness/develop/basic/).

### Is this a DSH plugin?

No. It is a skill pack that teaches an agent to build DSH plugins. The npm package is a delivery vehicle with an installer, not something you mount into a profile. Inside DSH, Creator mode and Plugin Manager handle the installing; this skill handles the knowing.

### Do I need this skill to write a DSH plugin?

No. A minimal plugin is a module exporting `apply(ctx)`, and the official docs cover that. The skill pays off when the plugin has to be right: output contracts, revertible cleanup, `inject` semantics, schema-validated config, event dispatch modes, and packaging that actually installs.

### Which DSH version does it target?

`@deepseek-ai/*` **0.4.0-alpha.1** with cordis **4.2.2-alpha.3** — the versions every API statement was verified against. Templates were checked against the SDK types when written; they are not type-checked in CI because the DSH SDK is not a public npm package. Baseline moves are logged in [`CHANGELOG.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CHANGELOG.md) and the [`12g`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/12g-migration-errors.md) / [`12h`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/References/12h-migration-errors.md) migration notes.

### Which agents can load it?

Any host that implements Agent Skills. DSH is the verified target; the rest load the same folder through the standard. Each host picks its own directory, which is why the prompt doesn't hardcode one.

### Is the skill in English?

The skill body and references are in Chinese, matching the Chinese-first upstream DSH docs. Code, API names, and commands are language-neutral. Both an English and a Chinese README are provided.

## Sources

- Official docs: [deepseek-harness.github.io](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)
- Source: [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
- Current upstream release: [dsh-v0.4.0-alpha.1](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1)
- Paper behind Cordis: [A Programming Paradigm for Spatiotemporal Composability](https://arxiv.org/abs/2608.25512)

Every reference is a condensed digest, not a copy of upstream prose, with URLs back to the source at the end of each topic.

## Related projects

| Project | What it is |
|---|---|
| [`green-dalii/dsh-shift-router`](https://github.com/green-dalii/dsh-shift-router) | A two-tier model router for DSH: LLM-judge routing, multi-model fallback, exponential-backoff failover. Also a real plugin built with this skill's conventions. |
| [`green-dalii/pi-shift-router`](https://github.com/green-dalii/pi-shift-router) | The original Pi coding-agent extension behind it. [Homepage](https://shiftrouter.greenerai.top) |
| [`GD4AI/obsidian-llm-wiki`](https://github.com/GD4AI/obsidian-llm-wiki) | Obsidian plugin that turns notes and PDFs into a linked, LLM-powered wiki. [Homepage](https://llmwiki.greenerai.top) |
| [`green-dalii/obsidian-llm-wiki-cli`](https://github.com/green-dalii/obsidian-llm-wiki-cli) | Headless ingest CLI under npm [`karpathywiki-cli`](https://www.npmjs.com/package/karpathywiki-cli). |

## Contributing

Issues and pull requests are welcome. Read [`CONTRIBUTING.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/CONTRIBUTING.md) first; security reports go through [`SECURITY.md`](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/SECURITY.md). Before opening a PR, run `bash scripts/verify.sh` and `npm test`.

## License

[MIT](https://github.com/green-dalii/dsh-plugin-dev-skill/blob/main/LICENSE) © 2026 green-dalii
