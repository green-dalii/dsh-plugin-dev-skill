#!/usr/bin/env node
/**
 * Zero-dependency installer for the skill bundled in this npm package.
 *
 * Copies SKILL.md, VERSION and References/ into
 * <skills-dir>/dsh-plugin-dev-skill, staging a replacement and rolling back
 * if the swap fails. Symlinked targets (e.g. a git checkout) are never modified.
 */
import {
  cpSync, existsSync, lstatSync, mkdirSync, readFileSync, realpathSync,
  renameSync, rmSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAME = 'dsh-plugin-dev-skill'
const PACKAGE_ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]+$/u, '')
const PAYLOAD = ['SKILL.md', 'VERSION', 'References']
const HELP = `Usage: ${NAME} [options]

Copies SKILL.md, VERSION and References/ into <skills-dir>/${NAME}.

Options:
  --dir <path>   Skills directory to install into
                 [default: $DSH_HOME/skills, usually ~/.dsh/skills]
  --project      Install into <git root>/.dsh/skills (falls back to cwd)
  --force        Replace an existing target folder that is not this skill
  -V, --version  Print the packaged skill version
  -h, --help     Show this help

Re-running updates an existing installation. Symlinked targets (for example a
git checkout) are left alone; update those with \`git pull\`.
`

/** Print a message to stdout. */
function say(text) { process.stdout.write(`${text}\n`) }
/** Print an error to stderr. */
function fail(text, code = 1) {
  process.stderr.write(`${NAME}: ${text}\n`)
  process.exit(code)
}

/** Expand a leading ~ so quoted paths work too. */
function expandHome(path) {
  if (path === '~') return homedir()
  if (path.startsWith('~/') || path.startsWith('~\\')) return join(homedir(), path.slice(2))
  return path
}

/** DSH defines the project root as the nearest ancestor (or cwd) holding .git. */
function projectRoot(start) {
  let dir = resolve(start)
  for (;;) {
    if (existsSync(join(dir, '.git'))) return dir
    const parent = dirname(dir)
    if (parent === dir) return resolve(start)
    dir = parent
  }
}

/** Parse only the flags this tiny installer needs. */
function parseArgs(argv) {
  const options = { dir: undefined, project: false, force: false, help: false, version: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') options.help = true
    else if (arg === '-V' || arg === '--version') options.version = true
    else if (arg === '--project') options.project = true
    else if (arg === '--force') options.force = true
    else if (arg === '--dir') {
      const value = argv[i + 1]
      if (value === undefined || value.startsWith('-')) fail('--dir needs a path', 2)
      options.dir = value
      i += 1
    } else if (arg.startsWith('--dir=')) {
      const value = arg.slice('--dir='.length)
      if (value === '') fail('--dir needs a path', 2)
      options.dir = value
    } else fail(`unknown option: ${arg} (try --help)`, 2)
  }
  if (options.project && options.dir !== undefined) fail('use either --project or --dir, not both', 2)
  return options
}

/** Does this directory already hold a copy of this skill? */
function looksLikeSkill(dir) {
  try {
    const text = readFileSync(join(dir, 'SKILL.md'), 'utf8')
    return new RegExp(`^name:\\s*${NAME}\\s*$`, 'm').test(text)
  } catch {
    return false
  }
}

/** Reject an incomplete package before touching the user's skills directory. */
function assertPayload() {
  for (const item of PAYLOAD) {
    if (!existsSync(join(PACKAGE_ROOT, item))) fail(`package is incomplete: ${item} is missing`)
  }
}

/** Install or update the skill in one run. */
function install(options) {
  assertPayload()
  const version = readFileSync(join(PACKAGE_ROOT, 'VERSION'), 'utf8').trim()
  let skillsRoot
  if (options.project) skillsRoot = join(projectRoot(process.cwd()), '.dsh', 'skills')
  else if (options.dir !== undefined) skillsRoot = resolve(expandHome(options.dir))
  else {
    const dshHome = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
    skillsRoot = join(dshHome, 'skills')
  }
  const target = join(skillsRoot, NAME)

  if (existsSync(target)) {
    // Leave symlinked installs (usually git checkouts) to their owner.
    if (lstatSync(target).isSymbolicLink()) {
      say(`${NAME}: ${target} is a symlink; update that checkout with \`git pull\`.`)
      say('The npm installer does not touch symlinked skills.')
      return
    }
    if (realpathSync(target) === realpathSync(PACKAGE_ROOT)) {
      say(`${NAME} ${version} is already in place at ${target}. Nothing to do.`)
      return
    }
    if (lstatSync(target).isDirectory() && !looksLikeSkill(target) && !options.force) {
      fail(`${target} exists and is not this skill. Re-run with --force to replace it.`)
    }
    if (!lstatSync(target).isDirectory() && !options.force) {
      fail(`${target} exists and is not a directory. Re-run with --force to replace it.`)
    }
  }

  mkdirSync(skillsRoot, { recursive: true })
  const token = `${process.pid}-${Date.now()}`
  const staging = join(skillsRoot, `.${NAME}.staging-${token}`)
  const backup = join(skillsRoot, `.${NAME}.backup-${token}`)
  let backedUp = false
  try {
    mkdirSync(staging, { recursive: true })
    for (const item of PAYLOAD) {
      cpSync(join(PACKAGE_ROOT, item), join(staging, item), { recursive: true })
    }
    if (existsSync(target)) {
      renameSync(target, backup)
      backedUp = true
    }
    try {
      renameSync(staging, target)
    } catch (error) {
      if (backedUp) renameSync(backup, target)
      throw error
    }
    if (backedUp) rmSync(backup, { recursive: true, force: true })
  } catch (error) {
    rmSync(staging, { recursive: true, force: true })
    if (backedUp && !existsSync(target) && existsSync(backup)) renameSync(backup, target)
    fail(`install failed: ${error instanceof Error ? error.message : String(error)}`)
  }

  say(`${backedUp ? 'Updated' : 'Installed'} ${NAME} ${version} -> ${target}`)
  say('Start a fresh agent session to load it. The skill checks for upstream updates on load.')
}

const options = parseArgs(process.argv.slice(2))
if (options.help) {
  say(HELP.trimEnd())
  process.exit(0)
}
if (options.version) {
  assertPayload()
  say(readFileSync(join(PACKAGE_ROOT, 'VERSION'), 'utf8').trim())
  process.exit(0)
}
install(options)
