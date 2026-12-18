import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'

const entry = fileURLToPath(new URL('../src/cli-entry.ts', import.meta.url))
let cwd: string
beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'ssic-'))
  writeFileSync(join(cwd, 'A.csv'), 'KEY,en,fr\na,Hello,Salut\n')
})
afterEach(() => rmSync(cwd, { recursive: true, force: true }))

function run(...args: string[]) {
  execFileSync(process.execPath, ['--import', 'tsx', entry, '--cwd', cwd, '-i', '**/A.csv', '-o', join(cwd, 'out'), ...args], { stdio: 'pipe' })
}

it.each(['^en$', '/^EN$/i'])('selects one locale with %s', (matcher) => {
  run('--localesMatcher', matcher)
  expect(readdirSync(join(cwd, 'out'))).toEqual(['en.json'])
  expect(JSON.parse(readFileSync(join(cwd, 'out/en.json'), 'utf8'))).toEqual({ a: 'Hello' })
})

it.each([
  ['keyStyle', 'nestd'],
  ['preserveStructure', 'prefx'],
  ['localesMatcher', '/en/ii'],
])('rejects invalid --%s before writing', (option, value) => {
  expect(() => run(`--${option}`, value)).toThrow(`--${option}`)
  expect(readdirSync(cwd)).toEqual(['A.csv'])
})

it('exits unsuccessfully when the output directory is a file', () => {
  writeFileSync(join(cwd, 'out'), 'keep me')
  expect(() => run()).toThrow(/EEXIST|ENOTDIR/)
  expect(readFileSync(join(cwd, 'out'), 'utf8')).toBe('keep me')
})
