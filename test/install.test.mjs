import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BIN = fileURLToPath(new URL('../bin/install.mjs', import.meta.url))
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const NAME = 'dsh-plugin-dev-skill'
const VERSION = readFileSync(join(ROOT, 'VERSION'), 'utf8').trim()

/** Run one test-local install without leaking env or cwd into other tests. */
function run(args, { cwd, env = {} } = {}) {
  const result = spawnSync(process.execPath, [BIN, ...args], {
    cwd: cwd ?? ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  })
  return result
}

/** Create a temp dir, pass it in, and always remove it afterwards. */
function withTemp(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-skill-test-'))
  try {
    return fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function installedAt(target) {
  assert.ok(existsSync(join(target, 'SKILL.md')), 'SKILL.md copied')
  assert.ok(existsSync(join(target, 'VERSION')), 'VERSION copied')
  assert.equal(readFileSync(join(target, 'VERSION'), 'utf8').trim(), VERSION)
  assert.equal(
    readFileSync(join(target, 'SKILL.md'), 'utf8'),
    readFileSync(join(ROOT, 'SKILL.md'), 'utf8'),
  )
  for (const name of ['00-INDEX.md', '12h-migration-errors.md']) {
    assert.equal(
      readFileSync(join(target, 'References', name), 'utf8'),
      readFileSync(join(ROOT, 'References', name), 'utf8'),
    )
  }
}

test('default install uses $DSH_HOME/skills', () => {
  withTemp((dshHome) => {
    const result = run([], { env: { DSH_HOME: dshHome } })
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, new RegExp(`Installed ${NAME} ${VERSION} ->`))
    installedAt(join(dshHome, 'skills', NAME))
  })
})

test('--dir installs into a custom skills root', () => {
  withTemp((skillsRoot) => {
    const result = run(['--dir', skillsRoot])
    assert.equal(result.status, 0, result.stderr)
    installedAt(join(skillsRoot, NAME))
  })
})

test('--project installs into ./.dsh/skills when there is no .git', () => {
  withTemp((cwd) => {
    const result = run(['--project'], { cwd })
    assert.equal(result.status, 0, result.stderr)
    installedAt(join(cwd, '.dsh', 'skills', NAME))
  })
})

test('--project resolves the nearest git root from a subdirectory', () => {
  withTemp((repo) => {
    mkdirSync(join(repo, '.git'))
    const nested = join(repo, 'packages', 'demo')
    mkdirSync(nested, { recursive: true })
    const result = run(['--project'], { cwd: nested })
    assert.equal(result.status, 0, result.stderr)
    installedAt(join(repo, '.dsh', 'skills', NAME))
    assert.equal(existsSync(join(nested, '.dsh')), false)
  })
})

test('re-running updates an existing copy in place', () => {
  withTemp((skillsRoot) => {
    assert.equal(run(['--dir', skillsRoot]).status, 0)
    const target = join(skillsRoot, NAME)
    writeFileSync(join(target, 'SKILL.md'), 'local edit\n' + readFileSync(join(target, 'SKILL.md'), 'utf8'))
    writeFileSync(join(target, 'stale.txt'), 'stale')

    const result = run(['--dir', skillsRoot])
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /Updated/)
    installedAt(target)
    assert.equal(existsSync(join(target, 'stale.txt')), false, 'replaced, not merged')
  })
})

test('a foreign directory is refused unless --force is passed', () => {
  withTemp((skillsRoot) => {
    const target = join(skillsRoot, NAME)
    mkdirSync(target, { recursive: true })
    writeFileSync(join(target, 'keep.txt'), 'user data')

    const refused = run(['--dir', skillsRoot])
    assert.equal(refused.status, 1)
    assert.match(refused.stderr, /--force/)
    assert.equal(readFileSync(join(target, 'keep.txt'), 'utf8'), 'user data')

    const forced = run(['--dir', skillsRoot, '--force'])
    assert.equal(forced.status, 0, forced.stderr)
    installedAt(target)
    assert.equal(existsSync(join(target, 'keep.txt')), false)
  })
})

test('a symlinked git checkout is left untouched', () => {
  withTemp((dir) => {
    const checkout = join(dir, 'checkout')
    mkdirSync(checkout)
    cpSync(join(ROOT, 'SKILL.md'), join(checkout, 'SKILL.md'))
    cpSync(join(ROOT, 'VERSION'), join(checkout, 'VERSION'))
    cpSync(join(ROOT, 'References'), join(checkout, 'References'), { recursive: true })
    const skillsRoot = join(dir, 'skills')
    mkdirSync(skillsRoot)
    const target = join(skillsRoot, NAME)
    symlinkSync(checkout, target)

    const result = run(['--dir', skillsRoot])
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /symlink/)
    assert.match(result.stdout, /git pull/)
    assert.ok(lstatSync(target).isSymbolicLink())
    assert.ok(existsSync(join(checkout, 'SKILL.md')))
  })
})

test('--version, --help and bad flags behave like a CLI', () => {
  const version = run(['--version'])
  assert.equal(version.status, 0)
  assert.equal(version.stdout.trim(), VERSION)

  const help = run(['--help'])
  assert.equal(help.status, 0)
  assert.match(help.stdout, /Usage:/)
  assert.match(help.stdout, /--dir <path>/)

  assert.equal(run(['--nope']).status, 2)
  assert.equal(run(['--dir']).status, 2)
  assert.equal(run(['--dir', 'x', '--project']).status, 2)
})
